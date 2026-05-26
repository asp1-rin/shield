import { db } from '../client.js';
export function addModlog(guildId, userId, modId, action, reason, durationMs = null) {
    const result = db()
        .prepare(`INSERT INTO modlogs (guild_id, user_id, mod_id, action, reason, duration_ms, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .run(guildId, userId, modId, action, reason, durationMs, Date.now());
    return Number(result.lastInsertRowid);
}
export function listModlogs(guildId, userId, limit = 25) {
    return db()
        .prepare('SELECT * FROM modlogs WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC LIMIT ?')
        .all(guildId, userId, limit);
}
