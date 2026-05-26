import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { env } from './config/env.js';
import { createClient } from './bot.js';
import { runMigrations } from './db/migrate.js';
import { closeDb } from './db/client.js';
import { logger } from './core/logger.js';
import { installShutdownHandlers, onShutdown } from './core/shutdown.js';
import { startScheduler } from './scheduler/index.js';
import { refreshPhishingLists } from './features/filter/phishingFetcher.js';
import type { EventHandler } from './events/types.js';
import type { ClientEvents } from 'discord.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function loadEvents() {
  const dir = join(__dirname, 'events');
  const files = readdirSync(dir).filter(
    (f) => (f.endsWith('.js') || f.endsWith('.ts')) && f !== 'types.js' && f !== 'types.ts',
  );
  const handlers: EventHandler<keyof ClientEvents>[] = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(join(dir, file)).href);
    const handler = mod.default as EventHandler<keyof ClientEvents> | undefined;
    if (handler?.name && typeof handler.execute === 'function') {
      handlers.push(handler);
    }
  }
  return handlers;
}

async function main() {
  runMigrations();

  const client = createClient();
  installShutdownHandlers(client);
  onShutdown(() => closeDb());

  const events = await loadEvents();
  for (const h of events) {
    if (h.once) {
      client.once(h.name, (...args) => Promise.resolve(h.execute(...(args as never))).catch((err) => logger.error({ err, event: h.name }, 'event handler failed')));
    } else {
      client.on(h.name, (...args) => Promise.resolve(h.execute(...(args as never))).catch((err) => logger.error({ err, event: h.name }, 'event handler failed')));
    }
  }

  await client.login(env.DISCORD_TOKEN);
  startScheduler(client);
  refreshPhishingLists().catch((err) => logger.warn({ err }, 'initial phishing fetch failed'));
}

main().catch((err) => {
  logger.fatal({ err }, 'fatal startup error');
  process.exit(1);
});
