import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { takeBackup } from '../features/backup/snapshot.js';
import { listBackups, getBackup } from '../db/repos/backups.js';
import { successEmbed, infoEmbed, errorEmbed } from '../core/embeds.js';
import { discordTimestamp } from '../core/time.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('backup')
        .setDescription('Server structure backups')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand((s) => s.setName('create').setDescription('Create a manual backup now'))
        .addSubcommand((s) => s.setName('list').setDescription('List recent backups'))
        .addSubcommand((s) => s
        .setName('get')
        .setDescription('Download a backup as JSON')
        .addIntegerOption((o) => o.setName('id').setDescription('Backup id').setRequired(true))),
    tier: 'admin',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;
        if (sub === 'create') {
            const id = takeBackup(interaction.guild, 'manual');
            await interaction.reply({ embeds: [successEmbed(`Backup #${id} created`)], ephemeral: true });
        }
        else if (sub === 'list') {
            const rows = listBackups(guildId, 15);
            const lines = rows.length
                ? rows.map((r) => `#${r.id} ${r.kind} ${discordTimestamp(r.created_at)}`).join('\n')
                : 'No backups.';
            await interaction.reply({ embeds: [infoEmbed('Backups', lines)], ephemeral: true });
        }
        else {
            const id = interaction.options.getInteger('id', true);
            const row = getBackup(guildId, id);
            if (!row) {
                await interaction.reply({ embeds: [errorEmbed('Not found')], ephemeral: true });
                return;
            }
            await interaction.reply({
                ephemeral: true,
                content: `Backup #${id}`,
                files: [{ attachment: Buffer.from(row.payload_json), name: `backup-${id}.json` }],
            });
        }
    },
});
