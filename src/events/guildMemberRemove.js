import { Events, TextChannel } from 'discord.js';
import { defineEvent } from './types.js';
import { pushLeave } from '../features/antiraid/joinWindow.js';
import { getGuildSettings } from '../db/repos/guildSettings.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { infoEmbed, warnEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
import { bump } from '../features/stats/counters.js';
import { logger } from '../core/logger.js';
export default defineEvent({
    name: Events.GuildMemberRemove,
    async execute(member) {
        bump('leaves');
        try {
            const settings = getGuildSettings(member.guild.id);
            const count = pushLeave(member.guild.id, settings.mass_leave_window_s);
            if (count >= settings.mass_leave_threshold) {
                const embed = warnEmbed(t('raid.mass_leave', { count, window: `${settings.mass_leave_window_s}s` }));
                await sendLog(member.client, member.guild.id, 'raid', embed);
            }
            const embed = infoEmbed('Member left').addFields({ name: 'User', value: `${member.user?.tag ?? member.id}`, inline: true });
            await sendLog(member.client, member.guild.id, 'member', embed);
            if (!settings.welcome_on_verify && settings.leave_channel_id) {
                const ch = await member.client.channels.fetch(settings.leave_channel_id).catch(() => null);
                if (ch instanceof TextChannel) {
                    await ch.send({ content: t('verify.leave', { user: member.user?.tag ?? member.id }) });
                }
            }
        }
        catch (err) {
            logger.error({ err }, 'guildMemberRemove failed');
        }
    },
});
