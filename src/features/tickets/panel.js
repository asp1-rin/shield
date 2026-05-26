import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, TextChannel, } from 'discord.js';
import { createTicket, findOpenTicket } from '../../db/repos/tickets.js';
import { getGuildSettings } from '../../db/repos/guildSettings.js';
import { infoEmbed } from '../../core/embeds.js';
import { UserFacingError } from '../../core/errors.js';
export function ticketPanelComponents() {
    return [
        new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket:open').setLabel('Open Ticket').setStyle(ButtonStyle.Primary)),
    ];
}
export function ticketPanelEmbed() {
    return infoEmbed('Support Tickets', 'Click the button below to open a private ticket with the staff team.');
}
export async function openTicket(guild, userId) {
    const existing = findOpenTicket(guild.id, userId);
    if (existing) {
        const ch = guild.channels.cache.get(existing.channel_id);
        if (ch instanceof TextChannel)
            return ch;
    }
    const settings = getGuildSettings(guild.id);
    const overwrites = [
        { id: guild.id, deny: PermissionFlagsBits.ViewChannel },
        { id: userId, allow: PermissionFlagsBits.ViewChannel | PermissionFlagsBits.SendMessages | PermissionFlagsBits.ReadMessageHistory },
    ];
    if (settings.mod_role_id) {
        overwrites.push({
            id: settings.mod_role_id,
            allow: PermissionFlagsBits.ViewChannel |
                PermissionFlagsBits.SendMessages |
                PermissionFlagsBits.ReadMessageHistory |
                PermissionFlagsBits.ManageMessages,
        });
    }
    const channel = await guild.channels.create({
        name: `ticket-${userId.slice(-4)}`,
        type: ChannelType.GuildText,
        permissionOverwrites: overwrites,
        reason: 'Shield: ticket opened',
    });
    if (!(channel instanceof TextChannel))
        throw new UserFacingError('Failed to create ticket channel.');
    createTicket(guild.id, userId, channel.id);
    await channel.send({ content: `<@${userId}>`, embeds: [infoEmbed('Ticket opened', 'A moderator will be with you soon.')] });
    return channel;
}
