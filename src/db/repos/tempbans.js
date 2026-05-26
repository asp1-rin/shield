import { db } from '../client.js';
export function addTempban(guildId, userId, expiresAt, reason) {
    db()
        .prepare(`INSERT INTO tempbans (guild_id, user_id, expires_at, reason) VALUES (?, ?, ?, ?)
       ON CONFLICT(guild_id, user_id) DO UPDATE SET expires_at = excluded.expires_at, reason = excluded.reason`)
        .run(guildId, userId, expiresAt, reason);
}
export function removeTempban(guildId, userId) {
    db().prepare('DELETE FROM tempbans WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
}
export function dueTempbans(now = Date.now()) {
    return db()
        .prepare('SELECT * FROM tempbans WHERE expires_at <= ?')
        .all(now);
}
