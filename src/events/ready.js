import { ActivityType, Events } from 'discord.js';
import { defineEvent } from './types.js';
import { logger } from '../core/logger.js';
import { snapshotAllChannels, snapshotAllRoles } from '../features/adminProtection/autoRestore.js';
import { snapshotAllRoles as snapshotRolePerms } from '../features/adminProtection/dangerousPerms.js';
import { loadPhishingDomains } from '../features/filter/phishing.js';
import { allPhishingDomains } from '../db/repos/phishing.js';
export default defineEvent({
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        logger.info({ tag: client.user.tag, guilds: client.guilds.cache.size }, 'shield online');
        client.user.setPresence({
            activities: [{ name: 'Securing servers', type: ActivityType.Watching }],
            status: 'online',
        });
        for (const guild of client.guilds.cache.values()) {
            snapshotAllChannels(guild);
            snapshotAllRoles(guild);
            snapshotRolePerms(guild);
            const me = guild.members.me;
            if (me && me.roles.highest.position < 3) {
                logger.warn({ guildId: guild.id }, "bot's role is low in hierarchy — many actions may fail");
            }
        }
        loadPhishingDomains(allPhishingDomains());
    },
});
