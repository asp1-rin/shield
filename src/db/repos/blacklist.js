import { db } from '../client.js';
export function addBlacklist(userId, sourceGuildId, reason, severity) {
    db()
        .prepare(`INSERT INTO blacklist (user_id, source_guild_id, reason, severity, created_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, source_guild_id) DO UPDATE SET reason = excluded.reason, severity = excluded.severity`)
        .run(userId, sourceGuildId, reason, severity, Date.now());
}
export function removeBlacklist(userId, sourceGuildId) {
    if (sourceGuildId) {
        return db()
            .prepare('DELETE FROM blacklist WHERE user_id = ? AND source_guild_id = ?')
            .run(userId, sourceGuildId).changes;
    }
    return db().prepare('DELETE FROM blacklist WHERE user_id = ?').run(userId).changes;
}
export function findBlacklist(userId) {
    return db()
        .prepare('SELECT * FROM blacklist WHERE user_id = ?')
        .all(userId);
}
export function exportBlacklist() {
    return db().prepare('SELECT * FROM blacklist').all();
}
