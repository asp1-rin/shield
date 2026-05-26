import { db } from '../client.js';

export type Severity = 'flag' | 'ban';

export interface BlacklistEntry {
  user_id: string;
  source_guild_id: string;
  reason: string;
  severity: Severity;
  created_at: number;
}

export function addBlacklist(
  userId: string,
  sourceGuildId: string,
  reason: string,
  severity: Severity,
): void {
  db()
    .prepare(
      `INSERT INTO blacklist (user_id, source_guild_id, reason, severity, created_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, source_guild_id) DO UPDATE SET reason = excluded.reason, severity = excluded.severity`,
    )
    .run(userId, sourceGuildId, reason, severity, Date.now());
}

export function removeBlacklist(userId: string, sourceGuildId?: string): number {
  if (sourceGuildId) {
    return db()
      .prepare('DELETE FROM blacklist WHERE user_id = ? AND source_guild_id = ?')
      .run(userId, sourceGuildId).changes;
  }
  return db().prepare('DELETE FROM blacklist WHERE user_id = ?').run(userId).changes;
}

export function findBlacklist(userId: string): BlacklistEntry[] {
  return db()
    .prepare('SELECT * FROM blacklist WHERE user_id = ?')
    .all(userId) as BlacklistEntry[];
}

export function exportBlacklist(): BlacklistEntry[] {
  return db().prepare('SELECT * FROM blacklist').all() as BlacklistEntry[];
}
