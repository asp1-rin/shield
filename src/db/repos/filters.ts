import { db } from '../client.js';

export type MatchType = 'substring' | 'word' | 'regex';

export interface FilterWord {
  id: number;
  guild_id: string;
  pattern: string;
  match_type: MatchType;
}

export function addFilterWord(guildId: string, pattern: string, matchType: MatchType = 'substring'): number {
  const result = db()
    .prepare('INSERT INTO filter_words (guild_id, pattern, match_type) VALUES (?, ?, ?)')
    .run(guildId, pattern, matchType);
  return Number(result.lastInsertRowid);
}

export function removeFilterWord(guildId: string, id: number): number {
  return db().prepare('DELETE FROM filter_words WHERE guild_id = ? AND id = ?').run(guildId, id).changes;
}

export function listFilterWords(guildId: string): FilterWord[] {
  return db()
    .prepare('SELECT * FROM filter_words WHERE guild_id = ?')
    .all(guildId) as FilterWord[];
}

export function addInviteWhitelist(guildId: string, invite: string): void {
  db()
    .prepare(
      `INSERT INTO invite_whitelist (guild_id, invite) VALUES (?, ?) ON CONFLICT DO NOTHING`,
    )
    .run(guildId, invite);
}

export function removeInviteWhitelist(guildId: string, invite: string): number {
  return db().prepare('DELETE FROM invite_whitelist WHERE guild_id = ? AND invite = ?').run(guildId, invite).changes;
}

export function listInviteWhitelist(guildId: string): string[] {
  return (
    db()
      .prepare('SELECT invite FROM invite_whitelist WHERE guild_id = ?')
      .all(guildId) as Array<{ invite: string }>
  ).map((r) => r.invite);
}
