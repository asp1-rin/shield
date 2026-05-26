import { db } from '../client.js';
export function addNote(guildId, userId, authorId, note) {
    const result = db()
        .prepare('INSERT INTO mod_notes (guild_id, user_id, author_id, note, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(guildId, userId, authorId, note, Date.now());
    return Number(result.lastInsertRowid);
}
export function listNotes(guildId, userId) {
    return db()
        .prepare('SELECT * FROM mod_notes WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC')
        .all(guildId, userId);
}
export function removeNote(guildId, id) {
    const result = db().prepare('DELETE FROM mod_notes WHERE guild_id = ? AND id = ?').run(guildId, id);
    return result.changes;
}
