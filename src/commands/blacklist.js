import { ChannelType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { addBlacklist, removeBlacklist, findBlacklist, exportBlacklist, } from '../db/repos/blacklist.js';
import { setSubscription, trustSource, untrustSource, getSubscription, } from '../db/repos/blacklistSubscriptions.js';
import { publishToBus, syncFromBus } from '../features/blacklist/sync.js';
import { successEmbed, infoEmbed, errorEmbed } from '../core/embeds.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('blacklist')
        .setDescription('Cross-server blacklist management')
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addSubcommand((s) => s
        .setName('add')
        .setDescription('Add a user to the blacklist')
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(true))
        .addStringOption((o) => o
        .setName('severity')
        .setDescription('flag or ban')
        .setRequired(true)
        .addChoices({ name: 'flag', value: 'flag' }, { name: 'ban', value: 'ban' })))
        .addSubcommand((s) => s
        .setName('remove')
        .setDescription('Remove a user from the blacklist (this guild as source)')
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true)))
        .addSubcommand((s) => s
        .setName('check')
        .setDescription('Check if a user is on the blacklist')
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true)))
        .addSubcommand((s) => s
        .setName('subscribe')
        .setDescription('Set the cross-server bus channel for this guild')
        .addChannelOption((o) => o.setName('channel').setDescription('Shared bus channel').setRequired(true).addChannelTypes(ChannelType.GuildText)))
        .addSubcommand((s) => s
        .setName('trust')
        .setDescription('Trust a source guild (ban severity applies automatically)')
        .addStringOption((o) => o.setName('guild_id').setDescription('Source guild id').setRequired(true)))
        .addSubcommand((s) => s
        .setName('untrust')
        .setDescription('Untrust a source guild')
        .addStringOption((o) => o.setName('guild_id').setDescription('Source guild id').setRequired(true)))
        .addSubcommand((s) => s.setName('sync').setDescription('Force sync from bus channel'))
        .addSubcommand((s) => s.setName('export').setDescription('Export all blacklist entries as JSON')),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;
        if (sub === 'add') {
            const user = interaction.options.getUser('user', true);
            const reason = interaction.options.getString('reason', true);
            const severity = interaction.options.getString('severity', true);
            addBlacklist(user.id, guildId, reason, severity);
            await publishToBus(interaction.client, guildId, { op: 'add', userId: user.id, reason, severity });
            await interaction.reply({ embeds: [successEmbed('Added', `${user.tag} (${severity})`)], ephemeral: true });
        }
        else if (sub === 'remove') {
            const user = interaction.options.getUser('user', true);
            removeBlacklist(user.id, guildId);
            await interaction.reply({ embeds: [successEmbed('Removed')], ephemeral: true });
        }
        else if (sub === 'check') {
            const user = interaction.options.getUser('user', true);
            const entries = findBlacklist(user.id);
            const lines = entries.length
                ? entries.map((e) => `**${e.severity}** from \`${e.source_guild_id}\`: ${e.reason}`).join('\n')
                : 'No entries.';
            await interaction.reply({ embeds: [infoEmbed(`Blacklist: ${user.tag}`, lines)], ephemeral: true });
        }
        else if (sub === 'subscribe') {
            const ch = interaction.options.getChannel('channel', true);
            setSubscription(guildId, ch.id);
            await interaction.reply({ embeds: [successEmbed('Subscribed to bus channel')], ephemeral: true });
        }
        else if (sub === 'trust') {
            const id = interaction.options.getString('guild_id', true);
            if (!getSubscription(guildId)) {
                await interaction.reply({ embeds: [errorEmbed('No subscription', 'Subscribe to a bus first.')], ephemeral: true });
                return;
            }
            trustSource(guildId, id);
            await interaction.reply({ embeds: [successEmbed(`Trusted ${id}`)], ephemeral: true });
        }
        else if (sub === 'untrust') {
            untrustSource(guildId, interaction.options.getString('guild_id', true));
            await interaction.reply({ embeds: [successEmbed('Untrusted')], ephemeral: true });
        }
        else if (sub === 'sync') {
            await interaction.deferReply({ ephemeral: true });
            const n = await syncFromBus(interaction.client);
            await interaction.editReply({ embeds: [successEmbed(`Synced ${n} entries`)] });
        }
        else if (sub === 'export') {
            const all = exportBlacklist();
            const json = JSON.stringify(all, null, 2);
            await interaction.reply({
                ephemeral: true,
                content: 'Exported.',
                files: [{ attachment: Buffer.from(json), name: 'blacklist.json' }],
            });
        }
    },
});
