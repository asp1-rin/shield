import { db } from '../client.js';
export function setSubscription(guildId, busChannelId) {
    db()
        .prepare(`INSERT INTO blacklist_subscriptions (guild_id, bus_channel_id, share_outbound, trusted_sources_json, created_at)
       VALUES (?, ?, 1, '[]', ?)
       ON CONFLICT(guild_id) DO UPDATE SET bus_channel_id = excluded.bus_channel_id`)
        .run(guildId, busChannelId, Date.now());
}
export function getSubscription(guildId) {
    return (db()
        .prepare('SELECT * FROM blacklist_subscriptions WHERE guild_id = ?')
        .get(guildId) ?? null);
}
export function listSubscriptions() {
    return db()
        .prepare('SELECT * FROM blacklist_subscriptions')
        .all();
}
export function setLastMessageId(guildId, messageId) {
    db().prepare('UPDATE blacklist_subscriptions SET last_message_id = ? WHERE guild_id = ?').run(messageId, guildId);
}
export function trustSource(guildId, sourceGuildId) {
    const sub = getSubscription(guildId);
    if (!sub)
        return;
    const trusted = JSON.parse(sub.trusted_sources_json);
    if (!trusted.includes(sourceGuildId)) {
        trusted.push(sourceGuildId);
        db()
            .prepare('UPDATE blacklist_subscriptions SET trusted_sources_json = ? WHERE guild_id = ?')
            .run(JSON.stringify(trusted), guildId);
    }
}
export function untrustSource(guildId, sourceGuildId) {
    const sub = getSubscription(guildId);
    if (!sub)
        return;
    const trusted = JSON.parse(sub.trusted_sources_json);
    const next = trusted.filter((s) => s !== sourceGuildId);
    db()
        .prepare('UPDATE blacklist_subscriptions SET trusted_sources_json = ? WHERE guild_id = ?')
        .run(JSON.stringify(next), guildId);
}
export function isTrusted(sub, sourceGuildId) {
    const trusted = JSON.parse(sub.trusted_sources_json);
    return trusted.includes(sourceGuildId);
}
