import { TextChannel } from 'discord.js';
import { getLogChannel } from '../../db/repos/logChannels.js';
import { logger } from '../../core/logger.js';
export async function sendLog(client, guildId, category, embed) {
    const channelId = getLogChannel(guildId, category);
    if (!channelId)
        return;
    try {
        const channel = await client.channels.fetch(channelId);
        if (!channel || !(channel instanceof TextChannel))
            return;
        await channel.send({ embeds: [embed] });
    }
    catch (err) {
        logger.warn({ err, guildId, category }, 'log dispatch failed');
    }
}
