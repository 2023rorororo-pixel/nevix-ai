import cors from "cors";
import express from "express";
import { desc, eq } from "drizzle-orm";
import { db, initializeDatabase } from "./db/index.js";
import { generationTasks, projects, settings } from "./db/schema.js";
import { MockProvider } from "./providers/mock-provider.js";

const app = express();
const port = Number(process.env.PORT ?? 8787);

initializeDatabase();

const mockProvider = new MockProvider();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

type TextGenerationRequest = {
    projectId?: string;
    prompt?: string;
    template?: string;
    tone?: string;
  };

type CreateProjectRequest = {
    name?: string;
    type?: string;
    description?: string;
  };

type UpdateSettingsRequest = {
    provider?: string;
    apiBaseUrl?: string;
    apiKey?: string;
    defaultSavePath?: string;
    defaultImageRatio?: string;
    defaultLanguage?: string;
  };

  const defaultSettings = {
    provider: "MockProvider",
    apiBaseUrl: "http://localhost:8787",
    apiKey: "",
    defaultSavePath: "",
    defaultImageRatio: "1:1",
    defaultLanguage: "zh-CN",
  };
  
  function getSettingsMap() {
    const rows = db.select().from(settings).all();
    const map: Record<string, string> = { ...defaultSettings };
  
    for (const row of rows) {
      map[row.key] = row.value;
    }
  
    return map;
  }
  
  function upsertSetting(key: string, value: string) {
    const now = new Date().toISOString();
  
    const existing = db
      .select()
      .from(settings)
      .where(eq(settings.key, key))
      .get();
  
    if (existing) {
      db.update(settings)
        .set({
          value,
          updatedAt: now,
        })
        .where(eq(settings.key, key))
        .run();
  
      return;
    }
  
    db.insert(settings)
      .values({
        key,
        value,
        updatedAt: now,
      })
      .run();
  }
  
app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "nevix-local-api",
    provider: "MockProvider",
    time: new Date().toISOString(),
  });
});



app.post("/api/mock/text", (req, res) => {
  const body = req.body as TextGenerationRequest;

  const result = mockProvider.generateText({
    prompt: body.prompt,
    template: body.template,
    tone: body.tone,
  });

  const prompt =
    body.prompt?.trim() ||
    "一款奇幻 RPG 手游，主打高爆率、角色养成和多人副本";

  const completedAt = new Date().toISOString();

  db.insert(generationTasks)
    .values({
      id: result.taskId,
      projectId: body.projectId || null,
      workflowType: "text",
      provider: result.provider,
      prompt,
      inputParams: JSON.stringify({
        template: body.template || "游戏广告标题",
        tone: body.tone || "专业",
      }),
      status: result.status,
      resultText: JSON.stringify(result.results),
      resultUrl: null,
      creditsCost: result.usage.estimatedCredits,
      errorMessage: null,
      cloudSyncStatus: "local_only",
      createdAt: result.createdAt,
      completedAt,
    })
    .run();

  res.json(result);
});

app.get("/api/settings", (_req, res) => {
    res.json({
      settings: getSettingsMap(),
    });
  });
  
  app.put("/api/settings", (req, res) => {
    const body = req.body as UpdateSettingsRequest;
  
    const allowedKeys: Array<keyof UpdateSettingsRequest> = [
      "provider",
      "apiBaseUrl",
      "apiKey",
      "defaultSavePath",
      "defaultImageRatio",
      "defaultLanguage",
    ];
  
    for (const key of allowedKeys) {
      const value = body[key];
  
      if (typeof value === "string") {
        upsertSetting(key, value);
      }
    }
  
    res.json({
      settings: getSettingsMap(),
    });
  });


app.get("/api/projects", (_req, res) => {
    const rows = db
      .select()
      .from(projects)
      .orderBy(desc(projects.updatedAt))
      .all();
  
    res.json({
      projects: rows,
    });
  });
  
  app.post("/api/projects", (req, res) => {
    const body = req.body as CreateProjectRequest;
  
    const now = new Date().toISOString();
  
    const project = {
      id: `project_${Date.now()}`,
      name: body.name?.trim() || "未命名项目",
      type: body.type || "game_ads",
      description: body.description?.trim() || null,
      localPath: null,
      createdAt: now,
      updatedAt: now,
    };
  
    db.insert(projects).values(project).run();
  
    res.json({
      project,
    });
  });

app.get("/api/tasks", (_req, res) => {
  const tasks = db
    .select()
    .from(generationTasks)
    .orderBy(desc(generationTasks.createdAt))
    .all();

  res.json({
    tasks: tasks.map((task) => ({
      id: task.id,
      projectId: task.projectId,
      workflowType: task.workflowType,
      provider: task.provider,
      prompt: task.prompt,
      inputParams: JSON.parse(task.inputParams),
      status: task.status,
      resultText: task.resultText ? JSON.parse(task.resultText) : null,
      resultUrl: task.resultUrl,
      creditsCost: task.creditsCost,
      errorMessage: task.errorMessage,
      cloudSyncStatus: task.cloudSyncStatus,
      createdAt: task.createdAt,
      completedAt: task.completedAt,
    })),
  });
});

app.listen(port, () => {
  console.log(`Nevix local API running at http://localhost:${port}`);
});