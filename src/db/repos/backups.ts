import { db } from '../client.js';

export interface BackupRow {
  id: number;
  guild_id: string;
  created_at: number;
  kind: 'manual' | 'auto';
  payload_json: string;
}

export function createBackup(guildId: string, kind: 'manual' | 'auto', payload: unknown): number {
  const result = db()
    .prepare('INSERT INTO backups (guild_id, created_at, kind, payload_json) VALUES (?, ?, ?, ?)')
    .run(guildId, Date.now(), kind, JSON.stringify(payload));
  return Number(result.lastInsertRowid);
}

export function listBackups(guildId: string, limit = 25): BackupRow[] {
  return db()
    .prepare('SELECT * FROM backups WHERE guild_id = ? ORDER BY created_at DESC LIMIT ?')
    .all(guildId, limit) as BackupRow[];
}

export function getBackup(guildId: string, id: number): BackupRow | null {
  return (
    (db()
      .prepare('SELECT * FROM backups WHERE guild_id = ? AND id = ?')
      .get(guildId, id) as BackupRow | undefined) ?? null
  );
}

export function pruneBackups(guildId: string, keep: number): number {
  const rows = listBackups(guildId, 1000);
  const toDelete = rows.slice(keep).map((r) => r.id);
  if (toDelete.length === 0) return 0;
  const placeholders = toDelete.map(() => '?').join(',');
  return db()
    .prepare(`DELETE FROM backups WHERE guild_id = ? AND id IN (${placeholders})`)
    .run(guildId, ...toDelete).changes;
}
