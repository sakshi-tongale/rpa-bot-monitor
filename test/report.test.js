import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, formatReportText } from '../src/report.js';

const NOW = new Date('2026-12-03T10:00:00Z');
const daysAgo = (n) => new Date(NOW.getTime() - n * 86400000).toISOString();

const bots = [
  {
    id: 'a', name: 'Claim Validator', owner: 'Sakshi', process: 'Validate claims', manualMinutesPerRun: 30,
    runs: [
      { at: daysAgo(1), status: 'success', recordsProcessed: 1000 },
      { at: daysAgo(2), status: 'success', recordsProcessed: 500 },
      { at: daysAgo(30), status: 'success', recordsProcessed: 9999 }, // outside 7-day window
    ],
  },
  {
    id: 'b', name: 'Report Mailer', owner: 'Amit', process: 'Send reports', manualMinutesPerRun: 60,
    runs: [
      { at: daysAgo(1), status: 'success', recordsProcessed: 10 },
      { at: daysAgo(2), status: 'failed', recordsProcessed: 0, error: 'SMTP timeout' },
    ],
  },
];

test('buildReport counts only runs inside the period', () => {
  const r = buildReport(bots, { now: NOW, days: 7 });
  assert.equal(r.totalRuns, 4);
  assert.equal(r.successCount, 3);
  assert.equal(r.failureCount, 1);
  assert.equal(r.recordsProcessed, 1510);
});

test('buildReport calculates success rate and hours saved', () => {
  const r = buildReport(bots, { now: NOW, days: 7 });
  assert.equal(r.successRate, 75);
  assert.equal(r.perBot[0].hoursSaved, 1); // 2 runs x 30 min
  assert.equal(r.perBot[1].hoursSaved, 1); // 1 run x 60 min
  assert.equal(r.hoursSaved, 2);
});

test('bots below 90% success are flagged as needing attention', () => {
  const r = buildReport(bots, { now: NOW, days: 7 });
  assert.deepEqual(r.needsAttention.map((b) => b.name), ['Report Mailer']);
});

test('text report is readable and mentions the issue and owner', () => {
  const text = formatReportText(buildReport(bots, { now: NOW, days: 7 }));
  assert.match(text, /Automation status update \(last 7 days\)/);
  assert.match(text, /SMTP timeout/);
  assert.match(text, /Amit/);
});

test('text report handles a period with no runs', () => {
  const text = formatReportText(buildReport([], { now: NOW, days: 7 }));
  assert.match(text, /No bot runs were recorded/);
});
