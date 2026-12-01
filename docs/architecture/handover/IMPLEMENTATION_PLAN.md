# IMPLEMENTATION_PLAN.md（正式签批版）

> **签批状态：** `APPROVED (Proxy Owner Sign-off)`  
> **签批授权来源：** 用户/Owner 明确授权代理进行残余决策（E1 / E2 / E4）与最终 Implementation Plan 签批（2026-12-01 14:19 CST）。  
> **前置已批准项：** D-01–D-07 原则（`OWNER_DECISION_RECORD.md`）、E3（PR #4 选 B，自建 OpenBot 默认关闭本地 WAL）、PR #5–#12 合入与 OpenBot Telemetry Adapter 启动。  
> **生产准入状态：** `PRODUCTION_GATE = CLOSED`（需在全量 L2/L3 跨仓验收、OpenBot 分支合入与 CI Gate 闭环后另行开启）。

---

## 1. E1–E4 正式签批决议

### E1：API 数值与契约细则（`APPROVED`）
- **HTTP 请求体上限**：`64 KiB`（65,536 字节，可配置）；超限返回 `413 payload_too_large`，禁止静默截断。
- **双维速率限制**：按 `tenantId`（默认 600 req/min，可配置）与 `serviceIdentity`（默认 120 req/min，可配置）执行滑动窗口限流；超限返回 `429 rate_limit_exceeded` 与 `Retry-After`（默认 `60` 秒）。
- **未知信封字段**：严格拒绝，返回 `400 unknown_fields`。
- **服务端红化校验**：不信任客户端 `redaction.applied`；服务端独立扫描 `payload` 与 `traceContext`，检出未脱敏密钥或 PII 一律拒绝为 `400 unredacted_payload`。
- **幂等语义与 TTL**：幂等键保留期默认 `24h`（86,400,000 ms，可配置）。TTL 内同键同规范化载荷返回 `202 duplicate: true`；同键不同载荷返回 `409 idempotency_conflict`；过期后允许重入。

### E2：Service Identity 控制面责任与撤销语义（`APPROVED`）
- **签发主体与系统**：由 OpenBot / AI Optimization 平台 IAM / OIDC 签发器签发（非生产阶段使用受控测试 IdP / JWKS）。
- **责任角色**：密钥持有/轮换/紧急撤销及 Agent allowlist 创建/更新/审核/撤销责任归属 **Platform Security & Architecture Owner** 角色（禁止在文档中编造未授权个人姓名）。
- **Allowlist 缓存 TTL 与撤销传播**：缓存 TTL 默认 `60s`（可配置）；采用**同步控制面校验 + TTL 有界 fail-closed**（`ServiceIdentityControlPlane`）。权威不可用或缓存过期时返回 `503 service_identity_authority_unavailable`；撤销后新事件拒绝 `403`，已入库历史事件保留不删除。

### E3：PR #4 WAL 处置（`APPROVED` — 选项 B）
- 不合并 PR #4；在 OpenBot 侧自建默认关闭、异步非阻塞、本地有界原子 WAL（`openbot/src/telemetry-adapter/wal.ts`）。

### E4：跨仓验收最小集与分层（`APPROVED`）
- **L2 核心集（必测）**：场景 1、2、3、4、5、6、7、8、9、10、12、14（使用非生产测试 JWT/JWKS + 真实 OpenBot 出站链路 + 真实 `ai-optimization` HTTP 入库与 SQLite）。
- **有条件纳入**：场景 11（Knowledge SDK ACL）与场景 13（Evolution Control 绑定 `experimentId`）。
- **L3 真实 IdP**：在非生产真实 IdP 接入窗口另行执行，不作为阶段 1–3 阻塞条件，但作为 `PRODUCTION_GATE` 开启前提。

---

## 2. 阶段执行与当前完成度

| 阶段 | 内容 | 当前状态 |
| --- | --- | --- |
| 0 | D-01–D-07 原则 + E1–E4 残余决策 + 最终 Plan 签批 | **已完成（`APPROVED`）** |
| 1 | `ai-optimization` API 契约与入口硬化（413 / 429 / 未知字段 / 服务端红化 / 409 幂等 TTL） | **已完成并验证**（`g01-g03-hardening.test.ts` + `tsc --noEmit` 0 错误） |
| 2 | `ai-optimization` Service Identity 控制面（绑定 / allowlist / 撤销 / 503 fail-closed） | **已完成并验证**（`control-plane.ts` + `g01-g03-hardening.test.ts`） |
| 3 | OpenBot 出站适配器与本地原子 WAL（默认关闭、Enterprise-only、SIGKILL 恢复、Evolution `experimentId`） | **核心实现与 33 用例已通过**；待随 `.loom/registry.yaml` 落地流合入分支 |
| 4 | 跨仓 L2 联调与 CI Gate 闭环 | **核心 L2 链路已实测通过**（`L2_CROSS_REPO_PASS`）；待 OpenBot 合入后补齐 14 项全量回归与 CI Gate 排障 |
| 5 | 生产准入（`PRODUCTION_GATE`） | **保持 `CLOSED`**（待全量 L2/L3 与 CI Gate 闭环后开启） |
