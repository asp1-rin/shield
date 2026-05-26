import { createBackup, pruneBackups } from '../../db/repos/backups.js';
import { env } from '../../config/env.js';
export function buildSnapshot(guild) {
    return {
        guild_id: guild.id,
        taken_at: Date.now(),
        roles: [...guild.roles.cache.values()]
            .filter((r) => r.id !== guild.id)
            .map((r) => ({
            id: r.id,
            name: r.name,
            color: r.color,
            hoist: r.hoist,
            mentionable: r.mentionable,
            permissions: r.permissions.bitfield.toString(),
            position: r.position,
        })),
        channels: [...guild.channels.cache.values()]
            .filter((c) => !c.isThread())
            .map((c) => {
            const tc = c;
            return {
                id: c.id,
                name: c.name,
                type: c.type,
                parentId: c.parentId,
                position: c.position,
                topic: 'topic' in c ? (tc.topic ?? null) : null,
                nsfw: 'nsfw' in c ? Boolean(tc.nsfw) : false,
                rateLimitPerUser: 'rateLimitPerUser' in c ? (tc.rateLimitPerUser ?? 0) : 0,
                overwrites: c.permissionOverwrites.cache.map((o) => ({
                    id: o.id,
                    allow: o.allow.bitfield.toString(),
                    deny: o.deny.bitfield.toString(),
                    type: o.type,
                })),
            };
        }),
    };
}
export function takeBackup(guild, kind) {
    const snap = buildSnapshot(guild);
    const id = createBackup(guild.id, kind, snap);
    pruneBackups(guild.id, env.BACKUP_KEEP_LAST);
    return id;
}
