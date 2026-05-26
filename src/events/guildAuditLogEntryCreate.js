import { AuditLogEvent, Events } from 'discord.js';
import { defineEvent } from './types.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { warnEmbed } from '../core/embeds.js';
import { logger } from '../core/logger.js';
export default defineEvent({
    name: Events.GuildAuditLogEntryCreate,
    async execute(entry, guild) {
        try {
            if (entry.action === AuditLogEvent.BotAdd) {
                const embed = warnEmbed('Bot added to server').addFields({ name: 'Bot', value: entry.targetId ? `<@${entry.targetId}>` : 'unknown', inline: true }, { name: 'Added by', value: entry.executorId ? `<@${entry.executorId}>` : 'unknown', inline: true });
                await sendLog(guild.client, guild.id, 'admin', embed);
            }
        }
        catch (err) {
            logger.error({ err }, 'auditLog handler failed');
        }
    },
});
