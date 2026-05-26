import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './client.js';
const __dirname = dirname(fileURLToPath(import.meta.url));
export function runMigrations() {
    const handle = db();
    handle.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id TEXT PRIMARY KEY,
      applied_at INTEGER NOT NULL
    );
  `);
    const dir = join(__dirname, 'migrations');
    const files = readdirSync(dir)
        .filter((f) => f.endsWith('.sql'))
        .sort();
    const isApplied = handle.prepare('SELECT 1 FROM migrations WHERE id = ?');
    const markApplied = handle.prepare('INSERT INTO migrations (id, applied_at) VALUES (?, ?)');
    for (const file of files) {
        const already = isApplied.get(file);
        if (already)
            continue;
        const sql = readFileSync(join(dir, file), 'utf8');
        const tx = handle.transaction(() => {
            handle.exec(sql);
            markApplied.run(file, Date.now());
        });
        tx();
        console.log(`[migrate] applied ${file}`);
    }
}
if (import.meta.url === `file://${process.argv[1]}`) {
    runMigrations();
    console.log('[migrate] done');
}
