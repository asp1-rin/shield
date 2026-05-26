import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { snapshotChannel } from '../features/adminProtection/autoRestore.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { infoEmbed } from '../core/embeds.js';
export default defineEvent({
    name: Events.ChannelCreate,
    async execute(channel) {
        if (channel.isDMBased())
            return;
        snapshotChannel(channel);
        const embed = infoEmbed('Channel created').addFields({ name: 'Channel', value: `<#${channel.id}> (\`${channel.name}\`)`, inline: true });
        await sendLog(channel.client, channel.guild.id, 'channel', embed);
    },
});
