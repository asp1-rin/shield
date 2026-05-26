import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { onMemberJoin } from '../features/verification/pipeline.js';
import { logger } from '../core/logger.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { infoEmbed } from '../core/embeds.js';
import { discordTimestamp } from '../core/time.js';
export default defineEvent({
    name: Events.GuildMemberAdd,
    async execute(member) {
        try {
            await onMemberJoin(member.client, member);
            const embed = infoEmbed('Member joined')
                .addFields({ name: 'User', value: `<@${member.id}> (${member.user.tag})`, inline: true }, { name: 'Account created', value: discordTimestamp(member.user.createdTimestamp), inline: true }, { name: 'Joined', value: discordTimestamp(Date.now()), inline: true });
            await sendLog(member.client, member.guild.id, 'member', embed);
        }
        catch (err) {
            logger.error({ err, memberId: member.id }, 'guildMemberAdd handler failed');
        }
    },
});
