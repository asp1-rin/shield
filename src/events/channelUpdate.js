import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { snapshotChannel } from '../features/adminProtection/autoRestore.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { infoEmbed } from '../core/embeds.js';
export default defineEvent({
    name: Events.ChannelUpdate,
    async execute(_before, after) {
        if (after.isDMBased())
            return;
        snapshotChannel(after);
        const embed = infoEmbed('Channel updated').addFields({ name: 'Channel', value: `<#${after.id}>`, inline: true });
        await sendLog(after.client, after.guild.id, 'channel', embed);
    },
});
