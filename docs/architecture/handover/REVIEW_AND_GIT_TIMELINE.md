# 审查时间与 Git 时间线说明

> 工作包 D。澄清 PR #12 所载「本地审查窗口」与随后文档入库、CI 之间的先后关系。  
> 核验窗口：2026-11-28 23:55 CST 至 2026-11-29 00:05 CST（Asia/Shanghai）。  
> 目标文件：PR #12 `RESIDUAL_DECISIONS_AND_EVIDENCE_REVIEW.md`（HEAD `237eae82d2d51de817c3239265a8c2bbd11a9039`）。  
> 本阶段不修改该文件，只说明应如何区分时间，并给出获权后的修订建议要点。

---

## 1. 必须区分的四类时间

| 类别 | 本事件中的事实 | 标签 |
| --- | --- | --- |
| 本地审查执行时间 | PR #12 审查报告自身记载的核验窗口为 **2026-11-28 23:30–23:42 CST**（Asia/Shanghai）。窗口内对仓库与 CI 做只读复核，并在本地目录 `/workspace/residual-decisions/docs/architecture/handover/` 撰写九份文件 | `USER_REPORTED`（对该包自述窗口）+ 本地文件mtime 可作旁证（见下） |
| 文档审查完成时间 | 本地九份文件的最后写入落在 **23:42:08–23:42:33 CST**（文件系统 mtime，本机时钟已设为 Asia/Shanghai）。审查报告将窗口上沿写为 23:42 CST，与「审查完成后的文档已在本地齐备」一致。此时 **尚无** 该九份文件的 git commit，也 **尚无** PR #12 | 本地文件系统时间，不是 GitHub 事件 |
| 文档提交和推送时间 | 提交 `237eae82d2d51de817c3239265a8c2bbd11a9039`，说明为 `docs: add residual Owner decisions and evidence closure pack`。**AuthorDate 与 CommitDate 均为 2026-11-28 23:47:02 CST**（`git log --format=fuller` 与 GitHub commit API 一致，`GITHUB_VERIFIED`）。[PR #12](https://github.com/flykingvip-cloud/ai-optimization/pull/12) 的 `createdAt` 为 **23:47:21 CST**（`GITHUB_VERIFIED`）。推送发生在该提交之后、PR 创建之前。本轮在仓库 `/events` 第一页未检索到对应 `PushEvent` 的单独时间戳，故推送时刻只能约束为 **23:47:02–23:47:21 CST** 区间，不伪造更精确的秒 | `GITHUB_VERIFIED`（commit / PR createdAt）；推送精确秒为区间推断 |
| CI 开始与完成时间 | 工作流 [CI run 46161707003](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46161707003)：`created_at` / `run_started_at` **23:47:25 CST**，verify job 开始 **23:47:28 CST**，verify 完成且 run `updated_at` **23:47:52 CST**，`conclusion=success`，`head_sha=237eae82…`（`GITHUB_VERIFIED`） | 仅证明该提交通过当时 Verify 工作流。不是合并授权，不是跨仓验收 |

`origin/main` 在上述过程中保持 `16b01d99d33b386102bb9b2b248558eb5517e245`，本轮复核未漂移（`GITHUB_VERIFIED`）。

---

## 2. 明确的时间顺序

先后顺序如下（均为 2026-11-28，Asia/Shanghai）：

1. **23:30–23:42 CST**：本地只读审查与本地写稿（审查报告自述窗口）。  
2. **23:42:08–23:42:33 CST**：本地九份交付文件写入完成（审查完成，仍只在本地目录，未入库）。  
3. **23:47:02 CST**：在新分支 `docs/residual-decisions-evidence` 上生成文档提交 `237eae8`（基于当时 `origin/main` `16b01d9`）。  
4. **23:47:02–23:47:21 CST**：推送到 GitHub（精确秒未见独立 PushEvent）。  
5. **23:47:21 CST**：创建 PR #12。  
6. **23:47:25–23:47:52 CST**：Verify 工作流运行并成功。

因此：**PR #12 确实是在本地审查完成之后才提交、推送并开 PR 的。** 这一顺序应在获权修订审查报告时写明。

---

## 3. 禁止的扩展解释

- 可以将「本地审查执行期间没有修改、提交或推送仓库」理解为 **23:30–23:42 CST 该审查阶段的约束与事实**（该阶段的交付是本地目录，不是 git remote）。  
- **不得**把上述事实扩展为「整个后续阶段从未推送文档」。事实正好相反：审查完成后，经 Owner 明确的文档入库授权，于 23:47 CST 推送并创建了 PR #12。  
- **不得**把 23:47:52 CST 的 Verify success 写回 23:30–23:42 的审查窗口，假装审查当时已经知道 CI 最终结果。PR #12 审查报告在完稿时（23:42）只能记录「交付时 CI 仍 queued / in_progress」一类当时事实；CI 成功是 **后续** 事件，应单列。  
- **不得**把 PR #12 的存在说成审查期间就已经改仓库。

建议（`RECOMMENDATION`，未应用于 PR）：在 `RESIDUAL_DECISIONS_AND_EVIDENCE_REVIEW.md` 增加「审查与入库时间线」小节，按第 1–2 节区分四类时间，并注明 Verify 已于 23:47:52 CST 成功但不改变准入状态。本阶段不修改 PR #12。

---

## 4. 本轮（文档修订准备）与仓库写入

本阶段（2026-11-28 23:55 CST 起）**只准备修订建议与决策材料**，不编辑、不提交、不推送 PR #12，不开新 PR，不合并。PR #12 保持 `OPEN`，HEAD 仍为 `237eae8`（本轮已复核，`GITHUB_VERIFIED`）。
