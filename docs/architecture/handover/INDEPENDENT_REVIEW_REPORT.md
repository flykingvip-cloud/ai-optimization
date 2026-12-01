# 独立审核报告：PR #12 文档修订准备与残余决策材料

> 性质：只读复核 + 本地决策/语义/证据计划材料。语言：简体中文。  
> 核验窗口：2026-11-28 23:55 CST 至 2026-11-29 00:05 CST（Asia/Shanghai）。  
> 本阶段**未**编辑、提交或推送 PR #12，未开新实现 PR，未合并，未执行测试或故障注入，未改生产配置。  
> 输出目录：`/workspace/pr12-revision/docs/architecture/handover/`（普通目录，**未**初始化 git 仓库）。

## 强制状态（未改变，未宣称准入推进）

| 项 | 值 |
| --- | --- |
| 总体 | `BLOCKED_PENDING_BOTH` |
| `ADAPTER_CODING` | `NOT_AUTHORIZED` |
| `PRODUCTION_GATE` | `CLOSED` |
| PR #12 | 保持 `OPEN`（未合并、未更新） |

D-01 至 D-07 原则批准不得替代 Implementation Plan 批准。本阶段完成只代表决策准备和文档审查完成，**不代表实施准入通过**。

---

## 1. 权威基线复核

| 对象 | 本窗口核实结果 | 相对先前已知 | 标签 |
| --- | --- | --- | --- |
| `ai-optimization` `main` | `16b01d99d33b386102bb9b2b248558eb5517e245`（2026-11-28 14:44:27 CST） | 未漂移 | `GITHUB_VERIFIED` |
| Owner Decision Record / PR #11 | `OPEN`，HEAD `0fe6247fa4247e8c6053e5b7df888ee061c63886`，base `16b01d9`，MERGEABLE/CLEAN | 未漂移 | `GITHUB_VERIFIED` |
| PR #12 | `OPEN`，HEAD `237eae82d2d51de817c3239265a8c2bbd11a9039`，base `16b01d9`，MERGEABLE/CLEAN；`updated_at` 仍为 2026-11-28 23:47:21 CST | 未更新 | `GITHUB_VERIFIED` |
| PR #12 CI | Run [46161707003](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46161707003) `SUCCESS`（23:47:25–23:47:52 CST），`head_sha`=`237eae8` | 仅证明该提交通过当时 Verify；**不是**合并授权或跨仓验收 | `GITHUB_VERIFIED` |
| PR #10 | `OPEN`，HEAD `0b3f8727f65934da2821a14515d90209d74a8fce` | 未改动 | `GITHUB_VERIFIED` |
| PR #4 | `OPEN`，HEAD `8324aa2441145bb1c685df5c8e65694277398f84`，base 仍为 `c5779f2`（非当前 main），MERGEABLE/CLEAN | 未改动、未合并 | `GITHUB_VERIFIED` |
| `openbot-vp` `main` | 窗口结束为 `5b9a2dfdbd63b530e4413fc4175967974bc92fd1`（Merge PR #381，2026-11-29 00:01:51 CST）。先前记录点 `7c5daea35640c9d4b8283d9573b48d89f081bd5e`（PR #379，23:38:53 CST）；再前为 `73013587e3a5ccd96a0d0c284f7223199d39ed75` | **已漂移**（见下） | `GITHUB_VERIFIED` |

OpenBot 漂移说明（`SOURCE_VERIFIED`，只读比较，未改任何 OpenBot 工作树检出）：

- 相对 `7c5daea` 超前 6 个提交（PR #380 / #382 / #381 等）。变更文件仅为 Teams 依赖与测试夹具、`pnpm-lock.yaml`、知识工具测试及新增 POLICY-PRE02 表征测试。
- 指定身份 / TaskOutcome / 遥测 / Evolution 路径 blob **与 `7c5daea` 及 `73013587` 相同**。UNVERIFIED 字段保持 UNVERIFIED，未用 `rule-v2` 或 latest 回填。
- `7c5daea` CI Gate [46160964086](https://github.com/flykingvip-cloud/openbot-vp/actions/runs/46160964086) 仍为 failure（23:46:06 CST）；与 `73013587` Gate 46159069980 去时间戳后正文相同。根因：`ROOT_CAUSE_UNKNOWN`。
- 同 SHA Workflow CI 46160964078、Docker Release 46160964061 分别于 23:58:13 / 23:57:59 CST 记为 cancelled。
- `5b9a2df` 上 Gate 46162954343、CI 46162954358 在 00:02:43 CST 仍为 queued/pending，**不得称为已绿**，也不得据此更新根因。

---

## 2. 七项交付对应关系

| # | 交付 | 本目录文件 |
| --- | --- | --- |
| 1 | 技术语义澄清（幂等 TTL） | `IDEMPOTENCY_TTL_SEMANTICS.md` |
| 1 | 技术语义澄清（撤销传播） | `REVOCATION_PROPAGATION_SEMANTICS.md` |
| 2 | D-07 原文核验 | `D07_SIGNED_TEXT_VERIFICATION.md` |
| 3 | 审查时间线说明 | `REVIEW_AND_GIT_TIMELINE.md` |
| 4 | 残余 Owner 决策包 | `RESIDUAL_OWNER_DECISION_PACK.md` |
| 5 | G-01–G-06 证据关闭矩阵（计划） | `EVIDENCE_CLOSURE_MATRIX_G01_G06.md` |
| 6 | Implementation Plan 修订草案（草案/未批准） | `IMPLEMENTATION_PLAN_DRAFT.md` |
| 7 | 本独立审核 + 未应用的修订建议 | 本文件 + `PR12_DOCUMENT_REVISION_SUGGESTIONS.md` |

---

## 3. 语义选项摘要

### 3.1 幂等键 TTL（工作包 A）

现行 `16b01d9`：无 TTL；`INSERT OR IGNORE` 不比较载荷（`SOURCE_VERIFIED`）。PR #12 候选文把 24 小时保留与「过期后仍按指纹区分相同/不同载荷」写在一起，缺少指纹或 tombstone 则不可实现。

| 方案 | 要点 |
| --- | --- |
| A 完全过期 | 完整记录保留期（候选 24 小时）到期后删除键、指纹与结果关联；其后同键按新请求；不承诺识别历史 |
| B Tombstone | 完整记录到期后保留键、Tenant、指纹及必要状态；tombstone 时长另定（仍为候选）；存续期内同键同/不同载荷须有不同处理；到期后按新请求 |

比较已覆盖存储与清理、重放与重复事件、跨实例一致性、并发竞争、故障恢复、Tenant 隔离、冲突处理、过期边界与时间源（建议服务器首次成功接受时刻）。测试场景仅为计划（T1–T10），未执行。

`RECOMMENDATION`：若需要延迟重放识别与过期后冲突发现，倾向方案 B；若 Owner 接受过期后不再识别历史，可选方案 A。方案选择、24 小时、tombstone 时长、409 等行为全部 `OWNER_DECISION_PENDING`。任何数字不得标为 `OWNER_APPROVED`。

### 3.2 撤销传播（工作包 B）

现行无撤销控制面（`SOURCE_VERIFIED`）。30 秒缓存 TTL 与 60 秒传播窗口与「立即拒绝」冲突。

| 方案 | 要点 |
| --- | --- |
| A 同步撤销 | 成功响应仅在权威状态更新且必要拒绝机制已生效之后；无法确认则 fail closed |
| B 有界传播 | 确认时刻 ≠ 全局拒绝生效时刻；须定义窗口内接受、审计、风险承担与告警；不能把 API 成功写成全部实例已立即拒绝 |

`RECOMMENDATION`：第一期 fail-closed 倾向方案 A。30 秒 / 60 秒保持候选，不是 SLA。方案、窗口、窗口内政策、对外状态码细则、具名责任一律 `OWNER_DECISION_PENDING`。不得编造责任人姓名。测试计划未执行。

---

## 4. D-07 核验结论

权威记录 `0fe6247` 中的已批准原文逐字为：

> OpenBot 自有、默认关闭、异步非阻塞的本地 WAL；不含并 PR #4。

标签：`OWNER_APPROVED`（仅限该句）。

- 本阶段**未改写**签署原文。
- 在工作区及本地决策请求副本中，**未能取得可独立复核的原始决策控件答复载荷**（无独立的控件 value/payload 原件）。因此**不得**修订签署用词。
- 已将「不含并」相对「不含合并」/ “does not include merging” 记为**文档准确性问题**（疑似笔误），而不是静默勘误。
- 解释继续引用记录已写明的范围：D-07 不授权合并 PR #4；A/B/C 尚未选择。历史「C + A 对照」仍为先前 `RECOMMENDATION`。

---

## 5. 时间线顺序

本地审查（2026-11-28 23:30–23:42 CST）完成**之后**，才提交并推送 PR #12（提交 23:47:02 CST；推送位于 23:47:02–23:47:21 CST 区间；PR 创建 23:47:21 CST；CI 23:47:25–23:47:52 CST 成功）。

不得把「本地审查期间没有修改仓库」扩展为「后续从未推送文档」。PR #12 的文档推送是后一授权阶段的事实。本阶段再次保持对该 PR 的零写入。

---

## 6. 残余事项与证据

E1–E4 全部 `OWNER_DECISION_PENDING`（API 数字与过期模型、Service Identity 责任与撤销方案、PR #4 A/B/C、跨仓最小集）。本阶段**不代为决定**。

G-01 至 G-06 均已建立八栏清单；第 6 栏原始证据为 —（未执行），第 7 栏审查结论为 —（未关闭）。**无一缺口关闭。** G-06 根因停止断言，保持 `ROOT_CAUSE_UNKNOWN`。

---

## 7. Implementation Plan 草案地位

`IMPLEMENTATION_PLAN_DRAFT.md` 为 **修订草案 / 未批准**。因为残余决策尚未作出、证据无一关闭，指令所要求的「最终 Implementation Plan」前提**不成立**。该草案含全部规定章节，缺失处为 PENDING 占位。它**不是**可提请 Owner 作为最终稿批准实施的完成计划，也不能被当作本阶段已完成最终计划。

---

## 8. 停止条件触发情况

| 条件 | 处理 |
| --- | --- |
| 需要新的 Owner 决定 | **触发**（E1–E4 及方案选择）。已准备材料，**未决定** |
| 需要业务代码或跨仓修改 | 未做；若实施则须另授权 |
| 需要执行未经授权的测试 | **未执行**；计划已写 |
| 需要合并 PR | **未合并**；PR #4–#12 保持既有状态，#12 保持 OPEN |
| 无法取得足够独立证据 | **触发于两处**：（1）D-07 原始控件载荷未能取得，故不改签署原文；（2）G-06 CI Gate 根因仍为 `ROOT_CAUSE_UNKNOWN`，停止对根因的断言 |
| 实际实现与已批准原则不一致 | 现行实现与若干已批准原则之间的差距已在材料中记录；本阶段不通过削弱原则或测试去「对齐」 |

---

## 9. 合规确认

- 零 git remote 写入，零 PR 更新，零新 PR，零合并。
- 未初始化本输出目录为 git 仓库。
- 未执行测试、故障注入或生产验证。
- 未使用 CloudAgent 或 GitHub 写接口；GitHub 访问仅为只读 `gh api`。
- 未破坏既有工作树；OpenBot 工作树未切换检出、未恢复无关脏文件。
- 未编造姓名、部门、服务名、Tenant ID 或 SLA。
- 候选数字未被标为 `APPROVED` 或 `OWNER_APPROVED`。
- `OWNER_APPROVED` 仅用于已签署的 D-01 至 D-07 控件原句。

建议的 PR #12 修订见 `PR12_DOCUMENT_REVISION_SUGGESTIONS.md`，**尚未应用**。
