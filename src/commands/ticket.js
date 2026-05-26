import { ChannelType, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from 'discord.js';
import { defineCommand } from './types.js';
import { ticketPanelComponents, ticketPanelEmbed } from '../features/tickets/panel.js';
import { closeTicket, findTicketByChannel } from '../db/repos/tickets.js';
import { successEmbed, errorEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Manage support tickets')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .addSubcommand((s) => s
        .setName('panel')
        .setDescription('Post the ticket panel')
        .addChannelOption((o) => o.setName('channel').setDescription('Channel').setRequired(true).addChannelTypes(ChannelType.GuildText)))
        .addSubcommand((s) => s.setName('close').setDescription('Close the current ticket channel')),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const sub = interaction.options.getSubcommand();
        if (sub === 'panel') {
            const ch = interaction.options.getChannel('channel', true);
            const channel = await interaction.client.channels.fetch(ch.id);
            if (!(channel instanceof TextChannel)) {
                await interaction.reply({ embeds: [errorEmbed(t('common.channel_not_found'))], ephemeral: true });
                return;
            }
            await channel.send({ embeds: [ticketPanelEmbed()], components: ticketPanelComponents() });
            await interaction.reply({ embeds: [successEmbed('Panel posted')], ephemeral: true });
            return;
        }
        if (sub === 'close') {
            const channel = interaction.channel;
            if (!(channel instanceof TextChannel)) {
                await interaction.reply({ embeds: [errorEmbed('Not in a ticket channel')], ephemeral: true });
                return;
            }
            const ticket = findTicketByChannel(interaction.guildId, channel.id);
            if (!ticket) {
                await interaction.reply({ embeds: [errorEmbed('Not a ticket channel')], ephemeral: true });
                return;
            }
            closeTicket(interaction.guildId, channel.id);
            await interaction.reply({ embeds: [successEmbed(t('ticket.closed'))] });
            setTimeout(() => channel.delete().catch(() => null), 5000);
        }
    },
});
