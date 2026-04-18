import fs from 'fs';
import path from 'path';

/** Read JSON file, return parsed object or null */
export function readJsonFile(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Read text file, return string or null */
export function readTextFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch {
    return null;
  }
}

/** Write JSON file with backup */
export function writeJsonFile(filePath, data) {
  backupFile(filePath);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

/** Write text file with backup */
export function writeTextFile(filePath, content) {
  backupFile(filePath);
  fs.writeFileSync(filePath, content, 'utf-8');
}

/** Create a timestamped backup of a file before overwriting */
export function backupFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `${filePath}.bak.${ts}`;
  fs.copyFileSync(filePath, backupPath);
  return backupPath;
}

/** Read JSONC (JSON with comments) - strip comments */
export function readJsoncFile(filePath) {
  try {
    let raw = fs.readFileSync(filePath, 'utf-8');
    // Strip single-line comments
    raw = raw.replace(/\/\/.*$/gm, '');
    // Strip multi-line comments
    raw = raw.replace(/\/\*[\s\S]*?\*\//g, '');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** List directories in a path */
export function listDirs(dirPath) {
  try {
    return fs.readdirSync(dirPath, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name);
  } catch {
    return [];
  }
}

/** Mask sensitive values in an object for display */
export function maskSensitive(obj, keys = ['password', 'apiKey', 'api_key', 'access_token', 'refresh_token', 'secret']) {
  if (!obj || typeof obj !== 'object') return obj;
  const result = Array.isArray(obj) ? [...obj] : { ...obj };
  for (const [k, v] of Object.entries(result)) {
    const lk = k.toLowerCase();
    if (keys.some(sk => lk.includes(sk.toLowerCase())) && typeof v === 'string') {
      result[k] = v.length > 8 ? v.slice(0, 4) + '****' + v.slice(-4) : '****';
    } else if (typeof v === 'object') {
      result[k] = maskSensitive(v, keys);
    }
  }
  return result;
}
