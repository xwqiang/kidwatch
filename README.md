# KidWatch

面向儿童的 Web 视频观看平台。家长通过 Web 后台发布视频，孩子只能在儿童端观看已发布的视频。

## 架构

```
┌─────────────────┐     ┌──────────────────┐
│  Web 家长后台    │────▶│  Next.js API     │
│  (发布/管理视频)  │     │  + PostgreSQL    │
└─────────────────┘     └────────▲─────────┘
                                   │
                          ┌────────┴─────────┐
                          │  Web 儿童端       │
                          │  (仅观看)         │
                          └──────────────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │  视频解析服务      │
                          │  抖音 / 小红书     │
                          └──────────────────┘
```

## 功能

### 家长端（Web 后台 `/admin`）
- 账户名 + 密码登录
- 独立家长密码进入管理后台
- 抖音 Cookie 绑定，同步收藏列表
- 从收藏中选择视频添加到播放列表

### 儿童端（Web 观看 `/watch`）
- 大图标、简洁界面，适合小孩操作
- 账户登录后只能看到已发布的视频列表
- 浏览器原生播放，无广告无跳转
- 家长密码可进入管理后台

## 快速开始

### 1. 启动数据库

```bash
docker compose up -d
```

### 2. 配置并启动 Web 服务

```bash
cd web
cp .env.example .env
npm run db:setup
npm run dev
```

访问 http://localhost:3000：
- 家长端：注册账户后进入 `/admin`
- 儿童端：登录后进入 `/watch`

## 视频导入说明

家长在抖音 App 中收藏视频，然后在 Web 后台粘贴 Cookie 绑定抖音账号，从收藏列表选择并添加到播放列表。

| 步骤 | 说明 |
|------|------|
| 收藏 | 在抖音 App 里收藏想给孩子看的视频 |
| 绑定 | 浏览器打开 douyin.com 登录后复制 Cookie 绑定 |
| 添加 | 从收藏列表勾选并加入播放列表 |

> **注意**：三方平台视频链接可能随时失效，收藏同步后若无法播放请重新导入。

## 项目结构

```
kidwatch/
├── web/                  # Next.js 全栈应用
│   ├── src/app/admin/    # 家长后台
│   ├── src/app/watch/    # 儿童端
│   ├── src/lib/          # 工具库（解析、鉴权）
│   └── prisma/           # 数据库模型
├── docker-compose.yml    # PostgreSQL
└── docs/                 # 设计文档
```

## 部署同步

详见 [Azure 部署指南](docs/azure-deployment.md)。

将代码同步到远程服务器 `azure:/data/kidwatch`：

```bash
./scripts/sync.sh
ssh azure 'cd /data/kidwatch && ./scripts/deploy.sh'
```

生产环境访问地址：**http://20.205.22.233:3001**

## 环境变量

见 `web/.env.example`。

## 技术栈

- **Web**: Next.js 16, TypeScript, Tailwind CSS, Prisma, PostgreSQL
- **视频解析**: 自研解析器 + yt-dlp 备用
