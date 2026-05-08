import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("game_ads"),
  description: text("description"),
  localPath: text("local_path"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const generationTasks = sqliteTable("generation_tasks", {
  id: text("id").primaryKey(),
  projectId: text("project_id"),
  workflowType: text("workflow_type").notNull(),
  provider: text("provider").notNull(),
  prompt: text("prompt").notNull(),
  inputParams: text("input_params").notNull(),
  status: text("status").notNull(),
  resultText: text("result_text"),
  resultUrl: text("result_url"),
  creditsCost: integer("credits_cost").notNull().default(0),
  errorMessage: text("error_message"),
  cloudSyncStatus: text("cloud_sync_status").notNull().default("local_only"),
  createdAt: text("created_at").notNull(),
  completedAt: text("completed_at"),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
});