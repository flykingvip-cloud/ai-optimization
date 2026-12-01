# CONTAINER_SMOKE_ACCEPTANCE_REPORT.md

> **双镜像同编排（方案 B）真容器冒烟验收收据**  
> **验收时间**：2026-12-01 17:38 Asia/Shanghai（UTC `2026-12-01T09:38:17Z`）  
> **定位**：补齐 `1+3 多产品标准化部署架构规划` 审阅指出的真容器冒烟收据、镜像 `/app/dist/build-info.json` 溯源、后台周期 `flush()` 调度及 `NetworkMode=host` 回环适配。

---

## 1. 源码与镜像基线

| 仓库 | 分支与 40 位 SHA | 关键变更 |
| --- | --- | --- |
| `flykingvip-cloud/ai-optimization` | `main` `11cb23bdf5ca693d321d6fd7a05f24c735ee3e9a` | `Dockerfile` 写入 `/app/dist/build-info.json`、`GET /healthz`、`services/http-api/src/main.ts` |
| `flykingvip-cloud/openbot-vp` | `main` `a9b020cd1a3b919b7b1f1e0761d5b708a17369f2` | [PR #447](https://github.com/flykingvip-cloud/openbot-vp/pull/447)：`OpenBotTelemetryAdapter` 后台周期 `flush()`（单飞防重入 + `.unref()`）、`docker-compose.ai-optimization.yml` 回环端口适配、`env.production.example` 与 `env-authority-matrix.md` 更新 |

---

## 2. Docker 镜像构造与 `/app/dist/build-info.json`

- 构建命令：
  ```bash
  docker build \
    --build-arg GIT_COMMIT=11cb23bdf5ca693d321d6fd7a05f24c735ee3e9a \
    --build-arg BUILT_AT=2026-12-01T09:38:17Z \
    -t ai-optimization:local .
  ```
- 镜像 ID / Digest：`sha256:199c312183b69754553e24cd6b7c7ad31afcabb5fe2804b3eb93358ac21db9aa`
- 容器内 `/app/dist/build-info.json` 实测内容：
  ```json
  {
    "schemaVersion": 1,
    "service": "ai-optimization",
    "commit": "11cb23bdf5ca693d321d6fd7a05f24c735ee3e9a",
    "builtAt": "2026-12-01T09:38:17Z"
  }
  ```

---

## 3. 真容器端到端冒烟实测（`DOCKER_SMOKE_PASS`）

- 启动方式：非 root 容器运行 `ai-optimization:local`，仅绑定回环 `127.0.0.1:18090:8090`，配置 EdDSA 公钥（`AI_OPT_JWT_PUBLIC_KEYS_JSON`）与控制面引导绑定（`AI_OPT_CONTROL_PLANE_BOOTSTRAP_JSON`）。
- 核验项与观测结果：
  1. `GET http://127.0.0.1:18090/healthz` → **`200 OK`**；
  2. `openbot-vp` 真实 `OpenBotTelemetryAdapter` 入队 Enterprise `runtime.run.completed`（`run_docker_smoke_2`）并经 EdDSA Bearer JWT 发送至容器 → **`202 Accepted`**（`exportedCount: 1`、`queuedCount: 0`、`exportErrorCount: 0`）；
  3. `GET http://127.0.0.1:18090/v1/telemetry/events` → **`persistedEvents: 1`**，`traceContext.runId = "run_docker_smoke_2"`；
  4. 测试容器已自动销毁清理（`--rm`）。
- OpenBot 侧同期单测与诊断复验（PR #447）：
  - `adapter.test.ts`（含后台周期 `flush()` 与单飞并发保护）+ `result-service.test.ts` + `model-call-evidence.isolation.test.ts`：**3 文件、34/34 通过**；
  - `node scripts/ci-diagnostic-delta.mjs --base origin/main --candidate HEAD`：**`tsgo new=0`、`oxlint new=0`**。

---

## 4. 准入边界声明

- 本收据证明 `ai-optimization` 容器镜像构建、溯源注入、回环暴露与 OpenBot 适配器端到端联调在**非生产本机容器环境**已通过；
- 本收据**不构成** `PRODUCTION_GO`，1+3 现网主机仍须先完成阶段 0 只读采集、Staging 演练与正式 `PRODUCTION_GO`。
