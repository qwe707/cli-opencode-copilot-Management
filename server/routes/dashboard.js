import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import initSqlJs from 'sql.js';
import { COPILOT, OPENCODE } from '../utils/paths.js';
import { readJsonFile, readTextFile, listDirs } from '../utils/fileOps.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    // Copilot stats
    const copilotConfig = readJsonFile(COPILOT.config);
    const mcpConfig = readJsonFile(COPILOT.mcpConfig);
    const sessions = listDirs(COPILOT.sessionState);
    const instructions = readTextFile(COPILOT.instructions);

    // OpenCode stats
    const opencodeConfig = readJsonFile(OPENCODE.config);
    const agentConfig = readJsonFile(OPENCODE.agentConfigJson);
    let ocSessions = 0, ocMessages = 0, ocTodos = 0;
    try {
      const SQL = await initSqlJs();
      const buffer = fs.readFileSync(OPENCODE.db);
      const db = new SQL.Database(buffer);
      const getCount = (table) => {
        const stmt = db.prepare(`SELECT COUNT(*) as c FROM ${table}`);
        stmt.step();
        const val = stmt.getAsObject().c;
        stmt.free();
        return val;
      };
      ocSessions = getCount('session');
      ocMessages = getCount('message');
      ocTodos = getCount('todo');
      db.close();
    } catch {}

    const mcpServers = mcpConfig?.mcpServers ? Object.keys(mcpConfig.mcpServers) : [];
    const ocMcpServers = opencodeConfig?.mcp ? Object.keys(opencodeConfig.mcp) : [];

    // Copilot skills from plugins
    const copilotSkills = [];
    const plugins = copilotConfig?.installed_plugins || [];
    for (const plugin of plugins) {
      try {
        const pluginJson = readJsonFile(path.join(plugin.cache_path, 'plugin.json'));
        const cmdDir = pluginJson?.commands || 'commands';
        const cmdPath = path.join(plugin.cache_path, cmdDir);
        const files = fs.readdirSync(cmdPath).filter(f => f.endsWith('.md'));
        files.forEach(f => copilotSkills.push({ name: f.replace('.md', ''), plugin: plugin.name }));
      } catch {}
    }

    // OpenCode agents as skills
    const ocAgents = agentConfig?.agents ? Object.keys(agentConfig.agents) : [];
    const ocCategories = agentConfig?.categories ? Object.keys(agentConfig.categories) : [];

    res.json({
      copilot: {
        model: copilotConfig?.model || 'unknown',
        user: copilotConfig?.last_logged_in_user?.login || 'not logged in',
        mcpServers: mcpServers.length,
        mcpServerNames: mcpServers,
        sessions: sessions.length,
        plugins: plugins.length,
        pluginNames: plugins.map(p => p.name),
        skills: copilotSkills.length,
        skillNames: copilotSkills,
        hasInstructions: !!instructions,
        instructionsLength: instructions?.length || 0,
      },
      opencode: {
        providers: opencodeConfig?.provider ? Object.keys(opencodeConfig.provider) : [],
        mcpServers: ocMcpServers.length,
        mcpServerNames: ocMcpServers,
        agents: ocAgents,
        categories: ocCategories,
        sessions: ocSessions,
        messages: ocMessages,
        todos: ocTodos,
        plugins: opencodeConfig?.plugin || [],
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
