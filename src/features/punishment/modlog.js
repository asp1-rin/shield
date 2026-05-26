import { addModlog } from '../../db/repos/modlogs.js';
import { warnEmbed } from '../../core/embeds.js';
import { sendLog } from '../logging/dispatcher.js';
import { bump } from '../stats/counters.js';
export async function recordAndAnnounce(params) {
    const id = addModlog(params.guildId, params.userId, params.modId, params.action, params.reason, params.durationMs ?? null);
    bump('punishments');
    const embed = warnEmbed(`Mod action: ${params.action}`, params.reason)
        .addFields({ name: 'User', value: `<@${params.userId}>`, inline: true }, { name: 'Moderator', value: `<@${params.modId}>`, inline: true }, ...(params.durationMs ? [{ name: 'Duration', value: `${Math.round(params.durationMs / 1000)}s`, inline: true }] : []))
        .setFooter({ text: `mod log #${id}` });
    await sendLog(params.client, params.guildId, 'mod', embed);
    return id;
}
