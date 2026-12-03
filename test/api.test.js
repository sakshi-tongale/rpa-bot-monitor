import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync, rmSync } from 'node:fs';
import { createApp } from '../src/server.js';
import { Store } from '../src/store.js';

let server, base, tmp;

before(async () => {
  tmp = mkdtempSync(path.join(os.tmpdir(), 'rpa-test-'));
  server = createApp(new Store(path.join(tmp, 'bots.json')));
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
  rmSync(tmp, { recursive: true, force: true });
});

const post = (url, body) =>
  fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('GET /api/health returns ok', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});

test('POST /api/bots rejects invalid input', async () => {
  const res = await post('/api/bots', { name: '' });
  assert.equal(res.status, 400);
});

test('full flow: add bot, log runs, read report', async () => {
  const botRes = await post('/api/bots', {
    name: 'Claim Validator', owner: 'Sakshi', process: 'Validate claims', manualMinutesPerRun: 30,
  });
  assert.equal(botRes.status, 201);
  const bot = await botRes.json();

  assert.equal((await post(`/api/bots/${bot.id}/runs`, { status: 'success', recordsProcessed: 200 })).status, 201);
  assert.equal((await post(`/api/bots/${bot.id}/runs`, { status: 'failed', error: 'Portal login timeout' })).status, 201);

  const report = await (await fetch(`${base}/api/report?days=7`)).json();
  assert.equal(report.totalRuns, 2);
  assert.equal(report.successRate, 50);
  assert.equal(report.needsAttention.length, 1);

  const text = await (await fetch(`${base}/api/report?format=text`)).text();
  assert.match(text, /Portal login timeout/);
});

test('failed run without an error message is rejected', async () => {
  const bots = await (await fetch(`${base}/api/bots`)).json();
  const res = await post(`/api/bots/${bots[0].id}/runs`, { status: 'failed' });
  assert.equal(res.status, 400);
});

test('logging a run for an unknown bot returns 404', async () => {
  const res = await post('/api/bots/does-not-exist/runs', { status: 'success' });
  assert.equal(res.status, 404);
});

test('path traversal on static files is blocked', async () => {
  const res = await fetch(`${base}/..%2f..%2fpackage.json`);
  assert.notEqual(res.status, 200);
});
