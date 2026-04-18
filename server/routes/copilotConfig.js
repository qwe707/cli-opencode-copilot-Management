import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { COPILOT } from '../utils/paths.js';
import {
  readJsonFile, readTextFile, writeJsonFile, writeTextFile, maskSensitive,
} from '../utils/fileOps.js';

const router = Router();

// --- Main config ---
router.get('/', (req, res) => {
  const data = readJsonFile(COPILOT.config);
  res.json(data || {});
});

router.put('/', (req, res) => {
  try {
    writeJsonFile(COPILOT.config, req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- MCP config ---
router.get('/mcp', (req, res) => {
  const data = readJsonFile(COPILOT.mcpConfig);
  res.json(data || { mcpServers: {} });
});

router.put('/mcp', (req, res) => {
  try {
    writeJsonFile(COPILOT.mcpConfig, req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add MCP server
router.post('/mcp/server', (req, res) => {
  try {
    const data = readJsonFile(COPILOT.mcpConfig) || { mcpServers: {} };
    const { name, ...config } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    data.mcpServers[name] = config;
    writeJsonFile(COPILOT.mcpConfig, data);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete MCP server
router.delete('/mcp/server/:name', (req, res) => {
  try {
    const data = readJsonFile(COPILOT.mcpConfig) || { mcpServers: {} };
    delete data.mcpServers[req.params.name];
    writeJsonFile(COPILOT.mcpConfig, data);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- LSP config ---
router.get('/lsp', (req, res) => {
  const data = readJsonFile(COPILOT.lspConfig);
  res.json(data || { lspServers: {} });
});

router.put('/lsp', (req, res) => {
  try {
    writeJsonFile(COPILOT.lspConfig, req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Instructions ---
router.get('/instructions', (req, res) => {
  const content = readTextFile(COPILOT.instructions);
  res.json({ content: content || '' });
});

router.put('/instructions', (req, res) => {
  try {
    writeTextFile(COPILOT.instructions, req.body.content || '');
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Plugins ---
router.get('/plugins', (req, res) => {
  const config = readJsonFile(COPILOT.config);
  res.json(config?.installed_plugins || []);
});

// --- Skills (from plugin commands/*.md) ---
router.get('/skills', (req, res) => {
  try {
    const config = readJsonFile(COPILOT.config);
    const plugins = config?.installed_plugins || [];
    const allSkills = [];

    for (const plugin of plugins) {
      const cachePath = plugin.cache_path;
      if (!cachePath) continue;

      const pluginJson = readJsonFile(path.join(cachePath, 'plugin.json'));
      const cmdDir = pluginJson?.commands || 'commands';
      const cmdPath = path.join(cachePath, cmdDir);

      try {
        const files = fs.readdirSync(cmdPath).filter(f => f.endsWith('.md'));
        for (const file of files) {
          const content = readTextFile(path.join(cmdPath, file));
          const name = file.replace('.md', '');
          // Extract description from first paragraph after heading
          const lines = (content || '').split('\n');
          const descLine = lines.find(l => l.trim() && !l.startsWith('#'));
          allSkills.push({
            name,
            plugin: plugin.name,
            description: descLine?.trim() || '',
            file,
            content: content || '',
          });
        }
      } catch {}
    }

    res.json(allSkills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Command History ---
router.get('/history', (req, res) => {
  const data = readJsonFile(COPILOT.commandHistory);
  res.json(data?.commandHistory || []);
});

export default router;
