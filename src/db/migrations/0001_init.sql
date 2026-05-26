CREATE TABLE IF NOT EXISTS guild_settings (
  guild_id TEXT PRIMARY KEY,
  helper_role_id TEXT,
  mod_role_id TEXT,
  admin_role_id TEXT,
  unverified_role_id TEXT,
  verified_role_id TEXT,
  autoroles_json TEXT NOT NULL DEFAULT '[]',
  welcome_channel_id TEXT,
  leave_channel_id TEXT,
  verify_channel_id TEXT,
  mod_channel_id TEXT,
  raid_channel_id TEXT,
  admin_channel_id TEXT,
  min_account_age_days INTEGER NOT NULL DEFAULT 7,
  mass_join_threshold INTEGER NOT NULL DEFAULT 8,
  mass_join_window_s INTEGER NOT NULL DEFAULT 30,
  mass_leave_threshold INTEGER NOT NULL DEFAULT 10,
  mass_leave_window_s INTEGER NOT NULL DEFAULT 60,
  message_rate_count INTEGER NOT NULL DEFAULT 5,
  message_rate_window_s INTEGER NOT NULL DEFAULT 5,
  duplicate_message_count INTEGER NOT NULL DEFAULT 3,
  duplicate_window_s INTEGER NOT NULL DEFAULT 20,
  caps_min_length INTEGER NOT NULL DEFAULT 10,
  caps_ratio REAL NOT NULL DEFAULT 0.7,
  mention_max_users INTEGER NOT NULL DEFAULT 4,
  warn_threshold_timeout INTEGER NOT NULL DEFAULT 3,
  warn_threshold_kick INTEGER NOT NULL DEFAULT 5,
  warn_threshold_ban INTEGER NOT NULL DEFAULT 7,
  warn_timeout_duration_ms INTEGER NOT NULL DEFAULT 3600000,
  invite_filter_enabled INTEGER NOT NULL DEFAULT 1,
  phishing_filter_enabled INTEGER NOT NULL DEFAULT 1,
  profanity_filter_enabled INTEGER NOT NULL DEFAULT 1,
  nickname_rule_json TEXT,
  welcome_on_verify INTEGER NOT NULL DEFAULT 1,
  raid_mode_until INTEGER NOT NULL DEFAULT 0,
  lang TEXT NOT NULL DEFAULT 'en',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS log_channels (
  guild_id TEXT NOT NULL,
  category TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  PRIMARY KEY (guild_id, category)
);

CREATE TABLE IF NOT EXISTS warns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  mod_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_warns_guild_user ON warns(guild_id, user_id);

CREATE TABLE IF NOT EXISTS modlogs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  mod_id TEXT NOT NULL,
  action TEXT NOT NULL,
  reason TEXT NOT NULL,
  duration_ms INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_modlogs_guild_user ON modlogs(guild_id, user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS tempbans (
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  reason TEXT NOT NULL,
  PRIMARY KEY (guild_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_tempbans_expires ON tempbans(expires_at);

CREATE TABLE IF NOT EXISTS mod_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  author_id TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_mod_notes_guild_user ON mod_notes(guild_id, user_id);

CREATE TABLE IF NOT EXISTS blacklist (
  user_id TEXT NOT NULL,
  source_guild_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  severity TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, source_guild_id)
);

CREATE TABLE IF NOT EXISTS blacklist_subscriptions (
  guild_id TEXT PRIMARY KEY,
  bus_channel_id TEXT NOT NULL,
  last_message_id TEXT,
  share_outbound INTEGER NOT NULL DEFAULT 1,
  trusted_sources_json TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS verification_pending (
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  token TEXT NOT NULL,
  answer TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS filter_words (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  pattern TEXT NOT NULL,
  match_type TEXT NOT NULL DEFAULT 'substring'
);
CREATE INDEX IF NOT EXISTS idx_filter_words_guild ON filter_words(guild_id);

CREATE TABLE IF NOT EXISTS invite_whitelist (
  guild_id TEXT NOT NULL,
  invite TEXT NOT NULL,
  PRIMARY KEY (guild_id, invite)
);

CREATE TABLE IF NOT EXISTS phishing_domains (
  domain TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  fetched_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS backups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  kind TEXT NOT NULL,
  payload_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_backups_guild ON backups(guild_id, created_at DESC);

CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  opened_at INTEGER NOT NULL,
  closed_at INTEGER
);

CREATE TABLE IF NOT EXISTS bot_whitelist (
  guild_id TEXT NOT NULL,
  bot_user_id TEXT NOT NULL,
  PRIMARY KEY (guild_id, bot_user_id)
);

CREATE TABLE IF NOT EXISTS suspicious_flags (
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  reasons_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (guild_id, user_id)
);
