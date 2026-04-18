import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { COPILOT } from '../utils/paths.js';
import { listDirs, readTextFile } from '../utils/fileOps.js';

const router = Router();

// List all sessions
router.get('/', (req, res) => {
  try {
    const dirs = listDirs(COPILOT.sessionState);
    const sessions = dirs.map(id => {
      const dir = path.join(COPILOT.sessionState, id);
      const workspacePath = path.join(dir, 'workspace.yaml');
      const eventsPath = path.join(dir, 'events.jsonl');
      const planPath = path.join(dir, 'plan.md');

      let workspace = null;
      try { workspace = readTextFile(workspacePath); } catch {}

      const hasEvents = fs.existsSync(eventsPath);
      const hasPlan = fs.existsSync(planPath);
      let eventsSize = 0;
      try { eventsSize = fs.statSync(eventsPath).size; } catch {}

      return {
        id,
        workspace,
        hasEvents,
        hasPlan,
        eventsSize,
      };
    });

    // Sort by those with events first, then by event size desc
    sessions.sort((a, b) => (b.eventsSize || 0) - (a.eventsSize || 0));
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get session detail with conversation (first N events)
router.get('/:id', async (req, res) => {
  try {
    const dir = path.join(COPILOT.sessionState, req.params.id);
    if (!fs.existsSync(dir)) return res.status(404).json({ error: 'session not found' });

    const eventsPath = path.join(dir, 'events.jsonl');
    const planPath = path.join(dir, 'plan.md');
    const workspacePath = path.join(dir, 'workspace.yaml');

    const plan = readTextFile(planPath);
    const workspace = readTextFile(workspacePath);

    // Read events.jsonl (limit to first 200 lines for performance)
    const limit = parseInt(req.query.limit) || 200;
    const events = [];

    if (fs.existsSync(eventsPath)) {
      const fileStream = fs.createReadStream(eventsPath, { encoding: 'utf-8' });
      const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

      let count = 0;
      for await (const line of rl) {
        if (count >= limit) break;
        try {
          const event = JSON.parse(line);
          // Only include user/assistant message events for display
          if (event.type === 'user_message' || event.type === 'assistant_message' ||
              event.type === 'tool_use' || event.type === 'tool_result' ||
              event.role === 'user' || event.role === 'assistant') {
            events.push({
              type: event.type || event.role,
              content: event.content || event.text || event.message?.content,
              timestamp: event.timestamp || event.time,
              toolName: event.name || event.tool_name,
            });
          }
          count++;
        } catch {}
      }
    }

    res.json({
      id: req.params.id,
      workspace,
      plan,
      events,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
