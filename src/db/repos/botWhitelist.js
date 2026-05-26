import { db } from '../client.js';
export function whitelistBot(guildId, botUserId) {
    db()
        .prepare('INSERT INTO bot_whitelist (guild_id, bot_user_id) VALUES (?, ?) ON CONFLICT DO NOTHING')
        .run(guildId, botUserId);
}
export function removeBotWhitelist(guildId, botUserId) {
    return db()
        .prepare('DELETE FROM bot_whitelist WHERE guild_id = ? AND bot_user_id = ?')
        .run(guildId, botUserId).changes;
}
export function isBotWhitelisted(guildId, botUserId) {
    return Boolean(db()
        .prepare('SELECT 1 FROM bot_whitelist WHERE guild_id = ? AND bot_user_id = ?')
        .get(guildId, botUserId));
}
