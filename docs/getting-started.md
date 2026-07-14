# 快速开始

本文说明如何在本地运行 KidWatch。

## 前置要求

| 工具 | 版本 |
|------|------|
| Node.js | 22+ |
| npm | 10+（随 Node 安装） |

数据库为 **SQLite 文件**，本地开发**不需要** Docker / PostgreSQL。

## 1. 克隆仓库

```bash
git clone https://github.com/xwqiang/kidwatch.git
cd kidwatch
```

## 2. 配置并启动 Web

```bash
cd web
cp .env.example .env
npm install
npm run db:setup
npm run dev
```

默认数据库文件：`web/data/kidwatch.db`（已加入 `.gitignore`）。

打开 http://localhost:3000 ：

1. 注册家庭账户（账户名 + 登录密码 + 家长密码）
2. 进入 `/admin` 管理视频
3. 使用同一账户登录后进入 `/watch` 观看

## 常用命令

在 `web/` 目录下：

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发服务器 |
| `npm run build` | 生产构建（含 `prisma generate`） |
| `npm run start` | 运行生产构建 |
| `npm run lint` | ESLint |
| `npm run db:setup` | 创建 `data/` 并 `prisma db push` |

## Docker 一键（生产形态）

```bash
# 仓库根目录
cp web/.env.production.example web/.env
# 修改 SESSION_SECRET 与 NEXT_PUBLIC_API_URL 后：
docker compose up -d --build
```

访问 http://localhost:3001 。SQLite 存在 Docker volume `kidwatch_data`。

## 抖音 Cookie 助手

```
web/public/tools/douyin-cookie-helper/
```

可在 Chrome「加载已解压的扩展程序」中安装该目录。

## 故障排查

### Schema 与本地库不一致

本项目约定：**不写兼容迁移逻辑**。开发库可直接删掉重建：

```bash
rm -f web/data/kidwatch.db web/data/kidwatch.db-journal
cd web && npm run db:setup
```

### 构建失败

```bash
cd web && rm -rf node_modules && npm ci && npm run build
```

## 下一步

- 架构：[architecture.md](architecture.md)
- Azure Web App：[azure-webapp.md](azure-webapp.md)
- 贡献：[../CONTRIBUTING.md](../CONTRIBUTING.md)
