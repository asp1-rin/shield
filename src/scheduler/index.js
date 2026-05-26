import cron from 'node-cron';
import { env } from '../config/env.js';
import { dueTempbans, removeTempban } from '../db/repos/tempbans.js';
import { addModlog } from '../db/repos/modlogs.js';
import { takeBackup } from '../features/backup/snapshot.js';
import { refreshPhishingLists } from '../features/filter/phishingFetcher.js';
import { syncFromBus } from '../features/blacklist/sync.js';
import { gcWindows } from '../features/antiraid/joinWindow.js';
import { gcDuplicates as gcDuplicateMessages } from '../features/antispam/duplicate.js';
import { gcDuplicates as gcDuplicateProfiles } from '../features/antiraid/duplicateProfile.js';
import { gcRateLimit } from '../features/antispam/rateLimit.js';
import { expiredPending, deletePending } from '../db/repos/verification.js';
import { getGuildSettings } from '../db/repos/guildSettings.js';
import { logger } from '../core/logger.js';
import { onShutdown } from '../core/shutdown.js';
export function startScheduler(client) {
    const tasks = [];
    tasks.push(cron.schedule(env.TEMPBAN_CRON, async () => {
        const due = dueTempbans();
        for (const t of due) {
            try {
                await client.guilds.fetch(t.guild_id).then((g) => g.bans.remove(t.user_id, 'Shield: tempban expired'));
                addModlog(t.guild_id, t.user_id, client.user.id, 'unban', 'Tempban expired');
            }
            catch (err) {
                logger.warn({ err, ban: t }, 'tempban unban failed');
            }
            removeTempban(t.guild_id, t.user_id);
        }
        const expired = expiredPending();
        for (const p of expired) {
            try {
                const guild = await client.guilds.fetch(p.guild_id);
                await guild.members.kick(p.user_id, 'Shield: verification timed out').catch(() => null);
            }
            catch {
                // ignore
            }
            deletePending(p.guild_id, p.user_id);
        }
    }));
    tasks.push(cron.schedule(env.BACKUP_CRON, () => {
        for (const guild of client.guilds.cache.values()) {
            try {
                takeBackup(guild, 'auto');
            }
            catch (err) {
                logger.warn({ err, guildId: guild.id }, 'auto-backup failed');
            }
        }
    }));
    tasks.push(cron.schedule(env.PHISHING_REFRESH_CRON, async () => {
        try {
            await refreshPhishingLists();
        }
        catch (err) {
            logger.warn({ err }, 'phishing refresh failed');
        }
    }));
    tasks.push(cron.schedule(env.BLACKLIST_SYNC_CRON, async () => {
        try {
            await syncFromBus(client);
        }
        catch (err) {
            logger.warn({ err }, 'blacklist sync failed');
        }
    }));
    tasks.push(cron.schedule(env.CACHE_GC_CRON, () => {
        gcWindows();
        gcDuplicateMessages();
        gcDuplicateProfiles();
        gcRateLimit();
        const now = Date.now();
        for (const guild of client.guilds.cache.values()) {
            const s = getGuildSettings(guild.id);
            if (s.raid_mode_until && s.raid_mode_until < now) {
                // raid mode cooldown: nothing else to do here; verification level restored elsewhere
            }
        }
    }));
    onShutdown(() => {
        for (const t of tasks)
            t.stop();
    });
    logger.info({ count: tasks.length }, 'scheduler started');
}
