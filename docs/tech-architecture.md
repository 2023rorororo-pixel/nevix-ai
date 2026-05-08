```md
# Nevix AI Technical Architecture

## Phase 1 Architecture

```text
Electron Desktop Client
  ↓
Local API Layer
  ↓
Provider Adapter
  ├── MockProvider
  └── KaponProvider
  ↓
SQLite