import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const schema = z.object({
  DISCORD_TOKEN: z.string().min(1, 'DISCORD_TOKEN is required'),
  DISCORD_CLIENT_ID: z.string().min(1, 'DISCORD_CLIENT_ID is required'),
  DISCORD_DEV_GUILD_ID: z.string().optional(),

  DATABASE_PATH: z.string().default('./data/shield.db'),

  PHISHING_LIST_URLS: z.string().default(''),
  PHISHING_REFRESH_CRON: z.string().default('0 */6 * * *'),

  BLACKLIST_BUS_GUILD_ID: z.string().optional(),
  BLACKLIST_BUS_CHANNEL_ID: z.string().optional(),
  BLACKLIST_SYNC_CRON: z.string().default('*/5 * * * *'),

  BACKUP_CRON: z.string().default('0 4 * * *'),
  BACKUP_KEEP_LAST: z.coerce.number().int().positive().default(7),

  TEMPBAN_CRON: z.string().default('*/1 * * * *'),
  CACHE_GC_CRON: z.string().default('*/5 * * * *'),

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
});

export type Env = z.infer<typeof schema>;

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env: Env = parsed.data;

export const phishingListUrls = env.PHISHING_LIST_URLS
  .split(',')
  .map((u) => u.trim())
  .filter((u) => u.length > 0);
