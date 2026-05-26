import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { infoEmbed } from '../core/embeds.js';

export default defineEvent({
  name: Events.MessageUpdate,
  async execute(before, after) {
    if (!after.inGuild() || after.author?.bot) return;
    if (before.content === after.content) return;
    const embed = infoEmbed('Message edited')
      .addFields(
        { name: 'Author', value: `<@${after.author!.id}>`, inline: true },
        { name: 'Channel', value: `<#${after.channelId}>`, inline: true },
        { name: 'Before', value: trim(before.content ?? '(empty)'), inline: false },
        { name: 'After', value: trim(after.content ?? '(empty)'), inline: false },
      );
    await sendLog(after.client, after.guildId!, 'message', embed);
  },
});

function trim(s: string): string {
  return s.length > 1024 ? s.slice(0, 1020) + '…' : s || '(empty)';
}
