import { createHash } from "node:crypto";
import type { OptimizationDatabase } from "../../../packages/shared-contracts/src/db.js";
import type { AuthContext, TelemetryEvent } from "../../../packages/shared-contracts/src/index.js";
import type { ContractValidator } from "../../../packages/shared-contracts/src/validator.js";

export type IngestResult =
  | { status: "accepted"; duplicate: false }
  | { status: "accepted"; duplicate: true }
  | {
      status: "rejected";
      code:
        | "tenant_mismatch"
        | "unredacted_payload"
        | "invalid_schema"
        | "unknown_fields"
        | "idempotency_conflict";
      details?: string[];
    };

export interface TelemetryIngestionOptions {
  readonly validator?: ContractValidator;
  readonly idempotencyTtlMs?: number;
  readonly nowMs?: () => number;
}

const ALLOWED_TOP_LEVEL_KEYS = new Set([
  "schemaVersion",
  "eventId",
  "idempotencyKey",
  "eventType",
  "occurredAt",
  "tenantId",
  "source",
  "traceContext",
  "redaction",
  "payload",
]);

const ALLOWED_SOURCE_KEYS = new Set(["system", "component"]);
const ALLOWED_REDACTION_KEYS = new Set(["applied", "policy", "piiStripped"]);
const ALLOWED_TRACE_KEYS = new Set([
  "traceId",
  "runId",
  "spanId",
  "parentSpanId",
  "taskId",
  "sessionId",
  "agentId",
  "agentVersion",
  "promptVersion",
  "toolPolicyVersion",
  "experimentId",
]);

const SECRET_OR_PII_PATTERNS: readonly RegExp[] = [
  /Bearer\s+[A-Za-z0-9._\-]{8,}/i,
  /\bsk-[A-Za-z0-9]{16,}\b/,
  /\bghp_[A-Za-z0-9]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
];

function findUnknownKeys(obj: Record<string, unknown>, allowed: ReadonlySet<string>, prefix: string): string[] {
  return Object.keys(obj)
    .filter((k) => !allowed.has(k))
    .map((k) => `${prefix}${k}`);
}

function containsUnredactedSecretOrPii(value: unknown): boolean {
  if (typeof value === "string") {
    return SECRET_OR_PII_PATTERNS.some((re) => re.test(value));
  }
  if (Array.isArray(value)) {
    return value.some((item) => containsUnredactedSecretOrPii(item));
  }
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some((v) => containsUnredactedSecretOrPii(v));
  }
  return false;
}

function canonicalPayloadHash(event: TelemetryEvent): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        eventType: event.eventType,
        tenantId: event.tenantId,
        source: event.source,
        traceContext: event.traceContext,
        payload: event.payload,
      }),
    )
    .digest("hex");
}

export class TelemetryIngestionService {
  private readonly seenKeys = new Map<string, { hash: string; seenAtMs: number }>();
  private readonly events: TelemetryEvent[] = [];
  private readonly db: OptimizationDatabase | undefined;
  private readonly validator: ContractValidator | undefined;
  private readonly idempotencyTtlMs: number | undefined;
  private readonly nowMs: () => number;

  constructor(db?: OptimizationDatabase, options?: TelemetryIngestionOptions) {
    this.db = db;
    this.validator = options?.validator;
    this.idempotencyTtlMs = options?.idempotencyTtlMs;
    this.nowMs = options?.nowMs ?? (() => Date.now());
  }

  ingest(auth: AuthContext, event: TelemetryEvent): IngestResult {
    if (!event || typeof event !== "object" || Array.isArray(event)) {
      return { status: "rejected", code: "invalid_schema" };
    }

    const unknown = [
      ...findUnknownKeys(event as unknown as Record<string, unknown>, ALLOWED_TOP_LEVEL_KEYS, ""),
      ...(event.source && typeof event.source === "object"
        ? findUnknownKeys(event.source as unknown as Record<string, unknown>, ALLOWED_SOURCE_KEYS, "source.")
        : []),
      ...(event.redaction && typeof event.redaction === "object"
        ? findUnknownKeys(event.redaction as unknown as Record<string, unknown>, ALLOWED_REDACTION_KEYS, "redaction.")
        : []),
      ...(event.traceContext && typeof event.traceContext === "object"
        ? findUnknownKeys(event.traceContext as unknown as Record<string, unknown>, ALLOWED_TRACE_KEYS, "traceContext.")
        : []),
    ];
    if (unknown.length > 0) {
      return { status: "rejected", code: "unknown_fields", details: unknown };
    }

    if (!event.eventId || !event.idempotencyKey || !event.traceContext?.runId) {
      return { status: "rejected", code: "invalid_schema" };
    }
    if (this.validator) {
      const check = this.validator.validate("telemetry-event", event);
      if (!check.valid) {
        return { status: "rejected", code: "invalid_schema", details: check.errors };
      }
    }
    if (event.tenantId !== auth.tenantId) {
      return { status: "rejected", code: "tenant_mismatch" };
    }
    if (!event.redaction?.applied) {
      return { status: "rejected", code: "unredacted_payload" };
    }
    // Never trust client redaction.applied alone: verify payload & traceContext server-side
    if (containsUnredactedSecretOrPii(event.payload) || containsUnredactedSecretOrPii(event.traceContext)) {
      return { status: "rejected", code: "unredacted_payload", details: ["server_redaction_scan_failed"] };
    }

    const incomingHash = canonicalPayloadHash(event);
    const now = this.nowMs();

    if (this.db) {
      const existing = this.db.db
        .prepare("SELECT occurred_at, payload_json FROM telemetry_events WHERE tenant_id = ? AND idempotency_key = ?")
        .get(auth.tenantId, event.idempotencyKey) as { occurred_at: string; payload_json: string } | undefined;
      if (existing) {
        const existingEvent = JSON.parse(existing.payload_json) as TelemetryEvent;
        const existingMs = Date.parse(existing.occurred_at);
        const expired =
          this.idempotencyTtlMs !== undefined &&
          Number.isFinite(existingMs) &&
          now - existingMs >= this.idempotencyTtlMs;
        if (!expired) {
          if (canonicalPayloadHash(existingEvent) !== incomingHash) {
            return { status: "rejected", code: "idempotency_conflict" };
          }
          return { status: "accepted", duplicate: true };
        }
        this.db.db
          .prepare(
            "UPDATE telemetry_events SET event_id = ?, event_type = ?, occurred_at = ?, payload_json = ? WHERE tenant_id = ? AND idempotency_key = ?",
          )
          .run(
            event.eventId,
            event.eventType,
            event.occurredAt,
            JSON.stringify(event),
            auth.tenantId,
            event.idempotencyKey,
          );
        return { status: "accepted", duplicate: false };
      }

      const res = this.db.db
        .prepare(
          "INSERT OR IGNORE INTO telemetry_events (event_id, tenant_id, idempotency_key, event_type, occurred_at, payload_json) VALUES (?, ?, ?, ?, ?, ?)",
        )
        .run(
          event.eventId,
          auth.tenantId,
          event.idempotencyKey,
          event.eventType,
          event.occurredAt,
          JSON.stringify(event),
        );
      return { status: "accepted", duplicate: Number(res.changes) === 0 };
    }

    const dedupeKey = `${auth.tenantId}::${event.idempotencyKey}`;
    const prev = this.seenKeys.get(dedupeKey);
    if (prev) {
      const expired = this.idempotencyTtlMs !== undefined && now - prev.seenAtMs >= this.idempotencyTtlMs;
      if (!expired) {
        if (prev.hash !== incomingHash) {
          return { status: "rejected", code: "idempotency_conflict" };
        }
        return { status: "accepted", duplicate: true };
      }
    }
    this.seenKeys.set(dedupeKey, { hash: incomingHash, seenAtMs: now });
    this.events.push(event);
    return { status: "accepted", duplicate: false };
  }

  listForTenant(auth: AuthContext): readonly TelemetryEvent[] {
    if (this.db) {
      const rows = this.db.db
        .prepare("SELECT payload_json FROM telemetry_events WHERE tenant_id = ?")
        .all(auth.tenantId) as Array<{ payload_json: string }>;
      return rows.map((r) => JSON.parse(r.payload_json) as TelemetryEvent);
    }
    return this.events.filter((evt) => evt.tenantId === auth.tenantId);
  }
}
