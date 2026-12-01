export class ServiceIdentityControlPlaneError extends Error {
  constructor(
    public readonly statusCode: 403 | 503,
    public readonly code:
      | "service_identity_authority_unavailable"
      | "service_identity_not_registered"
      | "service_identity_revoked"
      | "agent_not_allowlisted"
      | "agent_revoked",
    message: string,
  ) {
    super(message);
  }
}

export interface ServiceIdentityBinding {
  readonly tenantId: string;
  readonly serviceIdentity: string;
  readonly active: boolean;
  readonly updatedAtMs: number;
}

export interface AgentAllowlistEntry {
  readonly tenantId: string;
  readonly agentId: string;
  readonly active: boolean;
  readonly updatedAtMs: number;
}

export interface ServiceIdentityControlPlaneOptions {
  readonly cacheTtlMs?: number;
  readonly nowMs?: () => number;
}

export class ServiceIdentityControlPlane {
  private readonly serviceBindings = new Map<string, ServiceIdentityBinding>();
  private readonly agentAllowlist = new Map<string, AgentAllowlistEntry>();
  private authorityAvailable = true;
  private lastSyncAtMs: number;
  private readonly cacheTtlMs: number | undefined;
  private readonly nowMs: () => number;

  constructor(options: ServiceIdentityControlPlaneOptions = {}) {
    this.nowMs = options.nowMs ?? (() => Date.now());
    this.cacheTtlMs = options.cacheTtlMs;
    this.lastSyncAtMs = this.nowMs();
  }

  setAuthorityAvailable(available: boolean): void {
    this.authorityAvailable = available;
    if (available) {
      this.lastSyncAtMs = this.nowMs();
    }
  }

  registerServiceIdentity(tenantId: string, serviceIdentity: string): void {
    const key = `${tenantId}::${serviceIdentity}`;
    this.serviceBindings.set(key, {
      tenantId,
      serviceIdentity,
      active: true,
      updatedAtMs: this.nowMs(),
    });
  }

  revokeServiceIdentity(tenantId: string, serviceIdentity: string): void {
    const key = `${tenantId}::${serviceIdentity}`;
    this.serviceBindings.set(key, {
      tenantId,
      serviceIdentity,
      active: false,
      updatedAtMs: this.nowMs(),
    });
  }

  allowAgent(tenantId: string, agentId: string): void {
    const key = `${tenantId}::${agentId}`;
    this.agentAllowlist.set(key, {
      tenantId,
      agentId,
      active: true,
      updatedAtMs: this.nowMs(),
    });
  }

  revokeAgent(tenantId: string, agentId: string): void {
    const key = `${tenantId}::${agentId}`;
    this.agentAllowlist.set(key, {
      tenantId,
      agentId,
      active: false,
      updatedAtMs: this.nowMs(),
    });
  }

  assertAuthorized(params: {
    readonly tenantId: string;
    readonly serviceIdentity: string;
    readonly principalType: "user" | "service";
    readonly agentId?: string | undefined;
  }): void {
    const now = this.nowMs();
    const cacheStale =
      this.cacheTtlMs !== undefined && now - this.lastSyncAtMs > this.cacheTtlMs;

    if (!this.authorityAvailable || cacheStale) {
      throw new ServiceIdentityControlPlaneError(
        503,
        "service_identity_authority_unavailable",
        "Service identity authority is unavailable or cache is stale; failing closed",
      );
    }

    if (params.principalType === "service") {
      const binding = this.serviceBindings.get(`${params.tenantId}::${params.serviceIdentity}`);
      if (!binding) {
        throw new ServiceIdentityControlPlaneError(
          403,
          "service_identity_not_registered",
          `Service identity ${params.serviceIdentity} is not bound to tenant ${params.tenantId}`,
        );
      }
      if (!binding.active) {
        throw new ServiceIdentityControlPlaneError(
          403,
          "service_identity_revoked",
          `Service identity ${params.serviceIdentity} has been revoked`,
        );
      }
    }

    if (params.agentId) {
      const entry = this.agentAllowlist.get(`${params.tenantId}::${params.agentId}`);
      if (!entry) {
        throw new ServiceIdentityControlPlaneError(
          403,
          "agent_not_allowlisted",
          `Agent ${params.agentId} is not in allowlist for tenant ${params.tenantId}`,
        );
      }
      if (!entry.active) {
        throw new ServiceIdentityControlPlaneError(
          403,
          "agent_revoked",
          `Agent ${params.agentId} has been revoked for tenant ${params.tenantId}`,
        );
      }
    }
  }
}
