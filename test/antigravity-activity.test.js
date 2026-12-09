const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { test } = require('node:test');
const { readAntigravityActivity } = require('../antigravity-activity');

test('counts recent Antigravity conversations once across local stores', async (t) => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'agent-pulse-'));
  t.after(() => fs.rm(home, { recursive: true, force: true }));
  const now = new Date(2026, 11, 10, 12);
  assert.deepEqual(await readAntigravityActivity(home, now), { status: 'missing' });

  const desktop = path.join(home, '.gemini', 'antigravity');
  const cli = path.join(home, '.gemini', 'antigravity-cli', 'conversations');
  await fs.mkdir(desktop, { recursive: true });
  await fs.mkdir(cli, { recursive: true });
  const id = '12345678-abcd-ef01-2345-6789abcdef01';
  const recent = new Date(2026, 11, 10, 9);
  const db = new DatabaseSync(path.join(desktop, 'conversation_summaries.db'));
  try {
    db.exec('CREATE TABLE conversation_summaries (conversation_id TEXT PRIMARY KEY, last_modified_time TEXT)');
    const insert = db.prepare('INSERT INTO conversation_summaries VALUES (?, ?)');
    insert.run(id, recent.toISOString());
    insert.run('old', new Date(2026, 11, 3, 23, 59).toISOString());
  } finally {
    db.close();
  }
  for (const name of [id, '22345678-abcd-ef01-2345-6789abcdef01']) {
    const file = path.join(cli, name + '.db');
    await fs.writeFile(file, '');
    const timestamp = new Date(2026, 11, 4);
    await fs.utimes(file, timestamp, timestamp);
  }
  assert.deepEqual(await readAntigravityActivity(home, now), {
    status: 'ready', today: 1, week: 2, lastActivity: recent.getTime(),
  });

  const ide = path.join(home, '.gemini', 'antigravity-ide');
  await fs.mkdir(ide);
  await fs.writeFile(path.join(ide, 'conversation_summaries.db'), 'invalid database');
  assert.equal((await readAntigravityActivity(home, now)).status, 'partial');
});
