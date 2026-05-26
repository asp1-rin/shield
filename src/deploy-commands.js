import { REST, Routes } from 'discord.js';
import { env } from './config/env.js';
import { loadCommands } from './commands/_registry.js';
import { logger } from './core/logger.js';
async function main() {
    const commands = await loadCommands();
    const body = [...commands.values()].map((c) => c.data.toJSON());
    const rest = new REST({ version: '10' }).setToken(env.DISCORD_TOKEN);
    if (env.DISCORD_DEV_GUILD_ID) {
        await rest.put(Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_DEV_GUILD_ID), { body });
        logger.info({ count: body.length, guild: env.DISCORD_DEV_GUILD_ID }, 'deployed guild commands');
    }
    else {
        await rest.put(Routes.applicationCommands(env.DISCORD_CLIENT_ID), { body });
        logger.info({ count: body.length }, 'deployed global commands');
    }
}
main().catch((err) => {
    logger.fatal({ err }, 'deploy failed');
    process.exit(1);
});
