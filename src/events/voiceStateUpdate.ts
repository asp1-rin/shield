import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { infoEmbed } from '../core/embeds.js';

export default defineEvent({
  name: Events.VoiceStateUpdate,
  async execute(before, after) {
    const guildId = after.guild.id;
    const userId = after.id;
    if (!before.channelId && after.channelId) {
      const embed = infoEmbed('Voice join').addFields(
        { name: 'User', value: `<@${userId}>`, inline: true },
        { name: 'Channel', value: `<#${after.channelId}>`, inline: true },
      );
      await sendLog(after.client, guildId, 'voice', embed);
    } else if (before.channelId && !after.channelId) {
      const embed = infoEmbed('Voice leave').addFields(
        { name: 'User', value: `<@${userId}>`, inline: true },
        { name: 'Channel', value: `<#${before.channelId}>`, inline: true },
      );
      await sendLog(after.client, guildId, 'voice', embed);
    } else if (before.channelId !== after.channelId && before.channelId && after.channelId) {
      const embed = infoEmbed('Voice move').addFields(
        { name: 'User', value: `<@${userId}>`, inline: true },
        { name: 'From', value: `<#${before.channelId}>`, inline: true },
        { name: 'To', value: `<#${after.channelId}>`, inline: true },
      );
      await sendLog(after.client, guildId, 'voice', embed);
    }
  },
});
