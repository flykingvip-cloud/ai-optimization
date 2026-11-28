# G-01 至 G-06 证据关闭矩阵（计划）

> 工作包 F。核验窗口：2026-11-28 23:55 CST 至 2026-11-29 00:05 CST（Asia/Shanghai）。  
> **本文件是计划与清单，不是已完成测试，不是缺口已关闭。**  
> 第 6 栏「测试结果原始证据」与第 7 栏「独立审查结论」本阶段一律留空（—），不得填写通过。  
> 未经单独授权，不得执行测试或故障注入。不得把文档计划标记为已关闭。  
> 不得编造责任人姓名；责任写角色或仓库。

仓库基线（本轮复核）：

- `ai-optimization` `main`：`16b01d99d33b386102bb9b2b248558eb5517e245`（未漂移，`GITHUB_VERIFIED`）
- `openbot-vp` `main`（窗口结束复核）：`5b9a2dfdbd63b530e4413fc4175967974bc92fd1`（Merge PR #381，2026-11-29 00:01:51 CST，`GITHUB_VERIFIED`）。相对上一记录点 `7c5daea35640c9d4b8283d9573b48d89f081bd5e`（Merge PR #379，2026-11-28 23:38:53 CST）超前 6 个提交，含 PR #380（Teams agents-hosting 1.10.2）、PR #382（attachments 测试夹具）、PR #381（POLICY-PRE02 表征测试）。相对 `7c5daea` 的文件变更仅为：`extensions/msteams/package.json`、`extensions/msteams/src/attachments.test.ts`、`pnpm-lock.yaml`、`src/agents/tools/knowledge-source-tool.test.ts`、新增 `src/gateway/knowledge/policy-pre02-caller-auth.test.ts`（`SOURCE_VERIFIED`，只读 `git diff`，未改工作树）。指定身份 / TaskOutcome / 遥测 / Evolution 路径 blob **与 `7c5daea`、`73013587e3a5ccd96a0d0c284f7223199d39ed75` 相同**（`SOURCE_VERIFIED`）：`src/task-outcome/types.ts` `b73bdc4daddf…`、`chat-entry.ts` `05d642475d23…`、`runtime-from-runner.ts` `af95fce4069a…`、`src/executor-evidence/model-call-evidence.ts` `671c81e728b1…`、`src/conversations/projection.ts` `b9707cd6e181…`、`src/routing/session-key.ts` `5a24c63c3a4f…`、`src/gateway/agent-growth/evolution-task-outcomes.ts` `62abdb3bedcf…`、`src/gateway/evolution-control/task-outcome-binding.ts` `4ff295ea17fa…`、`packages/evolution-core/src/completion-ledger.ts` `07737ef5d0fd…`
- `knowledge-sdk` `main`：上一包为 `b953c9922cc1096e0e88455dab6746c01a9d27f9`（本矩阵边界）；本轮未把它作为写入目标，引用仍以该边界为准
- 未合并 PR #4：`8324aa2441145bb1c685df5c8e65694277398f84`

---

## G-01 Service Identity 签发、绑定、轮换、撤销及 allowlist

| # | 项 | 内容 |
| --- | --- | --- |
| 1 | 仓库与 SHA | `ai-optimization@16b01d9`；OpenBot 身份路径 `@5b9a2df`（blob 与 `7c5daea` / `73013587` 相同） |
| 2 | 路径与实现事实 | `packages/shared-contracts/src/auth.ts`、`oidc-jwks.ts`；`services/http-api/src/server.ts`；`services/telemetry-ingestion/src/index.ts`。仅有验签，无生产签发/allowlist/撤销控制面，无 503 依赖分支，无生产 env 装配。OpenBot：`chat-entry.ts` anonymous 回退、`runtime-from-runner.ts` runner、`session-key.ts` `"main"` 回退；个人 TrustedScope 无 tenantId（`SOURCE_VERIFIED`） |
| 3 | 测试环境与依赖 | 非生产测试签发器（待 E2-1 指定后才能定义真实系统名）；不得使用生产 IdP 或生产 Tenant；多实例接收环境（用于撤销方案） |
| 4 | 场景 | 正例：有效服务身份+名单内 agent+匹配 tenant。负例：过期/错签/名单外/`anonymous`/`runner`/`"main"` 回退/虚构 tenant。故障：权威不可用、缓存不可用、分区（随撤销方案 A/B） |
| 5 | 预期与通过标准 | 无效或撤销后新事件不入库；认证失败 fail closed；已接收事件不删除。第 14 项「立即」用语随 E2-10 改写 |
| 6 | 测试结果原始证据 | —（未执行） |
| 7 | 独立审查结论 | —（未关闭） |
| 8 | 未关闭风险与责任 | 控制面缺失、内部身份回退泄漏、撤销语义未选。责任仓：`ai-optimization`（控制面/入库）、`openbot-vp`（出站过滤）；签发/撤销责任人待 Owner 指定（E2） |

**缺口状态：开放。**

---

## G-02 真实运行时版本来源

| # | 项 | 内容 |
| --- | --- | --- |
| 1 | 仓库与 SHA | `openbot-vp@5b9a2df`（相关 blob 未变）；契约字段 `ai-optimization@16b01d9` `packages/shared-contracts/src/index.ts` |
| 2 | 路径与实现事实 | 与上一包相同（blob 未变）：Model Provider/ID、Tool Name 部分 SUPPORTED；Policy/contract 仅当取自该次记录字段；Agent Version、运行时 Prompt Version（不得回填 `rule-v2`）、Model Version、Tool Version、普通 run 的 experimentId 为 **UNVERIFIED**。`traceparent` 上一包在 `73013587` 应用源码无匹配；相关路径 blob 至 `5b9a2df` 未改，本轮未再做全库检索。UNVERIFIED 保持 UNVERIFIED，不得用 latest 或今天的常量回填（`SOURCE_VERIFIED`） |
| 3 | 测试环境与依赖 | 可产生 `ModelCallEvidence` / `toolObservations` / 绑定后 Evolution 记录的非生产 OpenBot runtime |
| 4 | 场景 | 正例：真实证据对象对照出站。负例：latest、`rule-v2`、自报 experimentId、把 `DEFAULT_AGENT_ID` 当 Version。故障：证据部分缺失 |
| 5 | 预期与通过标准 | 纳入字段与该次证据一致；不可证字段省略或标 UNVERIFIED；不得绕过 Evolution 绑定；Trace ID 不作幂等键 |
| 6 | 测试结果原始证据 | —（未执行） |
| 7 | 独立审查结论 | —（未关闭） |
| 8 | 未关闭风险与责任 | 字段清单未签批（R-18 / 决策包）。责任仓：`openbot-vp`（出站构造）、`ai-optimization`（拒绝非法回填）；清单待 Owner |

**缺口状态：开放。UNVERIFIED 字段未关闭为已验证。**

---

## G-03 API 身份、体上限、限流、未知字段、服务端红化

| # | 项 | 内容 |
| --- | --- | --- |
| 1 | 仓库与 SHA | `ai-optimization@16b01d9` |
| 2 | 路径与实现事实 | `server.ts` `readJsonBody` 无上限；无 413/429；GET `/v1/telemetry/events` 已认证但未入 OpenAPI；ingest 信任 `redaction.applied`，不调用 `ContractValidator`；无 TTL、不比较载荷（`SOURCE_VERIFIED`） |
| 3 | 测试环境与依赖 | 非生产 HTTP 入库；测试身份。数字与未知字段策略待 E1 |
| 4 | 场景 | 正例：合规 POST 202。负例：超大体、未知信封字段、仅客户端红化标志、Trace ID 作键、未认证。故障：限流、并发重放、绕过 SDK |
| 5 | 预期与通过标准 | 以签批后的 E1 为准；未批准前不得用 64 KiB 宣称生产契约已生效；禁止静默截断 |
| 6 | 测试结果原始证据 | —（未执行） |
| 7 | 独立审查结论 | —（未关闭） |
| 8 | 未关闭风险与责任 | 入口放大、信任客户端红化、未知字段落库。责任仓：`ai-optimization`；出站遵守上限：`openbot-vp`（实现之后） |

**缺口状态：开放。**

---

## G-04 WAL 崩溃恢复、重复投递、幂等去重、容量与清理

必须区分三条线，不得混淆。

| 线 | SHA | 事实 |
| --- | --- | --- |
| `main` 弱 WAL | `16b01d9` `packages/telemetry-sdk/src/index.ts` | 无锁，可 `shift()` 丢弃；不满足崩溃恢复或 D-07 出站要求；且不在 OpenBot 仓 |
| 未合并 PR #4 | `8324aa2` + `wal-lock.ts` | 更强，但仍为协作式锁、非 Linux fail-closed、at-least-once、无真实断电试验 |
| OpenBot 官方出站 WAL | `5b9a2df` | **不存在实现**（相对 `7c5daea` 仅测试与 Teams 依赖/夹具变更，无出站 WAL 实现文件） |

| # | 项 | 内容 |
| --- | --- | --- |
| 1 | 仓库与 SHA | 见上表 |
| 2 | 路径与实现事实 | 见上表与 PR #12 `PR4_WAL_DISPOSITION_COMPARISON.md`（仍适用，路径 blob 未因 OpenBot 依赖升级而改变） |
| 3 | 测试环境与依赖 | OpenBot 侧真实缓冲文件与进程杀死；入库 UNIQUE。幂等过期模型待 E1-6。不得用 PR #4 测试代替 OpenBot 验收 |
| 4 | 场景 | 正例：默认关闭；打开后异步投递与 TTL 内去重。负例：Trace ID 作键、partial 晋升、无审计淘汰。故障：SIGKILL、对端 5xx、磁盘/锁失败。进程崩溃 ≠ 断电证明 |
| 5 | 预期与通过标准 | 默认关闭；主链不等待网络；at-least-once；未确认事件不得静默丢失；partial 不得晋升 |
| 6 | 测试结果原始证据 | —（未执行） |
| 7 | 独立审查结论 | —（未关闭） |
| 8 | 未关闭风险与责任 | A/B/C 未选；`main` 弱 WAL 被误用；延迟重放与 TTL 方案冲突。责任仓：官方 WAL 在 `openbot-vp`；入库去重在 `ai-optimization`；PR #4 仅对照除非另授权 |

**缺口状态：开放。**

---

## G-05 身份注入、异步隔离、对端故障不阻塞主链

| # | 项 | 内容 |
| --- | --- | --- |
| 1 | 仓库与 SHA | `openbot-vp@5b9a2df`（身份路径 blob 未变）；对端 `ai-optimization@16b01d9` |
| 2 | 路径与实现事实 | 内部可注入 anonymous/runner；官方出站过滤器与默认关闭异步 WAL **仍不存在**。不能把「尚未调用对端」写成已通过隔离验收（`SOURCE_VERIFIED`） |
| 3 | 测试环境与依赖 | 真实非生产主链；可注入对端故障的非生产入库端点；禁止生产流量 |
| 4 | 场景 | 正例：企业范围+测试开关+延迟对端，主链在预算内完成。负例：个人范围、anonymous/runner、默认关闭仍出站。故障：5xx/超时/断连/证书/不可达/429 |
| 5 | 预期与通过标准 | 主链、Readiness、Control Plane 不被同步阻塞；第一期个人不出站；默认关闭；认证失败 fail closed |
| 6 | 测试结果原始证据 | —（未执行） |
| 7 | 独立审查结论 | —（未关闭） |
| 8 | 未关闭风险与责任 | 出站实现若复用内部回退或同步等待对端，将违反 D-01/D-02/D-07。责任仓：`openbot-vp`；对端故障码配合：`ai-optimization` |

**缺口状态：开放。**

---

## G-06 跨仓契约测试与 OpenBot CI Gate 根因

| # | 项 | 内容 |
| --- | --- | --- |
| 1 | 仓库与 SHA | `openbot-vp` 当前 `main` `5b9a2dfdbd63b530e4413fc4175967974bc92fd1`；跨仓契约作业仍不存在于 `ai-optimization` / `openbot-vp` 官方出站路径（`GITHUB_VERIFIED` / `SOURCE_VERIFIED`） |
| 2 | 实现 / CI 事实 | **不得把当前 `main` 称为 CI 已绿。** 上一记录点 `7c5daea` 的 CI Gate [46160964086](https://github.com/flykingvip-cloud/openbot-vp/actions/runs/46160964086) 仍为 **failure**（完成于 2026-11-28 23:46:06 CST）。失败作业 `delivery guard`，步骤 Release ledger audit，摘要 `ledger: 163 releases, 157 errors, 24 warnings`，exit 30。将该次失败日志与 `73013587` Gate [46159069980](https://github.com/flykingvip-cloud/openbot-vp/actions/runs/46159069980) 去掉时间戳后的错误/警告/摘要正文比较，**187 条完全相同**（`GITHUB_VERIFIED`）。同 SHA 的 Workflow CI [46160964078](https://github.com/flykingvip-cloud/openbot-vp/actions/runs/46160964078) 于 23:58:13 CST 记为 **cancelled**；Docker Release [46160964061](https://github.com/flykingvip-cloud/openbot-vp/actions/runs/46160964061) 于 23:57:59 CST 记为 **cancelled**（窗口开始时二者分别为 in_progress / pending）。当前 `main` `5b9a2df` 上，截至 2026-11-29 00:02:43 CST，CI Gate [46162954343](https://github.com/flykingvip-cloud/openbot-vp/actions/runs/46162954343) 为 **queued**，Workflow CI [46162954358](https://github.com/flykingvip-cloud/openbot-vp/actions/runs/46162954358) 为 **queued**，Docker Release / Install Smoke / Workflow Sanity 为 **pending**——**尚未完成，不能作为通过或根因更新**。短 SHA `25b6613e6` 先前不可解析，本轮未发现相反证据。局部历史 success ≠ 整仓绿。 |
| 3 | 测试环境与依赖 | 跨仓契约作业环境待定。CI Gate 排障须另案授权，**本工作流不实施修复** |
| 4 | 场景 | 正例：ledger 口径获解释后审计按约定退出码通过；跨仓合法 202、非法不入库。负例：契约打破则跨仓作业失败。故障：受控缺少对象以证明脚本行为（须另授权） |
| 5 | 预期与通过标准 | 根因有可独立复核的证据链；修复（若获授权）不削弱测试；单仓绿不等于跨仓通过 |
| 6 | 测试结果原始证据 | —（未执行新测试）。已采集的只读 CI 日志只能证明**症状**，不能填写为本项「已关闭」 |
| 7 | 独立审查结论 | —（未关闭）。**根因：`ROOT_CAUSE_UNKNOWN`。** 日志同一性不是根因。不得把 `[missing-object]` 解释为已查明的对象缺失原因（浅克隆、ledger 引用缺失、脚本误判等均未证明） |
| 8 | 未关闭风险与责任 | 平台不能被称为 CI 已绿；跨仓契约未建。责任仓：`openbot-vp`（CI Gate / ledger，另案排障）；跨仓作业：`openbot-vp` + `ai-optimization`。本阶段不修复 |

**缺口状态：开放。本项触发「无法取得足够独立证据」的停止条件，仅停止对根因的断言。**

---

## 总表

| 缺口 | 关闭？ | 阻塞的未决 Owner 项（示例） |
| --- | --- | --- |
| G-01 | 否 | E2 全部，E2-10 方案 |
| G-02 | 否 | 字段纳入/排除清单 |
| G-03 | 否 | E1 全部，含 TTL/Tombstone |
| G-04 | 否 | E3 A/B/C，E1 去重 |
| G-05 | 否 | E3，出站授权（尚未授予） |
| G-06 | 否 | 最小集 E4；CI 排障另授权 |

六项全部开放。本阶段完成不等于证据关闭。
