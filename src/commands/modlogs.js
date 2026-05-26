import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { listModlogs } from '../db/repos/modlogs.js';
import { infoEmbed } from '../core/embeds.js';
import { discordTimestamp } from '../core/time.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('modlogs')
        .setDescription('Show a user\'s mod action history')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
        .addIntegerOption((o) => o.setName('limit').setDescription('Max entries (default 10)').setMinValue(1).setMaxValue(50)),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const user = interaction.options.getUser('user', true);
        const limit = interaction.options.getInteger('limit') ?? 10;
        const rows = listModlogs(interaction.guildId, user.id, limit);
        if (rows.length === 0) {
            await interaction.reply({ embeds: [infoEmbed('No mod logs')], ephemeral: true });
            return;
        }
        const lines = rows.map((r) => `#${r.id} **${r.action}** by <@${r.mod_id}> ${discordTimestamp(r.created_at)} — ${r.reason.slice(0, 100)}`);
        await interaction.reply({
            embeds: [infoEmbed(`Mod logs: ${user.tag}`, lines.join('\n').slice(0, 4000))],
            ephemeral: true,
        });
    },
});
