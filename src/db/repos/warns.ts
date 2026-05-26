import { db } from '../client.js';

export interface Warn {
  id: number;
  guild_id: string;
  user_id: string;
  mod_id: string;
  reason: string;
  created_at: number;
}

export function addWarn(guildId: string, userId: string, modId: string, reason: string): number {
  const result = db()
    .prepare(
      'INSERT INTO warns (guild_id, user_id, mod_id, reason, created_at) VALUES (?, ?, ?, ?, ?)',
    )
    .run(guildId, userId, modId, reason, Date.now());
  return Number(result.lastInsertRowid);
}

export function countWarns(guildId: string, userId: string): number {
  const row = db()
    .prepare('SELECT COUNT(*) AS n FROM warns WHERE guild_id = ? AND user_id = ?')
    .get(guildId, userId) as { n: number };
  return row.n;
}

export function listWarns(guildId: string, userId: string): Warn[] {
  return db()
    .prepare('SELECT * FROM warns WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC')
    .all(guildId, userId) as Warn[];
}

export function clearWarns(guildId: string, userId: string): number {
  const result = db()
    .prepare('DELETE FROM warns WHERE guild_id = ? AND user_id = ?')
    .run(guildId, userId);
  return result.changes;
}
