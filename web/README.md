# KidWatch Web

Next.js 全栈应用（家长后台 + 儿童观看端 + API），数据层为 SQLite。

完整文档请见仓库根目录：

- [README](../README.md)
- [快速开始](../docs/getting-started.md)
- [贡献指南](../CONTRIBUTING.md)

## 本地开发

```bash
cd web
cp .env.example .env
npm install
npm run db:setup
npm run dev
```

访问 http://localhost:3000 。数据库文件：`data/kidwatch.db`。

## 脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发服务器 |
| `npm run build` | 生产构建 |
| `npm run start` | 启动生产构建 |
| `npm run lint` | ESLint |
| `npm run db:setup` | 创建 data 目录并同步 schema |

## Docker

```bash
# 在仓库根目录
docker compose up -d --build
```
