import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Dashboard
export const getDashboard = () => api.get('/dashboard').then(r => r.data);

// Copilot Config
export const getCopilotConfig = () => api.get('/copilot/config').then(r => r.data);
export const saveCopilotConfig = (data) => api.put('/copilot/config', data).then(r => r.data);
export const getCopilotMcp = () => api.get('/copilot/config/mcp').then(r => r.data);
export const saveCopilotMcp = (data) => api.put('/copilot/config/mcp', data).then(r => r.data);
export const addCopilotMcpServer = (data) => api.post('/copilot/config/mcp/server', data).then(r => r.data);
export const deleteCopilotMcpServer = (name) => api.delete(`/copilot/config/mcp/server/${name}`).then(r => r.data);
export const getCopilotLsp = () => api.get('/copilot/config/lsp').then(r => r.data);
export const saveCopilotLsp = (data) => api.put('/copilot/config/lsp', data).then(r => r.data);
export const getCopilotInstructions = () => api.get('/copilot/config/instructions').then(r => r.data);
export const saveCopilotInstructions = (content) => api.put('/copilot/config/instructions', { content }).then(r => r.data);
export const getCopilotPlugins = () => api.get('/copilot/config/plugins').then(r => r.data);
export const getCopilotSkills = () => api.get('/copilot/config/skills').then(r => r.data);
export const getCopilotHistory = () => api.get('/copilot/config/history').then(r => r.data);

// Copilot Sessions
export const getCopilotSessions = () => api.get('/copilot/sessions').then(r => r.data);
export const getCopilotSession = (id) => api.get(`/copilot/sessions/${id}`).then(r => r.data);

// OpenCode Config
export const getOpenCodeConfig = (raw = false) => api.get(`/opencode/config${raw ? '?raw=true' : ''}`).then(r => r.data);
export const saveOpenCodeConfig = (data) => api.put('/opencode/config', data).then(r => r.data);
export const getOpenCodeMcp = (raw = false) => api.get(`/opencode/config/mcp${raw ? '?raw=true' : ''}`).then(r => r.data);
export const saveOpenCodeMcp = (data) => api.put('/opencode/config/mcp', data).then(r => r.data);
export const addOpenCodeMcpServer = (data) => api.post('/opencode/config/mcp/server', data).then(r => r.data);
export const deleteOpenCodeMcpServer = (name) => api.delete(`/opencode/config/mcp/server/${name}`).then(r => r.data);
export const getOpenCodeAgents = () => api.get('/opencode/config/agents').then(r => r.data);
export const saveOpenCodeAgents = (data) => api.put('/opencode/config/agents', data).then(r => r.data);
export const getOpenCodeProviders = (raw = false) => api.get(`/opencode/config/providers${raw ? '?raw=true' : ''}`).then(r => r.data);

// OpenCode Sessions
export const getOpenCodeSessions = () => api.get('/opencode/sessions').then(r => r.data);
export const getOpenCodeMessages = (sessionId, limit = 100) => api.get(`/opencode/sessions/${sessionId}/messages?limit=${limit}`).then(r => r.data);
export const getOpenCodeTodos = () => api.get('/opencode/sessions/todos/all').then(r => r.data);

// Lark CLI Skills
export const getLarkSkills = () => api.get('/lark').then(r => r.data);

// Export / Import
export const exportAll = () => api.get('/export-import/export').then(r => r.data);
export const exportSelective = (selections) => api.post('/export-import/export', { selections }).then(r => r.data);
export const importPreview = (bundle) => api.post('/export-import/import/preview', bundle).then(r => r.data);
export const importBundle = (bundle) => api.post('/export-import/import', bundle).then(r => r.data);
