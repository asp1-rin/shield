import type { GuildMember } from 'discord.js';
import type { GuildSettings } from '../../db/repos/guildSettings.js';
import { logger } from '../../core/logger.js';

export interface NicknameRule {
  allowed_charset?: string;
  min_length?: number;
  max_length?: number;
  banned_patterns?: string[];
}

export function sanitizeNickname(input: string, rule: NicknameRule): string {
  let out = input;
  if (rule.allowed_charset) {
    const re = new RegExp(`[^${rule.allowed_charset}]`, 'gu');
    out = out.replace(re, '');
  }
  if (rule.max_length && out.length > rule.max_length) out = out.slice(0, rule.max_length);
  if (rule.min_length && out.length < rule.min_length) out = (out + 'user').slice(0, rule.min_length);
  if (rule.banned_patterns) {
    for (const p of rule.banned_patterns) {
      try {
        out = out.replace(new RegExp(p, 'gi'), '');
      } catch {
        // invalid regex stored — ignore
      }
    }
  }
  return out.trim() || 'user';
}

export async function enforceNickname(member: GuildMember, settings: GuildSettings): Promise<void> {
  if (!settings.nickname_rule_json) return;
  let rule: NicknameRule;
  try {
    rule = JSON.parse(settings.nickname_rule_json);
  } catch {
    return;
  }
  const current = member.displayName;
  const sanitized = sanitizeNickname(current, rule);
  if (sanitized === current) return;
  try {
    await member.setNickname(sanitized, 'Shield: nickname rule enforcement');
  } catch (err) {
    logger.warn({ err, memberId: member.id }, 'nickname enforcement failed (hierarchy?)');
  }
}
