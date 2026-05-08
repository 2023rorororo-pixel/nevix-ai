import cors from "cors";
import express from "express";
import { nanoid } from "nanoid";

const app = express();
const port = Number(process.env.PORT ?? 8787);

app.use(cors());
app.use(express.json({ limit: "10mb" }));

type TextGenerationRequest = {
  prompt?: string;
  template?: string;
  tone?: string;
};

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "nevix-local-api",
    provider: "MockProvider",
    time: new Date().toISOString()
  });
});

app.post("/api/mock/text", (req, res) => {
  const body = req.body as TextGenerationRequest;

  const prompt =
    body.prompt?.trim() ||
    "一款奇幻 RPG 手游，主打高爆率、角色养成和多人副本";

  const template = body.template || "游戏广告标题";
  const tone = body.tone || "专业";

  const taskId = `task_${nanoid(10)}`;

  const results = [
    {
      id: `${taskId}_1`,
      title: "版本 A · 强转化",
      content: `【${template}｜${tone}】\n还在找一款真正上头的冒险手游？${prompt}。现在登录即可领取限定角色和开荒资源，开局就能组建你的专属战队。立即进入，今晚就开打！`
    },
    {
      id: `${taskId}_2`,
      title: "版本 B · 剧情钩子",
      content: `【${template}｜${tone}】\n王国崩塌前的最后一夜，你被选中成为唯一的召唤者。${prompt}。命运已经开始倒计时，你会选择拯救世界，还是改写它？`
    },
    {
      id: `${taskId}_3`,
      title: "版本 C · 社媒种草",
      content: `【${template}｜${tone}】\n最近发现一个很适合碎片时间玩的游戏：${prompt}。画面很精致，养成节奏也不肝，最关键是前期福利真的给得很足，适合喜欢 RPG 和收集养成的人试试。`
    }
  ];

  res.json({
    taskId,
    provider: "MockProvider",
    workflowType: "text",
    status: "success",
    results,
    usage: {
      estimatedCredits: 1,
      model: "mock-text-v1"
    },
    createdAt: new Date().toISOString()
  });
});

app.listen(port, () => {
  console.log(`Nevix local API running at http://localhost:${port}`);
});