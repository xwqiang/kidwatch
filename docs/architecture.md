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
        DB[(PostgreSQL)]
    end

    subgraph child [儿童端]
        WebWatch[Web 观看 /watch]
    end

    subgraph external [三方平台]
        Douyin[抖音]
        XHS[小红书]
    end

    WebAdmin -->|发布链接| API
    API --> Parser
    Parser -->|抓取| Douyin
    Parser -->|抓取| XHS
    API --> DB
    WebWatch -->|获取视频列表| API
    WebWatch -->|HTML5 播放| Parser
```

## 鉴权模型

采用**账户密码 + 家长密码**模式：

| 角色 | 鉴权方式 | 权限 |
|------|---------|------|
| 家长 (Web) | 登录 Cookie + 家长密码 | 发布/删除视频、管理账户 |
| 儿童 (Web) | 登录 Cookie | 仅读取已发布视频列表 |

### 登录流转

1. 家长在 Web 注册家庭账户（账户名 + 登录密码 + 家长密码）
2. 儿童端使用同一账户名和登录密码登录
3. 家长后台需额外验证家长密码

## 视频解析流程

```
家长粘贴链接 → 检测平台 → 解析真实地址 → 存储元数据 → 儿童端播放
```

### 抖音解析

1. 短链接重定向到完整 URL
2. 提取 `video_id` / `modal_id`
3. 调用 `iesdouyin.com` API 获取视频信息
4. 将 `playwm` 替换为 `play` 获取无水印地址

### 小红书解析

1. 短链接重定向到笔记页
2. 提取 `note_id`
3. 从页面 `__INITIAL_STATE__` 中解析视频流地址

### 局限性

- 三方平台可能更新页面结构导致解析失败
- 视频 CDN 链接有时效性，需定期刷新
- 备选方案：集成 yt-dlp 作为 fallback 解析器

## 数据模型

```
Family (家庭)
  ├── username: 账户名
  ├── passwordHash: 登录密码
  ├── parentPasswordHash: 家长密码
  └── videos[]: 发布的视频

Video (视频)
  ├── sourceUrl: 原始分享链接
  ├── playUrl: 解析后的播放地址
  ├── platform: DOUYIN | XIAOHONGSHU
  └── status: PUBLISHED | ARCHIVED
```

## 后续扩展

- [ ] 视频分类/标签
- [ ] 每日观看时长限制
- [ ] 定时发布/自动下架
- [ ] 视频缓存（离线观看）
- [ ] yt-dlp fallback 解析
