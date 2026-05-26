import { db } from '../client.js';

export type LogCategory = 'member' | 'message' | 'role' | 'channel' | 'voice' | 'mod' | 'raid' | 'admin';

export function setLogChannel(guildId: string, category: LogCategory, channelId: string): void {
  db()
    .prepare(
      `INSERT INTO log_channels (guild_id, category, channel_id) VALUES (?, ?, ?)
       ON CONFLICT(guild_id, category) DO UPDATE SET channel_id = excluded.channel_id`,
    )
    .run(guildId, category, channelId);
}

export function getLogChannel(guildId: string, category: LogCategory): string | null {
  const row = db()
    .prepare('SELECT channel_id FROM log_channels WHERE guild_id = ? AND category = ?')
    .get(guildId, category) as { channel_id: string } | undefined;
  return row?.channel_id ?? null;
}

export function listLogChannels(guildId: string): Record<string, string> {
  const rows = db()
    .prepare('SELECT category, channel_id FROM log_channels WHERE guild_id = ?')
    .all(guildId) as Array<{ category: string; channel_id: string }>;
  return Object.fromEntries(rows.map((r) => [r.category, r.channel_id]));
}

export function removeLogChannel(guildId: string, category: LogCategory): void {
  db().prepare('DELETE FROM log_channels WHERE guild_id = ? AND category = ?').run(guildId, category);
}
