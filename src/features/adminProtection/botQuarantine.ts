import { Client, GuildMember, PermissionFlagsBits, Role } from 'discord.js';
import { warnEmbed } from '../../core/embeds.js';
import { sendLog } from '../logging/dispatcher.js';
import { t } from '../../core/i18n.js';
import { logger } from '../../core/logger.js';
import { DANGEROUS_PERMISSIONS } from '../../config/constants.js';

export async function quarantineBot(client: Client, member: GuildMember): Promise<void> {
  const dangerousRoles: Role[] = [];
  for (const role of member.roles.cache.values()) {
    if (role.id === member.guild.id) continue;
    if (DANGEROUS_PERMISSIONS.some((p) => role.permissions.has(p))) {
      dangerousRoles.push(role);
    }
  }
  for (const role of dangerousRoles) {
    try {
      await member.roles.remove(role, 'Shield: bot quarantine — dangerous permissions');
    } catch (err) {
      logger.warn({ err, botId: member.id, roleId: role.id }, 'bot role strip failed');
    }
  }
  const embed = warnEmbed(t('raid.bot_quarantine', { bot: member.user.tag }))
    .addFields(
      { name: 'Bot', value: `<@${member.id}>`, inline: true },
      { name: 'Roles stripped', value: dangerousRoles.length ? dangerousRoles.map((r) => r.name).join(', ') : 'none' },
    );
  await sendLog(client, member.guild.id, 'admin', embed);
}

export { PermissionFlagsBits as _PermissionFlagsBits };
