# OFFLINE_AMD64_IMAGE_RECEIPT.md

> **`ai-optimization` `linux/amd64` 镜像构建与离线 `docker save/load` 实操收据**  
> **验收时间**：2026-12-01 19:10 Asia/Shanghai（UTC `2026-12-01T11:08:47Z`）  
> **用途**：补齐 1+3 私有节点（`x86_64`）所需的 `linux/amd64` 目标架构镜像构建、`/app/dist/build-info.json` 校验及离线 tar 分发实操证明。本收据不构成 `PRODUCTION_GO`。

---

## 1. 构建基线与镜像标识

| 项 | 实测值 |
| --- | --- |
| 源码仓库与 40 位 SHA | `flykingvip-cloud/ai-optimization` `main` `c0e5b89218ed5c228c38aec3629ea330616a18a9` |
| 目标架构 | `linux/amd64`（经 `docker buildx build --platform linux/amd64 --load` 构建） |
| 镜像标签 | `ai-optimization:amd64-c0e5b89` |
| 镜像 ID（保存前） | `sha256:7802075b9ce98accd193fe36a071b584316dc5415da476dfd298b40eb0f4fe1f` |
| 镜像 ID（删除后 `docker load` 恢复） | `sha256:7802075b9ce98accd193fe36a071b584316dc5415da476dfd298b40eb0f4fe1f`（100% 一致） |
| 离线 Tar 体积 | `347,081,216` 字节（约 331.0 MiB） |
| 离线 Tar SHA-256 | `c6b14cee0abe7688190278f4c39709d95f8b5abba8616fc6c063b5a6c6fb20b3` |

---

## 2. 容器内 `/app/dist/build-info.json` 实测（`--platform linux/amd64 --network none --read-only`）

```json
{
  "schemaVersion": 1,
  "service": "ai-optimization",
  "commit": "c0e5b89218ed5c228c38aec3629ea330616a18a9",
  "builtAt": "2026-12-01T11:08:47Z"
}
```

---

## 3. 离线分发命令模板（私有化现场）

```bash
# 1. 构建机导出并生成校验和
docker save -o ai-optimization-amd64-c0e5b89.tar ai-optimization:amd64-c0e5b89
shasum -a 256 ai-optimization-amd64-c0e5b89.tar > ai-optimization-amd64-c0e5b89.tar.sha256

# 2. 私有化主机校验并导入
sha256sum -c ai-optimization-amd64-c0e5b89.tar.sha256
docker load -i ai-optimization-amd64-c0e5b89.tar
docker image inspect --format '{{.Id}} {{.Os}}/{{.Architecture}}' ai-optimization:amd64-c0e5b89
```
