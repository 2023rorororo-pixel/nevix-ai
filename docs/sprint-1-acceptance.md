

# Nevix AI Sprint 1 验收记录

## 1. Sprint 1 名称

客户端壳 + 文案生成闭环

## 2. 当前分支

```text
sprint-1-client-shell
```

## 3. Sprint 1 目标

完成 Nevix AI 桌面客户端第一版最小功能闭环：

```text
打开客户端
↓
新建项目
↓
文案生成
↓
MockProvider 返回结果
↓
结果写入 SQLite generation_tasks
↓
历史记录可见
```

同时完成：

- 桌面客户端 Electron 外壳
- 左侧导航 + 主工作区布局
- 本地 API 层
- SQLite 数据库基础表
- Projects 页面
- Text Workflow 页面
- History 页面
- Settings 页面

## 4. 已完成内容

### 4.1 客户端前端

已完成：

- Electron + React + TypeScript 客户端基础结构
- 左侧导航
- Dashboard 首页
- Projects 项目管理页面
- Text Workflow 文案生成页面
- History 生成历史页面
- Settings 设置页面
- 文案生成 loading 状态
- Mock 文案结果卡片展示
- 项目选择下拉框
- 生成历史任务展示
- 设置项表单展示与保存交互

### 4.2 本地 API 层

已完成：

- Express + TypeScript 本地 API
- `/health`
- `/api/projects`
- `/api/mock/text`
- `/api/tasks`
- `/api/settings`
- MockProvider.generateText()
- 本地 API 与客户端前端联通

### 4.3 SQLite 数据库

已完成表：

```text
projects
generation_tasks
settings
```

当前已支持：

- 新建项目写入 projects
- 文案生成任务写入 generation_tasks
- History 从 generation_tasks 读取真实任务
- Settings 写入/读取 settings

### 4.4 Electron 桌面外壳

已完成：

- `npm run desktop`
- 独立桌面窗口打开 Nevix AI 客户端
- Electron 内部可使用 Dashboard、Projects、Text Workflow、History、Settings
- 仍需单独启动本地 API

## 5. 验收流程

### 5.1 启动 API

```bash
cd apps/api
npm run dev
```

验收地址：

```text
http://localhost:8787/health
```

预期结果：

```json
{
  "ok": true,
  "service": "nevix-local-api"
}
```

### 5.2 启动 Electron 客户端

```bash
cd apps/client
npm run desktop
```

预期结果：

- 弹出 Nevix AI 桌面窗口
- Dashboard 正常显示

### 5.3 功能验收流程

```text
1. 打开 Nevix AI 桌面客户端
2. 进入「项目」
3. 新建一个项目
4. 进入「文案生成」
5. 在「所属项目」选择刚才新建的项目
6. 输入文案需求
7. 点击「生成文案」
8. 右侧返回 3 条 Mock 文案结果
9. 进入「生成历史」
10. 可看到刚才生成的任务
11. 任务显示所属项目
12. 进入「设置」
13. 修改 Provider / API Base URL / API Key / 默认参数
14. 点击保存
15. 重新读取后设置仍然存在
```

## 6. API 验收地址

### Projects

```text
http://localhost:8787/api/projects
```

预期：

- 可看到新建项目记录

### Tasks

```text
http://localhost:8787/api/tasks
```

预期：

- 可看到文案生成任务
- `projectId` 不为空时表示任务已绑定项目

### Settings

```text
http://localhost:8787/api/settings
```

预期：

- 可看到当前本地设置
- 修改后能持久保存

## 7. 当前已知限制

Sprint 1 仍属于 MVP 验证版本，当前限制包括：

- API 需要单独启动，Electron 还没有自动拉起本地 API
- 目前只接入 MockProvider，还未接入真实 Kapon API
- 图片生成页面仍是预留
- 视频、配音、翻译仍是预留
- 复制/保存按钮部分仍是视觉按钮，未完全实现实际行为
- 本地文件保存路径已在 Settings 预留，但还未真正写入本地文件系统
- 目前没有用户登录、云端同步、多租户、计费和充值
- SQLite 使用本地开发数据库，后续需要迁移规范和数据备份策略

## 8. Sprint 1 结论

Sprint 1 已完成 Nevix AI 桌面客户端 MVP 的第一个前后端分离闭环：

```text
Electron Client
↓
Local API
↓
MockProvider
↓
SQLite
↓
History 展示
```

可以作为后续 Sprint 2 的开发基础。