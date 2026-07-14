# Contributing to KidWatch

感谢你有兴趣参与 KidWatch！欢迎通过 Issue、讨论和 Pull Request 一起改进项目。

请先阅读 [Code of Conduct](CODE_OF_CONDUCT.md)。

## 开发环境

### 前置要求

- Node.js 22+
- npm 10+

本地使用 SQLite，无需 Docker。

### 启动步骤

```bash
git clone https://github.com/xwqiang/kidwatch.git
cd kidwatch/web
cp .env.example .env
npm install
npm run db:setup
npm run dev
```

更完整的说明见 [docs/getting-started.md](docs/getting-started.md)。

## 开发约定

- **只描述当前应有行为**：不要为旧数据/旧结构写兼容分支；本地库不对时删掉 `web/data/kidwatch.db` 后执行 `npm run db:setup`。
- 前端与 API 放在 `web/`，数据库模型在 `web/prisma/schema.prisma`。
- 改 schema 后执行 `npm run db:setup`（`prisma db push`）。
- 提交前尽量本地跑通：

```bash
cd web
npm run lint
npm run build
```

## Pull Request 流程

1. Fork 仓库并创建分支：`feature/xxx` 或 `fix/xxx`
2. 做小而清晰的改动，避免无关重构
3. 更新相关文档（若行为或部署方式有变化）
4. 打开 PR，填写模板，说明动机与验证方式
5. 等待 CI 通过与维护者 Review

## Issue 指引

- Bug：写清复现步骤、期望行为、实际行为、环境信息
- 功能建议：说明场景与收益，尽量给一个最小方案
- 安全问题：请按 [SECURITY.md](SECURITY.md) 私下报告，不要公开 Issue

## License

贡献代码即表示你同意以 [MIT License](LICENSE) 授权这些贡献。
