import { ChannelType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { setLogChannel, listLogChannels, removeLogChannel, type LogCategory } from '../db/repos/logChannels.js';
import { infoEmbed, successEmbed } from '../core/embeds.js';

const CATEGORIES: LogCategory[] = ['member', 'message', 'role', 'channel', 'voice', 'mod', 'raid', 'admin'];

export default defineCommand({
  data: new SlashCommandBuilder()
    .setName('logging')
    .setDescription('Configure log channels')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((s) =>
      s
        .setName('set')
        .setDescription('Set the channel for a log category')
        .addStringOption((o) =>
          o
            .setName('category')
            .setDescription('Log category')
            .setRequired(true)
            .addChoices(...CATEGORIES.map((c) => ({ name: c, value: c }))),
        )
        .addChannelOption((o) =>
          o
            .setName('channel')
            .setDescription('Target channel')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText),
        ),
    )
    .addSubcommand((s) =>
      s
        .setName('unset')
        .setDescription('Remove the channel mapping for a category')
        .addStringOption((o) =>
          o
            .setName('category')
            .setDescription('Log category')
            .setRequired(true)
            .addChoices(...CATEGORIES.map((c) => ({ name: c, value: c }))),
        ),
    )
    .addSubcommand((s) => s.setName('list').setDescription('Show all log channel mappings')),
  tier: 'admin',
  async execute(interaction) {
    if (!interaction.inGuild()) return;
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId!;

    if (sub === 'set') {
      const cat = interaction.options.getString('category', true) as LogCategory;
      const channel = interaction.options.getChannel('channel', true);
      setLogChannel(guildId, cat, channel.id);
      await interaction.reply({ embeds: [successEmbed(`${cat} → <#${channel.id}>`)], ephemeral: true });
    } else if (sub === 'unset') {
      const cat = interaction.options.getString('category', true) as LogCategory;
      removeLogChannel(guildId, cat);
      await interaction.reply({ embeds: [successEmbed(`${cat} mapping removed`)], ephemeral: true });
    } else {
      const map = listLogChannels(guildId);
      const lines = CATEGORIES.map((c) => `\`${c}\` → ${map[c] ? `<#${map[c]}>` : '*(unset)*'}`).join('\n');
      await interaction.reply({ embeds: [infoEmbed('Log channels', lines)], ephemeral: true });
    }
  },
});
