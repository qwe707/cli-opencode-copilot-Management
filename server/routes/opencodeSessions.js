import { Router } from 'express';
import fs from 'fs';
import initSqlJs from 'sql.js';
import { OPENCODE } from '../utils/paths.js';

const router = Router();

async function getDb() {
  const SQL = await initSqlJs();
  const buffer = fs.readFileSync(OPENCODE.db);
  return new SQL.Database(buffer);
}

function queryAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

// List all sessions
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const sessions = queryAll(db, `
      SELECT s.id, s.title, s.directory, s.version,
             s.summary_additions, s.summary_deletions, s.summary_files,
             s.time_created, s.time_updated,
             (SELECT COUNT(*) FROM message m WHERE m.session_id = s.id) as message_count
      FROM session s
      ORDER BY s.time_updated DESC
    `);
    db.close();
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get session messages
router.get('/:id/messages', async (req, res) => {
  try {
    const db = await getDb();
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const messages = queryAll(db, `
      SELECT id, session_id, time_created, time_updated, data
      FROM message
      WHERE session_id = ?
      ORDER BY time_created ASC
      LIMIT ? OFFSET ?
    `, [req.params.id, limit, offset]);

    const parsed = messages.map(m => {
      let data = {};
      try { data = JSON.parse(m.data); } catch {}
      return {
        id: m.id,
        time_created: m.time_created,
        role: data.role,
        content: data.content,
        model: data.model,
        tokens: data.tokens,
      };
    });

    db.close();
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get session parts (tool calls, etc.)
router.get('/:id/parts', async (req, res) => {
  try {
    const db = await getDb();
    const limit = parseInt(req.query.limit) || 200;

    const parts = queryAll(db, `
      SELECT id, message_id, session_id, time_created, data
      FROM part
      WHERE session_id = ?
      ORDER BY time_created ASC
      LIMIT ?
    `, [req.params.id, limit]);

    const parsed = parts.map(p => {
      let data = {};
      try { data = JSON.parse(p.data); } catch {}
      return {
        id: p.id,
        message_id: p.message_id,
        time_created: p.time_created,
        type: data.type,
        content: data.content || data.text,
        tool: data.tool,
      };
    });

    db.close();
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get todos
router.get('/todos/all', async (req, res) => {
  try {
    const db = await getDb();
    const todos = queryAll(db, `
      SELECT session_id, content, status, priority, position, time_created
      FROM todo
      ORDER BY time_created DESC
    `);
    db.close();
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
