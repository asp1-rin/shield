import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { successEmbed, errorEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
import { recordAndAnnounce } from '../features/punishment/modlog.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member')
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(true)),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const user = interaction.options.getUser('user', true);
        const reason = interaction.options.getString('reason', true);
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);
        if (!member) {
            await interaction.reply({ embeds: [errorEmbed(t('common.user_not_found'))], ephemeral: true });
            return;
        }
        try {
            await member.kick(reason);
        }
        catch {
            await interaction.reply({ embeds: [errorEmbed('Failed to kick', 'Check bot role hierarchy.')], ephemeral: true });
            return;
        }
        await recordAndAnnounce({
            client: interaction.client,
            guildId: interaction.guildId,
            userId: user.id,
            modId: interaction.user.id,
            action: 'kick',
            reason,
        });
        await interaction.reply({ embeds: [successEmbed(t('punishment.kicked', { user: user.tag, reason }))] });
    },
});
