import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Store } from './store.js';
import { validateBot, validateRun } from './validate.js';
import { buildReport, formatReportText } from './report.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const sendJson = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });

async function serveStatic(res, urlPath) {
  const rel = urlPath === '/' ? 'index.html' : urlPath.slice(1);
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR)) return sendJson(res, 403, { error: 'Forbidden' });
  try {
    const content = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream' });
    res.end(content);
  } catch {
    sendJson(res, 404, { error: 'Not found' });
  }
}

export function createApp(store) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const { pathname } = url;
    try {
      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { status: 'ok', time: new Date().toISOString() });
      }

      if (req.method === 'GET' && pathname === '/api/bots') {
        return sendJson(res, 200, await store.listBots());
      }

      if (req.method === 'POST' && pathname === '/api/bots') {
        const result = validateBot(await readBody(req));
        if (!result.ok) return sendJson(res, 400, { error: result.error });
        return sendJson(res, 201, await store.addBot(result.value));
      }

      const runsMatch = pathname.match(/^\/api\/bots\/([\w-]+)\/runs$/);
      if (req.method === 'POST' && runsMatch) {
        const result = validateRun(await readBody(req));
        if (!result.ok) return sendJson(res, 400, { error: result.error });
        const run = await store.addRun(runsMatch[1], result.value);
        return run ? sendJson(res, 201, run) : sendJson(res, 404, { error: 'Bot not found' });
      }

      if (req.method === 'GET' && pathname === '/api/report') {
        const days = Math.min(Math.max(parseInt(url.searchParams.get('days') ?? '7', 10) || 7, 1), 90);
        const report = buildReport(await store.listBots(), { days });
        if (url.searchParams.get('format') === 'text') {
          res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end(formatReportText(report));
        }
        return sendJson(res, 200, report);
      }

      if (req.method === 'GET' && !pathname.startsWith('/api/')) {
        return serveStatic(res, pathname);
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      const status = ['Invalid JSON', 'Body too large'].includes(err.message) ? 400 : 500;
      sendJson(res, status, { error: status === 400 ? err.message : 'Internal server error' });
    }
  });
}

// Start the server only when this file is run directly (not when imported by tests).
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  const dataFile = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'bots.json');
  createApp(new Store(dataFile)).listen(port, () => {
    console.log(`RPA Bot Monitor running at http://localhost:${port}`);
  });
}
