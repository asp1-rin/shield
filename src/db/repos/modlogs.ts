import { db } from '../client.js';

export type ModAction = 'warn' | 'timeout' | 'kick' | 'ban' | 'unban' | 'tempban' | 'untimeout';

export interface ModLog {
  id: number;
  guild_id: string;
  user_id: string;
  mod_id: string;
  action: ModAction;
  reason: string;
  duration_ms: number | null;
  created_at: number;
}

export function addModlog(
  guildId: string,
  userId: string,
  modId: string,
  action: ModAction,
  reason: string,
  durationMs: number | null = null,
): number {
  const result = db()
    .prepare(
      `INSERT INTO modlogs (guild_id, user_id, mod_id, action, reason, duration_ms, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(guildId, userId, modId, action, reason, durationMs, Date.now());
  return Number(result.lastInsertRowid);
}

export function listModlogs(guildId: string, userId: string, limit = 25): ModLog[] {
  return db()
    .prepare(
      'SELECT * FROM modlogs WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC LIMIT ?',
    )
    .all(guildId, userId, limit) as ModLog[];
}
