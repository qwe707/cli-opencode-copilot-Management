import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { COPILOT, OPENCODE } from '../utils/paths.js';
import { readJsonFile, readTextFile, readJsoncFile, writeJsonFile, writeTextFile } from '../utils/fileOps.js';

const router = Router();

// Helper: read all Copilot skills from plugins
function readCopilotSkills() {
  const config = readJsonFile(COPILOT.config);
  const plugins = config?.installed_plugins || [];
  const skills = {};
  for (const plugin of plugins) {
    try {
      const pluginJson = readJsonFile(path.join(plugin.cache_path, 'plugin.json'));
      const cmdDir = pluginJson?.commands || 'commands';
      const cmdPath = path.join(plugin.cache_path, cmdDir);
      const files = fs.readdirSync(cmdPath).filter(f => f.endsWith('.md'));
      for (const file of files) {
        skills[`${plugin.name}/${file}`] = readTextFile(path.join(cmdPath, file));
      }
    } catch {}
  }
  return skills;
}

// Export all configs as a single JSON bundle
router.get('/export', (req, res) => {
  try {
    const bundle = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      copilot: {
        config: readJsonFile(COPILOT.config),
        mcpConfig: readJsonFile(COPILOT.mcpConfig),
        lspConfig: readJsonFile(COPILOT.lspConfig),
        instructions: readTextFile(COPILOT.instructions),
        skills: readCopilotSkills(),
      },
      opencode: {
        config: readJsonFile(OPENCODE.config),
        agentConfig: readJsoncFile(OPENCODE.agentConfig) || readJsonFile(OPENCODE.agentConfigJson),
      },
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=cli-config-export-${Date.now()}.json`);
    res.json(bundle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Export selective
router.post('/export', (req, res) => {
  try {
    const { selections } = req.body;
    // selections: { copilot: ['config', 'mcp', 'lsp', 'instructions'], opencode: ['config', 'agents'] }
    const bundle = { exportedAt: new Date().toISOString(), version: '1.0' };

    if (selections?.copilot) {
      bundle.copilot = {};
      if (selections.copilot.includes('config')) bundle.copilot.config = readJsonFile(COPILOT.config);
      if (selections.copilot.includes('mcp')) bundle.copilot.mcpConfig = readJsonFile(COPILOT.mcpConfig);
      if (selections.copilot.includes('lsp')) bundle.copilot.lspConfig = readJsonFile(COPILOT.lspConfig);
      if (selections.copilot.includes('instructions')) bundle.copilot.instructions = readTextFile(COPILOT.instructions);
      if (selections.copilot.includes('skills')) bundle.copilot.skills = readCopilotSkills();
    }

    if (selections?.opencode) {
      bundle.opencode = {};
      if (selections.opencode.includes('config')) bundle.opencode.config = readJsonFile(OPENCODE.config);
      if (selections.opencode.includes('agents')) {
        bundle.opencode.agentConfig = readJsoncFile(OPENCODE.agentConfig) || readJsonFile(OPENCODE.agentConfigJson);
      }
    }

    res.json(bundle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Import configs from bundle
router.post('/import', (req, res) => {
  try {
    const bundle = req.body;
    const results = [];

    // Copilot imports
    if (bundle.copilot) {
      if (bundle.copilot.config) {
        writeJsonFile(COPILOT.config, bundle.copilot.config);
        results.push('Copilot config.json ✅');
      }
      if (bundle.copilot.mcpConfig) {
        writeJsonFile(COPILOT.mcpConfig, bundle.copilot.mcpConfig);
        results.push('Copilot mcp-config.json ✅');
      }
      if (bundle.copilot.lspConfig) {
        writeJsonFile(COPILOT.lspConfig, bundle.copilot.lspConfig);
        results.push('Copilot lsp-config.json ✅');
      }
      if (bundle.copilot.instructions !== undefined) {
        writeTextFile(COPILOT.instructions, bundle.copilot.instructions);
        results.push('Copilot copilot-instructions.md ✅');
      }
      if (bundle.copilot.skills) {
        const config = readJsonFile(COPILOT.config);
        const plugins = config?.installed_plugins || [];
        for (const [key, content] of Object.entries(bundle.copilot.skills)) {
          const [pluginName, fileName] = key.split('/');
          const plugin = plugins.find(p => p.name === pluginName);
          if (plugin?.cache_path) {
            try {
              const pluginJson = readJsonFile(path.join(plugin.cache_path, 'plugin.json'));
              const cmdDir = pluginJson?.commands || 'commands';
              const skillPath = path.join(plugin.cache_path, cmdDir, fileName);
              writeTextFile(skillPath, content);
              results.push(`Copilot skill ${key} ✅`);
            } catch {}
          }
        }
      }
    }

    // OpenCode imports
    if (bundle.opencode) {
      if (bundle.opencode.config) {
        writeJsonFile(OPENCODE.config, bundle.opencode.config);
        results.push('OpenCode opencode.json ✅');
      }
      if (bundle.opencode.agentConfig) {
        writeJsonFile(OPENCODE.agentConfigJson, bundle.opencode.agentConfig);
        writeJsonFile(OPENCODE.agentConfig, bundle.opencode.agentConfig);
        results.push('OpenCode oh-my-opencode.json ✅');
      }
    }

    res.json({ ok: true, results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Preview import (dry run) - returns diff summary
router.post('/import/preview', (req, res) => {
  try {
    const bundle = req.body;
    const preview = [];

    if (bundle.copilot?.config) {
      const current = readJsonFile(COPILOT.config);
      preview.push({ file: 'copilot/config.json', hasCurrentFile: !!current, willOverwrite: !!current });
    }
    if (bundle.copilot?.mcpConfig) {
      const current = readJsonFile(COPILOT.mcpConfig);
      preview.push({ file: 'copilot/mcp-config.json', hasCurrentFile: !!current, willOverwrite: !!current });
    }
    if (bundle.copilot?.lspConfig) {
      const current = readJsonFile(COPILOT.lspConfig);
      preview.push({ file: 'copilot/lsp-config.json', hasCurrentFile: !!current, willOverwrite: !!current });
    }
    if (bundle.copilot?.instructions !== undefined) {
      const current = readTextFile(COPILOT.instructions);
      preview.push({ file: 'copilot/copilot-instructions.md', hasCurrentFile: !!current, willOverwrite: !!current });
    }
    if (bundle.copilot?.skills) {
      const count = Object.keys(bundle.copilot.skills).length;
      preview.push({ file: `copilot/skills (${count} files)`, hasCurrentFile: true, willOverwrite: true });
    }
    if (bundle.opencode?.config) {
      const current = readJsonFile(OPENCODE.config);
      preview.push({ file: 'opencode/opencode.json', hasCurrentFile: !!current, willOverwrite: !!current });
    }
    if (bundle.opencode?.agentConfig) {
      const current = readJsonFile(OPENCODE.agentConfigJson);
      preview.push({ file: 'opencode/oh-my-opencode.json', hasCurrentFile: !!current, willOverwrite: !!current });
    }

    res.json(preview);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
