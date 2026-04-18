import os from 'os';
import path from 'path';

const home = os.homedir();

export const COPILOT = {
  root: path.join(home, '.copilot'),
  config: path.join(home, '.copilot', 'config.json'),
  mcpConfig: path.join(home, '.copilot', 'mcp-config.json'),
  lspConfig: path.join(home, '.copilot', 'lsp-config.json'),
  instructions: path.join(home, '.copilot', 'copilot-instructions.md'),
  commandHistory: path.join(home, '.copilot', 'command-history-state.json'),
  sessionState: path.join(home, '.copilot', 'session-state'),
  installedPlugins: path.join(home, '.copilot', 'installed-plugins'),
};

export const OPENCODE = {
  configDir: path.join(home, '.config', 'opencode'),
  config: path.join(home, '.config', 'opencode', 'opencode.json'),
  agentConfig: path.join(home, '.config', 'opencode', 'oh-my-opencode.jsonc'),
  agentConfigJson: path.join(home, '.config', 'opencode', 'oh-my-opencode.json'),
  dataDir: path.join(home, '.local', 'share', 'opencode'),
  db: path.join(home, '.local', 'share', 'opencode', 'opencode.db'),
  auth: path.join(home, '.local', 'share', 'opencode', 'auth.json'),
};

export const LARK = {
  configDir: path.join(home, '.lark-cli'),
  cache: path.join(home, '.lark-cli', 'cache'),
  npmModules: path.join(home, 'AppData', 'Roaming', 'npm', 'node_modules', '@larksuite'),
};
