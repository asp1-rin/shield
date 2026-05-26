import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { addNote, listNotes, removeNote } from '../db/repos/modNotes.js';
import { successEmbed, infoEmbed, errorEmbed } from '../core/embeds.js';
import { discordTimestamp } from '../core/time.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('note')
        .setDescription('Internal mod notes on a user')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addSubcommand((s) => s
        .setName('add')
        .setDescription('Add a note')
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
        .addStringOption((o) => o.setName('note').setDescription('Note text').setRequired(true)))
        .addSubcommand((s) => s
        .setName('list')
        .setDescription('List notes')
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true)))
        .addSubcommand((s) => s
        .setName('remove')
        .setDescription('Remove a note by id')
        .addIntegerOption((o) => o.setName('id').setDescription('Note id').setRequired(true))),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;
        if (sub === 'add') {
            const user = interaction.options.getUser('user', true);
            const note = interaction.options.getString('note', true);
            const id = addNote(guildId, user.id, interaction.user.id, note);
            await interaction.reply({ embeds: [successEmbed(`Note #${id} added`)], ephemeral: true });
        }
        else if (sub === 'list') {
            const user = interaction.options.getUser('user', true);
            const notes = listNotes(guildId, user.id);
            if (notes.length === 0) {
                await interaction.reply({ embeds: [infoEmbed('No notes')], ephemeral: true });
                return;
            }
            const lines = notes.map((n) => `#${n.id} <@${n.author_id}> ${discordTimestamp(n.created_at)} — ${n.note.slice(0, 200)}`);
            await interaction.reply({
                embeds: [infoEmbed(`Notes: ${user.tag}`, lines.join('\n').slice(0, 4000))],
                ephemeral: true,
            });
        }
        else {
            const id = interaction.options.getInteger('id', true);
            const changes = removeNote(guildId, id);
            if (changes === 0) {
                await interaction.reply({ embeds: [errorEmbed('Note not found')], ephemeral: true });
            }
            else {
                await interaction.reply({ embeds: [successEmbed('Note removed')], ephemeral: true });
            }
        }
    },
});
