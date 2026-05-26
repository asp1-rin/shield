import { warnEmbed } from '../../core/embeds.js';
import { sendLog } from '../logging/dispatcher.js';
import { t } from '../../core/i18n.js';
import { logger } from '../../core/logger.js';
const channelSnapshots = new Map();
const roleSnapshots = new Map();
export function snapshotChannel(channel) {
    if (!('permissionOverwrites' in channel))
        return;
    const gc = channel;
    channelSnapshots.set(gc.id, {
        guildId: gc.guild.id,
        name: gc.name,
        type: gc.type,
        parentId: gc.parentId,
        position: gc.position,
        topic: 'topic' in gc ? (gc.topic ?? null) : null,
        nsfw: 'nsfw' in gc ? Boolean(gc.nsfw) : false,
        rateLimitPerUser: 'rateLimitPerUser' in gc ? (gc.rateLimitPerUser ?? 0) : 0,
        overwrites: gc.permissionOverwrites.cache.map((o) => ({
            id: o.id,
            allow: o.allow.bitfield.toString(),
            deny: o.deny.bitfield.toString(),
            type: o.type,
        })),
    });
}
export function snapshotAllChannels(guild) {
    for (const ch of guild.channels.cache.values())
        snapshotChannel(ch);
}
export function snapshotRole(role) {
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
export function snapshotAllRoles(guild) {
    for (const role of guild.roles.cache.values()) {
        if (role.id !== guild.id)
            snapshotRole(role);
    }
}
export async function restoreChannel(client, channelId, guild) {
    const snap = channelSnapshots.get(channelId);
    if (!snap || snap.guildId !== guild.id)
        return;
    channelSnapshots.delete(channelId);
    try {
        const restored = await guild.channels.create({
            name: snap.name,
            type: snap.type,
            parent: snap.parentId ?? undefined,
            topic: snap.topic ?? undefined,
            nsfw: snap.nsfw,
            rateLimitPerUser: snap.rateLimitPerUser || undefined,
            permissionOverwrites: snap.overwrites.map((o) => ({
                id: o.id,
                allow: BigInt(o.allow),
                deny: BigInt(o.deny),
                type: o.type,
            })),
            reason: 'Shield: auto-restore deleted channel',
        });
        const embed = warnEmbed(t('admin.channel_restored', { name: snap.name }))
            .addFields({ name: 'New channel', value: `<#${restored.id}>`, inline: true });
        await sendLog(client, guild.id, 'admin', embed);
    }
    catch (err) {
        logger.error({ err, channelId }, 'channel restore failed');
    }
}
export async function restoreRole(client, roleId, guild) {
    const snap = roleSnapshots.get(roleId);
    if (!snap || snap.guildId !== guild.id)
        return;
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
    }
    catch (err) {
        logger.error({ err, roleId }, 'role restore failed');
    }
}
