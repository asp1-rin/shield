import { GuildMember, PermissionFlagsBits } from 'discord.js';
import type { GuildSettings } from '../db/repos/guildSettings.js';

export type Tier = 'public' | 'helper' | 'mod' | 'admin' | 'owner';

const ORDER: Record<Tier, number> = {
  public: 0,
  helper: 1,
  mod: 2,
  admin: 3,
  owner: 4,
};

export function memberTier(member: GuildMember, settings: GuildSettings | undefined): Tier {
  if (member.id === member.guild.ownerId) return 'owner';
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return 'admin';
  if (settings?.admin_role_id && member.roles.cache.has(settings.admin_role_id)) return 'admin';
  if (settings?.mod_role_id && member.roles.cache.has(settings.mod_role_id)) return 'mod';
  if (settings?.helper_role_id && member.roles.cache.has(settings.helper_role_id)) return 'helper';
  return 'public';
}

export function hasTier(member: GuildMember, required: Tier, settings: GuildSettings | undefined): boolean {
  return ORDER[memberTier(member, settings)] >= ORDER[required];
}
