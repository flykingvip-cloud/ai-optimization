# PR #12 文档修订建议（未应用到 PR）

> 对照 HEAD：`237eae82d2d51de817c3239265a8c2bbd11a9039`（分支 `docs/residual-decisions-evidence`）。  
> 性质：**建议清单**。本阶段**未**编辑、提交或推送 PR #12，未开新 PR，未合并。如需把下列修订写入该分支，必须另取得单独明确授权。  
> 核验窗口：2026-11-28 23:55 CST 至 2026-11-29 00:05 CST（Asia/Shanghai）。  
> 标签：下列修订本身为 `RECOMMENDATION`；涉及未决事项处保持 `OWNER_DECISION_PENDING`；已签署原句保持 `OWNER_APPROVED` 且**不得改写**。

---

## 适用范围

建议修改的是 PR #12 已收录的九份文档（以及其中对 D-07 原文的引用方式），不建议借此改业务代码或更新 PR #4–#11。

九份目标文件路径均在 `docs/architecture/handover/`：

1. `API_LIMITS_CANDIDATE_COMPARISON.md`
2. `SERVICE_IDENTITY_RESPONSIBILITY_TABLE.md`
3. `CROSS_REPO_MINIMUM_ACCEPTANCE_MATRIX.md`
4. `PR4_WAL_DISPOSITION_COMPARISON.md`
5. `RESIDUAL_DECISIONS_AND_EVIDENCE_REVIEW.md`
6. `RESIDUAL_OWNER_DECISION_TABLE.md`
7. `EVIDENCE_CLOSURE_PLAN_G01_G06.md`
8. `IMPLEMENTATION_PLAN_DRAFT.md`
9. `UNRESOLVED_RISKS_AND_STOP_CONDITIONS.md`

本目录另有语义报告与核验记录，**建议作为后续获授权修订时的附件一并加入 PR #12**，但加入本身也须单独授权，本阶段不执行。

---

## S1. 幂等 TTL 与过期后识别（工作包 A）

**文件：** `API_LIMITS_CANDIDATE_COMPARISON.md`（约第 82–86 行）

**问题：** 推荐候选写「完整记录保留 24 小时」，同时又写：

> 超期后若载荷指纹不同则 **409 Conflict**；若完全相同则仍返回幂等成功，以避免延迟重放被当成新业务。

在完整记录（含指纹与结果关联）已删除的前提下，该行为**无法实现**，除非另保留指纹或 tombstone。24 小时仍只是候选，不得写成已批准值。`SOURCE_VERIFIED`：`16b01d9` 无幂等 TTL，`INSERT OR IGNORE` 不比较载荷。

**建议修订（示意，非已提交 diff）：**

- 删除或改写第 86 行把「过期后仍按指纹区分 409 / 幂等成功」写成无条件推荐规则的句子。
- 在 §2.5 / §2.6 增加互斥候选方案，并指向独立语义说明：
  - **方案 A 完全过期：** 到期删除键、指纹与结果关联；其后同键按新请求；不承诺识别历史。
  - **方案 B Tombstone：** 完整记录到期后保留键、Tenant、指纹及必要状态；tombstone 存续期内同键同载荷与同键不同载荷须有明确不同处理；tombstone 到期后按新请求。Tombstone 时长另定，仍为候选。
- 写明冲突规则（建议 TTL/tombstone 内存续期内同键不同载荷返回 409）必须与方案选择绑定，不得再把 24 小时与「过期后仍识别」无条件拼接。
- 决策表对应增加：是否采用 tombstone 及其保留期、过期边界与时间源（建议服务器首次成功接受时刻，而不是客户端 `occurredAt`）。

交叉更新：`RESIDUAL_OWNER_DECISION_TABLE.md` 的 R-05 / R-06 应拆出或增补「过期模型 A/B」（本包编号 E1-5/E1-6/E1-7）。`CROSS_REPO_MINIMUM_ACCEPTANCE_MATRIX.md` 第 9 项通过标准应注明去重规则随 E1-6 而定。

---

## S2. 撤销传播与「立即拒绝」（工作包 B）

**文件：** `SERVICE_IDENTITY_RESPONSIBILITY_TABLE.md`（约第 24、60 行）；`CROSS_REPO_MINIMUM_ACCEPTANCE_MATRIX.md` 第 14 项（约第 55 行）。

**问题：** 候选缓存 TTL 30 秒、撤销传播 60 秒，与「撤销后立即拒绝新事件」并列表述，语义冲突。30 秒 / 60 秒仍是候选，**不是 SLA，也不是已批准配置**。现行仓库无撤销控制面（`SOURCE_VERIFIED`）。

**建议修订：**

- 第 24 行缓存/传播行：保留「数字是候选、不是 SLA/批准值」；补充必须先选择撤销方案：
  - **方案 A 同步撤销：** 撤销请求仅在权威状态已更新且必要拒绝机制已生效后返回成功；实例无法确认状态时 fail closed。仅靠 30 秒 TTL、无主动失效与确认，**不能满足**方案 A。
  - **方案 B 有界传播：** 撤销确认时间与全局拒绝生效时间不是同一时刻；须定义最大传播窗口、窗口内接受/审计/风险承担/告警。**不得**把「撤销 API 返回成功」写成「所有实例已立即拒绝」。
- 第 60 行「应立即拒绝」改为：拒绝时点随方案改写；已接收成功入库事件仍不自动删除（此项可保留）。
- 矩阵第 14 项通过标准「新事件立即拒绝」改为占位：「通过标准随 E2-10 选定方案固化；同步方案在撤销成功返回后拒绝新事件，有界传播方案在窗口/截止时刻之后拒绝，窗口内行为须另定。」
- 「立即」若仍出现，必须定义为方案 A 的「成功响应之后对该实例已可拒绝」，而不是跨实例瞬时全局生效。

---

## S3. D-07 签署文本准确性（工作包 C）

**文件：** `PR4_WAL_DISPOSITION_COMPARISON.md` 第 5 行；`RESIDUAL_OWNER_DECISION_TABLE.md` D-07 行与 R-15；`IMPLEMENTATION_PLAN_DRAFT.md` 及审查报告中的原文引用。

**已签署原文（`OWNER_APPROVED`，必须逐字保留）：**

> OpenBot 自有、默认关闭、异步非阻塞的本地 WAL；不含并 PR #4。

**建议修订：**

- **不要**把正文里的引用改成「不含合并」或任何意译，除非日后取得原始控件答复并能证明需要勘误，且另有 Owner 对勘误的明确授权。
- 在首次引用旁增加**准确性备注**（不是改写）：记录「不含并」相对「不含合并」/ “does not include merging” 为疑似笔误；本阶段未取得可独立复核的原始控件载荷，故**不得修订签署原文**。详见本目录 `D07_SIGNED_TEXT_VERIFICATION.md`。
- 解释性文字继续引用记录已写明的范围：D-07 **不授权合并** PR #4；A/B/C **尚未选择**。历史「C + A 对照」仍只是先前 `RECOMMENDATION`。

---

## S4. 审查时间与 Git 时间线（工作包 D）

**文件：** `RESIDUAL_DECISIONS_AND_EVIDENCE_REVIEW.md` 文首核验窗口、第 5 节「本阶段未做事项」。

**问题：** 第 5 节「零仓库修改、零 commit、零 push / 零 PR 创建」对**该次本地审查阶段（2026-11-28 23:30–23:42 CST）**是准确的，但该文件随后已作为 PR #12 被提交并推送。不得把「本地审查期间没有修改仓库」扩展为「后续阶段从未推送文档」。

**已核验时间顺序（`GITHUB_VERIFIED` / `SOURCE_VERIFIED`，详见 `REVIEW_AND_GIT_TIMELINE.md`）：**

1. 本地审查执行与文档完成：2026-11-28 23:30–23:42 CST（本地文件 mtime 约 23:42:08–23:42:33 CST）。
2. 其后获单独文档 PR 授权，提交 `237eae8`：提交时间 2026-11-28 23:47:02 CST（`git` `%ci`）。
3. 推送时间落在 23:47:02–23:47:21 CST 区间（GitHub 事件首页未给出可引用的精确 PushEvent 秒级时间，不得编造精确秒）。
4. PR #12 创建：23:47:21 CST；CI run 46161707003 于 23:47:25 开始、23:47:52 完成，`SUCCESS`（仅证明该提交通过当时 Verify 工作流）。

**建议修订：** 新增「审查与 Git 时间线」一节，区分上述四类时刻；把第 5 节标题或首条改为「在 23:30–23:42 CST 的本地审查窗口内：零仓库修改……」；明确写出「本地审查完成**之后**才推送 PR #12」。

---

## S5. 决策表与证据/计划草稿的增量对齐

**文件：** `RESIDUAL_OWNER_DECISION_TABLE.md`、`EVIDENCE_CLOSURE_PLAN_G01_G06.md`、`IMPLEMENTATION_PLAN_DRAFT.md`、`UNRESOLVED_RISKS_AND_STOP_CONDITIONS.md`。

**建议：**

- 决策表增补 E1 过期模型、E2 撤销方案，全部 `PENDING_OWNER` / `OWNER_DECISION_PENDING`；不代为填写责任人姓名。
- 证据计划改为指向本阶段矩阵 `EVIDENCE_CLOSURE_MATRIX_G01_G06.md` 的八栏结构；第 6、7 栏保持空（—），不得标关闭。
- OpenBot `main` 事实刷新（只读，不作为关闭证据）：
  - PR #12 打包时写的当前 SHA 为 `73013587`。该窗口内（23:38:53 CST）主干已到 `7c5daea`（PR #379，仅依赖升级），审查文在 23:41:30 刷新 CI 时仍引用 `73013587`，属于**文档时效误差**，但指定身份路径 blob 未变。
  - 本轮窗口结束复核时主干为 `5b9a2dfdbd63b530e4413fc4175967974bc92fd1`（2026-11-29 00:01:51 CST，Merge PR #381 等）。相对 `7c5daea` 仅测试与 Teams 依赖/夹具变更；指定身份 blob 仍相同。`7c5daea` 上 CI Gate 46160964086 仍失败，日志正文与 `73013587` / `b10ad59` 去时间戳后相同，根因保持 `ROOT_CAUSE_UNKNOWN`。`5b9a2df` 的 Gate/CI 在 00:02:43 CST 仍为 queued/pending，不得称为已绿。
- Implementation Plan：若获授权更新 PR 内草案，必须继续标明 **草案 / 未批准**，并写明残余决策与证据关闭**尚未发生**，因而**不是**可提请实施批准的最终计划。D-01–D-07 原则批准不得替代该批准。不得把本阶段完成写成实施准入。

---

## S6. 明确不要做的修改

- 不改写 D-01 至 D-07 已签署原句（包括把「不含并」径改为「不含合并」）。
- 不把 64 KiB、24 小时、30 秒、60 秒、tombstone 时长标为 `APPROVED` 或 `OWNER_APPROVED`。
- 不把 G-01–G-06 标为已关闭，不编造测试结果或 CI Gate 根因。
- 不选择 PR #4 的 A/B/C，不建议在修订文档的同一授权下合并任何 PR。
- 不在未授权情况下把本目录新文件推送到 PR #12。

---

## 应用状态

**未应用。** PR #12 保持 `OPEN`，HEAD 仍为 `237eae82d2d51de817c3239265a8c2bbd11a9039`（本轮复核，`GITHUB_VERIFIED`）。
