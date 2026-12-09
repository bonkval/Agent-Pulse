const fs = require('node:fs/promises');
const path = require('node:path');

const stores = ['antigravity', 'antigravity-ide', 'antigravity-cli'];

async function readStore(root, record) {
  const database = path.join(root, 'conversation_summaries.db');
  try {
    await fs.stat(database);
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(database, { readOnly: true });
    try {
      for (const row of db.prepare('SELECT conversation_id, last_modified_time FROM conversation_summaries').iterate()) {
        record(row.conversation_id, Date.parse(row.last_modified_time));
      }
    } finally {
      db.close();
    }
    return true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const directory = path.join(root, 'conversations');
  let files;
  try {
    files = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
  for (const file of files) {
    const match = /^([a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12})\.(?:db(?:-wal)?|pb)$/i.exec(file.name);
    if (!file.isFile() || !match) continue;
    try {
      record(match[1], (await fs.stat(path.join(directory, file.name))).mtimeMs);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return true;
}

async function readAntigravityActivity(home, now = new Date()) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const week = new Date(today);
  week.setDate(week.getDate() - 6);
  const conversations = new Map();
  const record = (id, timestamp) => {
    if (!id || !Number.isFinite(timestamp) || timestamp > now.getTime()) return;
    const key = id.toLowerCase();
    if (timestamp > (conversations.get(key) ?? -Infinity)) conversations.set(key, timestamp);
  };
  const results = await Promise.allSettled(stores.map((store) => readStore(path.join(home, '.gemini', store), record)));
  const partial = results.some((result) => result.status === 'rejected');
  if (!results.some((result) => result.status === 'fulfilled' && result.value)) {
    return { status: partial ? 'unavailable' : 'missing' };
  }
  const activity = { status: partial ? 'partial' : 'ready', today: 0, week: 0, lastActivity: null };
  for (const timestamp of conversations.values()) {
    if (timestamp >= today.getTime()) activity.today += 1;
    if (timestamp >= week.getTime()) activity.week += 1;
    if (activity.lastActivity === null || timestamp > activity.lastActivity) activity.lastActivity = timestamp;
  }
  return activity;
}

module.exports = { readAntigravityActivity };
