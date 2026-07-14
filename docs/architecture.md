# KidWatch 架构设计

## 系统概览

```mermaid
flowchart TB
    subgraph parent [家长端]
        WebAdmin[Web 管理后台 /admin]
    end

    subgraph server [服务端]
        API[Next.js API]
        Parser[视频解析服务]
        DB[(SQLite)]
    end

    subgraph child [儿童端]
        WebWatch[Web 观看 /watch]
    end

    subgraph external [三方平台]
        Douyin[抖音]
        XHS[小红书]
    end

    WebAdmin -->|发布链接 / 同步收藏| API
    API --> Parser
    Parser -->|抓取| Douyin
    Parser -->|抓取| XHS
    API --> DB
    WebWatch -->|获取视频列表| API
    WebWatch -->|播放| API
```

## 鉴权模型

采用**账户密码 + 家长密码**模式：

| 角色 | 鉴权方式 | 权限 |
|------|---------|------|
| 家长 (Web) | 登录 Cookie + 家长密码 | 发布/删除视频、管理账户、绑定抖音 |
| 儿童 (Web) | 登录 Cookie | 仅读取已发布视频列表并播放 |

### 登录流转

1. 家长在 Web 注册家庭账户（账户名 + 登录密码 + 家长密码）
2. 儿童端使用同一账户名和登录密码登录
3. 进入家长后台需额外验证家长密码

## 视频解析流程

```
家长粘贴链接 / 同步收藏 → 检测平台 → 解析真实地址 → 存储元数据 → 儿童端播放
```

### 抖音解析

1. 短链接重定向到完整 URL
2. 提取 `video_id` / `modal_id` / `aweme_id`
3. 调用平台接口获取视频信息
4. 得到可播放地址并写入数据库

### 小红书解析

1. 短链接重定向到笔记页
2. 提取 `note_id`
3. 从页面数据中解析视频流地址

### 局限性

- 三方平台可能更新页面或接口结构导致解析失败
- 视频 CDN 链接可能有时效性，失效后需重新同步
- Cookie 属于敏感凭证，仅应保存在服务端并妥善保管

## 数据模型

```
Family (家庭)
  ├── username / passwordHash / parentPasswordHash
  ├── douyinAccounts[]
  └── videos[]

DouyinAccount (绑定的抖音账号)
  ├── douyinUid / cookie / nickname
  └── familyId

Video (视频)
  ├── sourceUrl / playUrl / coverUrl / title
  ├── platform: DOUYIN | XIAOHONGSHU | OTHER
  └── status: DRAFT | PUBLISHED | ARCHIVED
```

完整定义见 `web/prisma/schema.prisma`。

## 部署形态

| 形态 | 说明 |
|------|------|
| 本地开发 | `npm run dev` + `file:./data/kidwatch.db` |
| Docker Compose | 单容器 Web + volume 持久化 `/data` |
| Azure Web App | 容器 + 挂载持久化存储到 `/data`（推荐生产） |

详见 [azure-webapp.md](azure-webapp.md) 与 [azure-deployment.md](azure-deployment.md)。

## 后续扩展（想法）

- [ ] 视频分类 / 标签
- [ ] 每日观看时长限制
- [ ] 定时发布 / 自动下架
- [ ] 本地缓存或离线观看
