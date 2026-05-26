import { AuditLogEvent, Client, Guild, GuildMember, Role } from 'discord.js';
import { DANGEROUS_PERMISSIONS } from '../../config/constants.js';
import { warnEmbed } from '../../core/embeds.js';
import { sendLog } from '../logging/dispatcher.js';
import { t } from '../../core/i18n.js';
import { logger } from '../../core/logger.js';

const roleSnapshots = new Map<string, bigint>();

function key(guildId: string, roleId: string): string {
  return `${guildId}:${roleId}`;
}

export function snapshotAllRoles(guild: Guild): void {
  for (const role of guild.roles.cache.values()) {
    roleSnapshots.set(key(guild.id, role.id), role.permissions.bitfield);
  }
}

export async function onRoleUpdate(client: Client, before: Role, after: Role): Promise<void> {
  const prev = roleSnapshots.get(key(after.guild.id, after.id)) ?? before.permissions.bitfield;
  roleSnapshots.set(key(after.guild.id, after.id), after.permissions.bitfield);

  const newlyGranted = DANGEROUS_PERMISSIONS.filter(
    (p) => !(prev & p) && after.permissions.has(p),
  );
  if (newlyGranted.length === 0) return;

  const actor = await tryFindActor(after.guild, AuditLogEvent.RoleUpdate, after.id);
  if (actor && actor.id === client.user!.id) return;
  if (actor && actor.permissions.has('Administrator')) return;

  try {
    await after.setPermissions(prev, 'Shield: auto-revoked dangerous permission grant');
    const embed = warnEmbed(t('admin.dangerous_perm', { target: after.name }))
      .addFields(
        { name: 'Role', value: `<@&${after.id}>`, inline: true },
        ...(actor ? [{ name: 'Actor', value: `<@${actor.id}>`, inline: true }] : []),
      );
    await sendLog(client, after.guild.id, 'admin', embed);
  } catch (err) {
    logger.error({ err, roleId: after.id }, 'auto-revoke failed');
  }
}

export async function onMemberUpdate(client: Client, before: GuildMember, after: GuildMember): Promise<void> {
  if (after.user.bot) return;
  const beforeRoles = new Set(before.roles.cache.keys());
  const newRoles = [...after.roles.cache.values()].filter((r) => !beforeRoles.has(r.id));
  if (newRoles.length === 0) return;
  const newDangerousRoles = newRoles.filter((r) =>
    DANGEROUS_PERMISSIONS.some((p) => r.permissions.has(p)),
  );
  if (newDangerousRoles.length === 0) return;

  const actor = await tryFindActor(after.guild, AuditLogEvent.MemberRoleUpdate, after.id);
  if (actor && actor.id === client.user!.id) return;
  if (actor && actor.permissions.has('Administrator')) return;

  try {
    for (const role of newDangerousRoles) {
      await after.roles.remove(role, 'Shield: auto-revoked dangerous role grant');
    }
    const embed = warnEmbed(t('admin.dangerous_perm', { target: after.user.tag }))
      .addFields(
        { name: 'User', value: `<@${after.id}>`, inline: true },
        { name: 'Roles', value: newDangerousRoles.map((r) => `<@&${r.id}>`).join(', ') },
        ...(actor ? [{ name: 'Actor', value: `<@${actor.id}>`, inline: true }] : []),
      );
    await sendLog(client, after.guild.id, 'admin', embed);
  } catch (err) {
    logger.error({ err, memberId: after.id }, 'auto-revoke role failed');
  }
}

async function tryFindActor(guild: Guild, type: AuditLogEvent, targetId: string): Promise<GuildMember | null> {
  for (const delay of [400, 1500, 4000]) {
    await new Promise((r) => setTimeout(r, delay));
    try {
      const logs = await guild.fetchAuditLogs({ type, limit: 5 });
      const entry = logs.entries.find((e) => e.targetId === targetId && Date.now() - e.createdTimestamp < 10_000);
      if (entry?.executorId) {
        try {
          return await guild.members.fetch(entry.executorId);
        } catch {
          return null;
        }
      }
    } catch {
      // ignore
    }
  }
  return null;
}
