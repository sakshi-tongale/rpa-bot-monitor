// Input validation helpers. Each returns { ok, value } or { ok: false, error }.
const isText = (v, max = 100) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

export function validateBot(body = {}) {
  const { name, owner, process, manualMinutesPerRun } = body;
  if (!isText(name)) return { ok: false, error: 'name is required (max 100 chars)' };
  if (!isText(owner)) return { ok: false, error: 'owner is required (max 100 chars)' };
  if (!isText(process, 200)) return { ok: false, error: 'process is required (max 200 chars)' };
  const minutes = Number(manualMinutesPerRun);
  if (!Number.isFinite(minutes) || minutes < 0 || minutes > 10000) {
    return { ok: false, error: 'manualMinutesPerRun must be a number between 0 and 10000' };
  }
  return {
    ok: true,
    value: { name: name.trim(), owner: owner.trim(), process: process.trim(), manualMinutesPerRun: minutes },
  };
}

export function validateRun(body = {}) {
  const { status, recordsProcessed, durationSec, error } = body;
  if (!['success', 'failed'].includes(status)) {
    return { ok: false, error: "status must be 'success' or 'failed'" };
  }
  const records = Number(recordsProcessed ?? 0);
  const duration = Number(durationSec ?? 0);
  if (!Number.isInteger(records) || records < 0) {
    return { ok: false, error: 'recordsProcessed must be a non-negative integer' };
  }
  if (!Number.isFinite(duration) || duration < 0) {
    return { ok: false, error: 'durationSec must be a non-negative number' };
  }
  if (status === 'failed' && !isText(error, 300)) {
    return { ok: false, error: 'error message is required when status is failed (max 300 chars)' };
  }
  return {
    ok: true,
    value: {
      status,
      recordsProcessed: records,
      durationSec: duration,
      ...(status === 'failed' ? { error: error.trim() } : {}),
    },
  };
}
