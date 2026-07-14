# Azure Web App 部署指南

推荐生产方案：将 KidWatch **Web 容器**部署到 [Azure App Service（Web App for Containers）](https://learn.microsoft.com/azure/app-service/overview)。数据使用容器内 **SQLite** 文件，挂载持久化存储即可，**无需** Azure Database for PostgreSQL。

若你更习惯在虚拟机上跑 `docker compose`，见 [azure-deployment.md](azure-deployment.md)。

## 架构

```
GitHub (push master)
    │
    ▼
GitHub Actions
    │  build web/Dockerfile
    │  push ghcr.io/<owner>/kidwatch:<sha>
    ▼
Azure Web App (Linux Container)
    │  /data  ← 持久化卷（SQLite）
    │  SESSION_SECRET / NEXT_PUBLIC_API_URL / ...
    ▼
file:/data/kidwatch.db
```

## 1. 准备 Azure 资源

### 1.1 Web App for Containers

1. 创建 **Web App**，运行时选择 **Docker Container** / **Linux**
2. 先可使用任意公共镜像占位；正式镜像由 Actions 推送后覆盖

### 1.2 持久化 SQLite（必做）

App Service 容器本地磁盘在重启/换实例后可能丢失。请为 `/data` 挂载持久存储：

**方式 A — Azure Files（推荐）**

1. 创建 Storage Account + File Share（例如 `kidwatch-data`）
2. Web App → **Configuration** → **Path mappings** / **挂载存储**
3. 挂载到容器路径：`/data`
4. 保持 `DATABASE_URL=file:/data/kidwatch.db`

**方式 B — 单实例临时验证**

仅用于试用；不要依赖未挂载卷的数据长期存活。

### 1.3 Application settings

| 名称 | 示例 / 说明 |
|------|-------------|
| `DATABASE_URL` | `file:/data/kidwatch.db` |
| `SESSION_SECRET` | `openssl rand -hex 32` |
| `NEXT_PUBLIC_API_URL` | `https://<your-app>.azurewebsites.net` |
| `COOKIE_SECURE` | `true`（必须 HTTPS） |
| `NODE_ENV` | `production` |
| `WEBSITES_PORT` | `3000`（容器内监听端口） |

> 应用启动时 Dockerfile 会执行 `prisma db push` 同步表结构。这是新项目约定；若库文件坏了，删掉 `/data/kidwatch.db` 重建即可，代码不做旧库兼容。

### 1.4 下载发布配置文件

在 Azure 门户：Web App → **Deployment Center** / **Get publish profile**，下载 `*.PublishSettings` 全文，写入 GitHub Secret。

## 2. 配置 GitHub

仓库 → **Settings → Secrets and variables → Actions**，添加：

| Secret | 说明 |
|--------|------|
| `AZURE_WEBAPP_PUBLISH_PROFILE` | 发布配置文件全文 |
| `AZURE_WEBAPP_NAME` | Web App 名称（也可用 Repository Variable） |

镜像默认推送到 **GitHub Container Registry**（`ghcr.io`），使用 `GITHUB_TOKEN`。

若仓库为**私有**，或 GHCR 包默认私有导致 Azure 拉不到镜像：

1. 打开 GitHub → Packages → `kidwatch` → Package settings → 设为 **Public**；或
2. 在 Azure Web App 配置 GHCR 登录凭据（用户名 + PAT，需 `read:packages`）；或
3. 改用 Azure Container Registry（见下文）

公开开源仓库通常把 package 设为 Public 最简单。

## 3. 触发部署

Workflow：`.github/workflows/deploy-azure.yml`

- 推送到 `master`（改动涉及 `web/` 等）
- 或手动：**Actions → Deploy to Azure Web App → Run workflow**

流程：构建镜像 → 推送 GHCR → `azure/webapps-deploy` 部署。

访问：`https://<your-app>.azurewebsites.net`

## 4. 验证清单

- [ ] 首页可打开
- [ ] 可注册家庭账户
- [ ] 重启 Web App 后账户数据仍在（确认 `/data` 已挂载）
- [ ] `/admin`、`/watch` 正常

查看日志：Azure 门户 → **Log stream**，或：

```bash
az webapp log tail --name <AZURE_WEBAPP_NAME> --resource-group <RESOURCE_GROUP>
```

## 5. 改用 Azure Container Registry（可选）

1. 创建 ACR，启用 Admin 或使用服务主体
2. Secrets：`ACR_LOGIN_SERVER`、`ACR_USERNAME`、`ACR_PASSWORD`
3. 修改 `deploy-azure.yml` 的 login / tag / push
4. Web App 容器设置指向 ACR 镜像

## 6. 环境变量示例

对应 `web/.env.production.example`：

```bash
DATABASE_URL="file:/data/kidwatch.db"
SESSION_SECRET="<openssl rand -hex 32>"
NEXT_PUBLIC_API_URL="https://<your-app>.azurewebsites.net"
COOKIE_SECURE="true"
NODE_ENV=production
```

通过 Azure **Application settings** 注入，不要把真实密钥提交进 Git。

## 7. CI 与 CD

| Workflow | 作用 |
|----------|------|
| `ci.yml` | PR / push：install、lint、build |
| `deploy-azure.yml` | 构建并推送镜像，部署到 Azure Web App |

## 相关文档

- [快速开始](getting-started.md)
- [VM + Docker Compose](azure-deployment.md)
- [Microsoft：Custom Container CI/CD](https://learn.microsoft.com/azure/app-service/deploy-container-github-action)
