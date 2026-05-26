import type { ClientEvents } from 'discord.js';

export interface EventHandler<E extends keyof ClientEvents> {
  name: E;
  once?: boolean;
  execute(...args: ClientEvents[E]): Promise<void> | void;
}

export function defineEvent<E extends keyof ClientEvents>(handler: EventHandler<E>): EventHandler<E> {
  return handler;
}
