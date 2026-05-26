import { ChannelType, PermissionFlagsBits } from 'discord.js';
import { logger } from '../../core/logger.js';
const lockedGuilds = new Set();
export async function enableLockdown(guild) {
    const everyone = guild.roles.everyone;
    let changed = 0;
    for (const ch of guild.channels.cache.values()) {
        if (!isTextLike(ch))
            continue;
        try {
            await ch.permissionOverwrites.edit(everyone, { SendMessages: false, AddReactions: false, CreatePublicThreads: false, CreatePrivateThreads: false, SendMessagesInThreads: false }, { reason: 'Shield: lockdown' });
            changed++;
        }
        catch (err) {
            logger.warn({ err, channelId: ch.id }, 'lockdown edit failed');
        }
    }
    lockedGuilds.add(guild.id);
    return changed;
}
export async function disableLockdown(guild) {
    const everyone = guild.roles.everyone;
    let changed = 0;
    for (const ch of guild.channels.cache.values()) {
        if (!isTextLike(ch))
            continue;
        try {
            await ch.permissionOverwrites.edit(everyone, { SendMessages: null, AddReactions: null, CreatePublicThreads: null, CreatePrivateThreads: null, SendMessagesInThreads: null }, { reason: 'Shield: unlockdown' });
            changed++;
        }
        catch (err) {
            logger.warn({ err, channelId: ch.id }, 'unlockdown edit failed');
        }
    }
    lockedGuilds.delete(guild.id);
    return changed;
}
export function isLocked(guildId) {
    return lockedGuilds.has(guildId);
}
function isTextLike(ch) {
    return ch.type === ChannelType.GuildText || ch.type === ChannelType.GuildAnnouncement || ch.type === ChannelType.GuildForum;
}
export { PermissionFlagsBits as _Perm };
