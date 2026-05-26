import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { successEmbed, errorEmbed } from '../core/embeds.js';
import { parseDuration, formatDuration } from '../core/time.js';
import { t } from '../core/i18n.js';
import { recordAndAnnounce } from '../features/punishment/modlog.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Temporarily mute a member')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
        .addStringOption((o) => o.setName('duration').setDescription('e.g. 10m, 2h, 1d').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(true)),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const user = interaction.options.getUser('user', true);
        const durStr = interaction.options.getString('duration', true);
        const reason = interaction.options.getString('reason', true);
        const ms = parseDuration(durStr);
        if (!ms || ms > 28 * 86400000) {
            await interaction.reply({ embeds: [errorEmbed('Invalid duration', 'Use formats like 10m, 2h, 1d (max 28d).')], ephemeral: true });
            return;
        }
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);
        if (!member) {
            await interaction.reply({ embeds: [errorEmbed(t('common.user_not_found'))], ephemeral: true });
            return;
        }
        try {
            await member.timeout(ms, reason);
        }
        catch {
            await interaction.reply({ embeds: [errorEmbed('Failed to timeout', 'Check bot role hierarchy.')], ephemeral: true });
            return;
        }
        await recordAndAnnounce({
            client: interaction.client,
            guildId: interaction.guildId,
            userId: user.id,
            modId: interaction.user.id,
            action: 'timeout',
            reason,
            durationMs: ms,
        });
        await interaction.reply({
            embeds: [successEmbed(t('punishment.timeout', { user: user.tag, duration: formatDuration(ms), reason }))],
        });
    },
});
