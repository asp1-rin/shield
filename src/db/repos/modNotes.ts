import { db } from '../client.js';

export interface ModNote {
  id: number;
  guild_id: string;
  user_id: string;
  author_id: string;
  note: string;
  created_at: number;
}

export function addNote(guildId: string, userId: string, authorId: string, note: string): number {
  const result = db()
    .prepare(
      'INSERT INTO mod_notes (guild_id, user_id, author_id, note, created_at) VALUES (?, ?, ?, ?, ?)',
    )
    .run(guildId, userId, authorId, note, Date.now());
  return Number(result.lastInsertRowid);
}

export function listNotes(guildId: string, userId: string): ModNote[] {
  return db()
    .prepare('SELECT * FROM mod_notes WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC')
    .all(guildId, userId) as ModNote[];
}

export function removeNote(guildId: string, id: number): number {
  const result = db().prepare('DELETE FROM mod_notes WHERE guild_id = ? AND id = ?').run(guildId, id);
  return result.changes;
}
