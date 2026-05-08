

# Nevix AI 协作说明

## 1. 项目当前状态

Nevix AI 当前处于 Sprint 1 验收版本。

当前分支：

```text
sprint-1-client-shell
```

当前已完成：

- 桌面客户端基础界面
- 本地 API
- SQLite projects / generation_tasks / settings
- MockProvider.generateText()
- 文案生成闭环
- Projects / History / Settings 页面
- Electron 桌面窗口

## 2. 技术栈

### Client

```text
Electron
React
TypeScript
Vite
lucide-react
```

### API

```text
Express
TypeScript
SQLite
Drizzle ORM
better-sqlite3
MockProvider
```

## 3. 仓库结构

```text
nevix-ai/
├── apps/
│   ├── client/          # Electron + React 客户端
│   └── api/             # 本地 API 层
│
├── docs/                # PRD、架构、验收、协作说明
├── prototype/           # Pencil 原型与截图
└── packages/
    └── shared/          # 后续放共享类型和工具
```

## 4. 本地启动方式

### 4.1 启动 API

```bash
cd apps/api
npm install
npm run dev
```

API 默认地址：

```text
http://localhost:8787
```

测试：

```text
http://localhost:8787/health
```

### 4.2 启动客户端浏览器版本

```bash
cd apps/client
npm install
npm run dev
```

默认地址：

```text
http://localhost:5173
```

如果端口被占用，Vite 可能会自动切到：

```text
http://localhost:5174
```

### 4.3 启动 Electron 桌面客户端

```bash
cd apps/client
npm run desktop
```

注意：

- 运行桌面客户端前，需要先启动 `apps/api`
- 当前 Electron 还不会自动启动本地 API

## 5. 当前核心链路

```text
Electron / React Client
↓
http://localhost:8787 API
↓
MockProvider.generateText()
↓
SQLite generation_tasks
↓
History 页面读取 /api/tasks
```

## 6. 当前页面

### Dashboard

路径逻辑：

```text
activePage = dashboard
```

功能：

- 快速创作入口
- 最近项目
- 最近生成
- Provider 状态

### Projects

路径逻辑：

```text
activePage = projects
```

功能：

- 新建项目
- 项目写入 SQLite projects
- 项目列表读取 `/api/projects`

### Text Workflow

路径逻辑：

```text
activePage = text
```

功能：

- 选择所属项目
- 选择文案模板
- 选择语气风格
- 输入需求
- 调用 `/api/mock/text`
- 展示 MockProvider 返回结果
- 写入 generation_tasks

### History

路径逻辑：

```text
activePage = history
```

功能：

- 调用 `/api/tasks`
- 展示 SQLite 中的生成任务
- 显示任务所属项目

### Settings

路径逻辑：

```text
activePage = settings
```

功能：

- 读取 `/api/settings`
- 保存 `/api/settings`
- Provider / API Base URL / API Key / 本地保存路径 / 默认参数

## 7. 当前 API

### Health

```text
GET /health
```

### Projects

```text
GET /api/projects
POST /api/projects
```

### Text Mock

```text
POST /api/mock/text
```

### Tasks

```text
GET /api/tasks
```

### Settings

```text
GET /api/settings
PUT /api/settings
```

## 8. 数据表

### projects

```text
id
name
type
description
local_path
created_at
updated_at
```

### generation_tasks

```text
id
project_id
workflow_type
provider
prompt
input_params
status
result_text
result_url
credits_cost
error_message
cloud_sync_status
created_at
completed_at
```

### settings

```text
key
value
updated_at
```

## 9. 分支协作建议

当前 Sprint 1 验收分支：

```bash
sprint-1-client-shell
```

后续功能建议从该分支切出 feature 分支：

```bash
git checkout sprint-1-client-shell
git checkout -b feature/image-workflow
```

或者：

```bash
git checkout -b feature/refactor-api
```

不要直接在 main 上开发。

## 10. 后续建议任务

### Sprint 2 候选任务

- Image Workflow 页面
- MockProvider.generateImage()
- assets 表
- 图片结果保存到本地
- Text Workflow 复制按钮真实可用
- History 任务详情弹窗
- Settings 中 Provider 配置真正影响 API 调用
- Electron 自动启动本地 API
- API 层拆分 service / route / provider 文件结构

### 工程优化候选任务

- 把 App.tsx 拆分成页面组件
- 抽离 API client
- 抽离 shared types
- 统一错误提示组件
- 增加空状态 / loading / error 组件
- 增加 ESLint / Prettier
- 增加 README 启动说明