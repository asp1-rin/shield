import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { addFilterWord, listFilterWords, removeFilterWord, addInviteWhitelist, listInviteWhitelist, removeInviteWhitelist, } from '../db/repos/filters.js';
import { invalidateProfanityCache } from '../features/filter/profanity.js';
import { refreshPhishingLists } from '../features/filter/phishingFetcher.js';
import { successEmbed, infoEmbed, errorEmbed } from '../core/embeds.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('filter')
        .setDescription('Manage word, invite, and phishing filters')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommandGroup((g) => g
        .setName('word')
        .setDescription('Profanity filter')
        .addSubcommand((s) => s
        .setName('add')
        .setDescription('Add a banned word/pattern')
        .addStringOption((o) => o.setName('pattern').setDescription('Pattern').setRequired(true))
        .addStringOption((o) => o
        .setName('match_type')
        .setDescription('Match type')
        .addChoices({ name: 'substring', value: 'substring' }, { name: 'word', value: 'word' }, { name: 'regex', value: 'regex' })))
        .addSubcommand((s) => s
        .setName('remove')
        .setDescription('Remove a filter word')
        .addIntegerOption((o) => o.setName('id').setDescription('Word id').setRequired(true)))
        .addSubcommand((s) => s.setName('list').setDescription('List filter words')))
        .addSubcommandGroup((g) => g
        .setName('invite')
        .setDescription('Invite whitelist')
        .addSubcommand((s) => s
        .setName('allow')
        .setDescription('Whitelist an invite code or guild id')
        .addStringOption((o) => o.setName('value').setDescription('Code or guild id').setRequired(true)))
        .addSubcommand((s) => s
        .setName('disallow')
        .setDescription('Remove from invite whitelist')
        .addStringOption((o) => o.setName('value').setDescription('Code').setRequired(true)))
        .addSubcommand((s) => s.setName('list').setDescription('List invite whitelist')))
        .addSubcommand((s) => s.setName('phishing-refresh').setDescription('Force-refresh phishing domain list')),
    tier: 'admin',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const guildId = interaction.guildId;
        const group = interaction.options.getSubcommandGroup(false);
        const sub = interaction.options.getSubcommand();
        if (group === 'word') {
            if (sub === 'add') {
                const pattern = interaction.options.getString('pattern', true);
                const match = interaction.options.getString('match_type') ?? 'substring';
                const id = addFilterWord(guildId, pattern, match);
                invalidateProfanityCache(guildId);
                await interaction.reply({ embeds: [successEmbed(`Added #${id}`)], ephemeral: true });
            }
            else if (sub === 'remove') {
                const id = interaction.options.getInteger('id', true);
                const ok = removeFilterWord(guildId, id);
                invalidateProfanityCache(guildId);
                await interaction.reply({
                    embeds: [ok ? successEmbed('Removed') : errorEmbed('Not found')],
                    ephemeral: true,
                });
            }
            else {
                const list = listFilterWords(guildId);
                const lines = list.length
                    ? list.map((w) => `#${w.id} \`${w.match_type}\` \`${w.pattern}\``).join('\n')
                    : 'No filters.';
                await interaction.reply({ embeds: [infoEmbed('Filter words', lines)], ephemeral: true });
            }
            return;
        }
        if (group === 'invite') {
            if (sub === 'allow') {
                addInviteWhitelist(guildId, interaction.options.getString('value', true));
                await interaction.reply({ embeds: [successEmbed('Allowed')], ephemeral: true });
            }
            else if (sub === 'disallow') {
                removeInviteWhitelist(guildId, interaction.options.getString('value', true));
                await interaction.reply({ embeds: [successEmbed('Removed')], ephemeral: true });
            }
            else {
                const list = listInviteWhitelist(guildId);
                await interaction.reply({
                    embeds: [infoEmbed('Invite whitelist', list.length ? list.join('\n') : 'none')],
                    ephemeral: true,
                });
            }
            return;
        }
        if (sub === 'phishing-refresh') {
            await interaction.deferReply({ ephemeral: true });
            const n = await refreshPhishingLists();
            await interaction.editReply({ embeds: [successEmbed(`Refreshed (${n} entries)`)] });
        }
    },
});
