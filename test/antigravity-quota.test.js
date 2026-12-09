const assert = require('node:assert/strict');
const { test } = require('node:test');
const { parseAntigravityQuota } = require('../antigravity-quota');

test('extracts Antigravity subscription quotas from structured CLI output', () => {
  const output = {
    status: 'SUCCESS',
    command: {
      name: 'usage',
      data: {
        groups: [{
          name: 'Gemini Models',
          buckets: [
            { name: 'Weekly Limit Remaining', remaining_fraction: 0, reset_time: '2026-12-16T10:02:45Z' },
            { name: 'Short limit', remaining_fraction: 0.005 },
            { name: 'Fraction rounding', remaining_fraction: 0.29 },
            { name: 'Credits', remaining_amount: 42 },
            { name: 'Disabled', remaining_fraction: 1, disabled: true },
            { name: 'Invalid', remaining_fraction: 2 },
          ],
        }],
      },
    },
  };
  const quota = parseAntigravityQuota(JSON.stringify(output));
  assert.equal(quota.status, 'ready');
  assert.deepEqual(quota.limits.map((limit) => limit.remaining), ['0%', '<1%', '29%', '42']);
  assert.equal(quota.limits[0].resetAt, Date.parse('2026-12-16T10:02:45Z'));
  assert.equal(quota.limits[3].percent, null);
  assert.deepEqual(parseAntigravityQuota('{"status":"ERROR"}'), { status: 'unavailable' });
  assert.deepEqual(parseAntigravityQuota('null'), { status: 'unavailable' });
});
