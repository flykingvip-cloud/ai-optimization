import fs from "node:fs";
import path from "node:path";
import type { JwtVerifierConfig } from "../../../packages/shared-contracts/src/auth.js";
import { OptimizationDatabase } from "../../../packages/shared-contracts/src/db.js";
import { OidcJwksClient } from "../../../packages/shared-contracts/src/oidc-jwks.js";
import { ArtifactRegistryService } from "../../artifact-registry/src/index.js";
import { DatasetManagementService } from "../../dataset-management/src/index.js";
import { EvaluationEngineService } from "../../evaluation-engine/src/index.js";
import { TelemetryIngestionService } from "../../telemetry-ingestion/src/index.js";
import { ServiceIdentityControlPlane } from "./control-plane.js";
import { createOptimizationHttpServer } from "./server.js";

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const port = parsePositiveInt(process.env.PORT, 8090);
const host = process.env.HOST?.trim() || "0.0.0.0";
const dbPath = process.env.AI_OPT_DB_PATH?.trim() || "/data/ai-optimization.sqlite";

if (dbPath !== ":memory:") {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

const db = new OptimizationDatabase(dbPath);
db.migrate();

const idempotencyTtlMs = parsePositiveInt(process.env.AI_OPT_IDEMPOTENCY_TTL_MS, 86_400_000);
const maxBodyBytes = parsePositiveInt(process.env.AI_OPT_MAX_BODY_BYTES, 65_536);
const tenantPerMinute = parsePositiveInt(process.env.AI_OPT_RATE_LIMIT_TENANT_PER_MIN, 600);
const serviceIdentityPerMinute = parsePositiveInt(process.env.AI_OPT_RATE_LIMIT_SERVICE_PER_MIN, 120);

const telemetry = new TelemetryIngestionService(db, { idempotencyTtlMs });
const datasets = new DatasetManagementService(db);
const evaluations = new EvaluationEngineService(db);
const artifacts = new ArtifactRegistryService(db);

let controlPlane: ServiceIdentityControlPlane | undefined;
if (process.env.AI_OPT_CONTROL_PLANE_BOOTSTRAP_JSON) {
  const bootstrap = JSON.parse(process.env.AI_OPT_CONTROL_PLANE_BOOTSTRAP_JSON) as {
    serviceIdentities?: Array<{ tenantId: string; serviceIdentity: string }>;
    agents?: Array<{ tenantId: string; agentId: string }>;
  };
  const explicitCacheTtlMs = process.env.AI_OPT_ALLOWLIST_CACHE_TTL_MS?.trim()
    ? parsePositiveInt(process.env.AI_OPT_ALLOWLIST_CACHE_TTL_MS, 0)
    : 0;
  controlPlane = new ServiceIdentityControlPlane(
    explicitCacheTtlMs > 0 ? { cacheTtlMs: explicitCacheTtlMs } : {},
  );
  for (const s of bootstrap.serviceIdentities ?? []) {
    controlPlane.registerServiceIdentity(s.tenantId, s.serviceIdentity);
  }
  for (const a of bootstrap.agents ?? []) {
    controlPlane.allowAgent(a.tenantId, a.agentId);
  }
}

const expectedIssuer = process.env.AI_OPT_JWT_ISSUER?.trim() || "https://openbot.local";
const expectedAudience = process.env.AI_OPT_JWT_AUDIENCE?.trim() || "ai-optimization";

let oidcClient: OidcJwksClient | undefined;
let jwtConfig: JwtVerifierConfig | undefined;

if (process.env.AI_OPT_OIDC_ISSUER?.trim()) {
  const allowedJwksHosts = (process.env.AI_OPT_OIDC_ALLOWED_HOSTS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  oidcClient = new OidcJwksClient({
    issuerUrl: process.env.AI_OPT_OIDC_ISSUER.trim(),
    expectedAudience,
    ...(allowedJwksHosts.length > 0 ? { allowedJwksHosts } : {}),
  });
} else {
  const publicKeysByKid = process.env.AI_OPT_JWT_PUBLIC_KEYS_JSON
    ? (JSON.parse(process.env.AI_OPT_JWT_PUBLIC_KEYS_JSON) as Record<string, string>)
    : undefined;
  const hmacSecret = process.env.AI_OPT_JWT_HMAC_SECRET?.trim() || undefined;
  if (publicKeysByKid || hmacSecret) {
    jwtConfig = {
      expectedIssuer,
      expectedAudience,
      ...(publicKeysByKid ? { publicKeysByKid } : {}),
      ...(hmacSecret ? { hmacSecret } : {}),
    };
  }
}

const server = createOptimizationHttpServer({
  ...(oidcClient ? { oidcClient } : {}),
  ...(jwtConfig ? { jwtConfig } : {}),
  ...(controlPlane ? { controlPlane } : {}),
  telemetry,
  datasets,
  evaluations,
  artifacts,
  maxBodyBytes,
  rateLimit: {
    tenantPerMinute,
    serviceIdentityPerMinute,
    retryAfterSeconds: 60,
  },
});

server.listen(port, host, () => {
  console.log(
    JSON.stringify({
      event: "ai_optimization_http_started",
      host,
      port,
      dbPath,
      authMode: oidcClient ? "oidc_jwks" : jwtConfig ? "jwt_static" : "fail_closed_unconfigured",
      controlPlaneEnabled: Boolean(controlPlane),
    }),
  );
});

function shutdown(signal: string): void {
  console.log(JSON.stringify({ event: "ai_optimization_http_stopping", signal }));
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
