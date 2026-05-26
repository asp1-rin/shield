import { ChannelType, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from 'discord.js';
import { defineCommand } from './types.js';
import { successEmbed, infoEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('verify')
        .setDescription('Post the verification panel in a channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption((o) => o.setName('channel').setDescription('Target channel').setRequired(true).addChannelTypes(ChannelType.GuildText)),
    tier: 'admin',
    async execute(interaction) {
        const ch = interaction.options.getChannel('channel', true);
        const channel = await interaction.client.channels.fetch(ch.id);
        if (!(channel instanceof TextChannel)) {
            await interaction.reply({ content: t('common.channel_not_found'), ephemeral: true });
            return;
        }
        const embed = infoEmbed(t('verify.panel.title'), t('verify.panel.description'));
        await channel.send({ embeds: [embed] });
        await interaction.reply({ embeds: [successEmbed('Verification panel posted')], ephemeral: true });
    },
});
