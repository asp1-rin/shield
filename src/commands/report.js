import { SlashCommandBuilder, TextChannel } from 'discord.js';
import { defineCommand } from './types.js';
import { successEmbed, warnEmbed } from '../core/embeds.js';
import { getGuildSettings } from '../db/repos/guildSettings.js';
import { getLogChannel } from '../db/repos/logChannels.js';
import { t } from '../core/i18n.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('report')
        .setDescription('Report a user or message to moderators')
        .addUserOption((o) => o.setName('user').setDescription('User you are reporting').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('What happened').setRequired(true))
        .addStringOption((o) => o.setName('message_link').setDescription('Optional message link')),
    tier: 'public',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const target = interaction.options.getUser('user', true);
        const reason = interaction.options.getString('reason', true);
        const link = interaction.options.getString('message_link') ?? '';
        const guildId = interaction.guildId;
        const settings = getGuildSettings(guildId);
        const channelId = getLogChannel(guildId, 'mod') ?? settings.mod_channel_id;
        if (channelId) {
            const ch = await interaction.client.channels.fetch(channelId).catch(() => null);
            if (ch instanceof TextChannel) {
                const embed = warnEmbed(t('report.new', { user: interaction.user.tag })).addFields({ name: 'Reporter', value: `<@${interaction.user.id}>`, inline: true }, { name: 'Target', value: `<@${target.id}>`, inline: true }, { name: 'Reason', value: reason }, ...(link ? [{ name: 'Link', value: link }] : []));
                const mention = settings.mod_role_id ? `<@&${settings.mod_role_id}>` : '';
                await ch.send({ content: mention, embeds: [embed] });
            }
        }
        await interaction.reply({ embeds: [successEmbed(t('report.submitted'))], ephemeral: true });
    },
});
