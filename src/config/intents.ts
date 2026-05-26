import { GatewayIntentBits, Partials } from 'discord.js';

export const intents: GatewayIntentBits[] = [
  GatewayIntentBits.Guilds,
  GatewayIntentBits.GuildMembers,
  GatewayIntentBits.GuildModeration,
  GatewayIntentBits.GuildMessages,
  GatewayIntentBits.MessageContent,
  GatewayIntentBits.GuildVoiceStates,
  GatewayIntentBits.GuildPresences,
  GatewayIntentBits.GuildWebhooks,
  GatewayIntentBits.GuildInvites,
  GatewayIntentBits.DirectMessages,
];

export const partials: Partials[] = [
  Partials.Message,
  Partials.Channel,
  Partials.GuildMember,
  Partials.User,
];
