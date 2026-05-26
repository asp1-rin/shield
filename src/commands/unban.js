import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { successEmbed, errorEmbed } from '../core/embeds.js';
import { removeTempban } from '../db/repos/tempbans.js';
import { t } from '../core/i18n.js';
import { recordAndAnnounce } from '../features/punishment/modlog.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Unban a user')
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addStringOption((o) => o.setName('user_id').setDescription('User ID').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(true)),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const userId = interaction.options.getString('user_id', true);
        const reason = interaction.options.getString('reason', true);
        try {
            await interaction.guild.bans.remove(userId, reason);
        }
        catch {
            await interaction.reply({ embeds: [errorEmbed('Failed to unban', 'User may not be banned.')], ephemeral: true });
            return;
        }
        removeTempban(interaction.guildId, userId);
        await recordAndAnnounce({
            client: interaction.client,
            guildId: interaction.guildId,
            userId,
            modId: interaction.user.id,
            action: 'unban',
            reason,
        });
        await interaction.reply({ embeds: [successEmbed(t('punishment.unbanned', { user: userId }))] });
    },
});
