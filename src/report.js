// Turns raw bot run data into a stakeholder-friendly status report.
// Communication is the point: non-technical readers should understand it in 30 seconds.

const DAY_MS = 24 * 60 * 60 * 1000;

export function buildReport(bots, { now = new Date(), days = 7 } = {}) {
  const since = now.getTime() - days * DAY_MS;

  const perBot = bots.map((bot) => {
    const runs = bot.runs.filter((r) => new Date(r.at).getTime() >= since);
    const successes = runs.filter((r) => r.status === 'success');
    const failures = runs.filter((r) => r.status === 'failed');
    return {
      id: bot.id,
      name: bot.name,
      owner: bot.owner,
      process: bot.process,
      totalRuns: runs.length,
      successCount: successes.length,
      failureCount: failures.length,
      successRate: runs.length ? Math.round((successes.length / runs.length) * 100) : null,
      recordsProcessed: successes.reduce((sum, r) => sum + r.recordsProcessed, 0),
      hoursSaved: Number(((successes.length * bot.manualMinutesPerRun) / 60).toFixed(1)),
      lastError: failures.length ? failures[failures.length - 1].error : null,
    };
  });

  const totalRuns = perBot.reduce((s, b) => s + b.totalRuns, 0);
  const successCount = perBot.reduce((s, b) => s + b.successCount, 0);

  return {
    periodDays: days,
    generatedAt: now.toISOString(),
    totalRuns,
    successCount,
    failureCount: totalRuns - successCount,
    successRate: totalRuns ? Math.round((successCount / totalRuns) * 100) : null,
    recordsProcessed: perBot.reduce((s, b) => s + b.recordsProcessed, 0),
    hoursSaved: Number(perBot.reduce((s, b) => s + b.hoursSaved, 0).toFixed(1)),
    perBot,
    needsAttention: perBot.filter((b) => b.successRate !== null && b.successRate < 90),
  };
}

export function formatReportText(report) {
  const lines = [];
  lines.push(`Automation status update (last ${report.periodDays} days)`);
  lines.push('');
  if (report.totalRuns === 0) {
    lines.push('No bot runs were recorded in this period.');
    return lines.join('\n');
  }
  lines.push('Summary');
  lines.push(`- ${report.totalRuns} bot runs, ${report.successRate}% successful`);
  lines.push(`- ${report.recordsProcessed.toLocaleString('en-IN')} records processed automatically`);
  lines.push(`- About ${report.hoursSaved} hours of manual work saved`);
  lines.push('');
  lines.push('By bot');
  for (const b of report.perBot) {
    const rate = b.successRate === null ? 'no runs' : `${b.successRate}% success`;
    lines.push(`- ${b.name} (owner: ${b.owner}): ${b.totalRuns} runs, ${rate}`);
  }
  lines.push('');
  if (report.needsAttention.length === 0) {
    lines.push('Action needed: none. All bots are running above the 90% target.');
  } else {
    lines.push('Action needed');
    for (const b of report.needsAttention) {
      lines.push(`- ${b.name}: ${b.failureCount} failed run(s). Latest issue: ${b.lastError}. Owner ${b.owner} is investigating.`);
    }
  }
  return lines.join('\n');
}
