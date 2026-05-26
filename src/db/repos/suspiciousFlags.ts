import { db } from '../client.js';

export function setFlag(guildId: string, userId: string, reasons: string[]): void {
  db()
    .prepare(
      `INSERT INTO suspicious_flags (guild_id, user_id, reasons_json, created_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(guild_id, user_id) DO UPDATE SET reasons_json = excluded.reasons_json, created_at = excluded.created_at`,
    )
    .run(guildId, userId, JSON.stringify(reasons), Date.now());
}

export function getFlag(guildId: string, userId: string): string[] | null {
  const row = db()
    .prepare('SELECT reasons_json FROM suspicious_flags WHERE guild_id = ? AND user_id = ?')
    .get(guildId, userId) as { reasons_json: string } | undefined;
  if (!row) return null;
  return JSON.parse(row.reasons_json);
}

export function clearFlag(guildId: string, userId: string): void {
  db().prepare('DELETE FROM suspicious_flags WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
}
