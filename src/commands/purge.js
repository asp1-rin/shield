import { PermissionFlagsBits, SlashCommandBuilder, TextChannel } from 'discord.js';
import { defineCommand } from './types.js';
import { successEmbed, errorEmbed } from '../core/embeds.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Bulk delete recent messages in this channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addIntegerOption((o) => o.setName('count').setDescription('Number of messages (max 100 per pass)').setRequired(true).setMinValue(1).setMaxValue(100))
        .addUserOption((o) => o.setName('user').setDescription('Only delete messages from this user'))
        .addStringOption((o) => o.setName('contains').setDescription('Only delete messages containing this text')),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild() || !interaction.channel)
            return;
        if (!(interaction.channel instanceof TextChannel)) {
            await interaction.reply({ embeds: [errorEmbed('Not a text channel')], ephemeral: true });
            return;
        }
        const count = interaction.options.getInteger('count', true);
        const user = interaction.options.getUser('user');
        const contains = interaction.options.getString('contains')?.toLowerCase();
        await interaction.deferReply({ ephemeral: true });
        const fetched = await interaction.channel.messages.fetch({ limit: 100 });
        const cutoff = Date.now() - 14 * 86400000;
        const candidates = [];
        for (const m of fetched.values()) {
            if (m.createdTimestamp < cutoff)
                continue;
            if (user && m.author.id !== user.id)
                continue;
            if (contains && !m.content.toLowerCase().includes(contains))
                continue;
            candidates.push(m);
            if (candidates.length >= count)
                break;
        }
        const deleted = await interaction.channel.bulkDelete(candidates, true);
        await interaction.editReply({ embeds: [successEmbed(`Deleted ${deleted.size} messages`)] });
    },
});
