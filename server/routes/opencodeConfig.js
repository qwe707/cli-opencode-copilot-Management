import { Router } from 'express';
import fs from 'fs';
import { OPENCODE } from '../utils/paths.js';
import {
  readJsonFile, readJsoncFile, readTextFile,
  writeJsonFile, writeTextFile, maskSensitive,
} from '../utils/fileOps.js';

const router = Router();

// --- Main config ---
router.get('/', (req, res) => {
  const data = readJsonFile(OPENCODE.config);
  // Mask sensitive values for display
  const masked = req.query.raw === 'true' ? data : maskSensitive(data);
  res.json(masked || {});
});

router.put('/', (req, res) => {
  try {
    writeJsonFile(OPENCODE.config, req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- MCP Servers (from opencode.json) ---
router.get('/mcp', (req, res) => {
  const data = readJsonFile(OPENCODE.config);
  const mcp = data?.mcp || {};
  // Mask env vars
  const masked = req.query.raw === 'true' ? mcp : maskSensitive(mcp);
  res.json(masked);
});

router.put('/mcp', (req, res) => {
  try {
    const data = readJsonFile(OPENCODE.config) || {};
    data.mcp = req.body;
    writeJsonFile(OPENCODE.config, data);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add MCP server
router.post('/mcp/server', (req, res) => {
  try {
    const data = readJsonFile(OPENCODE.config) || {};
    if (!data.mcp) data.mcp = {};
    const { name, ...config } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    data.mcp[name] = config;
    writeJsonFile(OPENCODE.config, data);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete MCP server
router.delete('/mcp/server/:name', (req, res) => {
  try {
    const data = readJsonFile(OPENCODE.config) || {};
    if (data.mcp) delete data.mcp[req.params.name];
    writeJsonFile(OPENCODE.config, data);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Agent config (oh-my-opencode) ---
router.get('/agents', (req, res) => {
  // Try JSONC first, fall back to JSON
  let data = readJsoncFile(OPENCODE.agentConfig);
  if (!data) data = readJsonFile(OPENCODE.agentConfigJson);
  res.json(data || { agents: {}, categories: {} });
});

router.put('/agents', (req, res) => {
  try {
    // Write to both .json and .jsonc
    writeJsonFile(OPENCODE.agentConfigJson, req.body);
    writeJsonFile(OPENCODE.agentConfig, req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Providers ---
router.get('/providers', (req, res) => {
  const data = readJsonFile(OPENCODE.config);
  const providers = data?.provider || {};
  const masked = req.query.raw === 'true' ? providers : maskSensitive(providers);
  res.json(masked);
});

router.put('/providers', (req, res) => {
  try {
    const data = readJsonFile(OPENCODE.config) || {};
    data.provider = req.body;
    writeJsonFile(OPENCODE.config, data);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Plugins ---
router.get('/plugins', (req, res) => {
  const data = readJsonFile(OPENCODE.config);
  res.json(data?.plugin || []);
});

export default router;
