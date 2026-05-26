import { db } from '../client.js';
export function setLogChannel(guildId, category, channelId) {
    db()
        .prepare(`INSERT INTO log_channels (guild_id, category, channel_id) VALUES (?, ?, ?)
       ON CONFLICT(guild_id, category) DO UPDATE SET channel_id = excluded.channel_id`)
        .run(guildId, category, channelId);
}
export function getLogChannel(guildId, category) {
    const row = db()
        .prepare('SELECT channel_id FROM log_channels WHERE guild_id = ? AND category = ?')
        .get(guildId, category);
    return row?.channel_id ?? null;
}
export function listLogChannels(guildId) {
    const rows = db()
        .prepare('SELECT category, channel_id FROM log_channels WHERE guild_id = ?')
        .all(guildId);
    return Object.fromEntries(rows.map((r) => [r.category, r.channel_id]));
}
export function removeLogChannel(guildId, category) {
    db().prepare('DELETE FROM log_channels WHERE guild_id = ? AND category = ?').run(guildId, category);
}
