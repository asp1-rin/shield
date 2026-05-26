import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { onMemberUpdate } from '../features/adminProtection/dangerousPerms.js';
import { enforceNickname } from '../features/verification/nicknameRules.js';
import { getGuildSettings } from '../db/repos/guildSettings.js';
import { logger } from '../core/logger.js';
export default defineEvent({
    name: Events.GuildMemberUpdate,
    async execute(before, after) {
        try {
            if (!before.partial) {
                await onMemberUpdate(after.client, before, after);
            }
            if (before.displayName !== after.displayName) {
                const settings = getGuildSettings(after.guild.id);
                await enforceNickname(after, settings);
            }
        }
        catch (err) {
            logger.error({ err }, 'guildMemberUpdate failed');
        }
    },
});
