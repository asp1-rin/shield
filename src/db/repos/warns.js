import { db } from '../client.js';
export function addWarn(guildId, userId, modId, reason) {
    const result = db()
        .prepare('INSERT INTO warns (guild_id, user_id, mod_id, reason, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(guildId, userId, modId, reason, Date.now());
    return Number(result.lastInsertRowid);
}
export function countWarns(guildId, userId) {
    const row = db()
        .prepare('SELECT COUNT(*) AS n FROM warns WHERE guild_id = ? AND user_id = ?')
        .get(guildId, userId);
    return row.n;
}
export function listWarns(guildId, userId) {
    return db()
        .prepare('SELECT * FROM warns WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC')
        .all(guildId, userId);
}
export function clearWarns(guildId, userId) {
    const result = db()
        .prepare('DELETE FROM warns WHERE guild_id = ? AND user_id = ?')
        .run(guildId, userId);
    return result.changes;
}
