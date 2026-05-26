import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { ensureGuildSettings } from '../db/repos/guildSettings.js';
import { snapshotAllChannels, snapshotAllRoles } from '../features/adminProtection/autoRestore.js';
import { snapshotAllRoles as snapshotPerms } from '../features/adminProtection/dangerousPerms.js';
import { logger } from '../core/logger.js';
export default defineEvent({
    name: Events.GuildCreate,
    async execute(guild) {
        ensureGuildSettings(guild.id);
        snapshotAllChannels(guild);
        snapshotAllRoles(guild);
        snapshotPerms(guild);
        logger.info({ guildId: guild.id, name: guild.name }, 'joined guild');
    },
});
