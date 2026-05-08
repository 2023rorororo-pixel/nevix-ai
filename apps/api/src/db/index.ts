import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";


const sqlite = new Database("nevix.local.db");

sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite, { schema });

export function initializeDatabase() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'game_ads',
      description TEXT,
      local_path TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS generation_tasks (
      id TEXT PRIMARY KEY,
      project_id TEXT,
      workflow_type TEXT NOT NULL,
      provider TEXT NOT NULL,
      prompt TEXT NOT NULL,
      input_params TEXT NOT NULL,
      status TEXT NOT NULL,
      result_text TEXT,
      result_url TEXT,
      credits_cost INTEGER NOT NULL DEFAULT 0,
      error_message TEXT,
      cloud_sync_status TEXT NOT NULL DEFAULT 'local_only',
      created_at TEXT NOT NULL,
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}