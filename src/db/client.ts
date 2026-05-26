import Database from 'better-sqlite3';
import { dirname } from 'node:path';
import { mkdirSync } from 'node:fs';
import { env } from '../config/env.js';

let _db: Database.Database | null = null;

export function db(): Database.Database {
  if (_db) return _db;
  mkdirSync(dirname(env.DATABASE_PATH), { recursive: true });
  const handle = new Database(env.DATABASE_PATH);
  handle.pragma('journal_mode = WAL');
  handle.pragma('synchronous = NORMAL');
  handle.pragma('foreign_keys = ON');
  _db = handle;
  return handle;
}

export function closeDb(): void {
  if (_db) {
    _db.close();
    _db = null;
  }
}
