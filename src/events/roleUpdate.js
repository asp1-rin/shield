import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { onRoleUpdate } from '../features/adminProtection/dangerousPerms.js';
import { snapshotRole } from '../features/adminProtection/autoRestore.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { infoEmbed } from '../core/embeds.js';
import { logger } from '../core/logger.js';
export default defineEvent({
    name: Events.GuildRoleUpdate,
    async execute(before, after) {
        try {
            await onRoleUpdate(after.client, before, after);
        }
        catch (err) {
            logger.error({ err }, 'onRoleUpdate failed');
        }
        snapshotRole(after);
        const embed = infoEmbed('Role updated').addFields({ name: 'Role', value: `<@&${after.id}>`, inline: true });
        await sendLog(after.client, after.guild.id, 'role', embed);
    },
});
