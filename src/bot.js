import { Client } from 'discord.js';
import { intents, partials } from './config/intents.js';
export function createClient() {
    return new Client({
        intents,
        partials,
        sweepers: {
            messages: { interval: 1800, lifetime: 1800 },
        },
    });
}
