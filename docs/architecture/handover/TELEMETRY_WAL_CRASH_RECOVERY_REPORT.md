# TELEMETRY_WAL_CRASH_RECOVERY_REPORT.md

- **文档性质**：P0-2 Telemetry WAL 崩溃一致性的工程证据与报告更新记录。这不是生产验收通过证明，不是断电耐久性通过证明，不是跨仓集成验收，也不是生产准入申请或合并授权。
- **仓库**：`flykingvip-cloud/ai-optimization`
- **分支**：`feat/p0-2-telemetry-wal`
- **PR**：https://github.com/flykingvip-cloud/ai-optimization/pull/4 （OPEN，`base=main`，**未合并**，`mergedAt=null`，未获合并授权）
- **共同祖先 / 分支建立时的 `origin/main` / GitHub `baseRefOid`（本轮重新核验）**：`c5779f20c8f9011396cd0aea299f8c2b9cd9e240`
- **当前 `origin/main`（本轮重新核验）**：`16b01d99d33b386102bb9b2b248558eb5517e245`（Merge pull request #3；该合并不改变 PR #4 暂缓合并的判断，也不提升生产准入）
- **本文件提交前已核验的代码 HEAD / 最新 WAL 修复提交**：`b0f823a079cde9345d752ad2cbb3c4ecb22cc8dc`（`fix(telemetry): fail closed on corrupt middle WAL records`，父提交 `8324aa2441145bb1c685df5c8e65694277398f84`，提交时间 2026-11-29 07:20:42 CST）。该提交仅修改两个文件：`packages/telemetry-sdk/src/index.ts`、`tests/integration/telemetry-wal-crash-recovery.test.ts`。
- **本文件**：本报告更新是 `b0f823a` 之后的独立文档提交，推送后将成为新的分支 HEAD。不得把 run [46201157702](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46201157702) 当作本文件提交的 CI 证据；新 HEAD 必须等待其自己的 CI。
- **上一份已入库报告所对应的文档 HEAD（历史，不得当作当前 HEAD）**：`8324aa2441145bb1c685df5c8e65694277398f84`。其 CI run [46130248496](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46130248496) **仅证明**该 SHA，完成于 2026-11-28 17:23:44 CST。不得作为 `b0f823a` 或其后文档提交的核验。
- **相对当前 `origin/main` 的 ahead / behind**：
  - 本文件提交前（本轮重新计算，HEAD = `b0f823a079cde9345d752ad2cbb3c4ecb22cc8dc`）：ahead 14 / behind 3，状态 diverged。
  - 本文件作为单个快进文档提交推送后，ahead 预计为 15 / behind 3，merge-base 不变；具体数字以推送后重新计算为准。
  - ahead / behind 状态需要单独做合并兼容性审查，不能用 CI 成功替代。
  - compare：https://github.com/flykingvip-cloud/ai-optimization/compare/main...feat/p0-2-telemetry-wal
- **验收边界（本文件明确记录）**：
  - Engineering Complete：本轮 WAL 修复可判定 PASS（仅针对 `b0f823a` 的单仓工程检查）。
  - Integration Accepted：NOT PASSED
  - Production Accepted：NOT PASSED
  - PR Merge：NOT AUTHORIZED
  - Production Deployment：NOT AUTHORIZED
- **记录日期**：2026-11-29（Asia/Shanghai，UTC+8）。本轮为已授权的报告更新：只修改本文件并推送到现有 PR 分支。这不是合并授权，也不是生产准入。D-07 等原则性正式批准并不构成本 PR 的合并授权。
- **生产准入**：保持关闭
- **本轮未执行**：修改源码、测试、`package.json`、lockfile 或 CI 配置；重新运行测试套件；合并或关闭本 PR；修改 PR 描述、评论或 Review 状态；修改 `main`；修改 PR #5–#12 或其他仓库；编写或部署 Telemetry Adapter；生产部署、流量切换或生产数据变更；把 Integration Accepted 或 Production Accepted 标记为通过。

---

## 1. 文档边界

本文件只记录独立功能分支上的实现、测试、本地检查和与 SHA 一一对应的 GitHub CI 结果。即使单仓 CI 成功，也只代表该 SHA 上的工程检查通过，不代表跨仓验收，不提升生产准入状态，也不构成合并批准。当前 `origin/main` 上的 `recoverFromWal()` **尚未**采用本文件所述的中间损坏 fail-closed 规则；该规则只存在于尚未合并的 PR #4 功能分支。不得把当前 `main` 写成已经满足新的 fail-closed 语义。

必须严格区分：

- **本地测试证据**：2026-11-29 约 09:40 CST、在干净工作区且 HEAD 等于 `b0f823a` 时留下的先前执行记录。必须保留来源标签，不得改标为本轮报告更新时重新运行。本轮未重新执行测试套件。
- **GitHub CI 证据**：仅当 Actions run 的 `headSha` 等于被证明的提交时，才可作为该提交的 CI 证据。run `46201157702` 只证明 `b0f823a`，不证明其后的文档提交。
- **代码与恢复语义说明**：对当前功能分支代码的准确描述，不是生产验证，也不是合并批准。
- **尚未验证的生产假设**：真实断电、生产 at-least-once、下游去重、真实 OpenBot 集成、PostgreSQL、生产 IdP 和生产环境验证等。

不得把下列证据写成“零丢失”“精确一次”或“断电通过”：

- 单条损坏尾行恢复
- 同机 `SIGKILL` 后的文件可见性
- 父目录 `fsync` 调用成功
- 中间损坏记录 fail-closed 的单元/集成测试

**send 成功还不等于事件已经完成 WAL 生命周期。** 只有完成后续耐久清理后，恢复才不会把已导出事件重新拉起。清理前崩溃可能造成重复投递，下游必须按 `idempotencyKey` 去重。本客户端不提供 exactly-once。

本轮 **未做真实断电**。进程崩溃测试不是掉电证明。

代码中的队列/容量默认值（例如 `maxQueueItems` 默认 `10_000`、`maxWalBytes` 默认 `64 * 1024 * 1024`）只是当前实现缺省，**不是**已批准的生产容量、TTL 或 SLO。不得把 64 KiB / 24h / 30s / 60s 或其他候选参数写成已批准值。PR #4 不在 `main` 上，也不是默认依赖。

---

## 2. SHA 与历史 CI（按提交分开，不得混用）

| 引用 | SHA | 本地检查 | CI | 含义 |
| --- | --- | --- | --- | --- |
| 功能分支起点 | `c5779f20c8f9011396cd0aea299f8c2b9cd9e240` | — | — | 建立 `feat/p0-2-telemetry-wal` 时的 `origin/main`；也是当前与 `origin/main` 的 merge-base，以及 GitHub PR `baseRefOid` |
| 当前 `origin/main` | `16b01d99d33b386102bb9b2b248558eb5517e245` | — | — | PR #3 合入后的 `main` tip。相对功能分支 behind 的 3 个提交均只新增 `docs/architecture/handover/P0_1_MERGED_MAIN_BASELINE.md` |
| 更早的历史 run | `365e667` / `1c5c2ca` | — | 46112509294 / 46112441099 | 更早轮次，不得与后续 SHA 混为同一次核验 |
| 负责人 2026-11-28 16:34 决定前的 HEAD | `63279e6e311ec9d9042599ecc5169f26b51c13bc` | 9 个文件 / 59 个测试 | Run [46117273097](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46117273097) success，完成于 2026-11-28 14:35:27 CST | **仅证明 `63279e6`。** 负责人决定：PR #4 保持 OPEN，不批准合并。 |
| 锁竞态 / 清理哨兵 / 初始化后 I/O 代码 | `9d16bc0ae97e33a254d37984d74853c9f5ba3fd0` | 9 个文件 / 66 个测试（2026-11-28 16:45 CST） | 不得单独把更早 run 抄到该 SHA 上 | 三项修复的实现提交 |
| `listTmpFiles` 修复前的文档 HEAD | `b72ec70eef681e72e723a2af8e784e1496c49add` | 同上 66 个测试（文档记录提交） | Run [46127466291](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46127466291) success，完成于 2026-11-28 16:48:01 CST | **仅证明 `b72ec70`。** |
| `listTmpFiles` 代码与测试 | `fb53e6ca5c919c6d52bed40f6a85b00b66923e29` | 当时执行记录：9 个文件 / 71 个测试（2026-11-28 17:09:05 CST）。**那是该提交上的历史执行记录。** | Run [46129186635](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46129186635) success，完成于 2026-11-28 17:10:33 CST。**仅证明 `fb53e6c`。** | 目录读取错误 fail-closed。已是当前代码 HEAD 的祖先，但不得再称为当前 HEAD。 |
| 冻结前文档 HEAD | `8789bf29c955611455f6b618ecf20718d9d193da` | 文档记录提交 | Run [46129328336](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46129328336) success，完成于 2026-11-28 17:12:22 CST。**仅证明 `8789bf2`。** | 不得再称为当前 HEAD。 |
| 冻结正文文档提交 | `a5eff7789e35d42e8d4a39f0ec855f74c3942a75` | 该轮未重新执行 `pnpm run check` | Run [46130161924](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46130161924) success，完成于 2026-11-28 17:22:47 CST。**仅证明 `a5eff77`。** | 不得再称为当前 HEAD。 |
| 上一份已入库报告的文档 HEAD | `8324aa2441145bb1c685df5c8e65694277398f84` | 文档记录提交，未覆盖后续代码修复 | Run [46130248496](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46130248496) success，完成于 2026-11-28 17:23:44 CST。**仅证明 `8324aa2`。** | 仓库中上一份报告停留于此。该报告尚未记录中间损坏 fail-closed 修复。 |
| **最新代码与测试 / 本文件提交前的 PR HEAD** | `b0f823a079cde9345d752ad2cbb3c4ecb22cc8dc` | 先前执行记录（不是本轮报告更新时重新运行）：2026-11-29 约 09:40 CST，干净工作区、HEAD 等于本 SHA；环境记录为 Node v24.22.1、pnpm v10.34.6。`pnpm exec vitest run tests/integration/telemetry-wal-crash-recovery.test.ts`：34/34 passed。`pnpm run check`：76/76 tests passed，TypeScript typecheck 0 errors。`git diff --check`：通过。lint：未运行（项目根目录没有 lint script）。 | Run [46201157702](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46201157702) success，`headSha` 等于本 SHA，完成于 2026-11-29 07:22:25 CST。Job `verify` success。**仅证明 `b0f823a`。** 本轮已独立复核该 run 与 job 结论，不得把 run `46130248496` 或更早 run 抄到本 SHA 上。 | 中间损坏记录 fail-closed、单条尾部损坏有限兼容。 |
| **本报告更新提交** | 本文件所在提交（`b0f823a` 之后的新 SHA） | 仅文档变更；本轮未重新运行测试套件 | **不得沿用** run `46201157702`。必须等待该新 SHA 自己的 CI，且 run 的 `headSha` 必须等于新提交。 | 只更新本报告。不是代码修复，不是合并，也不是生产准入。 |

2026-11-29 12:11–12:14 CST 本轮核验：PR #4 当时 HEAD 为 `b0f823a079cde9345d752ad2cbb3c4ecb22cc8dc`，状态 OPEN、未合并、`mergedAt=null`、`MERGEABLE` / `CLEAN`。GitHub `baseRefOid` 仍为 `c5779f20c8f9011396cd0aea299f8c2b9cd9e240`（与当前 `origin/main` `16b01d99d33b386102bb9b2b248558eb5517e245` 的 merge-base 相同，不等于当前 `main` tip）。相对当前 `origin/main` 为 ahead 14 / behind 3。

2026-11-29 09:38–09:41 CST 的合并前只读审查另有执行记录：`git merge-tree --write-tree origin/main origin/feat/p0-2-telemetry-wal` 退出码 0，得到模拟合并树 `1ccb39f08587e8308381e6cd2153edefb9f301a9`，无 conflict 输出。该树 **不是** 合并提交，也不得当作已合并证据。那次审查不是本轮重新执行，ahead / behind 也不能因为那次模拟或后来的 CI 成功而被视为已经完成合并兼容性审查。

本文件提交前，相对 merge-base 的功能分支变更仍为 9 个文件（+2578 / −47）。相对当前 `main` 的 diff 另包含 main 独有的 `P0_1_MERGED_MAIN_BASELINE.md`（主分支新增，功能分支未修改该路径）。`package.json` 与 `pnpm-lock.yaml` 相对当前 `main` 无差异。本文件更新只修改已有报告路径，不新增源码或测试文件。

---

## 3. 修复历史（按主题；当前恢复语义以 `b0f823a` 为准）

以下 3.1–3.4 记录已被当前代码 HEAD 包含的既有修复，出处分别以标注 SHA 为准。3.5 是当前代码 HEAD 相对上一份入库报告新增、且必须写入本文件的规则。这些规则目前只存在于功能分支，**尚未合入 `main`**。

### 3.1 优先级 1：stale lock 回收竞态与 close() TOCTOU（`9d16bc0`）

**确认的问题：** `${wal}.lock` 曾是协作式 `O_EXCL` + pid/starttime 协议。stale 回收是 check-then-act，存在双活持有者窗口；`close()` 在检查归属后 unlink 也存在 TOCTOU。

**修复机制：** 在 Linux 上，活锁独占改为进程生命周期内的抽象 Unix socket（`\0aiopt-wal-<sha256(walPath)>`）。先绑定 socket，再写入 lock cookie。`close()` 只在仍持有 socket 且重新核对 pid+starttime 仍属于自己后，才删除 cookie，然后释放 socket。空锁文件：若已有活持有者，视为初始化竞争，不 unlink；若没有活持有者，空 cookie 视为崩溃残留，可由新持有者覆盖。

这仍不是对 WAL 本身的内核 flock。非 Linux 平台 fail-closed。无视 socket 协议的进程仍可写 WAL。

### 3.2 优先级 2：成功 send 后的清理窗口中 `.complete` 复活（`9d16bc0`）

空队列清理先写入并 fsync `${wal}.cleanup` 哨兵，再删除全部 tmp（含 `.complete`），再 unlink 最终 WAL，最后删除哨兵。恢复时若哨兵存在，**永不晋升** `.complete`。`exportedCount` 只在耐久 persist/cleanup 成功后增加。send 成功但清理前崩溃仍可能 at-least-once 重放，消费者必须按 `idempotencyKey` 去重。

### 3.3 优先级 3：WAL 初始化成功后的读写失败必须 fail-closed（`9d16bc0`）

初始化成功后的 WAL 读/写/清理失败抛出 `TelemetryWalIoError`，并将 `walStatus` 置为 `io_failed`。之后的 `enqueue` / `flush` 不再静默降级。JSON 解析失败按第 3.5 节的记录规则处理，不把解析失败伪装成 I/O 失败，也不把解析失败伪装成成功恢复。

### 3.4 `listTmpFiles()` 不得把目录读取错误当成空目录（`fb53e6c`）

除 `ENOENT`（目录不存在，视为没有残留 tmp）外，`readdir` 错误必须向上抛出。初始化阶段包装为 `TelemetryWalInitError`，不得将 WAL 标记为 `enabled`，并释放已获取的锁。成功 send 后的清理阶段若目录读取失败，保留 sentinel 与最终 WAL，进入 `io_failed` 并抛出 `TelemetryWalIoError`。

### 3.5 本轮代码修复：中间损坏记录必须 fail-closed（`b0f823a`）

**提交：** `b0f823a079cde9345d752ad2cbb3c4ecb22cc8dc`
**Message：** `fix(telemetry): fail closed on corrupt middle WAL records`
**仅修改两个文件：** `packages/telemetry-sdk/src/index.ts`、`tests/integration/telemetry-wal-crash-recovery.test.ts`

**确认的问题：** 直至 `8324aa2`（含上一份入库报告所描述的“损坏尾行仍按原策略跳过”），功能分支上的 `recoverFromWal()` 对任意 `JSON.parse` 失败都计入 `walWriteErrorCount` 并继续解析后续行。若 WAL 中为有效记录 A、损坏记录 B、有效记录 C，恢复会跳过 B 并继续恢复 C，客户端仍可能进入 `enabled`。这违反 WAL 完整性与 fail-closed 要求。上一份入库报告未记录该缺口，也未记录本修复。当前 `origin/main` 仍会静默跳过任意损坏行；在 PR #4 合并之前，不得把 `main` 写成已经具备本节规则。

**当前功能分支规则（实现：`packages/telemetry-sdk/src/index.ts` 的 `recoverFromWal()`，由 `acquireWalLockAndRecover()` 在初始化路径调用）：**

1. **WAL 文件格式**：最终 WAL 仍是 UTF-8 JSONL。每条非空行应是一个 `TelemetryEvent` 的 `JSON.stringify` 结果；文件以 `\n` 分隔，序列化时在非空快照末尾保留换行。初始化阶段不改写该文件。功能分支额外使用 sidecar（`${wal}.lock` cookie、`${wal}.cleanup` 哨兵、`${wal}.tmp.<pid>.partial` / `${wal}.tmp.<pid>.complete`），它们不是最终 WAL 记录格式的一部分。当前 `main` 上的旧实现使用 `${wal}.tmp.<pid>`（无 `.partial` / `.complete` 后缀）；这不影响最终 JSONL 兼容，但升级时“仅有旧式 tmp、没有最终 WAL”的残留不会被晋升，见第 8 节。
2. **恢复流程**：`acquireWalLockAndRecover()` 先获取独占锁，再 `reconcileLeftoverTmps()`，再 `recoverFromWal()`，成功后才清除 cleanup sentinel，并将 `walEnabled=true`、`walStatus="enabled"`。`recoverFromWal()` 只读取最终 WAL：按原始行序扫描，忽略长度为 0 的空行，先将成功 `JSON.parse` 的事件放入临时数组，**在所有非尾部记录验证成功之前，不得写入内存队列**。这里的“验证”是指 JSON 解析成功，不是更广泛的 schema 或业务校验。
3. **单条尾部损坏容忍**：若损坏的是**最后一条非空记录**，且仅此一条损坏，则按当前策略忽略该记录，并恢复前面的有效记录。例如 `A`、`B`、损坏尾行：恢复 A 和 B，初始化成功，损坏记录不入队。初始化过程中原始 WAL 字节不得被改写；后续正常持久化仍可按既有机制更新 WAL。**尾记录容错是既定恢复策略，不是对损坏原因的证明；不能断言所有尾部损坏都是截断写入。** 实现注释中的 “truncated trailing write” 只是设计说明，不构成取证结论。
4. **中间损坏 fail-closed**：中间记录损坏且后续存在有效记录时，初始化失败，fail closed。例如 `A`、损坏 `B`、有效 `C`（或其后还有 `D`）：抛出普通 `Error`（消息形如 `Corrupt WAL record at line N; only the final non-empty record may be ignored`），由 `acquireWalLockAndRecover()` 包装为 `TelemetryWalInitError`（`code=WAL_INIT_FAILED`）。不得恢复为仅含 A 与 C 的成功队列。
5. **多条损坏 fail-closed**：出现两条或以上损坏记录时，即使它们位于文件尾部、即使它们连续，也必须失败。例如 `A`、损坏 `B`、损坏 `C`：不得只忽略最后一条后成功。
6. **空行**：长度为 0 的行被忽略，不作为 WAL 记录处理，也不把空行计为“最后一条非空记录”。因此 `A`、空行、`B`、空行、损坏尾行、空行 仍可按单条尾部损坏规则恢复 A 和 B。
7. **初始化失败时的客户端、队列与锁**：构造函数不会成功返回可用客户端；`walEnabled` 保持/置为 `false`，不会进入 `enabled` / ready。因解析失败发生在入队之前，失败对象即使被丢弃也不会带着部分恢复队列继续工作。`catch` 路径执行 `walLock = undefined` 并 `acquired.lock.close()`，释放锁；测试验证随后可以重新获取 WAL 锁。
8. **原始 WAL 在初始化期间不变**：`recoverFromWal()` 不包含 write / rename / unlink。失败路径在入队前抛出，也不改写文件。单条尾部损坏的成功初始化同样不在 init 阶段改写原文件。测试用原始字节对比验证这一点。

不得将整个 WAL 清空作为错误恢复方式，不得把兼容范围扩大为“忽略所有无法解析的行”。

测试（均在 `tests/integration/telemetry-wal-crash-recovery.test.ts`，并且验证真实文件字节与失败后锁释放）：

- `fails closed when a middle WAL record is corrupt and a later valid record exists`
- `recovers valid records and ignores a single corrupt trailing non-empty WAL record`
- `fails closed when two trailing WAL records are corrupt`
- `ignores empty lines and a single corrupt trailing non-empty WAL record`
- `fails closed when a corrupt JSON record sits between valid WAL records`

---

## 4. 四个指定风险及当前恢复语义的处理位置

实现位置：`packages/telemetry-sdk/src/index.ts`、`packages/telemetry-sdk/src/wal-lock.ts`。当前恢复语义以 `b0f823a` 的 `recoverFromWal()` 为准；锁与清理哨兵以 `9d16bc0` 为准；目录读取 fail-closed 以 `fb53e6c` 为准。

多实例互斥、遗留 tmp、父目录 fsync、以及 flush 串行化 / in-flight 不被容量淘汰等既有约束仍然成立，并叠加第 3 节修复。父目录 `fsync` 已实现并在先前测试环境调用成功。**未做真实断电。**

---

## 5. Phase 0 必须项

依据 `docs/architecture/handover/PHASE0_EXECUTION_PLAN.md` 的 P0-2 条款：独立子进程 SIGKILL 恢复、部分写入与 tmp 策略、rename 后恢复、父目录 fsync（非断电通过）、容量丢弃审计、按 `idempotencyKey` 的至少一次重放、同一路径并发拒绝，均仍覆盖。其后已额外覆盖双进程锁竞争、清理窗口组合故障、初始化后写路径 I/O fail-closed、目录读取故障注入，以及中间损坏 / 多条损坏的 fail-closed 与单条尾部损坏有限兼容。

---

## 6. 本地检查

### 6.1 历史执行记录（不得改标为当前代码 HEAD 的复现）

`fb53e6ca5c919c6d52bed40f6a85b00b66923e29` 上曾于 2026-11-28 17:09:05 CST 执行 `pnpm run check`：Test Files 9 passed (9)，Tests 71 passed (71)。那是该历史 SHA 的执行记录，不是 `b0f823a` 的复现。

### 6.2 `b0f823a` 上的先前执行记录（不是本轮报告更新时重新运行）

以下结果来自 2026-11-29 约 09:40 CST、在干净工作区、功能分支 `feat/p0-2-telemetry-wal`、提交 `b0f823a079cde9345d752ad2cbb3c4ecb22cc8dc` 上的先前执行记录。当时本地 HEAD 与 `origin/feat/p0-2-telemetry-wal` 及 PR head 一致。环境记录为：Node v24.22.1，pnpm v10.34.6。根 `package.json` 无独立 lint 脚本；`pnpm run check` 定义为 `pnpm run typecheck && pnpm run test`。Lint 记为 NOT RUN。本轮报告更新 **没有** 重新运行这些命令，不得把它们写成当前这一轮的复现。

```text
$ pnpm install --frozen-lockfile
# 退出码 0；2026-11-29 09:40:17 CST；Lockfile is up to date
# 有既有警告：Ignored build scripts: esbuild@0.28.2（未跳过 lockfile）

$ pnpm exec vitest run tests/integration/telemetry-wal-crash-recovery.test.ts
# 退出码 0；2026-11-29 09:40:41–09:40:46 CST（Start at 09:40:42 CST）
# Test Files  1 passed (1)
#      Tests  34 passed (34)
# failed 0；skipped 0；Duration 3.99s

$ pnpm run check
# 退出码 0；2026-11-29 09:40:49–09:40:56 CST（vitest Start at 09:40:52 CST）
# tsc --noEmit：无输出，TypeScript 错误数 0
# Test Files  9 passed (9)
#      Tests  76 passed (76)
# failed 0；skipped 0；Duration 3.69s

$ git diff --check
# 通过（先前执行记录；当时工作区干净）
```

第 3.5 节列出的 5 个新增回归测试包含在上述 34 个 WAL 测试与 76 个全量测试中。既有 WAL crash-recovery 测试未被删除或削弱。

本地通过 **不是** GitHub CI，也不是跨仓或生产验收。

---

## 7. GitHub CI

PR：https://github.com/flykingvip-cloud/ai-optimization/pull/4 （OPEN，**未合并**，未获合并授权）

**`b0f823a` 已核验（本轮独立复核 GitHub 实况，2026-11-29 12:12–12:14 CST）：**

- SHA：`b0f823a079cde9345d752ad2cbb3c4ecb22cc8dc`
- Run：https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46201157702
- Job：https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46201157702/job/141153425733
- Event：`pull_request`
- Workflow：`CI` / 唯一必需 job：`verify`（job id `141153425733`）
- 结论：run `success`；job `verify` `success`
- 创建时间：2026-11-29 07:20:55 CST；job 07:22:08–07:22:24 CST；run 完成于 2026-11-29 07:22:25 CST
- 本轮复核到的步骤与日志：TypeScript typecheck SUCCESS（`tsc --noEmit`，日志中该命令与下一全部署步骤之间无 TypeScript 错误输出）；Contract, Security, Resilience, Persistence & Unit Tests SUCCESS（日志：Test Files 9 passed (9)，Tests 76 passed (76)，其中 `tests/integration/telemetry-wal-crash-recovery.test.ts` 为 34 tests）；Dependency vulnerability audit SUCCESS（`No known vulnerabilities found`）；Secret scanning 步骤结论 SUCCESS
- 本工作流没有独立的 Test job 或 Build job
- **该 run 只证明 `b0f823a`。** 不得把 run `46130248496`（仅证明 `8324aa2`）、`46130161924`（仅证明 `a5eff77`）、`46129186635`（仅证明 `fb53e6c`）或更早成功结果抄到本 SHA 上。该 run 也 **不是** 本报告更新提交的 CI，更不是未来可能产生的合并提交的 CI。

CI 成功只证明该 SHA 上的单仓工程检查通过。它不是跨仓验收，不是生产验收，也不是合并或部署授权。ahead / behind 状态需要单独做合并兼容性审查，不能用 CI 成功替代。

---

## 8. 遗留限制、兼容性说明与未验证事项

1. **未做真实断电。** 父目录 fsync 已实现并在先前测试环境调用成功，但不构成掉电耐久性证明。进程 `SIGKILL` 测试不是 power-loss 证明。真实断电一致性仍未关闭。
2. 活锁独占依赖 Linux 抽象 Unix socket，仍是协作式协议，不是对 WAL 文件的内核 flock。无视该协议的进程仍可写同一 WAL。非 Linux 平台当前 fail-closed。
3. 交付语义是 at-least-once，不是 exactly-once。rename 之前未提交的写入仍可能丢失。生产环境 at-least-once 行为 **未验证**。
4. **send 成功还不等于 WAL 生命周期结束。** 清理前崩溃可能重复投递。下游基于 `idempotencyKey` 的实际去重效果在生产中 **未验证**。
5. 部分批次成功依赖下游按 `idempotencyKey` 去重；客户端会重试整批。
6. 若 `fsync(dir)` 在 persist/cleanup 中失败，现在会进入 `io_failed` 并抛出；该失败本身不会回滚已经发生的 rename/unlink。
7. 真实生产 IdP、PostgreSQL 持久化、真实 OpenBot 集成和生产环境验证 **尚未验收**。本轮未改 OIDC/JWKS、OpenBot、Knowledge SDK、PostgreSQL 或对外 HTTP 契约。
8. **与当前 `main` 的 SDK 行为差异（不是文件冲突，但是调用方语义变化；PR #4 仍未合并）：** 功能分支在初始化失败时抛出 `TelemetryWalInitError`；同一 `walFilePath` 上第二活客户端抛出 `TelemetryWalLockError`（需先 `close()` 或前一进程退出）；初始化后 I/O 失败抛出 `TelemetryWalIoError`；中间损坏不再静默跳过。当前 `main` 仍会静默跳过任意损坏行。公开 API 以附加导出和附加 metrics 字段为主，但构造/恢复行为相对 `main` 上的旧客户端是破坏性收紧。本仓库内生产代码路径没有 `BoundedTelemetryClient` 调用方；受影响的同仓测试已在功能分支更新或保持兼容，并包含在 76 个通过测试中。
9. **升级路径中的旧式 tmp 命名：** 当前 `main` 写入 `${wal}.tmp.<pid>`；功能分支写入 `${wal}.tmp.<pid>.partial` / `.complete`。最终 JSONL 格式兼容。若升级时只留下旧式 tmp 且最终 WAL 缺失，新的 `reconcileLeftoverTmps()` 会把无 `.complete` 后缀的 tmp 视为 `other` 并丢弃，不会晋升。生产准入关闭期间这是记录在案的升级风险，不是合并冲突。
10. 单仓 CI 或本地 `pnpm run check` **不能**代替跨仓生产验收。本报告更新提交以及未来若发生实际合并，都将产生新的 SHA，必须等待该 SHA 自己的 CI，不得沿用 run `46201157702`。

---

## 9. 三层门禁（互相独立，不得混淆）

| 门禁 | 含义 | 本文件记录的状态 |
| --- | --- | --- |
| Engineering Complete | 当前代码 HEAD 上的 WAL 锁、崩溃恢复（含中间损坏 fail-closed 与单条尾部损坏有限兼容）、cleanup sentinel、I/O fail-closed、对应测试，以及可对应该代码 SHA 的单仓 GitHub CI 已完成 | **本轮 WAL 修复可判定 PASS（仅针对 `b0f823a` 的单仓工程检查）。** 依据：先前执行记录中的 `pnpm run check`（76/76，2026-11-29 09:40:52 CST）与已独立复核的 CI run [46201157702](https://github.com/flykingvip-cloud/ai-optimization/actions/runs/46201157702)。旧冻结曾以 `fb53e6c` / 71 个测试为依据；该结论不得自动平移到未包含中间损坏修复的文档 HEAD `8324aa2`，也不得称为对任何后续 SHA 或合并提交的验收。通过本门禁 **不是** 合并授权。 |
| Integration Accepted | 真实 OpenBot 遥测接入和目标基础设施验证通过 | **NOT PASSED。** 尚未完成真实 OpenBot 遥测集成和目标基础设施验证。单仓 CI 成功不等于跨仓验收。 |
| Production Accepted | 生产环境安全、可靠性和运维验收全部通过 | **NOT PASSED。** 未进行生产环境安全、可靠性和运维验收。生产准入保持关闭。 |

明确状态：

- PR Merge = NOT AUTHORIZED
- Production Deployment = NOT AUTHORIZED

2026-11-28 16:34 CST，负责人正式决定：PR #4 保持 OPEN，不批准合并。2026-11-28 17:05 CST 的跟进只授权关闭 `listTmpFiles()` 静默吞错缺口。2026-11-28 17:17 CST，负责人确认当时的 P0-2 代码修复作为工程事项通过，并授权证据归档与门禁冻结，**明确不是合并授权**。其后 `b0f823a` 是另一次已授权的代码修复，仍 **未授权合并**。本文件只归档该修复后的工程报告与验收边界，不扩大任何原则性批准的范围，也不把建议写成正式 APPROVED 合并令。不得把本文件当作 Integration Accepted、Production Accepted、生产就绪声明或已生效的合并决定。

---

## 10. 建议的下一阶段（仅记录，本轮不启动）

需要负责人 **分别**决定，不得捆绑；下列建议不是批准：

1. 是否进入 PR #4 的合并决策。先前合并前只读审查未发现与当前 `main` 的文件冲突，main 独有的 3 个提交只新增 P0-1 文档，不会覆盖 `recoverFromWal()` 的 fail-closed 逻辑。**这只是可以进入决策的建议，不是合并批准。** ahead / behind 仍须单独审查。若批准合并，必须在合并后 SHA 上重新核验 CI。合并、push 到 `main`、rebase 与强制更新仍未授权。
2. 跨仓适配器审计、集成验收和生产准入仍须另获授权。在获得独立授权之前，不实施跨仓代码变更、不编写或部署 Telemetry Adapter，也不做生产部署或流量切换。

本报告更新提交将产生新的 HEAD。必须等待该新 SHA 自己的 CI，不得沿用 run `46201157702`。
