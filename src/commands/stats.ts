import { SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { counters } from '../features/stats/counters.js';
import { infoEmbed } from '../core/embeds.js';
import { formatDuration, discordTimestamp } from '../core/time.js';
import { t } from '../core/i18n.js';

export default defineCommand({
  data: new SlashCommandBuilder().setName('stats').setDescription('Show in-memory bot stats since last restart'),
  tier: 'helper',
  async execute(interaction) {
    const uptime = Date.now() - counters.startup_at;
    const embed = infoEmbed(t('stats.title')).addFields(
      { name: 'Uptime', value: formatDuration(uptime), inline: true },
      { name: 'Since', value: discordTimestamp(counters.startup_at), inline: true },
      { name: 'Messages processed', value: String(counters.messages_processed), inline: true },
      { name: 'Spam actions', value: String(counters.spam_actions), inline: true },
      { name: 'Invites blocked', value: String(counters.invites_blocked), inline: true },
      { name: 'Phishing blocked', value: String(counters.phishing_blocked), inline: true },
      { name: 'Words filtered', value: String(counters.words_filtered), inline: true },
      { name: 'Joins', value: String(counters.joins), inline: true },
      { name: 'Leaves', value: String(counters.leaves), inline: true },
      { name: 'Verified', value: String(counters.verified), inline: true },
      { name: 'Raid alerts', value: String(counters.raid_alerts), inline: true },
      { name: 'Punishments', value: String(counters.punishments), inline: true },
    );
    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
});
