import { db } from '../client.js';

export interface Ticket {
  id: number;
  guild_id: string;
  user_id: string;
  channel_id: string;
  status: 'open' | 'closed';
  opened_at: number;
  closed_at: number | null;
}

export function createTicket(guildId: string, userId: string, channelId: string): number {
  const result = db()
    .prepare(
      `INSERT INTO tickets (guild_id, user_id, channel_id, status, opened_at) VALUES (?, ?, ?, 'open', ?)`,
    )
    .run(guildId, userId, channelId, Date.now());
  return Number(result.lastInsertRowid);
}

export function closeTicket(guildId: string, channelId: string): void {
  db()
    .prepare(
      `UPDATE tickets SET status = 'closed', closed_at = ? WHERE guild_id = ? AND channel_id = ?`,
    )
    .run(Date.now(), guildId, channelId);
}

export function findOpenTicket(guildId: string, userId: string): Ticket | null {
  return (
    (db()
      .prepare(`SELECT * FROM tickets WHERE guild_id = ? AND user_id = ? AND status = 'open'`)
      .get(guildId, userId) as Ticket | undefined) ?? null
  );
}

export function findTicketByChannel(guildId: string, channelId: string): Ticket | null {
  return (
    (db()
      .prepare('SELECT * FROM tickets WHERE guild_id = ? AND channel_id = ?')
      .get(guildId, channelId) as Ticket | undefined) ?? null
  );
}
