import { db } from '../client.js';
export function createBackup(guildId, kind, payload) {
    const result = db()
        .prepare('INSERT INTO backups (guild_id, created_at, kind, payload_json) VALUES (?, ?, ?, ?)')
        .run(guildId, Date.now(), kind, JSON.stringify(payload));
    return Number(result.lastInsertRowid);
}
export function listBackups(guildId, limit = 25) {
    return db()
        .prepare('SELECT * FROM backups WHERE guild_id = ? ORDER BY created_at DESC LIMIT ?')
        .all(guildId, limit);
}
export function getBackup(guildId, id) {
    return (db()
        .prepare('SELECT * FROM backups WHERE guild_id = ? AND id = ?')
        .get(guildId, id) ?? null);
}
export function pruneBackups(guildId, keep) {
    const rows = listBackups(guildId, 1000);
    const toDelete = rows.slice(keep).map((r) => r.id);
    if (toDelete.length === 0)
        return 0;
    const placeholders = toDelete.map(() => '?').join(',');
    return db()
        .prepare(`DELETE FROM backups WHERE guild_id = ? AND id IN (${placeholders})`)
        .run(guildId, ...toDelete).changes;
}
