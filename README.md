# CLI Config Management Dashboard

Web-based dashboard for managing **GitHub Copilot CLI**, **OpenCode**, and **Lark CLI** configurations — no terminal needed.

![React](https://img.shields.io/badge/React-18-blue) ![Express](https://img.shields.io/badge/Express-4-green) ![Ant Design](https://img.shields.io/badge/AntDesign-5-blue)

## Features

- **📊 Dashboard** — unified overview of all tool configs, MCP servers, skills, sessions at a glance
- **🐙 Copilot CLI** — manage config, MCP servers, LSP servers, skills (plugins), custom instructions, session history, command history
- **🔧 OpenCode** — manage config, MCP servers, skills/agents, conversation sessions (SQLite), todos
- **🐦 Lark CLI (飞书)** — view installed lark-cli skills and status
- **📦 Export / Import** — one-click full or selective export/import of all configs with automatic backup

## Architecture

```
cli-dashboard/
├── server/            # Express backend (port 3456)
│   ├── routes/        # API routes per tool
│   │   ├── dashboard.js
│   │   ├── copilotConfig.js
│   │   ├── copilotSessions.js
│   │   ├── opencodeConfig.js
│   │   ├── opencodeSessions.js
│   │   ├── larkSkills.js
│   │   └── exportImport.js
│   └── utils/         # Path constants, file I/O, JSONC parsing
├── client/            # React + Vite frontend (port 5173)
│   └── src/
│       ├── pages/     # Dashboard, Copilot, OpenCode, Export/Import
│       └── services/  # API client (axios)
└── package.json       # Root monorepo with concurrently
```

## Quick Start

```bash
cd cli-dashboard
npm install      # Install all dependencies (root + server + client)
npm run dev      # Start both backend and frontend simultaneously
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3456

### Start Services Separately

| Service | Entry File | Command | Port |
|---------|-----------|---------|------|
| Backend | `server/index.js` | `cd server && node index.js` | 3456 |
| Frontend | `client/` (Vite) | `cd client && npx vite` | 5173 |

> `npm run dev` uses `concurrently` to run both services at once. The Vite dev server auto-proxies `/api/*` requests to the backend.

## Config File Locations

The dashboard auto-detects and reads these config files:

| Tool | Config Path | Description |
|------|------------|-------------|
| Copilot CLI | `~/.copilot/config.json` | Main config (model, plugins, users) |
| Copilot CLI | `~/.copilot/mcp-config.json` | MCP server definitions |
| Copilot CLI | `~/.copilot/lsp-config.json` | Language server config |
| Copilot CLI | `~/.copilot/copilot-instructions.md` | Custom system instructions |
| Copilot CLI | `~/.copilot/session-state/` | Conversation sessions |
| OpenCode | `~/.config/opencode/opencode.json` | Main config (providers, MCP, plugins) |
| OpenCode | `~/.config/opencode/oh-my-opencode.jsonc` | Agent/skill definitions |
| OpenCode | `~/.local/share/opencode/opencode.db` | Session/message/todo SQLite DB |
| Lark CLI | `~/.lark-cli/` | Lark CLI cache and auth |

## Tech Stack

- **Frontend:** React 18, Ant Design 5, Vite, axios, react-router-dom
- **Backend:** Express 4, sql.js (pure JS SQLite reader), cors
- **No native dependencies** — sql.js replaces better-sqlite3 for zero-build portability on any OS

## Security Notes

- Sensitive values (passwords, API keys, tokens) are **automatically masked** in API responses
- Pass `?raw=true` query parameter to get unmasked values (for local use only)
- All config writes create timestamped `.bak` backups before overwriting
