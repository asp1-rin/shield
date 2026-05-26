import type { Client } from 'discord.js';
import { logger } from './logger.js';

type Cleanup = () => void | Promise<void>;
const cleanups: Cleanup[] = [];

export function onShutdown(fn: Cleanup): void {
  cleanups.push(fn);
}

let shuttingDown = false;

export function installShutdownHandlers(client: Client): void {
  const handle = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'shutting down');

    const timeout = setTimeout(() => {
      logger.error('shutdown timed out — forcing exit');
      process.exit(1);
    }, 10_000);
    timeout.unref();

    for (const fn of cleanups.reverse()) {
      try {
        await fn();
      } catch (err) {
        logger.error({ err }, 'cleanup failed');
      }
    }
    try {
      client.destroy();
    } catch (err) {
      logger.error({ err }, 'client.destroy failed');
    }
    process.exit(0);
  };

  process.on('SIGINT', () => void handle('SIGINT'));
  process.on('SIGTERM', () => void handle('SIGTERM'));
  process.on('uncaughtException', (err) => logger.error({ err }, 'uncaughtException'));
  process.on('unhandledRejection', (err) => logger.error({ err }, 'unhandledRejection'));
}

export function isShuttingDown(): boolean {
  return shuttingDown;
}
