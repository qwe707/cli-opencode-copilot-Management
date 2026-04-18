# CLI Dashboard

Web-based management dashboard for **GitHub Copilot CLI** and **OpenCode** configurations.

![React](https://img.shields.io/badge/React-18-blue) ![Express](https://img.shields.io/badge/Express-4-green) ![Ant Design](https://img.shields.io/badge/AntDesign-5-blue)

## Features

- **📊 Dashboard** — overview of all tool configs, MCP servers, skills, sessions
- **🐙 Copilot CLI** — manage config, MCP servers, LSP, skills, instructions, sessions, plugins, command history
- **🔧 OpenCode** — manage config, MCP servers, skills/agents, sessions (SQLite), todos
- **🐦 Lark CLI (飞书)** — view lark-cli skills and status
- **📦 Export/Import** — one-click export/import of all configs with auto-backup

## Architecture

```
cli-dashboard/
├── server/          # Express backend (port 3456)
│   ├── routes/      # API routes for each tool
│   └── utils/       # Path constants, file I/O helpers
├── client/          # React + Vite frontend (port 5173)
│   └── src/
│       ├── pages/   # Dashboard, Copilot, OpenCode, Export/Import
│       └── services/# API client (axios)
└── package.json     # Root with concurrently
```

## Quick Start

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3456

## Config File Locations

| Tool | Config Path |
|------|------------|
| Copilot CLI | `~/.copilot/` (config.json, mcp-config.json, lsp-config.json) |
| OpenCode | `~/.config/opencode/opencode.json` |
| OpenCode DB | `~/.local/share/opencode/opencode.db` |
| Lark CLI | `~/.lark-cli/` |

## MCP Server Configs

### Chrome DevTools MCP

**Copilot CLI** (`~/.copilot/mcp-config.json`):
```json
{
  "chrome-devtools": {
    "tools": ["*"],
    "type": "local",
    "command": "npx",
    "args": ["-y", "chrome-devtools-mcp@latest"]
  }
}
```

**OpenCode** (`~/.config/opencode/opencode.json` → `mcp`):
```json
{
  "chrome-devtools": {
    "command": ["npx", "-y", "chrome-devtools-mcp@latest"],
    "enabled": true,
    "type": "local"
  }
}
```

### Playwright MCP

**Copilot CLI** (`~/.copilot/mcp-config.json`):
```json
{
  "playwright": {
    "tools": ["*"],
    "type": "local",
    "command": "npx",
    "args": ["-y", "@playwright/mcp", "--browser", "chromium", "--headless"]
  }
}
```

**OpenCode** (`~/.config/opencode/opencode.json` → `mcp`):
```json
{
  "playwright": {
    "command": ["npx", "-y", "@playwright/mcp", "--browser", "chromium", "--headless"],
    "enabled": true,
    "type": "local"
  }
}
```

> **Note:** The Copilot CLI format uses `command` + `args` (string + array), while OpenCode uses `command` as a single array containing everything.

## Tech Stack

- **Frontend:** React 18, Ant Design 5, Vite, axios, react-router-dom
- **Backend:** Express 4, sql.js (pure JS SQLite reader), cors
- **No native dependencies** — sql.js is used instead of better-sqlite3 for zero-build portability
