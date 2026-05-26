import { db } from '../client.js';

export interface Tempban {
  guild_id: string;
  user_id: string;
  expires_at: number;
  reason: string;
}

export function addTempban(guildId: string, userId: string, expiresAt: number, reason: string): void {
  db()
    .prepare(
      `INSERT INTO tempbans (guild_id, user_id, expires_at, reason) VALUES (?, ?, ?, ?)
       ON CONFLICT(guild_id, user_id) DO UPDATE SET expires_at = excluded.expires_at, reason = excluded.reason`,
    )
    .run(guildId, userId, expiresAt, reason);
}

export function removeTempban(guildId: string, userId: string): void {
  db().prepare('DELETE FROM tempbans WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
}

export function dueTempbans(now = Date.now()): Tempban[] {
  return db()
    .prepare('SELECT * FROM tempbans WHERE expires_at <= ?')
    .all(now) as Tempban[];
}
