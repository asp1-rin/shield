import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { restoreRole } from '../features/adminProtection/autoRestore.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { warnEmbed } from '../core/embeds.js';
import { logger } from '../core/logger.js';
export default defineEvent({
    name: Events.GuildRoleDelete,
    async execute(role) {
        const embed = warnEmbed('Role deleted').addFields({ name: 'Role', value: `\`${role.name}\` (id: ${role.id})`, inline: true });
        await sendLog(role.client, role.guild.id, 'role', embed);
        try {
            await restoreRole(role.client, role.id, role.guild);
        }
        catch (err) {
            logger.error({ err }, 'restoreRole failed');
        }
    },
});
