import { TextChannel } from 'discord.js';
import { listSubscriptions, setLastMessageId, isTrusted } from '../../db/repos/blacklistSubscriptions.js';
import { addBlacklist } from '../../db/repos/blacklist.js';
import { logger } from '../../core/logger.js';
import { env } from '../../config/env.js';
export async function publishToBus(client, sourceGuildId, payload) {
    if (!env.BLACKLIST_BUS_CHANNEL_ID)
        return;
    try {
        const ch = await client.channels.fetch(env.BLACKLIST_BUS_CHANNEL_ID);
        if (!(ch instanceof TextChannel))
            return;
        const msg = { v: 1, sourceGuildId, ...payload };
        await ch.send({ content: '```json\n' + JSON.stringify(msg) + '\n```' });
    }
    catch (err) {
        logger.warn({ err }, 'blacklist publish failed');
    }
}
export async function syncFromBus(client) {
    const subs = listSubscriptions();
    let totalAdded = 0;
    for (const sub of subs) {
        try {
            const ch = await client.channels.fetch(sub.bus_channel_id);
            if (!(ch instanceof TextChannel))
                continue;
            const fetchOpts = { limit: 100 };
            if (sub.last_message_id)
                fetchOpts.after = sub.last_message_id;
            const messages = await ch.messages.fetch(fetchOpts);
            if (messages.size === 0)
                continue;
            const sorted = [...messages.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
            let newest = sub.last_message_id;
            for (const m of sorted) {
                newest = m.id;
                const parsed = parseBusMessage(m.content);
                if (!parsed)
                    continue;
                if (!client.guilds.cache.has(parsed.sourceGuildId))
                    continue;
                if (parsed.sourceGuildId === sub.guild_id)
                    continue;
                let severity = parsed.severity;
                if (severity === 'ban' && !isTrusted(sub, parsed.sourceGuildId))
                    severity = 'flag';
                if (parsed.op === 'add') {
                    addBlacklist(parsed.userId, parsed.sourceGuildId, parsed.reason, severity);
                    totalAdded++;
                }
            }
            if (newest)
                setLastMessageId(sub.guild_id, newest);
        }
        catch (err) {
            logger.warn({ err, guildId: sub.guild_id }, 'blacklist sync error');
        }
    }
    return totalAdded;
}
function parseBusMessage(content) {
    const match = /```(?:json)?\n?([\s\S]*?)```/m.exec(content);
    const raw = match ? match[1] : content;
    try {
        const json = JSON.parse(raw);
        if (json && json.v === 1 && json.userId && json.sourceGuildId && (json.op === 'add' || json.op === 'remove')) {
            return json;
        }
    }
    catch {
        // not a bus message
    }
    return null;
}
