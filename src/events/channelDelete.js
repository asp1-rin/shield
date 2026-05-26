import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { restoreChannel } from '../features/adminProtection/autoRestore.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { warnEmbed } from '../core/embeds.js';
import { logger } from '../core/logger.js';
export default defineEvent({
    name: Events.ChannelDelete,
    async execute(channel) {
        if (channel.isDMBased())
            return;
        const embed = warnEmbed('Channel deleted').addFields({ name: 'Channel', value: `\`${channel.name}\` (id: ${channel.id})`, inline: true });
        await sendLog(channel.client, channel.guild.id, 'channel', embed);
        try {
            await restoreChannel(channel.client, channel.id, channel.guild);
        }
        catch (err) {
            logger.error({ err }, 'restoreChannel failed');
        }
    },
});
