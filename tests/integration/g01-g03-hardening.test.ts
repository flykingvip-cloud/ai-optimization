import { generateKeyPairSync, sign } from "node:crypto";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { OptimizationDatabase } from "../../packages/shared-contracts/src/db.js";
import type { TelemetryEvent } from "../../packages/shared-contracts/src/index.js";
import { DatasetManagementService } from "../../services/dataset-management/src/index.js";
import { ServiceIdentityControlPlane } from "../../services/http-api/src/control-plane.js";
import { createOptimizationHttpServer } from "../../services/http-api/src/server.js";
import { TelemetryIngestionService } from "../../services/telemetry-ingestion/src/index.js";

function signJwt(
  privateKeyPem: string,
  kid: string,
  claims: Record<string, unknown>,
): string {
  const header = Buffer.from(JSON.stringify({ alg: "EdDSA", typ: "JWT", kid })).toString("base64url");
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const sig = sign(null, Buffer.from(`${header}.${payload}`), privateKeyPem).toString("base64url");
  return `${header}.${payload}.${sig}`;
}

function makeEvent(overrides: Partial<TelemetryEvent> = {}): TelemetryEvent {
  return {
    schemaVersion: "1.0.0",
    eventId: "evt_1",
    idempotencyKey: "idem_1",
    eventType: "runtime.run.completed",
    occurredAt: "2026-12-01T00:00:00.000Z",
    tenantId: "tenant_a",
    source: { system: "openbot", component: "telemetry-adapter" },
    traceContext: {
      traceId: "0123456789abcdef0123456789abcdef",
      runId: "run_1",
      agentId: "agent_allowed",
    },
    redaction: { applied: true, policy: "openbot-default-v1", piiStripped: true },
    payload: { status: "ok" },
    ...overrides,
  };
}

describe("G-01 / G-03 API Hardening & Service Identity Control Plane", () => {
  const servers: Array<{ close: (cb: () => void) => void }> = [];

  afterEach(async () => {
    for (const srv of servers.splice(0)) {
      await new Promise<void>((resolve) => srv.close(() => resolve()));
    }
  });

  it("enforces 413 payload limit, 429 dual rate limits, unknown fields, server redaction scan, 409 idempotency conflict, and control-plane 403/503", async () => {
    const { publicKey, privateKey } = generateKeyPairSync("ed25519");
    const pubPem = publicKey.export({ type: "spki", format: "pem" }).toString();
    const privPem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();

    let nowMs = 1_764_547_200_000;
    const db = new OptimizationDatabase(":memory:");
    db.migrate();

    const controlPlane = new ServiceIdentityControlPlane({ nowMs: () => nowMs });
    controlPlane.registerServiceIdentity("tenant_a", "svc_openbot");
    controlPlane.allowAgent("tenant_a", "agent_allowed");

    const telemetry = new TelemetryIngestionService(db, {
      idempotencyTtlMs: 60_000,
      nowMs: () => nowMs,
    });
    const datasets = new DatasetManagementService(db);

    const server = createOptimizationHttpServer({
      jwtConfig: {
        expectedIssuer: "https://issuer.test",
        expectedAudience: "ai-optimization",
        publicKeysByKid: { k1: pubPem },
      },
      telemetry,
      datasets,
      controlPlane,
      maxBodyBytes: 2048,
      rateLimit: {
        tenantPerMinute: 10,
        serviceIdentityPerMinute: 10,
        retryAfterSeconds: 30,
        nowMs: () => nowMs,
      },
    });
    servers.push(server);

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
    const { port } = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${port}`;

    const token = signJwt(privPem, "k1", {
      iss: "https://issuer.test",
      aud: "ai-optimization",
      sub: "svc_openbot",
      tenantId: "tenant_a",
      principalType: "service",
      roles: ["service"],
      exp: Math.floor(Date.now() / 1000) + 300,
    });

    const postEvent = (body: unknown) =>
      fetch(`${baseUrl}/v1/telemetry/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

    // 1. Valid request -> 202
    const okRes = await postEvent(makeEvent());
    expect(okRes.status).toBe(202);
    expect(await okRes.json()).toEqual({ status: "accepted", duplicate: false });

    // 2. Same idempotencyKey + different payload within TTL -> 409 idempotency_conflict
    const conflictRes = await postEvent(makeEvent({ payload: { status: "mutated" } }));
    expect(conflictRes.status).toBe(409);

    // 3. Unknown envelope field -> 400 unknown_fields
    const unknownRes = await postEvent({ ...makeEvent({ idempotencyKey: "idem_unk" }), unexpectedField: 1 });
    expect(unknownRes.status).toBe(400);
    expect(await unknownRes.json()).toMatchObject({ status: "rejected", code: "unknown_fields" });

    // 4. Client claims redaction.applied=true but payload still contains Bearer secret -> 400 unredacted_payload
    const secretRes = await postEvent(
      makeEvent({
        idempotencyKey: "idem_sec",
        payload: { authHeader: "Bearer super_secret_token_value" },
      }),
    );
    expect(secretRes.status).toBe(400);
    expect(await secretRes.json()).toMatchObject({ status: "rejected", code: "unredacted_payload" });

    // 5. Payload > 2048 bytes -> 413
    const largeRes = await postEvent(
      makeEvent({
        idempotencyKey: "idem_big",
        payload: { blob: "x".repeat(3000) },
      }),
    );
    expect(largeRes.status).toBe(413);

    // 6. Agent not allowlisted -> 403
    const unallowedAgentRes = await postEvent(
      makeEvent({
        idempotencyKey: "idem_agent",
        traceContext: { traceId: "0123456789abcdef0123456789abcdef", runId: "run_2", agentId: "rogue_agent" },
      }),
    );
    expect(unallowedAgentRes.status).toBe(403);

    // 7. Authority unavailable -> 503 fail-closed
    controlPlane.setAuthorityAvailable(false);
    const unavailableRes = await postEvent(makeEvent({ idempotencyKey: "idem_503" }));
    expect(unavailableRes.status).toBe(503);
    controlPlane.setAuthorityAvailable(true);

    // 8. Revoke service identity -> 403 for new events, previously accepted event remains in DB
    controlPlane.revokeServiceIdentity("tenant_a", "svc_openbot");
    const revokedRes = await postEvent(makeEvent({ idempotencyKey: "idem_rev" }));
    expect(revokedRes.status).toBe(403);
    expect(telemetry.listForTenant({ subjectId: "svc_openbot", tenantId: "tenant_a", roles: ["service"] })).toHaveLength(1);

    // 9. Re-register and exceed rate limit (10/min; we already made 8 calls, 3 more hits 429)
    controlPlane.registerServiceIdentity("tenant_a", "svc_openbot");
    await postEvent(makeEvent({ idempotencyKey: "idem_r9" }));
    await postEvent(makeEvent({ idempotencyKey: "idem_r10" }));
    const rateLimitedRes = await postEvent(makeEvent({ idempotencyKey: "idem_r11" }));
    expect(rateLimitedRes.status).toBe(429);
    expect(rateLimitedRes.headers.get("Retry-After")).toBe("30");
  });

  it("keeps static bootstrap control plane valid beyond 60s while failing closed when explicit cacheTtlMs expires", () => {
    let nowMs = 1_764_547_200_000;
    const staticCp = new ServiceIdentityControlPlane({ nowMs: () => nowMs });
    staticCp.registerServiceIdentity("tenant_a", "svc_openbot");
    staticCp.allowAgent("tenant_a", "agent_allowed");

    // Advance 5 minutes: static bootstrap must NOT expire to 503
    nowMs += 300_000;
    expect(() =>
      staticCp.assertAuthorized({
        tenantId: "tenant_a",
        serviceIdentity: "svc_openbot",
        principalType: "service",
        agentId: "agent_allowed",
      }),
    ).not.toThrow();

    // Explicit TTL mode fails closed with 503 once stale and recovers after sync refresh
    const dynamicCp = new ServiceIdentityControlPlane({ cacheTtlMs: 60_000, nowMs: () => nowMs });
    dynamicCp.registerServiceIdentity("tenant_a", "svc_openbot");
    nowMs += 61_000;
    expect(() =>
      dynamicCp.assertAuthorized({
        tenantId: "tenant_a",
        serviceIdentity: "svc_openbot",
        principalType: "service",
      }),
    ).toThrow(/unavailable or cache is stale/);

    dynamicCp.setAuthorityAvailable(true);
    expect(() =>
      dynamicCp.assertAuthorized({
        tenantId: "tenant_a",
        serviceIdentity: "svc_openbot",
        principalType: "service",
      }),
    ).not.toThrow();
  });
});
