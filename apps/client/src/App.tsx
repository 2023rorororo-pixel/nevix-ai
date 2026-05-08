import {
  Bot,
  FolderOpen,
  History,
  Image,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  Sparkles,
} from "lucide-react";
import "./App.css";

const quickActions = [
  {
    title: "AI 文案生成",
    description: "生成游戏广告文案、社媒帖子、短视频脚本。",
    icon: MessageSquareText,
    status: "Sprint 1",
  },
  {
    title: "AI 图片生成",
    description: "生成广告图、角色海报、社媒封面。",
    icon: Image,
    status: "Next",
  },
  {
    title: "视频任务",
    description: "图生视频、广告短片、动态素材任务。",
    icon: Sparkles,
    status: "Reserved",
  },
];

const recentProjects = [
  {
    name: "Kapon 游戏广告测试",
    type: "游戏广告",
    updatedAt: "刚刚",
    count: 3,
  },
  {
    name: "社媒内容模板验证",
    type: "社媒内容",
    updatedAt: "昨天",
    count: 8,
  },
];

const recentTasks = [
  {
    title: "生成 5 条 RPG 游戏广告标题",
    type: "文案",
    status: "success",
    time: "06:42",
  },
  {
    title: "角色宣传海报 Prompt 测试",
    type: "图片",
    status: "draft",
    time: "昨天",
  },
];

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div>
            <div className="brand-title">Nevix AI</div>
            <div className="brand-subtitle">Desktop MVP</div>
          </div>
        </div>

        <nav className="nav">
          <button className="nav-item active">
            <LayoutDashboard size={18} />
            <span>首页</span>
          </button>
          <button className="nav-item">
            <FolderOpen size={18} />
            <span>项目</span>
          </button>
          <button className="nav-item">
            <MessageSquareText size={18} />
            <span>文案生成</span>
          </button>
          <button className="nav-item">
            <Image size={18} />
            <span>图片生成</span>
          </button>
          <button className="nav-item">
            <History size={18} />
            <span>生成历史</span>
          </button>
          <button className="nav-item">
            <Settings size={18} />
            <span>设置</span>
          </button>
        </nav>

        <div className="sidebar-card">
          <div className="provider-dot" />
          <div>
            <div className="sidebar-card-title">MockProvider</div>
            <div className="sidebar-card-text">当前使用本地模拟接口</div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">Sprint 1 / Client Shell</div>
            <h1>AI 创作工作台</h1>
          </div>
          <button className="primary-button">
            <Bot size={18} />
            新建创作
          </button>
        </header>

        <section className="hero-card">
          <div>
            <div className="pill">Kapon Edition Prototype</div>
            <h2>先做一个像 Link AI 的客户端工具壳</h2>
            <p>
              第一阶段验证文案生成、图片生成、本地项目和生成历史。底层先使用
              MockProvider，后续替换为 Kapon API。
            </p>
          </div>
          <div className="hero-panel">
            <div className="hero-panel-title">最小闭环</div>
            <div className="flow-line">创建项目 → 输入需求 → 调用 Provider → 保存结果</div>
          </div>
        </section>

        <section className="grid-section">
          <div className="section-header">
            <h3>快速创作</h3>
            <span>先跑通核心工作流</span>
          </div>

          <div className="quick-grid">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <button className="quick-card" key={item.title}>
                  <div className="quick-icon">
                    <Icon size={22} />
                  </div>
                  <div className="quick-title-row">
                    <h4>{item.title}</h4>
                    <span>{item.status}</span>
                  </div>
                  <p>{item.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="content-grid">
          <div className="panel">
            <div className="section-header">
              <h3>最近项目</h3>
              <span>本地 SQLite 保存</span>
            </div>

            <div className="list">
              {recentProjects.map((project) => (
                <div className="list-item" key={project.name}>
                  <div>
                    <h4>{project.name}</h4>
                    <p>{project.type} · {project.count} 个生成任务</p>
                  </div>
                  <span>{project.updatedAt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="section-header">
              <h3>最近生成</h3>
              <span>Mock 数据</span>
            </div>

            <div className="list">
              {recentTasks.map((task) => (
                <div className="list-item" key={task.title}>
                  <div>
                    <h4>{task.title}</h4>
                    <p>{task.type} · {task.status}</p>
                  </div>
                  <span>{task.time}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;