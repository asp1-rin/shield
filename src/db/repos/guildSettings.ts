import { db } from '../client.js';
import { DEFAULT_SETTINGS } from '../../config/constants.js';

export interface GuildSettings {
  guild_id: string;
  helper_role_id: string | null;
  mod_role_id: string | null;
  admin_role_id: string | null;
  unverified_role_id: string | null;
  verified_role_id: string | null;
  autoroles_json: string;
  welcome_channel_id: string | null;
  leave_channel_id: string | null;
  verify_channel_id: string | null;
  mod_channel_id: string | null;
  raid_channel_id: string | null;
  admin_channel_id: string | null;
  min_account_age_days: number;
  mass_join_threshold: number;
  mass_join_window_s: number;
  mass_leave_threshold: number;
  mass_leave_window_s: number;
  message_rate_count: number;
  message_rate_window_s: number;
  duplicate_message_count: number;
  duplicate_window_s: number;
  caps_min_length: number;
  caps_ratio: number;
  mention_max_users: number;
  warn_threshold_timeout: number;
  warn_threshold_kick: number;
  warn_threshold_ban: number;
  warn_timeout_duration_ms: number;
  invite_filter_enabled: number;
  phishing_filter_enabled: number;
  profanity_filter_enabled: number;
  nickname_rule_json: string | null;
  welcome_on_verify: number;
  raid_mode_until: number;
  lang: string;
  created_at: number;
  updated_at: number;
}

const cache = new Map<string, { value: GuildSettings; expires: number }>();
const TTL = 60_000;

export function ensureGuildSettings(guildId: string): GuildSettings {
  const now = Date.now();
  const existing = db()
    .prepare('SELECT * FROM guild_settings WHERE guild_id = ?')
    .get(guildId) as GuildSettings | undefined;
  if (existing) return existing;

  db()
    .prepare(
      `INSERT INTO guild_settings (
         guild_id, min_account_age_days, mass_join_threshold, mass_join_window_s,
         mass_leave_threshold, mass_leave_window_s, message_rate_count, message_rate_window_s,
         duplicate_message_count, duplicate_window_s, caps_min_length, caps_ratio,
         mention_max_users, warn_threshold_timeout, warn_threshold_kick, warn_threshold_ban,
         warn_timeout_duration_ms, welcome_on_verify, created_at, updated_at
       ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      guildId,
      DEFAULT_SETTINGS.min_account_age_days,
      DEFAULT_SETTINGS.mass_join_threshold,
      DEFAULT_SETTINGS.mass_join_window_s,
      DEFAULT_SETTINGS.mass_leave_threshold,
      DEFAULT_SETTINGS.mass_leave_window_s,
      DEFAULT_SETTINGS.message_rate_count,
      DEFAULT_SETTINGS.message_rate_window_s,
      DEFAULT_SETTINGS.duplicate_message_count,
      DEFAULT_SETTINGS.duplicate_window_s,
      DEFAULT_SETTINGS.caps_min_length,
      DEFAULT_SETTINGS.caps_ratio,
      DEFAULT_SETTINGS.mention_max_users,
      DEFAULT_SETTINGS.warn_threshold_timeout,
      DEFAULT_SETTINGS.warn_threshold_kick,
      DEFAULT_SETTINGS.warn_threshold_ban,
      DEFAULT_SETTINGS.warn_timeout_duration_ms,
      DEFAULT_SETTINGS.welcome_on_verify ? 1 : 0,
      now,
      now,
    );
  return db()
    .prepare('SELECT * FROM guild_settings WHERE guild_id = ?')
    .get(guildId) as GuildSettings;
}

export function getGuildSettings(guildId: string): GuildSettings {
  const cached = cache.get(guildId);
  if (cached && cached.expires > Date.now()) return cached.value;
  const value = ensureGuildSettings(guildId);
  cache.set(guildId, { value, expires: Date.now() + TTL });
  return value;
}

export function updateGuildSetting<K extends keyof GuildSettings>(
  guildId: string,
  key: K,
  value: GuildSettings[K],
): void {
  ensureGuildSettings(guildId);
  db()
    .prepare(`UPDATE guild_settings SET ${String(key)} = ?, updated_at = ? WHERE guild_id = ?`)
    .run(value as unknown as string | number | null, Date.now(), guildId);
  cache.delete(guildId);
}

export function invalidateSettingsCache(guildId?: string): void {
  if (guildId) cache.delete(guildId);
  else cache.clear();
}
