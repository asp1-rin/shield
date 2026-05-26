import { ChannelType, Guild, GuildBasedChannel, PermissionFlagsBits, TextChannel } from 'discord.js';
import { logger } from '../../core/logger.js';

const lockedGuilds = new Set<string>();

export async function enableLockdown(guild: Guild): Promise<number> {
  const everyone = guild.roles.everyone;
  let changed = 0;
  for (const ch of guild.channels.cache.values()) {
    if (!isTextLike(ch)) continue;
    try {
      await (ch as TextChannel).permissionOverwrites.edit(
        everyone,
        { SendMessages: false, AddReactions: false, CreatePublicThreads: false, CreatePrivateThreads: false, SendMessagesInThreads: false },
        { reason: 'Shield: lockdown' },
      );
      changed++;
    } catch (err) {
      logger.warn({ err, channelId: ch.id }, 'lockdown edit failed');
    }
  }
  lockedGuilds.add(guild.id);
  return changed;
}

export async function disableLockdown(guild: Guild): Promise<number> {
  const everyone = guild.roles.everyone;
  let changed = 0;
  for (const ch of guild.channels.cache.values()) {
    if (!isTextLike(ch)) continue;
    try {
      await (ch as TextChannel).permissionOverwrites.edit(
        everyone,
        { SendMessages: null, AddReactions: null, CreatePublicThreads: null, CreatePrivateThreads: null, SendMessagesInThreads: null },
        { reason: 'Shield: unlockdown' },
      );
      changed++;
    } catch (err) {
      logger.warn({ err, channelId: ch.id }, 'unlockdown edit failed');
    }
  }
  lockedGuilds.delete(guild.id);
  return changed;
}

export function isLocked(guildId: string): boolean {
  return lockedGuilds.has(guildId);
}

function isTextLike(ch: GuildBasedChannel): boolean {
  return ch.type === ChannelType.GuildText || ch.type === ChannelType.GuildAnnouncement || ch.type === ChannelType.GuildForum;
}

export { PermissionFlagsBits as _Perm };
