import { db } from '../client.js';
export function createTicket(guildId, userId, channelId) {
    const result = db()
        .prepare(`INSERT INTO tickets (guild_id, user_id, channel_id, status, opened_at) VALUES (?, ?, ?, 'open', ?)`)
        .run(guildId, userId, channelId, Date.now());
    return Number(result.lastInsertRowid);
}
export function closeTicket(guildId, channelId) {
    db()
        .prepare(`UPDATE tickets SET status = 'closed', closed_at = ? WHERE guild_id = ? AND channel_id = ?`)
        .run(Date.now(), guildId, channelId);
}
export function findOpenTicket(guildId, userId) {
    return (db()
        .prepare(`SELECT * FROM tickets WHERE guild_id = ? AND user_id = ? AND status = 'open'`)
        .get(guildId, userId) ?? null);
}
export function findTicketByChannel(guildId, channelId) {
    return (db()
        .prepare('SELECT * FROM tickets WHERE guild_id = ? AND channel_id = ?')
        .get(guildId, channelId) ?? null);
}
