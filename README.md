# Shield — Discord Security Bot

Discord server security bot inspired by 솔이봇. Anti-raid, verification gating, anti-spam, content filtering, escalating punishments, audit logging, admin protection, mod tools, cross-server blacklist, auto-backup, tickets, /stats — all driven by slash commands. Designed to run as a single process on 위어드호스트 basic plan (no exposed ports, no paid services).

## Stack

- Node.js 20+ / TypeScript / discord.js v14
- SQLite (better-sqlite3) on persistent disk
- node-cron schedules in-process
- English messages (`src/locales/en.json`, i18n-ready)

## Quick start

```bash
cp .env.example .env       # fill DISCORD_TOKEN, DISCORD_CLIENT_ID
npm ci
npm run build
npm run migrate
npm run deploy:commands    # one-shot, when commands change
npm start
```

### Discord Developer Portal

Enable these three Privileged Gateway Intents on your application:

- Presence Intent
- Server Members Intent
- Message Content Intent

### Invite URL permissions

Generate an invite URL with scopes `bot applications.commands`. Required permissions:

`Manage Roles, Manage Channels, Kick Members, Ban Members, Moderate Members, Manage Messages, Manage Webhooks, View Audit Log, Read Message History, Send Messages, Embed Links, Attach Files`

### First-time guild setup

In the target guild, an Administrator runs:

```
/setup verified_role:@Member unverified_role:@Unverified mod_role:@Mod admin_role:@Admin
       verify_channel:#verify welcome_channel:#welcome
       mod_log_channel:#mod-log raid_log_channel:#raid-alerts admin_log_channel:#admin-log
```

Then `/logging set` to fine-tune log channels per category, and `/filter`, `/config set` as needed.

## Cross-server blacklist (optional)

A dedicated Discord channel acts as the "bus":

```
/blacklist subscribe channel:#blacklist-bus
/blacklist trust guild_id:<source-guild-id>      # to apply ban severity automatically
```

Ban severity from untrusted sources is downgraded to "flag" automatically.

## Commands (summary)

| Category | Commands |
|---|---|
| Setup | `/setup`, `/config get·set`, `/logging set·unset·list`, `/help` |
| Verify & filters | `/verify`, `/filter word·invite·phishing-refresh`, `/blacklist add·remove·check·subscribe·trust·untrust·sync·export` |
| Punishment | `/warn`, `/timeout`, `/kick`, `/ban` (incl. tempban), `/unban`, `/modlogs` |
| Mod tools | `/note add·list·remove`, `/report`, `/purge`, `/userinfo`, `/lockdown`, `/unlockdown` |
| Ops | `/backup create·list·get`, `/ticket panel·close`, `/stats` |

## 위어드호스트 deployment notes

- Set the start command to `npm start`. Build runs once on deploy.
- Ensure persistent disk is mounted; point `DATABASE_PATH` at it (default `./data/shield.db`).
- No HTTP port is exposed.
- The bot must have a role positioned **above** any role it must edit. If the bot's role is too low at startup, a warning is logged.

## Caveats

- Channel/role auto-restore is best-effort; permission overwrites may differ after restore.
- Audit-log lookups for the "actor" are eventually consistent and may miss the actor in rare races.
- `/purge` works only on messages younger than 14 days (Discord API limitation).
- Phishing list is refreshed every 6 hours from free public sources; brand-new domains may take time to land.
- The DM scam channel is purely informational — the bot cannot read users' DMs with other people.

## Layout

```
src/
  index.ts, bot.ts, deploy-commands.ts
  config/   env, intents, constants
  core/     logger, permissions, i18n, embeds, cache, time, shutdown, errors
  db/       client, migrate, migrations/, repos/
  events/   one file per Gateway event
  commands/ one file per slash command
  interactions/  button + modal handlers
  features/ antiraid, verification, antispam, filter, punishment,
            logging, adminProtection, tickets, backup, blacklist, stats
  scheduler/index.ts
  locales/en.json
data/   shield.db (gitignored, persistent disk)
```
