import { db } from '../client.js';

export interface BlacklistSubscription {
  guild_id: string;
  bus_channel_id: string;
  last_message_id: string | null;
  share_outbound: number;
  trusted_sources_json: string;
  created_at: number;
}

export function setSubscription(guildId: string, busChannelId: string): void {
  db()
    .prepare(
      `INSERT INTO blacklist_subscriptions (guild_id, bus_channel_id, share_outbound, trusted_sources_json, created_at)
       VALUES (?, ?, 1, '[]', ?)
       ON CONFLICT(guild_id) DO UPDATE SET bus_channel_id = excluded.bus_channel_id`,
    )
    .run(guildId, busChannelId, Date.now());
}

export function getSubscription(guildId: string): BlacklistSubscription | null {
  return (
    (db()
      .prepare('SELECT * FROM blacklist_subscriptions WHERE guild_id = ?')
      .get(guildId) as BlacklistSubscription | undefined) ?? null
  );
}

export function listSubscriptions(): BlacklistSubscription[] {
  return db()
    .prepare('SELECT * FROM blacklist_subscriptions')
    .all() as BlacklistSubscription[];
}

export function setLastMessageId(guildId: string, messageId: string): void {
  db().prepare('UPDATE blacklist_subscriptions SET last_message_id = ? WHERE guild_id = ?').run(messageId, guildId);
}

export function trustSource(guildId: string, sourceGuildId: string): void {
  const sub = getSubscription(guildId);
  if (!sub) return;
  const trusted: string[] = JSON.parse(sub.trusted_sources_json);
  if (!trusted.includes(sourceGuildId)) {
    trusted.push(sourceGuildId);
    db()
      .prepare('UPDATE blacklist_subscriptions SET trusted_sources_json = ? WHERE guild_id = ?')
      .run(JSON.stringify(trusted), guildId);
  }
}

export function untrustSource(guildId: string, sourceGuildId: string): void {
  const sub = getSubscription(guildId);
  if (!sub) return;
  const trusted: string[] = JSON.parse(sub.trusted_sources_json);
  const next = trusted.filter((s) => s !== sourceGuildId);
  db()
    .prepare('UPDATE blacklist_subscriptions SET trusted_sources_json = ? WHERE guild_id = ?')
    .run(JSON.stringify(next), guildId);
}

export function isTrusted(sub: BlacklistSubscription, sourceGuildId: string): boolean {
  const trusted: string[] = JSON.parse(sub.trusted_sources_json);
  return trusted.includes(sourceGuildId);
}
