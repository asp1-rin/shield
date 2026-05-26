import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { snapshotRole } from '../features/adminProtection/autoRestore.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { infoEmbed } from '../core/embeds.js';
export default defineEvent({
    name: Events.GuildRoleCreate,
    async execute(role) {
        snapshotRole(role);
        const embed = infoEmbed('Role created').addFields({ name: 'Role', value: `<@&${role.id}>`, inline: true });
        await sendLog(role.client, role.guild.id, 'role', embed);
    },
});
