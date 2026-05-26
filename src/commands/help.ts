import { SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { infoEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';

export default defineCommand({
  data: new SlashCommandBuilder().setName('help').setDescription('Show all Shield commands'),
  tier: 'public',
  async execute(interaction) {
    const embed = infoEmbed(t('help.title'))
      .addFields(
        { name: 'Setup', value: '`/setup`, `/config get·set`, `/logging set`, `/help`' },
        { name: 'Verify & filters', value: '`/verify`, `/filter word·invite·phishing`, `/blacklist`' },
        { name: 'Punishment', value: '`/warn`, `/timeout`, `/kick`, `/ban`, `/unban`, `/modlogs`' },
        { name: 'Mod tools', value: '`/note`, `/report`, `/purge`, `/userinfo`, `/lockdown`, `/unlockdown`' },
        { name: 'Ops', value: '`/backup`, `/ticket`, `/stats`' },
      );
    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
});
