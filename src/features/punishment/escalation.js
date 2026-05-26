import { countWarns } from '../../db/repos/warns.js';
import { getGuildSettings } from '../../db/repos/guildSettings.js';
import { recordAndAnnounce } from './modlog.js';
import { logger } from '../../core/logger.js';
export function decideAction(warnCount, guildId) {
    const s = getGuildSettings(guildId);
    if (warnCount >= s.warn_threshold_ban)
        return 'ban';
    if (warnCount >= s.warn_threshold_kick)
        return 'kick';
    if (warnCount >= s.warn_threshold_timeout)
        return 'timeout';
    return 'none';
}
export async function applyEscalation(client, member, reason) {
    const count = countWarns(member.guild.id, member.id);
    const action = decideAction(count, member.guild.id);
    if (action === 'none')
        return 'none';
    const s = getGuildSettings(member.guild.id);
    const fullReason = `Auto-escalation (${count} warns): ${reason}`;
    try {
        if (action === 'timeout') {
            await member.timeout(s.warn_timeout_duration_ms, fullReason);
            await recordAndAnnounce({
                client,
                guildId: member.guild.id,
                userId: member.id,
                modId: client.user.id,
                action: 'timeout',
                reason: fullReason,
                durationMs: s.warn_timeout_duration_ms,
            });
        }
        else if (action === 'kick') {
            await member.kick(fullReason);
            await recordAndAnnounce({
                client,
                guildId: member.guild.id,
                userId: member.id,
                modId: client.user.id,
                action: 'kick',
                reason: fullReason,
            });
        }
        else if (action === 'ban') {
            await member.ban({ reason: fullReason });
            await recordAndAnnounce({
                client,
                guildId: member.guild.id,
                userId: member.id,
                modId: client.user.id,
                action: 'ban',
                reason: fullReason,
            });
        }
    }
    catch (err) {
        logger.error({ err, member: member.id, action }, 'escalation failed');
    }
    return action;
}
