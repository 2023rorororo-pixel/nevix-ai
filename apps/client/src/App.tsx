import { useState } from "react";
import {
  Bot,
  Copy,
  FolderOpen,
  History,
  Image,
  LayoutDashboard,
  Loader2,
  MessageSquareText,
  RefreshCcw,
  Save,
  Settings,
  Sparkles,
} from "lucide-react";
import "./App.css";

type Page = "dashboard" | "projects" | "text" | "image" | "history" | "settings";

type TextResult = {
  id: string;
  title: string;
  content: string;
};

type Project = {
  id: string;
  name: string;
  type: string;
  description: string | null;
  localPath: string | null;
  createdAt: string;
  updatedAt: string;
};

type AppSettings = {
  provider: string;
  apiBaseUrl: string;
  apiKey: string;
  defaultSavePath: string;
  defaultImageRatio: string;
  defaultLanguage: string;
};


type GenerationTask = {
  id: string;
  projectId: string | null;
  workflowType: string;
  provider: string;
  prompt: string;
  inputParams: {
    template?: string;
    tone?: string;
  };
  status: string;
  resultText: TextResult[] | null;
  creditsCost: number;
  cloudSyncStatus: string;
  createdAt: string;
  completedAt: string | null;
};

const quickActions = [
  {
    page: "text" as Page,
    title: "AI 文案生成",
    description: "生成游戏广告文案、社媒帖子、短视频脚本。",
    icon: MessageSquareText,
    status: "Sprint 1",
  },
  {
    page: "image" as Page,
    title: "AI 图片生成",
    description: "生成广告图、角色海报、社媒封面。",
    icon: Image,
    status: "Next",
  },
  {
    page: "history" as Page,
    title: "生成历史",
    description: "查看本地生成任务、复制 Prompt、重新生成。",
    icon: History,
    status: "Mock",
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

const textTemplates = [
  "游戏广告标题",
  "游戏广告正文",
  "短视频脚本",
  "小红书风格文案",
  "投放 CTA 文案",
];

const tones = ["专业", "夸张", "年轻化", "小红书", "买量广告", "剧情感"];

function createMockTextResults(prompt: string, template: string, tone: string): TextResult[] {
  const base = prompt.trim() || "一款奇幻 RPG 手游，主打高爆率、角色养成和多人副本";

  return [
    {
      id: "result-1",
      title: "版本 A · 强转化",
      content: `【${template}｜${tone}】\n还在找一款真正上头的冒险手游？${base}。现在登录即可领取限定角色和开荒资源，开局就能组建你的专属战队。立即进入，今晚就开打！`,
    },
    {
      id: "result-2",
      title: "版本 B · 剧情钩子",
      content: `【${template}｜${tone}】\n王国崩塌前的最后一夜，你被选中成为唯一的召唤者。${base}。命运已经开始倒计时，你会选择拯救世界，还是改写它？`,
    },
    {
      id: "result-3",
      title: "版本 C · 社媒种草",
      content: `【${template}｜${tone}】\n最近发现一个很适合碎片时间玩的游戏：${base}。画面很精致，养成节奏也不肝，最关键是前期福利真的给得很足，适合喜欢 RPG 和收集养成的人试试。`,
    },
  ];
}

function App() {
  const [activePage, setActivePage] = useState<Page>("dashboard");
  const [selectedTemplate, setSelectedTemplate] = useState(textTemplates[0]);
  const [selectedTone, setSelectedTone] = useState(tones[0]);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [textResults, setTextResults] = useState<TextResult[]>([]);
  const [historyTasks, setHistoryTasks] = useState<GenerationTask[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectType, setProjectType] = useState("game_ads");
  const [projectDescription, setProjectDescription] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [settingsForm, setSettingsForm] = useState<AppSettings>({
    provider: "MockProvider",
    apiBaseUrl: "http://localhost:8787",
    apiKey: "",
    defaultSavePath: "",
    defaultImageRatio: "1:1",
    defaultLanguage: "zh-CN",
  });

  const [isLoadingSettings, setIsLoadingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");

  const handleGenerateText = async () => {
    setIsGenerating(true);
    setTextResults([]);
  
    try {
      const response = await fetch("http://localhost:8787/api/mock/text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: selectedProjectId || undefined,
          prompt,
          template: selectedTemplate,
          tone: selectedTone,
        }),
      });
  
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }
  
      const data = await response.json();
  
      setTextResults(data.results);
      await loadHistoryTasks();

    } catch (error) {
      console.error(error);
  
      setTextResults([
        {
          id: "error-result",
          title: "生成失败",
          content:
            "本地 API 请求失败。请确认 apps/api 已经运行，并且 http://localhost:8787/health 可以打开。",
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const loadHistoryTasks = async () => {
    setIsLoadingHistory(true);
  
    try {
      const response = await fetch("http://localhost:8787/api/tasks");
  
      if (!response.ok) {
        throw new Error(`Failed to load tasks: ${response.status}`);
      }
  
      const data = await response.json();
      setHistoryTasks(data.tasks);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const loadProjects = async () => {
    setIsLoadingProjects(true);
  
    try {
      const response = await fetch("http://localhost:8787/api/projects");
  
      if (!response.ok) {
        throw new Error(`Failed to load projects: ${response.status}`);
      }
  
      const data = await response.json();
      setProjects(data.projects);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingProjects(false);
    }
  };
  
  const createProject = async () => {
    if (!projectName.trim()) {
      return;
    }
  
    try {
      const response = await fetch("http://localhost:8787/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: projectName,
          type: projectType,
          description: projectDescription,
        }),
      });
  
      if (!response.ok) {
        throw new Error(`Failed to create project: ${response.status}`);
      }
  
      setProjectName("");
      setProjectDescription("");
      await loadProjects();
    } catch (error) {
      console.error(error);
    }
  };
  const loadSettings = async () => {
    setIsLoadingSettings(true);
    setSettingsMessage("");
  
    try {
      const response = await fetch("http://localhost:8787/api/settings");
  
      if (!response.ok) {
        throw new Error(`Failed to load settings: ${response.status}`);
      }
  
      const data = await response.json();
      setSettingsForm(data.settings);
    } catch (error) {
      console.error(error);
      setSettingsMessage("读取设置失败，请确认本地 API 已启动。");
    } finally {
      setIsLoadingSettings(false);
    }
  };
  
  const saveSettings = async () => {
    setIsLoadingSettings(true);
    setSettingsMessage("");
  
    try {
      const response = await fetch("http://localhost:8787/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settingsForm),
      });
  
      if (!response.ok) {
        throw new Error(`Failed to save settings: ${response.status}`);
      }
  
      const data = await response.json();
      setSettingsForm(data.settings);
      setSettingsMessage("设置已保存到本地 SQLite。");
    } catch (error) {
      console.error(error);
      setSettingsMessage("保存设置失败，请确认本地 API 已启动。");
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const getProjectName = (projectId: string | null) => {
    if (!projectId) {
      return "未绑定项目";
    }
  
    return projects.find((project) => project.id === projectId)?.name || projectId;
  };

  const navItems = [
    { page: "dashboard" as Page, label: "首页", icon: LayoutDashboard },
    { page: "projects" as Page, label: "项目", icon: FolderOpen },
    { page: "text" as Page, label: "文案生成", icon: MessageSquareText },
    { page: "image" as Page, label: "图片生成", icon: Image },
    { page: "history" as Page, label: "生成历史", icon: History },
    { page: "settings" as Page, label: "设置", icon: Settings },
  ];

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
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.page}
                className={`nav-item ${activePage === item.page ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.page);
                
                  if (item.page === "history") {
                    void loadHistoryTasks();
                    void loadProjects();
                  }
                
                  if (item.page === "projects" || item.page === "dashboard" || item.page === "text") {
                    void loadProjects();
                  }

                  if (item.page === "settings") {
                    void loadSettings();
                  }

                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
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
        {activePage === "dashboard" && (
          <>
            <header className="topbar">
              <div>
                <div className="eyebrow">Sprint 1 / Client Shell</div>
                <h1>AI 创作工作台</h1>
              </div>
              <button className="primary-button" onClick={() => setActivePage("text")}>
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
                    <button
                      className="quick-card"
                      key={item.title}
                      onClick={() => setActivePage(item.page)}
                    >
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
                {projects.length === 0 &&
  recentProjects.map((project) => (
    <div className="list-item" key={project.name}>
      <div>
        <h4>{project.name}</h4>
        <p>
          {project.type} · {project.count} 个生成任务
        </p>
      </div>
      <span>{project.updatedAt}</span>
    </div>
  ))}

{projects.slice(0, 5).map((project) => (
  <div className="list-item" key={project.id}>
    <div>
      <h4>{project.name}</h4>
      <p>
        {project.type} · {project.description || "暂无描述"}
      </p>
    </div>
    <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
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
                        <p>
                          {task.type} · {task.status}
                        </p>
                      </div>
                      <span>{task.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {activePage === "text" && (
          <section className="workflow-page">
            <header className="topbar">
              <div>
                <div className="eyebrow">Text Workflow / MockProvider</div>
                <h1>AI 文案生成</h1>
              </div>
              <button className="secondary-button" onClick={() => setActivePage("dashboard")}>
                返回首页
              </button>
            </header>

            <div className="workflow-grid">
            <div className="workflow-form panel">
  <div className="section-header">
    <h3>创作需求</h3>
    <span>Sprint 1 Mock</span>
  </div>

  <label className="field">
    <span>所属项目</span>
    <select
      value={selectedProjectId}
      onChange={(event) => setSelectedProjectId(event.target.value)}
    >
      <option value="">不绑定项目</option>
      {projects.map((project) => (
        <option value={project.id} key={project.id}>
          {project.name}
        </option>
      ))}
    </select>
  </label>

  <label className="field">
    <span>文案模板</span>
                  <select
                    value={selectedTemplate}
                    onChange={(event) => setSelectedTemplate(event.target.value)}
                  >
                    {textTemplates.map((template) => (
                      <option key={template}>{template}</option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>语气风格</span>
                  <select
                    value={selectedTone}
                    onChange={(event) => setSelectedTone(event.target.value)}
                  >
                    {tones.map((tone) => (
                      <option key={tone}>{tone}</option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>输入需求</span>
                  <textarea
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder="例如：一款奇幻 RPG 手游，主打高爆率、角色养成、多人副本，目标用户是 18-30 岁男性玩家。"
                  />
                </label>

                <button
                  className="primary-button full-button"
                  disabled={isGenerating}
                  onClick={handleGenerateText}
                >
                  {isGenerating ? <Loader2 className="spin" size={18} /> : <Sparkles size={18} />}
                  {isGenerating ? "生成中..." : "生成文案"}
                </button>
              </div>

              <div className="workflow-results">
                <div className="section-header">
                  <h3>生成结果</h3>
                  <span>{textResults.length > 0 ? `${textResults.length} 个版本` : "等待生成"}</span>
                </div>

                {textResults.length === 0 && !isGenerating && (
                  <div className="empty-state">
                    <MessageSquareText size={32} />
                    <h3>还没有生成结果</h3>
                    <p>填写左侧需求后，点击生成文案。这里会展示 MockProvider 返回的多个版本。</p>
                  </div>
                )}

                {isGenerating && (
                  <div className="empty-state">
                    <Loader2 className="spin" size={32} />
                    <h3>MockProvider 正在生成</h3>
                    <p>当前是本地模拟结果，后续会替换为 Kapon API。</p>
                  </div>
                )}

                <div className="result-list">
                  {textResults.map((result) => (
                    <article className="result-card" key={result.id}>
                      <div className="result-card-header">
                        <h4>{result.title}</h4>
                        <span>Mock</span>
                      </div>
                      <pre>{result.content}</pre>
                      <div className="result-actions">
                        <button>
                          <Copy size={15} />
                          复制
                        </button>
                        <button>
                          <Save size={15} />
                          保存
                        </button>
                        <button onClick={handleGenerateText}>
                          <RefreshCcw size={15} />
                          重新生成
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

{activePage === "projects" && (
  <section className="projects-page">
    <header className="topbar">
      <div>
        <div className="eyebrow">Projects / SQLite projects</div>
        <h1>项目管理</h1>
      </div>
      <button className="secondary-button" onClick={loadProjects}>
        <RefreshCcw size={16} />
        刷新
      </button>
    </header>

    <div className="projects-grid">
      <div className="panel">
        <div className="section-header">
          <h3>新建项目</h3>
          <span>写入 projects 表</span>
        </div>

        <label className="field">
          <span>项目名称</span>
          <input
            value={projectName}
            onChange={(event) => setProjectName(event.target.value)}
            placeholder="例如：Kapon 游戏广告测试"
          />
        </label>

        <label className="field">
          <span>项目类型</span>
          <select
            value={projectType}
            onChange={(event) => setProjectType(event.target.value)}
          >
            <option value="game_ads">游戏广告</option>
            <option value="social_content">社媒内容</option>
            <option value="ecommerce">电商素材</option>
            <option value="comic">漫剧内容</option>
            <option value="other">其他</option>
          </select>
        </label>

        <label className="field">
          <span>项目描述</span>
          <textarea
            value={projectDescription}
            onChange={(event) => setProjectDescription(event.target.value)}
            placeholder="简单描述这个项目要生成什么内容。"
          />
        </label>

        <button className="primary-button full-button" onClick={createProject}>
          <FolderOpen size={18} />
          创建项目
        </button>
      </div>

      <div className="panel">
        <div className="section-header">
          <h3>本地项目列表</h3>
          <span>{isLoadingProjects ? "加载中..." : `${projects.length} 个项目`}</span>
        </div>

        {projects.length === 0 && !isLoadingProjects && (
          <div className="empty-state small-empty">
            <FolderOpen size={32} />
            <h3>还没有项目</h3>
            <p>先创建一个项目。后续文案、图片、视频任务都会归档到项目里。</p>
          </div>
        )}

        <div className="project-list">
          {projects.map((project) => (
            <article className="project-card" key={project.id}>
              <div>
                <div className="project-type">{project.type}</div>
                <h3>{project.name}</h3>
                <p>{project.description || "暂无项目描述"}</p>
              </div>
              <div className="project-footer">
                <span>创建：{new Date(project.createdAt).toLocaleDateString()}</span>
                <span>更新：{new Date(project.updatedAt).toLocaleDateString()}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  </section>
)}

{activePage === "settings" && (
  <section className="settings-page">
    <header className="topbar">
      <div>
        <div className="eyebrow">Settings / SQLite settings</div>
        <h1>设置</h1>
      </div>
      <button className="secondary-button" onClick={loadSettings}>
        <RefreshCcw size={16} />
        重新读取
      </button>
    </header>

    <div className="settings-grid">
      <div className="panel">
        <div className="section-header">
          <h3>Provider 设置</h3>
          <span>{isLoadingSettings ? "处理中..." : "本地配置"}</span>
        </div>

        <label className="field">
          <span>Provider</span>
          <select
            value={settingsForm.provider}
            onChange={(event) =>
              setSettingsForm({
                ...settingsForm,
                provider: event.target.value,
              })
            }
          >
            <option value="MockProvider">MockProvider</option>
            <option value="KaponProvider">KaponProvider</option>
          </select>
        </label>

        <label className="field">
          <span>API Base URL</span>
          <input
            value={settingsForm.apiBaseUrl}
            onChange={(event) =>
              setSettingsForm({
                ...settingsForm,
                apiBaseUrl: event.target.value,
              })
            }
            placeholder="http://localhost:8787"
          />
        </label>

        <label className="field">
          <span>API Key</span>
          <input
            value={settingsForm.apiKey}
            onChange={(event) =>
              setSettingsForm({
                ...settingsForm,
                apiKey: event.target.value,
              })
            }
            placeholder="Kapon API Key 后续填写"
          />
        </label>

        <button className="primary-button full-button" onClick={saveSettings}>
          <Settings size={18} />
          保存设置
        </button>

        {settingsMessage && <div className="settings-message">{settingsMessage}</div>}
      </div>

      <div className="panel">
        <div className="section-header">
          <h3>默认参数</h3>
          <span>后续工作流复用</span>
        </div>

        <label className="field">
          <span>本地保存路径</span>
          <input
            value={settingsForm.defaultSavePath}
            onChange={(event) =>
              setSettingsForm({
                ...settingsForm,
                defaultSavePath: event.target.value,
              })
            }
            placeholder="/Users/yourname/NevixAI"
          />
        </label>

        <label className="field">
          <span>默认图片比例</span>
          <select
            value={settingsForm.defaultImageRatio}
            onChange={(event) =>
              setSettingsForm({
                ...settingsForm,
                defaultImageRatio: event.target.value,
              })
            }
          >
            <option value="1:1">1:1</option>
            <option value="9:16">9:16</option>
            <option value="16:9">16:9</option>
            <option value="4:5">4:5</option>
          </select>
        </label>

        <label className="field">
          <span>默认语言</span>
          <select
            value={settingsForm.defaultLanguage}
            onChange={(event) =>
              setSettingsForm({
                ...settingsForm,
                defaultLanguage: event.target.value,
              })
            }
          >
            <option value="zh-CN">中文</option>
            <option value="en-US">English</option>
            <option value="es-ES">Español</option>
          </select>
        </label>

        <div className="settings-note">
          第一阶段这些设置写入 SQLite。后续接 Kapon API、云端账号和多模型 Provider 时继续复用。
        </div>
      </div>
    </div>
  </section>
)}

{activePage === "history" && (
  <section className="history-page">
    <header className="topbar">
      <div>
        <div className="eyebrow">History / SQLite generation_tasks</div>
        <h1>生成历史</h1>
      </div>
      <button className="secondary-button" onClick={loadHistoryTasks}>
        <RefreshCcw size={16} />
        刷新
      </button>
    </header>

    <div className="panel">
      <div className="section-header">
        <h3>本地任务记录</h3>
        <span>{isLoadingHistory ? "加载中..." : `${historyTasks.length} 条记录`}</span>
      </div>

      {historyTasks.length === 0 && !isLoadingHistory && (
        <div className="empty-state small-empty">
          <History size={32} />
          <h3>还没有历史任务</h3>
          <p>先去「文案生成」页面生成一次内容，这里会读取 SQLite 里的 generation_tasks。</p>
        </div>
      )}

      <div className="history-list">
        {historyTasks.map((task) => (
          <article className="history-card" key={task.id}>
            <div className="history-card-main">
              <div className="history-meta">
                <span>{task.workflowType}</span>
                <span>{task.provider}</span>
                <span>{task.status}</span>
                <span>{task.creditsCost} credit</span>
              </div>

              <h3>{task.inputParams.template || "文案生成任务"}</h3>
<p>{task.prompt}</p>
<div className="history-project">
  项目：{getProjectName(task.projectId)}
</div>

              <div className="history-time">
                创建时间：{new Date(task.createdAt).toLocaleString()}
              </div>
            </div>

            <div className="history-result">
              {task.resultText?.slice(0, 1).map((result) => (
                <div key={result.id}>
                  <strong>{result.title}</strong>
                  <pre>{result.content}</pre>
                </div>
              ))}

              {!task.resultText && <span>无结果</span>}
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
)}

{activePage !== "dashboard" &&
  activePage !== "projects" &&
  activePage !== "text" &&
  activePage !== "history" &&
  activePage !== "settings" && (
    <section className="placeholder-page">
      <div className="empty-state">
        <Sparkles size={36} />
        <h3>{navItems.find((item) => item.page === activePage)?.label}</h3>
        <p>这个页面已预留，后续 Sprint 会继续实现。</p>
      </div>
    </section>
  )}
      </main>
    </div>
  );
}

export default App;