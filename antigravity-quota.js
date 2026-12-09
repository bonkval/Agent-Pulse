const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const { promisify } = require('node:util');

const run = promisify(execFile);
const refreshAfter = 60_000;

function parseAntigravityQuota(stdout) {
  const result = JSON.parse(stdout);
  const groups = result?.command?.data?.groups;
  if (result?.status !== 'SUCCESS' || result.command?.name !== 'usage' || !Array.isArray(groups)) {
    return { status: 'unavailable' };
  }

  const limits = [];
  for (const group of groups) {
    if (typeof group?.name !== 'string' || !Array.isArray(group.buckets)) continue;
    for (const bucket of group.buckets) {
      if (typeof bucket?.name !== 'string' || bucket.disabled) continue;
      const fraction = bucket.remaining_fraction;
      const amount = bucket.remaining_amount;
      const percent = Number.isFinite(fraction) && fraction >= 0 && fraction <= 1 ? fraction * 100 : null;
      const remaining = percent === null
        ? (Number.isFinite(amount) && amount >= 0 ? amount.toLocaleString() : null)
        : (percent > 0 && percent < 1 ? '<1%' : `${fraction === 1 ? 100 : Math.min(99, Math.floor(percent + 1e-9))}%`);
      if (remaining === null) continue;
      const reset = Date.parse(bucket.reset_time);
      limits.push({ group: group.name, name: bucket.name, remaining, percent, resetAt: Number.isFinite(reset) ? reset : null });
    }
  }
  return { status: limits.length ? 'ready' : 'empty', limits };
}

async function findCli(home) {
  const executable = process.platform === 'win32' ? 'agy.exe' : 'agy';
  const directories = [
    path.join(home, '.gemini', 'bin'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'agy', 'bin'),
    path.join(home, '.local', 'bin'),
    ...(process.env.PATH || '').split(path.delimiter).map((directory) => directory.replace(/^"|"$/g, '')),
  ];
  for (const directory of directories) {
    if (!directory || !path.isAbsolute(directory)) continue;
    const candidate = path.join(directory, executable);
    try {
      if ((await fs.stat(candidate)).isFile()) return candidate;
    } catch {
      continue;
    }
  }
  return null;
}

function createAntigravityQuotaReader(home) {
  let pending;
  let cached;
  let cachedAt = 0;
  return async (force = false) => {
    if (pending) return pending;
    if (!force && cached && Date.now() - cachedAt < refreshAfter) return cached;
    pending = (async () => {
      const executable = await findCli(home);
      if (!executable) return { status: 'missing' };
      try {
        const { stdout } = await run(executable, ['usage', '--json'], {
          cwd: home, windowsHide: true, timeout: 12_000, maxBuffer: 512 * 1024,
        });
        return parseAntigravityQuota(stdout);
      } catch {
        return { status: 'unavailable' };
      }
    })();
    try {
      cached = await pending;
      cachedAt = Date.now();
      return cached;
    } finally {
      pending = null;
    }
  };
}

module.exports = { createAntigravityQuotaReader, parseAntigravityQuota };
