import type { Message } from 'discord.js';

export function isMassMention(message: Message, maxUsers: number): boolean {
  if (message.mentions.everyone) return true;
  const distinctUsers = new Set<string>();
  message.mentions.users.forEach((u) => distinctUsers.add(u.id));
  if (distinctUsers.size > maxUsers) return true;
  if (message.mentions.roles.size > Math.max(2, maxUsers / 2)) return true;
  return false;
}
