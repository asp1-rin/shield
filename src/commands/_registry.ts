import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Command } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

let cached: Map<string, Command> | null = null;

export async function loadCommands(): Promise<Map<string, Command>> {
  if (cached) return cached;
  const map = new Map<string, Command>();
  const files = readdirSync(__dirname).filter(
    (f) => (f.endsWith('.js') || f.endsWith('.ts')) && !f.startsWith('_') && f !== 'types.js' && f !== 'types.ts',
  );
  for (const file of files) {
    const path = pathToFileURL(join(__dirname, file)).href;
    const mod = await import(path);
    const cmd: Command | undefined = mod.default;
    if (!cmd || !cmd.data || !cmd.execute) continue;
    map.set(cmd.data.name, cmd);
  }
  cached = map;
  return map;
}
