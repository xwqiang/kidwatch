# KidWatch

[![CI](https://github.com/xwqiang/kidwatch/actions/workflows/ci.yml/badge.svg)](https://github.com/xwqiang/kidwatch/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

面向儿童的自托管视频观看平台。家长在 Web 后台管理内容，孩子只能在儿童端观看已发布的视频——无广告、无推荐流、无跳转。

> **English:** KidWatch is a self-hosted kids video platform. Parents curate content; children only watch what was published.

## 功能亮点

| 端 | 能力 |
|----|------|
| **家长后台** `/admin` | 账户登录、家长密码二次验证、绑定抖音 Cookie、同步收藏、发布/管理播放列表 |
| **儿童端** `/watch` | 大图标简洁界面、仅展示已发布视频、浏览器原生播放 |

- 抖音收藏同步导入（浏览器扩展辅助获取 Cookie）
- 视频解析：抖音 / 小红书
- **SQLite** 单文件持久化，无需独立数据库服务

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) 22+

### 本地开发

```bash
cd web
cp .env.example .env
npm install
npm run db:setup
npm run dev
```

访问 http://localhost:3000 ，注册家庭账户即可使用。

详细步骤见 [快速开始](docs/getting-started.md)。

### Docker 一键

```bash
cp web/.env.production.example web/.env
# 编辑 SESSION_SECRET 与 NEXT_PUBLIC_API_URL
docker compose up -d --build
```

默认映射：http://localhost:3001

## 技术栈

- **Web**：Next.js 16、React 19、TypeScript、Tailwind CSS
- **数据**：Prisma 7、SQLite（`better-sqlite3`）
- **运行**：Docker / Azure Web App for Containers

## 项目结构

```
kidwatch/
├── web/                      # Next.js 全栈应用
│   ├── src/app/admin/        # 家长后台
│   ├── src/app/watch/        # 儿童端
│   ├── src/app/api/          # API 路由
│   ├── src/lib/              # 解析、鉴权等
│   ├── data/                 # 本地 SQLite（gitignore）
│   └── prisma/               # 数据模型
├── docs/                     # 架构与部署文档
├── scripts/                  # 同步 / 部署脚本（VM 方案）
├── docker-compose.yml        # 单容器 + 数据卷
└── .github/workflows/        # CI / Azure 部署
```

## 文档

| 文档 | 说明 |
|------|------|
| [快速开始](docs/getting-started.md) | 本地开发与环境变量 |
| [架构设计](docs/architecture.md) | 鉴权、解析流程、数据模型 |
| [Azure Web App 部署](docs/azure-webapp.md) | **推荐**：App Service + GitHub Actions + SQLite 持久卷 |
| [Azure VM 部署](docs/azure-deployment.md) | Docker Compose 部署到虚拟机 |
| [贡献指南](CONTRIBUTING.md) | 如何参与开发 |
| [安全策略](SECURITY.md) | 漏洞报告方式 |

## 部署到 Azure Web App

使用 **Azure Web App for Containers**，SQLite 挂载到 `/data`（Azure Files），由 GitHub Actions 自动部署——**不必**购买 Azure Database for PostgreSQL。

1. 按 [Azure Web App 部署指南](docs/azure-webapp.md) 创建资源并配置 Secrets / 持久化挂载
2. 推送到 `master`（或手动触发 workflow）

```text
.github/workflows/ci.yml           # lint + build
.github/workflows/deploy-azure.yml # 构建镜像 → GHCR → Azure Web App
```

## 视频导入说明

| 步骤 | 说明 |
|------|------|
| 收藏 | 在抖音 App 中收藏想给孩子看的视频 |
| 绑定 | 用浏览器登录 douyin.com，复制 Cookie 绑定到家庭账户 |
| 添加 | 从收藏列表勾选并加入播放列表 |

> 三方平台链接可能失效；无法播放时请重新同步或导入。

## 环境变量

见 `web/.env.example`（开发）与 `web/.env.production.example`（生产）。

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | SQLite 路径，如 `file:./data/kidwatch.db` 或 `file:/data/kidwatch.db` |
| `SESSION_SECRET` | 会话签名密钥（生产必须更换） |
| `NEXT_PUBLIC_API_URL` | 对外访问的站点根 URL |
| `COOKIE_SECURE` | HTTPS 时设为 `true` |

## 贡献

欢迎 Issue 与 PR！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

## 安全

请勿公开披露安全漏洞，详见 [SECURITY.md](SECURITY.md)。

## License

[MIT](LICENSE) © KidWatch Contributors
