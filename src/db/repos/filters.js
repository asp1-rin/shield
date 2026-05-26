import { db } from '../client.js';
export function addFilterWord(guildId, pattern, matchType = 'substring') {
    const result = db()
        .prepare('INSERT INTO filter_words (guild_id, pattern, match_type) VALUES (?, ?, ?)')
        .run(guildId, pattern, matchType);
    return Number(result.lastInsertRowid);
}
export function removeFilterWord(guildId, id) {
    return db().prepare('DELETE FROM filter_words WHERE guild_id = ? AND id = ?').run(guildId, id).changes;
}
export function listFilterWords(guildId) {
    return db()
        .prepare('SELECT * FROM filter_words WHERE guild_id = ?')
        .all(guildId);
}
export function addInviteWhitelist(guildId, invite) {
    db()
        .prepare(`INSERT INTO invite_whitelist (guild_id, invite) VALUES (?, ?) ON CONFLICT DO NOTHING`)
        .run(guildId, invite);
}
export function removeInviteWhitelist(guildId, invite) {
    return db().prepare('DELETE FROM invite_whitelist WHERE guild_id = ? AND invite = ?').run(guildId, invite).changes;
}
export function listInviteWhitelist(guildId) {
    return db()
        .prepare('SELECT invite FROM invite_whitelist WHERE guild_id = ?')
        .all(guildId).map((r) => r.invite);
}
