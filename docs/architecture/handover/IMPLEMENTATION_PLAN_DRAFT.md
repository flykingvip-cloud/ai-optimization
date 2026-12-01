# Implementation Plan 修订草案（未批准）

> **本文件是草案，不是最终 Implementation Plan，不得视为已具备「请 Owner 批准实施」条件的完成稿。**  
> 残余 Owner 决策尚未作出（全部 `OWNER_DECISION_PENDING`）。G-01 至 G-06 **无一关闭**。跨仓验收责任与最小集尚未签批。因此指令所要求的「在残余决策与技术证据条件具备后准备最终 Implementation Plan」**条件不成立**。  
> D-01 至 D-07 的原则批准**不得替代**对本计划的单独明确批准。  
> 本阶段完成只代表决策准备和文档审查完成，**不代表实施准入通过**。  
> 核验窗口：2026-11-28 23:55 CST 至 2026-11-29 00:05 CST（Asia/Shanghai）。

## 强制状态（本草案不改变）

| 项 | 值 |
| --- | --- |
| 总体 | `BLOCKED_PENDING_BOTH` |
| `ADAPTER_CODING` | `NOT_AUTHORIZED` |
| `PRODUCTION_GATE` | `CLOSED` |

---

## 1. D-01 至 D-07 精确批准范围

仅限 2026-11-28 22:50 CST（Asia/Shanghai）控件原句，记录于 `0fe6247`。标签：`OWNER_APPROVED`。

- D-01：Phase 1 仅允许 Enterprise 遥测，Personal 数据不得进入企业遥测。
- D-02：禁止 anonymous/runner 作为正式身份；认证失败时 fail closed。
- D-03：Tenant、Service Identity、Agent 三方绑定；allowlist 与撤销责任须明确。
- D-04：采用 W3C Trace Context；Trace ID 不得作为幂等键。
- D-05：只使用真实运行时版本快照，不可证字段标为 UNVERIFIED。
- D-06：明确正式 API、安全限制与字段策略；64 KiB 等数字另确认。
- D-07：OpenBot 自有、默认关闭、异步非阻塞的本地 WAL；不含并 PR #4。

范围限制（`OWNER_APPROVED` 记录正文，不得扩大）：

- 不批准 64 KiB、限流、TTL、缓存秒数或任何候选数字为配置。
- D-07 不授权合并 PR #4；A/B/C 未选。签署原文疑似「不含并」笔误见 `D07_SIGNED_TEXT_VERIFICATION.md`，**本计划不改写原文**。
- 不授权实施、合并、部署或打开生产门。

---

## 2. 残余 Owner 决策结果

**全部仍为 `OWNER_DECISION_PENDING`。** 详情见 `RESIDUAL_OWNER_DECISION_PACK.md`。本栏不得填写「已决定」。

| 组 | 结果占位 |
| --- | --- |
| E1 API 数字与语义（体上限、双维限流、Retry-After、完整记录 TTL、Tombstone 与否及保留期、冲突/过期、未知字段） | 待 Owner 答复 |
| E2 Service Identity 责任人与系统、缓存 TTL、撤销方案 A 同步 / B 有界传播 | 待 Owner 答复；不得编造姓名 |
| E3 PR #4 A / B / C | 待 Owner 单独选择 |
| E4 跨仓最小集、真实依赖、责任仓、证据格式、通过标准 | 待 Owner 确认 |

历史建议（幂等倾向 Tombstone 若需过期后识别；撤销倾向同步方案以满足 fail-closed；PR #4 倾向 C+A 对照；L2 核心集 1、2、4、7、8、10、12）一律为 `RECOMMENDATION`，**不是结果**。

---

## 3. G-01 至 G-06 证据关闭状态

见 `EVIDENCE_CLOSURE_MATRIX_G01_G06.md`。

| 缺口 | 状态 | 原始证据 | 审查结论 |
| --- | --- | --- | --- |
| G-01 Service Identity | 开放 | — | —（未关闭） |
| G-02 Version Snapshot | 开放；UNVERIFIED 保持 | — | —（未关闭） |
| G-03 API 控制 | 开放 | — | —（未关闭） |
| G-04 WAL | 开放；须区分 `main` / PR #4 / 未实现出站 | — | —（未关闭） |
| G-05 隔离与身份注入 | 开放 | — | —（未关闭） |
| G-06 跨仓与 CI Gate | 开放；`ROOT_CAUSE_UNKNOWN` | —（仅有症状日志） | —（未关闭） |

OpenBot `main` 窗口结束复核为 `5b9a2df`（PR #381 等；指定身份路径 blob 与 `7c5daea` / `73013587` 相同）。`7c5daea` 上 CI Gate 仍失败，日志正文与 `73013587` / `b10ad59` 去掉时间戳后相同；`5b9a2df` 的 Gate/CI 在 00:02:43 CST 仍为 queued/pending，不得把平台称为已绿。

---

## 4. 跨仓验收责任与测试矩阵

占位：以 `RESIDUAL_OWNER_DECISION_PACK.md` E4 建议表为准，**未获签批**。单仓 CI（含 PR #12 Verify run 46161707003 SUCCESS）**不等于**跨仓通过。第 14 项通过标准必须随撤销方案改写后再固化。knowledge-sdk 边界仍为 `b953c99`；Wave2 与 knowledge-sdk PR #1 范围外。

---

## 5. 实施阶段、依赖与退出标准（草案骨架）

在残余决策签批、证据关闭、本计划获单独批准、并**另行取得实施授权**之前，下列阶段**不得启动编码**。

| 阶段 | 依赖 | 退出标准（草案） |
| --- | --- | --- |
| 0 决策与证据关闭 | Owner 答复 E1–E4；G-01–G-06 按清单关闭 | 本计划升级为最终稿并获单独批准；实施授权书面下达 |
| 1 契约与入口控制 | 阶段 0；E1 数字与未知字段策略 | 体上限、限流、红化、未知字段、幂等模型按批准实现并通过授权测试 |
| 2 Service Identity 控制面 | E2 责任人与撤销方案 | 签发/绑定/轮换/撤销/allowlist 按批准方案可审计；故障 fail closed |
| 3 OpenBot 出站与 WAL | D-07；E3 已选；实施授权 | 默认关闭；异步非阻塞；身份过滤符合 D-01/D-02；主链隔离测试通过 |
| 4 跨仓验收 | E4 最小集；G-06 | L2 证据齐全且独立审查通过；CI Gate 根因不得仍为未知（除非 Owner 书面接受带该风险的例外，目前不存在） |
| 5 生产准入准备 | 以上全部 | 见第 10 节；本草案明确 **未进入** |

---

## 6. 安全控制与故障隔离

已批准原则必须保留，不得为变绿或赶工削弱：

- 认证失败 fail closed；禁止 anonymous/runner 正式身份。
- GET 不得绕过正式身份校验。
- 不信任客户端 `redaction.applied`；禁止静默截断。
- Trace ID 不得作幂等键。
- Personal 数据第一期不得进入企业遥测。
- 对端或 AI Optimization 不可用不得同步阻塞 Agent 主执行链、Readiness 或 Control Plane。
- 撤销依赖不可确认时 fail closed（具体时点随 E2-10）。
- 测试夹具 issuer/audience 不是活 IdP。

---

## 7. 回滚策略

占位（实现未授权，无可执行回滚剧本的代码版本）：

- 出站 WAL **默认关闭**；打开后应能在不改主链语义的前提下关闭。
- 若未来获授权合并任何 PR，回滚须**另授权**，且不得删除已记录的限制说明。
- 不得把「尚未上线」写成已经验证的回滚演练。

---

## 8. PR #4 最终处置

**未选择。** PR #4 保持 `OPEN`，未合并。不得将 A/B/C 任一方案视为已批准。合并需要与本计划批准、实施授权相独立的明确授权。

---

## 9. 独立的实施授权门槛

同时满足之前，不得开始 Adapter / 出站 / 控制面业务编码：

1. 本计划的**最终稿**（非本草案）获得单独明确的 Owner 批准。
2. E1–E4 已有正式 Owner 答复，且与 D-01–D-07 无冲突。
3. G-01–G-06 按矩阵关闭（含独立审查结论，不是计划本身）。
4. 另有针对编码范围的明确实施授权（本指令与本草案均不构成该授权）。
5. `ADAPTER_CODING` 仍为 `NOT_AUTHORIZED`，直至第 4 项发生。

---

## 10. 生产准入门槛

`PRODUCTION_GATE` 保持 `CLOSED`。生产打开还需要（未发生）：Engineering Complete、Integration Accepted、Production Accepted；真实依赖与值班路径；禁止将测试夹具当生产 IdP；禁止为 CI 变绿削弱测试。本草案作者不能批准生产切换。

---

## 明确声明

1. 残余决策和技术证据关闭**尚未发生**，故本文不是最终计划。  
2. D-01 至 D-07 原则批准**不替代** Implementation Plan 批准。  
3. 本阶段完成**不是**实施准入，也**不是**生产准入。  
4. 状态必须维持：`BLOCKED_PENDING_BOTH`；`ADAPTER_CODING = NOT_AUTHORIZED`；`PRODUCTION_GATE = CLOSED`。
