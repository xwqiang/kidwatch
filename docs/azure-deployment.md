# Azure 虚拟机部署指南（Docker Compose）

本指南适用于在 **Azure VM**（或任意 Linux 主机）上用 Docker Compose 部署 KidWatch。数据为容器卷内的 **SQLite**，无需独立数据库服务。

PaaS 方案见 [Azure Web App 部署](azure-webapp.md)。

## 环境假设

| 项目 | 建议值 |
|------|--------|
| 主机 | 可通过 SSH 访问的 Linux VM |
| 部署目录 | `/data/kidwatch`（可用环境变量覆盖） |
| Web 端口 | 宿主机 `3001` → 容器 `3000` |
| 数据库 | SQLite 文件，Compose volume `kidwatch_data` → `/data` |

## 首次部署

### 1. 同步代码

```bash
./scripts/sync.sh
./scripts/sync.sh --dry-run
REMOTE_HOST=my-vm REMOTE_PATH=/opt/kidwatch ./scripts/sync.sh
```

### 2. 配置环境

```bash
ssh azure
cd /data/kidwatch

cp web/.env.production.example web/.env
nano web/.env   # 修改 SESSION_SECRET、NEXT_PUBLIC_API_URL
```

示例：

```bash
DATABASE_URL="file:/data/kidwatch.db"
SESSION_SECRET=<openssl rand -hex 32>
NEXT_PUBLIC_API_URL="http://<你的公网IP或域名>:3001"
COOKIE_SECURE="false"   # 已配置 HTTPS 则改为 true
```

### 3. 启动

```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### 4. 验证

- 家长后台：`http://<host>:3001/admin`
- 儿童端：`http://<host>:3001/watch`

## 日常更新

```bash
./scripts/sync.sh
ssh azure 'cd /data/kidwatch && ./scripts/deploy.sh'
```

## 常用命令

```bash
./scripts/deploy.sh --status
./scripts/deploy.sh --logs
./scripts/deploy.sh --stop
./scripts/deploy.sh --build
```

## 安全建议

1. 更换 `SESSION_SECRET`
2. 网络安全组仅开放必要端口；生产建议 HTTPS
3. 定期备份 Docker volume（内含 SQLite 文件）
4. 不要把真实密钥提交到 Git

备份 volume 示例：

```bash
sudo docker run --rm -v kidwatch_data:/data -v "$(pwd)":/backup alpine \
  tar czf /backup/kidwatch-data.tgz -C /data .
```

## 与 Azure Web App 的选择

| | Azure Web App | 本方案（VM + Compose） |
|---|---|---|
| 运维 | 托管 + Actions 推镜像 | 自管 VM / SSH |
| 数据 | 挂载 Azure Files 到 `/data` | Docker named volume |
| 费用 | App Service（+ 可选 Files） | 一台 VM |

CI/CD：见 [azure-webapp.md](azure-webapp.md) 与 `.github/workflows/deploy-azure.yml`。
