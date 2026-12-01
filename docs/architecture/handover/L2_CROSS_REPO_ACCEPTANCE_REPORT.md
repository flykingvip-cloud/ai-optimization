# L2_CROSS_REPO_ACCEPTANCE_REPORT.md

> **阶段 4 L2 跨仓联调验收归档报告**  
> **测试日期**：2026-12-01 14:42 CST（Asia/Shanghai）  
> **双仓基线**：  
> - `ai-optimization` `main`：`bf52a655df2b7ba840c45a26e6b132fa9524b4aa`（GitHub Actions CI Run `46589818335`：`completed / success`）  
> - `openbot-vp` `main`：`683ab82c9329cfc0e767e769233d770c00348e52`（Merge PR #440）  
> - `knowledge-sdk` `main`：`d679b5d0091c9fbf4510b0b6b5f594617f329fd0`

---

## 1. L2 跨仓联调实测结果

测试采用真实 `openbot-vp` 出站适配器（`src/telemetry-adapter/` + `src/executor-evidence/model-call-evidence.ts`）与真实 `ai-optimization` HTTP 入库服务（`services/http-api/src/server.ts` + `control-plane.ts` + `telemetry-ingestion` + SQLite `OptimizationDatabase`），使用非生产测试 EdDSA JWT 签名验证。

| 矩阵编号 | 场景 | 结果 | 实测证据摘要 |
| --- | --- | --- | --- |
| L2-01 | 有效 Service Identity | **PASS** | 合法 EdDSA Service JWT + 注册绑定与 allowlist，HTTP `202` 入库 |
| L2-02 | 无效或过期 Identity | **PASS** | 过期 JWT 返回 `401`，不入库，适配器记入 `permanentRejectCount` |
| L2-03 | Agent allowlist 命中与拒绝 | **PASS** | 未在 allowlist 中的 `rogue_agent` 返回 `403`，不入库 |
| L2-04 | Tenant 越权拒绝 | **PASS** | 跨租户 Token 返回 `403 tenant_mismatch`，不串桶 |
| L2-05 | W3C Trace Context 传递 | **PASS** | 入库 `traceContext.traceId` 完整保留输入 `traceparent` |
| L2-06 | Version Snapshot / 真实证据对象 | **PASS** | 真实 `beginModelCall` / `finishModelCall` 触发 `runtime.model.called` |
| L2-07 | Telemetry 异步投递 | **PASS** | `enqueueRunLifecycle` / `finishModelCall` 旁路非阻塞，后台 `flush()` 投递 |
| L2-08 | 对端不可用不阻塞主链 | **PASS** | 对端不可达时 `exportErrorCount = 1`、事件保留于本地 WAL（`queuedCount = 1`），不抛出异常 |
| L2-09 | WAL 恢复与幂等去重 | **PASS** | 结合 `openbot-vp` `adapter.test.ts` 子进程 `SIGKILL` 恢复实测及 `ai-optimization` `g01-g03-hardening.test.ts` 409 冲突测试通过 |
| L2-10 | Personal / Enterprise 隔离 | **PASS** | `personal` scope 在 OpenBot 出站侧直接过滤，不进入企业入库 |
| L2-11 | Knowledge SDK ACL 联动（三仓） | **PASS** | 调用真实 `knowledge-sdk` `DefaultPolicyEngine`（`tenant_mismatch` / `space_boundary_denied` / `document_acl_denied` 均拒；企业 KB 放行），拒绝/个人路径不泄漏原文至遥测（`skippedPersonalCount = 1`，`storedCount = 1`） |
| L2-12 | TaskOutcome 唯一结果权威 | **PASS** | 结合 `openbot-vp` `result-service.test.ts`（12/12）与单向摘要上报验证 |
| L2-13 | Evolution Control 绑定 `experimentId` | **PASS** | 显式传递 `evolutionBoundExperimentId` 正常入库，无常量回填 |
| L2-14 | 身份/Agent 撤销与历史保留 | **PASS** | `controlPlane.revokeAgent` 后新事件拒绝 `403`，已入库历史事件保持保留 |

### 尚未纳入本轮跨仓自动实测的边界项
- **L3（非生产真实 IdP 联调）**：待真实测试 IdP 与测试租户窗口开启后执行。

---

## 2. G-06：`openbot-vp` 本地替代 CI Gate 验收结论（`scripts/ci-local-merge-gate.sh`）

- 鉴于 `openbot-vp` GitHub-hosted Runner 出现 `runner_id=0` / 空步骤故障（Run `46441071764`），按 `.github/workflows/ci-gate.yml` 规定的官方替代路径，在干净工作树（基于最新 `origin/main`）执行 `scripts/ci-local-merge-gate.sh` 及 `delivery guard` 全套检查：
  - **发现并修复**：首轮 `tsgo` 增量诊断检出 `src/telemetry-adapter/adapter.test.ts` 中 4 处枚举字面量类型偏差（`"primary"` → `"turn"`，`"succeeded"` → `"completed"`），已通过 [PR #442](https://github.com/flykingvip-cloud/openbot-vp/pull/442) 修复并合入 `main`。
  - **复验结果（`5aff080cd -> 740c66bc1`）**：
    - `tsgo` 增量诊断：`baseline=159 -> candidate=155`（**`new=0`**，消除了全部 4 处新增错误）；
    - `oxlint` 增量诊断：`baseline=79 -> candidate=79`（**`new=0`**）；
    - `ci-diagnostic-delta` & `check-knowledge-universe-page-tabs` 单测：**2 文件、26/26 通过**；
    - `Knowledge Universe page-tab integrity` 与 `check:host-env-policy:swift`：**通过**；
    - `oxfmt --check`（18,649 文件）：PR #440 / #442 改动文件 **0 格式问题**（仅 10 个既有 `.kiro/`、`docs/` 文档文件存在存量格式偏差）；
    - `delivery` 单测（`scripts/delivery`）：**12 文件、160/160 通过**；
    - `delivery:release-record:check`：**通过**（`ledger↔doc consistent for open seq 165`）；`delivery:ledger:audit` 仅因本地浅克隆（`shallow repository`）报既有历史图截断提示；
    - Telemetry / TaskOutcome / ModelCall 回归测试：**3 文件、33/33 通过**。

---

## 3. 阶段 5 准入结论

- 阶段 0–4（含 14 项 L2 三仓验收及 `openbot-vp` 官方本地替代 CI Gate 验收）已全部闭环。
- `PRODUCTION_GATE` 仍保持 **`CLOSED`**，待 L3 非生产真实 IdP 联调及生产值班路径就绪后由 Owner 评估开启。
