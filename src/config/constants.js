import { PermissionFlagsBits } from 'discord.js';
export const COLORS = {
    primary: 0x5865f2,
    success: 0x57f287,
    warning: 0xfee75c,
    danger: 0xed4245,
    info: 0x5865f2,
    muted: 0x99aab5,
};
export const EMBED_FOOTER = 'Shield Security';
export const DEFAULT_SETTINGS = {
    min_account_age_days: 7,
    mass_join_threshold: 8,
    mass_join_window_s: 30,
    mass_leave_threshold: 10,
    mass_leave_window_s: 60,
    message_rate_count: 5,
    message_rate_window_s: 5,
    duplicate_message_count: 3,
    duplicate_window_s: 20,
    caps_min_length: 10,
    caps_ratio: 0.7,
    mention_max_users: 4,
    warn_threshold_timeout: 3,
    warn_threshold_kick: 5,
    warn_threshold_ban: 7,
    warn_timeout_duration_ms: 60 * 60 * 1000,
    verify_token_ttl_ms: 15 * 60 * 1000,
    raid_mode_duration_ms: 10 * 60 * 1000,
    welcome_on_verify: true,
};
export const DANGEROUS_PERMISSIONS = [
    PermissionFlagsBits.Administrator,
    PermissionFlagsBits.ManageGuild,
    PermissionFlagsBits.ManageRoles,
    PermissionFlagsBits.ManageChannels,
    PermissionFlagsBits.ManageWebhooks,
    PermissionFlagsBits.MentionEveryone,
    PermissionFlagsBits.BanMembers,
    PermissionFlagsBits.KickMembers,
];
export const INVITE_REGEX = /(discord\.(?:gg|com\/invite|me)|discordapp\.com\/invite)\/([\w-]+)/gi;
export const URL_REGEX = /https?:\/\/([^\s/]+)/gi;
