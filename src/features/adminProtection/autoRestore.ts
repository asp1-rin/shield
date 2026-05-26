import {
  CategoryChannel,
  ChannelType,
  Client,
  Guild,
  GuildBasedChannel,
  GuildChannel,
  type OverwriteResolvable,
  Role,
  TextChannel,
} from 'discord.js';
import { warnEmbed } from '../../core/embeds.js';
import { sendLog } from '../logging/dispatcher.js';
import { t } from '../../core/i18n.js';
import { logger } from '../../core/logger.js';

interface ChannelSnap {
  guildId: string;
  name: string;
  type: ChannelType;
  parentId: string | null;
  position: number;
  topic: string | null;
  nsfw: boolean;
  rateLimitPerUser: number;
  overwrites: Array<{ id: string; allow: string; deny: string; type: number }>;
}

interface RoleSnap {
  guildId: string;
  name: string;
  color: number;
  hoist: boolean;
  mentionable: boolean;
  position: number;
  permissions: string;
}

const channelSnapshots = new Map<string, ChannelSnap>();
const roleSnapshots = new Map<string, RoleSnap>();

export function snapshotChannel(channel: GuildBasedChannel): void {
  if (!('permissionOverwrites' in channel)) return;
  const gc = channel as GuildChannel;
  channelSnapshots.set(gc.id, {
    guildId: gc.guild.id,
    name: gc.name,
    type: gc.type,
    parentId: gc.parentId,
    position: gc.position,
    topic: 'topic' in gc ? ((gc as TextChannel).topic ?? null) : null,
    nsfw: 'nsfw' in gc ? Boolean((gc as TextChannel).nsfw) : false,
    rateLimitPerUser: 'rateLimitPerUser' in gc ? ((gc as TextChannel).rateLimitPerUser ?? 0) : 0,
    overwrites: gc.permissionOverwrites.cache.map((o) => ({
      id: o.id,
      allow: o.allow.bitfield.toString(),
      deny: o.deny.bitfield.toString(),
      type: o.type,
    })),
  });
}

export function snapshotAllChannels(guild: Guild): void {
  for (const ch of guild.channels.cache.values()) snapshotChannel(ch);
}

export function snapshotRole(role: Role): void {
  roleSnapshots.set(role.id, {
    guildId: role.guild.id,
    name: role.name,
    color: role.color,
    hoist: role.hoist,
    mentionable: role.mentionable,
    position: role.position,
    permissions: role.permissions.bitfield.toString(),
  });
}

export function snapshotAllRoles(guild: Guild): void {
  for (const role of guild.roles.cache.values()) {
    if (role.id !== guild.id) snapshotRole(role);
  }
}

export async function restoreChannel(client: Client, channelId: string, guild: Guild): Promise<void> {
  const snap = channelSnapshots.get(channelId);
  if (!snap || snap.guildId !== guild.id) return;
  channelSnapshots.delete(channelId);

  try {
    const restored = await guild.channels.create({
      name: snap.name,
      type: snap.type as Exclude<
        ChannelType,
        ChannelType.DM | ChannelType.GroupDM | ChannelType.PublicThread | ChannelType.PrivateThread | ChannelType.AnnouncementThread
      >,
      parent: snap.parentId ?? undefined,
      topic: snap.topic ?? undefined,
      nsfw: snap.nsfw,
      rateLimitPerUser: snap.rateLimitPerUser || undefined,
      permissionOverwrites: snap.overwrites.map((o) => ({
        id: o.id,
        allow: BigInt(o.allow),
        deny: BigInt(o.deny),
        type: o.type,
      })) as OverwriteResolvable[],
      reason: 'Shield: auto-restore deleted channel',
    });
    const embed = warnEmbed(t('admin.channel_restored', { name: snap.name }))
      .addFields({ name: 'New channel', value: `<#${restored.id}>`, inline: true });
    await sendLog(client, guild.id, 'admin', embed);
  } catch (err) {
    logger.error({ err, channelId }, 'channel restore failed');
  }
}

export async function restoreRole(client: Client, roleId: string, guild: Guild): Promise<void> {
  const snap = roleSnapshots.get(roleId);
  if (!snap || snap.guildId !== guild.id) return;
  roleSnapshots.delete(roleId);

  try {
    const restored = await guild.roles.create({
      name: snap.name,
      color: snap.color,
      hoist: snap.hoist,
      mentionable: snap.mentionable,
      permissions: BigInt(snap.permissions),
      reason: 'Shield: auto-restore deleted role',
    });
    const embed = warnEmbed(t('admin.role_restored', { name: snap.name }))
      .addFields({ name: 'New role', value: `<@&${restored.id}>`, inline: true });
    await sendLog(client, guild.id, 'admin', embed);
  } catch (err) {
    logger.error({ err, roleId }, 'role restore failed');
  }
}

export { type CategoryChannel };
