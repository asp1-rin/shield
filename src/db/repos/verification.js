import { db } from '../client.js';
export function setPending(p) {
    db()
        .prepare(`INSERT INTO verification_pending (guild_id, user_id, token, answer, expires_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(guild_id, user_id) DO UPDATE SET token = excluded.token, answer = excluded.answer, expires_at = excluded.expires_at`)
        .run(p.guild_id, p.user_id, p.token, p.answer, p.expires_at);
}
export function getPending(guildId, userId) {
    return (db()
        .prepare('SELECT * FROM verification_pending WHERE guild_id = ? AND user_id = ?')
        .get(guildId, userId) ?? null);
}
export function deletePending(guildId, userId) {
    db().prepare('DELETE FROM verification_pending WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
}
export function expiredPending(now = Date.now()) {
    return db()
        .prepare('SELECT * FROM verification_pending WHERE expires_at <= ?')
        .all(now);
}
