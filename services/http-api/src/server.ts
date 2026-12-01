import http from "node:http";
import { AuthError, verifyJwtAuth, type JwtVerifierConfig } from "../../../packages/shared-contracts/src/auth.js";
import type { AuthContext, TelemetryEvent } from "../../../packages/shared-contracts/src/index.js";
import type { OidcJwksClient } from "../../../packages/shared-contracts/src/oidc-jwks.js";
import type { ArtifactRegistryService } from "../../artifact-registry/src/index.js";
import { DatasetGovernanceError, type DatasetManagementService } from "../../dataset-management/src/index.js";
import type { EvaluationEngineService, EvalTargetInput } from "../../evaluation-engine/src/index.js";
import type { TelemetryIngestionService } from "../../telemetry-ingestion/src/index.js";
import { ServiceIdentityControlPlaneError, type ServiceIdentityControlPlane } from "./control-plane.js";

export interface HttpRateLimitConfig {
  readonly tenantPerMinute?: number;
  readonly serviceIdentityPerMinute?: number;
  readonly retryAfterSeconds?: number;
  readonly nowMs?: () => number;
}

export interface HttpApiDeps {
  readonly jwtConfig?: JwtVerifierConfig;
  readonly oidcClient?: OidcJwksClient;
  readonly telemetry: TelemetryIngestionService;
  readonly datasets: DatasetManagementService;
  readonly evaluations?: EvaluationEngineService;
  readonly artifacts?: ArtifactRegistryService;
  readonly controlPlane?: ServiceIdentityControlPlane;
  readonly maxBodyBytes?: number;
  readonly rateLimit?: HttpRateLimitConfig;
}

class HttpPayloadTooLargeError extends Error {
  constructor(public readonly maxBodyBytes: number) {
    super(`Request body exceeds ${maxBodyBytes} bytes`);
  }
}

class HttpInvalidJsonError extends Error {
  constructor() {
    super("Invalid JSON request body");
  }
}

class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly nowMs: () => number;

  constructor(nowMs?: () => number) {
    this.nowMs = nowMs ?? (() => Date.now());
  }

  consume(key: string, limit: number): boolean {
    const now = this.nowMs();
    const cutoff = now - 60_000;
    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);
    if (recent.length >= limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }
}

async function readJsonBody(req: http.IncomingMessage, maxBodyBytes: number): Promise<unknown> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBodyBytes) {
      throw new HttpPayloadTooLargeError(maxBodyBytes);
    }
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  if (!text) {
    return {};
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpInvalidJsonError();
  }
}

function sendJson(
  res: http.ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): void {
  res.writeHead(status, { "Content-Type": "application/json", ...headers });
  res.end(JSON.stringify(body));
}

async function authenticate(
  req: http.IncomingMessage,
  deps: HttpApiDeps,
): Promise<AuthContext & { readonly principalType: "user" | "service" }> {
  if (deps.oidcClient) {
    return deps.oidcClient.verifyAuthorization(req.headers.authorization, {
      disallowServiceImpersonation: true,
    });
  }
  if (deps.jwtConfig) {
    return verifyJwtAuth(req.headers.authorization, deps.jwtConfig, {
      disallowServiceImpersonation: true,
    });
  }
  throw new AuthError("missing_token", "No auth verifier configured");
}

export function createOptimizationHttpServer(deps: HttpApiDeps): http.Server {
  const maxBodyBytes = deps.maxBodyBytes ?? 65_536;
  const limiter = deps.rateLimit ? new SlidingWindowRateLimiter(deps.rateLimit.nowMs) : undefined;
  const retryAfterSeconds = deps.rateLimit?.retryAfterSeconds ?? 60;

  return http.createServer(async (req, res) => {
    try {
      const url = req.url ?? "/";
      if (req.method === "GET" && url === "/healthz") {
        sendJson(res, 200, { status: "ok", service: "ai-optimization" });
        return;
      }

      const auth = await authenticate(req, deps);

      if (limiter && deps.rateLimit) {
        if (deps.rateLimit.tenantPerMinute !== undefined && !limiter.consume(`tenant:${auth.tenantId}`, deps.rateLimit.tenantPerMinute)) {
          sendJson(
            res,
            429,
            { error: "rate_limit_exceeded", dimension: "tenant", retryAfterSeconds },
            { "Retry-After": String(retryAfterSeconds) },
          );
          return;
        }
        if (
          deps.rateLimit.serviceIdentityPerMinute !== undefined &&
          !limiter.consume(`service:${auth.tenantId}:${auth.subjectId}`, deps.rateLimit.serviceIdentityPerMinute)
        ) {
          sendJson(
            res,
            429,
            { error: "rate_limit_exceeded", dimension: "service_identity", retryAfterSeconds },
            { "Retry-After": String(retryAfterSeconds) },
          );
          return;
        }
      }

      if (req.method === "POST" && url === "/v1/telemetry/events") {
        const body = (await readJsonBody(req, maxBodyBytes)) as TelemetryEvent;
        if (deps.controlPlane) {
          deps.controlPlane.assertAuthorized({
            tenantId: auth.tenantId,
            serviceIdentity: auth.subjectId,
            principalType: auth.principalType,
            agentId: body?.traceContext?.agentId,
          });
        }
        const result = deps.telemetry.ingest(auth, body);
        if (result.status === "rejected") {
          const status =
            result.code === "tenant_mismatch" ? 403 : result.code === "idempotency_conflict" ? 409 : 400;
          sendJson(res, status, result);
          return;
        }
        sendJson(res, 202, result);
        return;
      }

      if (req.method === "GET" && url === "/v1/telemetry/events") {
        if (deps.controlPlane) {
          deps.controlPlane.assertAuthorized({
            tenantId: auth.tenantId,
            serviceIdentity: auth.subjectId,
            principalType: auth.principalType,
          });
        }
        sendJson(res, 200, { events: deps.telemetry.listForTenant(auth) });
        return;
      }

      if (req.method === "POST" && url.startsWith("/v1/datasets/")) {
        const body = (await readJsonBody(req, maxBodyBytes)) as Parameters<DatasetManagementService["publishVersion"]>[1];
        const published = deps.datasets.publishVersion(auth, body);
        sendJson(res, 201, published);
        return;
      }

      if (req.method === "POST" && url === "/v1/evaluations/rules" && deps.evaluations) {
        const body = (await readJsonBody(req, maxBodyBytes)) as EvalTargetInput;
        const result = deps.evaluations.evaluateByRules(auth, body);
        sendJson(res, 201, result);
        return;
      }

      if (req.method === "GET" && url.startsWith("/v1/artifacts/") && url.endsWith("/bundle") && deps.artifacts) {
        const artifactId = url.slice("/v1/artifacts/".length, -"/bundle".length);
        const artifact = deps.artifacts.getArtifact(auth, artifactId);
        if (!artifact) {
          sendJson(res, 404, { error: "not_found" });
          return;
        }
        if (artifact.revocationStatus === "revoked") {
          sendJson(res, 410, { error: "revoked", artifact });
          return;
        }
        sendJson(res, 200, artifact);
        return;
      }

      if (req.method === "POST" && url.startsWith("/v1/artifacts/") && url.endsWith("/revocations") && deps.artifacts) {
        const artifactId = url.slice("/v1/artifacts/".length, -"/revocations".length);
        const revoked = deps.artifacts.revokeArtifact(auth, artifactId);
        if (!revoked) {
          sendJson(res, 404, { error: "not_found" });
          return;
        }
        sendJson(res, 200, revoked);
        return;
      }

      sendJson(res, 404, { error: "not_found" });
    } catch (err) {
      if (err instanceof ServiceIdentityControlPlaneError) {
        sendJson(res, err.statusCode, { error: err.code, message: err.message });
        return;
      }
      if (err instanceof HttpPayloadTooLargeError) {
        sendJson(res, 413, { error: "payload_too_large", maxBodyBytes: err.maxBodyBytes });
        return;
      }
      if (err instanceof HttpInvalidJsonError) {
        sendJson(res, 400, { error: "invalid_json", message: err.message });
        return;
      }
      if (err instanceof AuthError) {
        const status =
          err.code === "missing_token" ||
          err.code === "token_expired" ||
          err.code === "invalid_signature" ||
          err.code === "token_not_active" ||
          err.code === "malformed_token"
            ? 401
            : 403;
        sendJson(res, status, { error: err.code, message: err.message });
        return;
      }
      if (err instanceof DatasetGovernanceError) {
        const status = err.code === "tenant_mismatch" ? 403 : err.code === "version_immutable" ? 409 : 400;
        sendJson(res, status, { error: err.code, message: err.message });
        return;
      }
      sendJson(res, 500, { error: "internal_error" });
    }
  });
}
