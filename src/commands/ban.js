import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { successEmbed, errorEmbed } from '../core/embeds.js';
import { parseDuration, formatDuration } from '../core/time.js';
import { addTempban } from '../db/repos/tempbans.js';
import { t } from '../core/i18n.js';
import { recordAndAnnounce } from '../features/punishment/modlog.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a user (optionally temporary)')
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(true))
        .addStringOption((o) => o.setName('duration').setDescription('Optional: e.g. 7d for tempban'))
        .addIntegerOption((o) => o.setName('delete_days').setDescription('Delete messages from last N days (0-7)').setMinValue(0).setMaxValue(7)),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const user = interaction.options.getUser('user', true);
        const reason = interaction.options.getString('reason', true);
        const duration = interaction.options.getString('duration');
        const deleteDays = interaction.options.getInteger('delete_days') ?? 0;
        const ms = duration ? parseDuration(duration) : null;
        if (duration && !ms) {
            await interaction.reply({ embeds: [errorEmbed('Invalid duration', 'Use formats like 1d, 7d.')], ephemeral: true });
            return;
        }
        try {
            await interaction.guild.bans.create(user.id, {
                reason: ms ? `[tempban ${duration}] ${reason}` : reason,
                deleteMessageSeconds: deleteDays * 86400,
            });
        }
        catch {
            await interaction.reply({ embeds: [errorEmbed('Failed to ban', 'Check bot role hierarchy.')], ephemeral: true });
            return;
        }
        if (ms) {
            addTempban(interaction.guildId, user.id, Date.now() + ms, reason);
        }
        await recordAndAnnounce({
            client: interaction.client,
            guildId: interaction.guildId,
            userId: user.id,
            modId: interaction.user.id,
            action: ms ? 'tempban' : 'ban',
            reason,
            durationMs: ms,
        });
        const msg = ms
            ? `${t('punishment.banned', { user: user.tag, reason })} (${formatDuration(ms)})`
            : t('punishment.banned', { user: user.tag, reason });
        await interaction.reply({ embeds: [successEmbed(msg)] });
    },
});
