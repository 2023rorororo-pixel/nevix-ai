```md
# Nevix AI Sprint Plan

## Sprint 0: Project Preparation

### Goal

Set up the repository structure and confirm the technical direction.

### Scope

- Create Git repository
- Create docs, prototype, apps/client, apps/api folders
- Confirm Electron + React + TypeScript
- Confirm Express local API layer
- Confirm SQLite with Drizzle migrations
- Add PRD, page structure, user flow and technical architecture documents
- Prepare Pencil prototype folder

### Deliverables

- Repository initialized
- Documentation folders created
- Prototype folder created
- README added
- .gitignore added
- Technical decisions recorded

### Technical Decisions

| Area | Decision |
|---|---|
| Desktop Client | Electron + React + TypeScript + Vite |
| Local API | Express + TypeScript |
| Local Database | SQLite |
| Migration | Drizzle ORM |
| Prototype | Pencil |
| Package Manager | pnpm |

## Sprint 1: Client Shell + Mock Text Workflow

### Goal

Build the first runnable desktop client shell and complete a mock text generation workflow.

### Scope

- Electron + React project setup
- Left navigation and main workspace
- Dashboard page
- Projects page
- Text generation page
- MockProvider.generateText()
- Save task to local database
- Show task in history