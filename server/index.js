import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import path from 'path';

import copilotConfigRoutes from './routes/copilotConfig.js';
import copilotSessionRoutes from './routes/copilotSessions.js';
import opencodeConfigRoutes from './routes/opencodeConfig.js';
import opencodeSessionRoutes from './routes/opencodeSessions.js';
import exportImportRoutes from './routes/exportImport.js';
import dashboardRoutes from './routes/dashboard.js';
import larkSkillRoutes from './routes/larkSkills.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3456;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// API routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/copilot/config', copilotConfigRoutes);
app.use('/api/copilot/sessions', copilotSessionRoutes);
app.use('/api/opencode/config', opencodeConfigRoutes);
app.use('/api/opencode/sessions', opencodeSessionRoutes);
app.use('/api/export-import', exportImportRoutes);
app.use('/api/lark', larkSkillRoutes);

// Serve static in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(clientDist, 'index.html'));
  }
});

app.listen(PORT, () => {
  console.log(`✅ CLI Dashboard server running at http://localhost:${PORT}`);
});
