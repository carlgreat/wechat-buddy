# WeChat Buddy

> 微信公众号文章收藏管理器 — 提取、离线保存、分类整理

[English](#english) | [中文](#中文)

---

## ✨ 特色功能

### 文章提取
- 只需粘贴微信公众号文章链接，即可自动提取**标题、作者、封面图、正文内容、发布时间、标签**
- 自动下载文章中所有图片到本地，**断网也能阅读**
- 支持全文 HTML 渲染，保留图片和排版样式

### 文件夹管理
- 自定义文件夹，支持 **20 种 Emoji 图标**
- 右键菜单：重命名、修改图标、删除（带确认）
- 删除文件夹时自动将文章转移至"未分类"

### 文章管理
- **4 种视图**：网格 / 卡片（带封面） / 表格 / 紧凑列表
- **4 种排序**：最新 / 最旧 / 标题 / 作者
- **右键菜单**：移动到文件夹 / 删除（带确认）
- **星标收藏**，快速筛选
- **全文搜索**，标题和摘要实时过滤

### 数据存储
- 前端数据存储在 **localStorage**，无需数据库
- 文章图片保存到 `server/images/日期_标题/` 目录
- 后端提供静态图片服务，跨域无忧

---

## 📸 界面预览

![WeChat Buddy 界面预览](screenshot.png)

---

## 📋 更新日志

### V2026.04.04
- 三栏布局全面自适应，每栏宽度均可拖拽调整
- 侧边栏（文件夹栏）和文章列表栏支持收起 / 展开，阅读时可最大化内容区

---

## 🏗️ 技术架构

```
WeChatBuddy/
├── app/                      # React 前端
│   └── src/
│       ├── sections/         # UI 区域组件
│       │   ├── Sidebar.tsx       # 侧边栏（文件夹管理）
│       │   ├── ArticleList.tsx   # 文章列表（多视图+排序+右键菜单）
│       │   ├── ArticleDetail.tsx # 文章详情页
│       │   └── AddArticleModal.tsx # 添加文章弹窗
│       ├── hooks/
│       │   └── useArticles.ts     # 核心状态管理（localStorage）
│       ├── components/ui/    # shadcn/ui 基础组件
│       ├── types/
│       │   └── index.ts          # TypeScript 类型定义
│       └── lib/
│           ├── utils.ts          # 工具函数（cn 合并 className）
│           └── storage.ts        # localStorage 读写 & API 调用
│
├── server/                   # Express.js 后端代理
│   └── index.js              # 文章抓取 & 图片下载
│
└── README.md
```

| 层级 | 技术栈 |
|------|--------|
| 前端框架 | React 18 + TypeScript + Vite |
| 样式 | Tailwind CSS + shadcn/ui |
| 状态管理 | React Hooks + localStorage |
| 后端代理 | Express.js |
| 文章解析 | Cheerio（服务器端 HTML 解析） |
| HTTP 客户端 | node-fetch |
| 图片下载 | 原生 fs + buffer，并发 4 线程 |

---

## 🚀 快速启动

### 前置依赖

- **Node.js** ≥ 18
- **npm** 或 **yarn**

### 1. 克隆项目

```bash
git clone https://github.com/carlgreat/wechat-buddy.git
cd wechat-buddy
```

### 2. 安装前端依赖

```bash
cd app
npm install
```

### 3. 安装后端依赖

```bash
cd ../server
npm install
```

### 4. 启动后端（端口 3001）

```bash
cd server
node index.js
```

> 后端启动成功会输出：
> `[Desktop Favorite Server] running on http://localhost:3001`
> `[Desktop Favorite Server] 图片将保存至 .../server/images`

### 5. 启动前端（端口 5173）

```bash
cd app
npm run dev
```

然后打开 http://localhost:5173 即可使用。

---

## 📖 使用流程

1. **添加文章**：点击右上角 `+` 按钮，粘贴微信公众号文章链接
2. **预览保存**：系统自动提取文章信息，确认后保存到 localStorage
3. **分类整理**：将文章移动到不同文件夹，或添加星标
4. **离线阅读**：文章图片已下载到本地，断网也可查看
5. **多视图浏览**：切换网格/卡片/表格/列表视图，排序方式

---

## 🔧 核心类型定义

```typescript
interface Article {
  id: string;
  url: string;
  title: string;
  author: string;
  content: string;          // HTML 正文，图片 src 已替换为本地路径
  summary: string;
  coverImage?: string;      // 封面图 URL
  publishTime?: string;
  tags: string[];
  folder: string;          // 所属文件夹 ID
  isFavorite: boolean;
  createdAt: string;
  imageFolder?: string;     // 本地图片目录（相对于 server/images/）
  imageCount?: number;
  imageDownloaded?: number;
}

interface Folder {
  id: string;
  name: string;
  icon: string;            // Emoji 图标
  count: number;           // 文章数量
}
```

---

## 🌐 API 接口

### `GET /api/extract`

提取微信公众号文章内容。

**参数：**
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `url` | string | ✅ | 微信公众号文章链接 |

**返回：**
```json
{
  "success": true,
  "article": {
    "title": "文章标题",
    "author": "公众号名称",
    "content": "<p>...</p>",
    "summary": "文章摘要...",
    "coverImage": "https://...",
    "publishTime": "2024-01-01 12:00",
    "tags": ["AI", "科技"],
    "imageFolder": "images/2024-01-01_文章标题"
  }
}
```

### `GET /api/health`

健康检查接口。

---

## 📁 目录结构

| 路径 | 说明 |
|------|------|
| `server/images/` | 所有下载的文章图片，按 `日期_标题` 子目录组织 |
| `server/images/YYYY-MM-DD_xxx/` | 单篇文章的图片目录 |
| `localStorage` | 文章数据（`desktop-favorite-articles`）和文件夹数据（`desktop-favorite-folders`） |

---

## ⚙️ 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3001` | 后端服务端口 |

---

## 📄 License

MIT License

---

# English

## WeChat Buddy

> WeChat Official Account Article Bookmark Manager — extract, save offline, organize by folders

A desktop-style web application for saving and managing WeChat public account articles. Paste any `mp.weixin.qq.com` article link, and the app will automatically extract the title, author, cover image, full content, publish time, and tags. All images are downloaded locally for offline reading.

### Tech Stack

| Layer | Stack |
|-------|-------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + shadcn/ui |
| State | React Hooks + localStorage |
| Backend | Express.js |
| Parsing | Cheerio (server-side HTML) |
| HTTP | node-fetch |
| Images | Native fs + buffer, 4 concurrent threads |

### Quick Start

```bash
# Install backend
cd server && npm install

# Install frontend
cd ../app && npm install

# Start backend (port 3001)
cd ../server && node index.js

# Start frontend (port 5173)
cd ../app && npm run dev
```

Open http://localhost:5173 to use the app.

### Changelog

#### V2026.04.04
- All three columns are now resizable by drag
- Sidebar and article list can be collapsed / expanded for a distraction-free reading experience

### Features

- Extract article info from WeChat public account links
- Download all images locally for offline reading
- Organize articles into folders with custom emoji icons
- 4 view modes: grid / card / table / list
- 4 sort options: newest / oldest / title / author
- Star/favorite articles
- Full-text search
- Right-click context menu for move/delete operations
- Delete confirmation dialogs to prevent accidental loss
- Resizable columns with collapsible sidebar panels

### API

**`GET /api/extract?url=<article_url>`**

Extracts article metadata and content from a WeChat public account URL.

**`GET /api/health`**

Health check endpoint.
