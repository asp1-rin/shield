import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { warnEmbed } from '../core/embeds.js';
export default defineEvent({
    name: Events.MessageDelete,
    async execute(message) {
        if (!message.guildId)
            return;
        const author = message.author?.tag ?? 'unknown';
        const content = message.content ?? '(uncached)';
        const embed = warnEmbed('Message deleted')
            .addFields({ name: 'Author', value: author, inline: true }, { name: 'Channel', value: `<#${message.channelId}>`, inline: true }, { name: 'Content', value: content.slice(0, 1024) || '(empty)' });
        await sendLog(message.client, message.guildId, 'message', embed);
    },
});
