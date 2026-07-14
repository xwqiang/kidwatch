# Azure 生产部署指南

## 服务器环境

| 项目 | 值 |
|------|-----|
| 主机 | `azure`（20.205.22.233） |
| 部署目录 | `/data/kidwatch` |
| Web 端口 | **3001**（3000 已被 new-api 占用） |
| 数据库 | Docker 容器 `kidwatch-db`，仅本机 5432 |

## 首次部署

### 1. 本地同步代码

```bash
./scripts/sync.sh
```

### 2. SSH 到服务器配置环境

```bash
ssh azure
cd /data/kidwatch

# 创建生产环境配置
cp .env.production.example .env
cp web/.env.production.example web/.env

# 编辑配置（必须修改密码和密钥！）
nano .env          # 数据库密码
nano web/.env      # SESSION_SECRET、API 地址
```

两处密码需保持一致。`web/.env` 中需要修改的项：

```bash
POSTGRES_PASSWORD=<强密码>
SESSION_SECRET=<openssl rand -hex 32 生成>
```

同时更新 `docker-compose.yml` 顶层的 `POSTGRES_PASSWORD` 环境变量，保持与 `.env` 一致。

### 3. 启动服务

```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### 4. 验证

- 家长后台：http://20.205.22.233:3001/admin
- 儿童端：http://20.205.22.233:3001/watch

## 日常更新

```bash
# 本地
./scripts/sync.sh

# 服务器
ssh azure 'cd /data/kidwatch && ./scripts/deploy.sh'
```

## 常用命令

```bash
./scripts/deploy.sh --status   # 查看容器状态
./scripts/deploy.sh --logs     # 查看 Web 日志
./scripts/deploy.sh --stop     # 停止服务
./scripts/deploy.sh --build    # 仅重新构建镜像
```

## 端口说明

```
3000  → new-api（已有，不可占用）
3001  → KidWatch Web（本服务）
5432  → KidWatch PostgreSQL（仅 127.0.0.1，不暴露公网）
```

## 安全建议

1. **修改默认密码** — `POSTGRES_PASSWORD` 和 `SESSION_SECRET` 必须更换
2. **数据库不暴露公网** — docker-compose 已绑定 `127.0.0.1:5432`
3. **Azure NSG** — 在 Azure 网络安全组中仅开放必要端口（22, 3001）

## 本地开发 vs 生产

| | 本地开发 | Azure 生产 |
|---|---|---|
| Compose 文件 | `docker-compose.dev.yml` | `docker-compose.yml` |
| Web 端口 | 3000（npm run dev） | 3001（Docker） |
| 环境配置 | `web/.env.example` | `web/.env.production.example` |
| Cookie Secure | false | false |
