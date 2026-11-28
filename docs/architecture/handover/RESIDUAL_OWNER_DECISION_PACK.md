# 残余 Owner 决策包（准备，不代为决定）

> 工作包 E。核验窗口：2026-11-28 23:55 CST 至 2026-11-29 00:05 CST（Asia/Shanghai）。  
> 权威记录：`0fe6247fa4247e8c6053e5b7df888ee061c63886`（PR #11）。  
> 下列项目在获得明确的 Owner 书面答复之前，全部保持 `OWNER_DECISION_PENDING`。  
> 不得编造姓名、部门、服务名称、Tenant ID 或 SLA。候选数字不得标为 `APPROVED` 或 `OWNER_APPROVED`。  
> `OWNER_APPROVED` 仅用于已签署的 D-01 至 D-07 控件原句。

---

## 0. 已批准原则（仅限原文，供对照，不是本包新决定）

| 编号 | 已批准原文 | 标签 |
| --- | --- | --- |
| D-01 | Phase 1 仅允许 Enterprise 遥测，Personal 数据不得进入企业遥测。 | `OWNER_APPROVED` |
| D-02 | 禁止 anonymous/runner 作为正式身份；认证失败时 fail closed。 | `OWNER_APPROVED` |
| D-03 | Tenant、Service Identity、Agent 三方绑定；allowlist 与撤销责任须明确。 | `OWNER_APPROVED` |
| D-04 | 采用 W3C Trace Context；Trace ID 不得作为幂等键。 | `OWNER_APPROVED` |
| D-05 | 只使用真实运行时版本快照，不可证字段标为 UNVERIFIED。 | `OWNER_APPROVED` |
| D-06 | 明确正式 API、安全限制与字段策略；64 KiB 等数字另确认。 | `OWNER_APPROVED`（数字本身未批） |
| D-07 | OpenBot 自有、默认关闭、异步非阻塞的本地 WAL；不含并 PR #4。 | `OWNER_APPROVED`（逐字；疑似笔误见 `D07_SIGNED_TEXT_VERIFICATION.md`，原文不改） |

---

## E1. API 数字与语义

现行实现无体上限、无限流、无 TTL、不比较载荷、信任 `redaction.applied`（`SOURCE_VERIFIED`，`16b01d9`）。详见既有比较文档与本包 `IDEMPOTENCY_TTL_SEMANTICS.md`。

| ID | 事项 | 候选 / 选项（非正式） | 正式状态 |
| --- | --- | --- | --- |
| E1-1 | 请求体最大字节数 | 推荐候选 64 KiB（原始字节，解析前计数）；替代 32 / 128 / 256 KiB。超限建议 413，禁止截断 | `OWNER_DECISION_PENDING` |
| E1-2 | Tenant 维速率限制 | 候选：已验证 `auth.tenantId` 上 20/秒、突发 40、窗口 1 秒 | `OWNER_DECISION_PENDING` |
| E1-3 | Service Identity 维速率限制 | 候选：已验证服务主体 10/秒、突发 20；与 Tenant 维同时生效 | `OWNER_DECISION_PENDING` |
| E1-4 | Retry-After | 候选：429 时 `Retry-After: 1`（对齐 1 秒窗口） | `OWNER_DECISION_PENDING` |
| E1-5 | 幂等完整记录 TTL | 候选 24 小时，自服务器首次成功接受起算（时间源待批）。12h / 7d 为替代候选 | `OWNER_DECISION_PENDING` |
| E1-6 | 是否采用 Tombstone 及其保留期 | 方案 A 完全过期 / 方案 B Tombstone（保留期另定，7d/30d 仅为例子）。见语义报告。**不得把 24h 与过期后识别历史无条件拼接** | `OWNER_DECISION_PENDING` |
| E1-7 | 冲突与过期行为 | TTL 内同键不同载荷：建议 409。过期后行为随 E1-6 选定方案 | `OWNER_DECISION_PENDING` |
| E1-8 | 未知字段处理及服务端红化 | 建议信封未知字段 400 且不持久化；服务端执行红化，不信任客户端 `redaction.applied` | `OWNER_DECISION_PENDING` |

---

## E2. Service Identity 运维责任

空白不得用空泛团队名填入。控制面尚未落地（`SOURCE_VERIFIED`）。撤销语义见 `REVOCATION_PROPAGATION_SEMANTICS.md`。

| ID | 事项 | 当前指定 | 正式状态 |
| --- | --- | --- | --- |
| E2-1 | 唯一签发主体及系统 | 未指定。测试夹具 `https://auth.openbot.love` 不是生产 IdP | `OWNER_DECISION_PENDING` |
| E2-2 | 密钥持有责任人 | 未指定 | `OWNER_DECISION_PENDING` |
| E2-3 | 密钥轮换责任人及周期 | 未指定；无已验证周期 | `OWNER_DECISION_PENDING` |
| E2-4 | 紧急撤销责任人与值班路径 | 未指定 | `OWNER_DECISION_PENDING` |
| E2-5 | Agent allowlist 创建责任人 | 未指定 | `OWNER_DECISION_PENDING` |
| E2-6 | Agent allowlist 更新责任人 | 未指定 | `OWNER_DECISION_PENDING` |
| E2-7 | Agent allowlist 审核责任人 | 未指定 | `OWNER_DECISION_PENDING` |
| E2-8 | Agent allowlist 撤销责任人 | 未指定 | `OWNER_DECISION_PENDING` |
| E2-9 | 缓存 TTL | 候选 30 秒，**不是 SLA**，须与撤销方案一致 | `OWNER_DECISION_PENDING` |
| E2-10 | 撤销传播保证 | 方案 A 同步撤销 / 方案 B 有界传播。候选 60 秒窗口 **不是 SLA**。测试用语「立即拒绝」必须随方案改写 | `OWNER_DECISION_PENDING` |

---

## E3. PR #4 处置 A / B / C

D-07 不授权合并 PR #4。本表不选择。PR #4 保持 `OPEN`，HEAD `8324aa2441145bb1c685df5c8e65694277398f84`（本轮复核，`GITHUB_VERIFIED`）。历史建议「C + A 对照」仅是先前 `RECOMMENDATION`。

| 选项 | 含义 | 主要风险 | 成本 | 运维责任 | 跨仓影响 | 回滚 |
| --- | --- | --- | --- | --- | --- | --- |
| **A** 保持 OPEN，不进入主干 | 作对照，不合并，不作为运行时依赖 | `main` 弱 WAL 若被误用会静默丢事件；对照可能随时间漂移；不解决 OpenBot 出站 | 低（不合并） | AI Optimization 不承担 PR #4 锁/WAL 生产运维 | 无运行时依赖 | 无需回滚合并；继续保持开放或关闭 PR 均须另议 |
| **B** 独立验收后**考虑**合并为 AI Optimization 共享 WAL | 合并仍须**单独明确授权**；合并不自动形成 OpenBot 出站 WAL | 协作式锁非 flock；非 Linux fail-closed；无断电证明；可能被误当成 OpenBot 依赖 | 合并验收、发布说明保留限制、沟通成本 | AI Optimization 运维 Linux 活锁与 WAL 文件 | 若 OpenBot 引用该包则出现跨仓耦合，与「OpenBot 自有」需额外论证 | 文档/版本回退；已合并提交的代码回滚须另授权，且不能删除已产生的运维约束说明 |
| **C** OpenBot 内独立实现官方出站 WAL，PR #4 **不是依赖** | 可对照 PR #4 语义，但必须在 OpenBot 重实现、重取证 | 重复实现成本；对照不足可能复制弱 WAL 缺陷；OpenBot CI 已红，不得为变绿削弱测试 | 高（本仓实现与故障注入） | 运维在 OpenBot 运行环境与配置开关 | 无对 PR #4 的实现依赖；仍有官方 API 契约耦合 | 默认关闭开关即停止出站；主链应与打开前一致 |

残余限制对三选项都适用：不得把进程崩溃写成断电证明；at-least-once 不是 exactly-once；不得用 PR #4 测试代替 OpenBot 出站验收。

---

## E4. 跨仓最小验收集

建议最小 L2 核心集仍为第 1、2、4、7、8、10、12 项；第 11、13 项有条件纳入；第 3、5、6、9、14 项受本包未决事项阻塞。该建议本身待确认。14 项均未执行。单仓 CI ≠ 跨仓通过。

第 14 项的通过标准必须在 E2-10 选定后再写死（同步成功后拒绝，或窗口/截止时刻拒绝），不得继续同时写「立即」与「60 秒传播」而不加定义。

| # | 场景 | 建议：真实 IdP | 建议：真实 OpenBot runtime | 建议：真实 Knowledge SDK | 责任仓 | 测试数据与身份边界 | 证据格式 | 通过标准（摘要，待签批） | 故障隔离验证 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 有效 Service Identity | L2 可用非生产测试签发器，不是生产 IdP，也不是夹具冒充活 IdP；L3 才用非生产真实 IdP | L2 需要真实出站 | 否 | 出站 `openbot-vp`；入库 `ai-optimization` | 非生产测试租户；禁止编造生产 Tenant ID | HTTP、入库记录、出站日志（无私钥） | 202 或幂等 202；主体与租户正确 | 出站失败不得进入主链断言（与 7、8 交叉） |
| 2 | 无效/过期 Identity | 不必真实 IdP | L2 以出站+入库为准 | 否 | 同上 | 伪造/过期/错 iss-aud 夹具 | 响应与入库零新增 | 拒绝且不入库；不降级 anonymous/runner | — |
| 3 | allowlist 命中/拒绝 | 不必一开始真实 IdP；绑定须来自被测权威源 | L2 真实 agentId；禁止 `"main"` 回退冒充命中 | 否 | 外加控制面所在仓（拟定 `ai-optimization`，待批） | 名单内/外、已禁用 | 变更审计+入库 | 命中可接受；拒绝不入库 | — |
| 4 | Tenant 越权 | 测试 JWT 即可 | L2 真实 TrustedScope 构造路径 | 否 | 两侧 | token A / 事件 B；个人范围不得虚构 tenant | 审计与租户查询 | 403 或出站拒绝；不串桶 | — |
| 5 | W3C Trace | 不需要 | L2 真实出站构造（当前无 traceparent） | 否 | 出站+校验 | 合法/非法/缺失 traceparent | 字段与标记 | 合法传播；非法不转发；Trace ID 不作幂等键 | — |
| 6 | Version Snapshot | 不需要 | **必须**真实证据对象 | 否 | `openbot-vp` 为主 | 不得用手工 JSON 冒充采集；负例含 latest/`rule-v2` | 证据对象对照出站事件 | 与该次证据一致；UNVERIFIED 保持 | — |
| 7 | 异步投递 | 不需要 | **必须**真实主链 | 否 | `openbot-vp` | 阻塞/延迟入库桩 | 主链耗时与投递时序 | 主链不在投递上同步失败 | 本项即隔离正例 |
| 8 | 对端不可用 | 不需要 | **必须**真实主链 | 否 | `openbot-vp` | 5xx/超时/断连/证书/不可达 | 主链结果+注入日志 | Agent/Readiness/Control Plane 不被同步阻塞 | **本项为故障隔离核心验收** |
| 9 | WAL 重试与去重 | 不需要 | 真实缓冲与进程杀死；不得用 PR #4 测试代替 | 否 | 两侧 | SIGKILL、同键重放、跨租户、Trace ID 作键 | WAL 文件、行数、响应 | at-least-once；不双写；不宣称断电安全 | 主链在重试期间仍可用 |
| 10 | Personal/Enterprise | 不需要真实 IdP | **必须**真实 chat-entry/runner 进入出站 | 若测知识片段见 11 | 两侧 | 个人范围无 tenantId | 出站集合与入库查询 | 第一期个人不出站 | — |
| 11 | Knowledge ACL | 仅 L3 在需要时 | 若测检索调用链则需要 | **L2 需真实 knowledge-sdk@b953c99 边界**；Wave2 与 knowledge-sdk PR #1 范围外 | `knowledge-sdk` + 调用链 | 非生产夹具；跨租户/space/`personal_only` | SDK 理由+出站不含未授权原文 | 未授权知识不进遥测管道 | Adapter 不得成为 ACL 旁路 |
| 12 | TaskOutcome 权威 | 不需要 | **必须**真实写入路径 | 否 | `openbot-vp` + 消费侧 | 负例：对端回写或第二 ledger | 存储与审计 | OpenBot 唯一权威 | — |
| 13 | Evolution 权威 | 通常不需要 | **必须**真实状态机 | 否 | `openbot-vp` | 自报 experimentId 负例 | 状态机与出站 | 不得绕过绑定 | — |
| 14 | 撤销与已接收保留 | 测试身份即可 | L2 需真实出站再拒绝 | 否 | 控制面+入库+出站负例 | 先接受再撤销再发送 | 撤销前后快照 | **通过标准随 E2-10 方案改写**；已接收不删除 | 撤销依赖失败时 fail closed（R3/R4） |

最小集、分层（L1/L2/L3）与上表「建议」列，一律 `OWNER_DECISION_PENDING`。

---

## 汇总

本包新增相对于 PR #12 决策表的明确请决项：E1-5/E1-6/E1-7 的 A/B 过期模型，E2-10 的同步撤销 vs 有界传播，以及第 14 项测试用语对齐。其余项与上一包一致，状态未变。

**0** 项本阶段新的 `OWNER_APPROVED`（除已存在的 D-01–D-07 原句外）。**0** 项 `REJECTED`。
