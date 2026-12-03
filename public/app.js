// Frontend logic (ES6+ modules, fetch API, async/await).
const $ = (sel) => document.querySelector(sel);

async function api(path, options) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Request failed');
  return data;
}

const showMessage = (text, isError = false) => {
  const el = $('#message');
  el.textContent = text;
  el.className = isError ? 'bad' : 'muted';
};

function renderStats(report) {
  const rate = report.successRate === null ? '–' : `${report.successRate}%`;
  const stats = [
    ['Runs (7 days)', report.totalRuns],
    ['Success rate', rate],
    ['Records processed', report.recordsProcessed.toLocaleString('en-IN')],
    ['Hours saved', report.hoursSaved],
  ];
  $('#stats').innerHTML = stats
    .map(([label, value]) => `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`)
    .join('');
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function renderBots(report) {
  $('#empty').hidden = report.perBot.length > 0;
  $('#bot-rows').innerHTML = report.perBot
    .map((b) => {
      const rate = b.successRate === null ? '–' : `${b.successRate}%`;
      const cls = b.successRate !== null && b.successRate < 90 ? 'bad' : 'good';
      return `<tr>
        <td>${escapeHtml(b.name)}</td><td>${escapeHtml(b.owner)}</td><td>${escapeHtml(b.process)}</td>
        <td>${b.totalRuns}</td><td class="${b.successRate === null ? '' : cls}">${rate}</td><td>${b.hoursSaved}</td>
      </tr>`;
    })
    .join('');
  $('#bot-select').innerHTML = report.perBot
    .map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)}</option>`)
    .join('');
}

async function refresh() {
  try {
    const report = await api('/api/report?days=7');
    renderStats(report);
    renderBots(report);
  } catch (err) {
    showMessage(err.message, true);
  }
}

$('#bot-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const body = Object.fromEntries(new FormData(form));
  try {
    await api('/api/bots', { method: 'POST', body: JSON.stringify(body) });
    form.reset();
    showMessage('Bot added.');
    await refresh();
  } catch (err) {
    showMessage(err.message, true);
  }
});

$('#status-select').addEventListener('change', (e) => {
  $('#error-label').hidden = e.target.value !== 'failed';
});

$('#run-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { botId, ...body } = Object.fromEntries(new FormData(e.target));
  if (body.status !== 'failed') delete body.error;
  try {
    await api(`/api/bots/${botId}/runs`, { method: 'POST', body: JSON.stringify(body) });
    showMessage('Run logged.');
    await refresh();
  } catch (err) {
    showMessage(err.message, true);
  }
});

$('#report-btn').addEventListener('click', async () => {
  try {
    const res = await fetch('/api/report?days=7&format=text');
    $('#report-output').textContent = await res.text();
    $('#report-output').hidden = false;
    $('#copy-btn').hidden = false;
  } catch (err) {
    showMessage(err.message, true);
  }
});

$('#copy-btn').addEventListener('click', async () => {
  await navigator.clipboard.writeText($('#report-output').textContent);
  showMessage('Copied to clipboard.');
});

refresh();
