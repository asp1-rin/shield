import { Events, PermissionFlagsBits } from 'discord.js';
import { defineEvent } from './types.js';
import { getGuildSettings } from '../db/repos/guildSettings.js';
import { consume } from '../features/antispam/rateLimit.js';
import { recordAndCheck } from '../features/antispam/duplicate.js';
import { isMassMention } from '../features/antispam/mentions.js';
import { isCapsFlood, isEmojiFlood } from '../features/antispam/capsEmoji.js';
import { detectDisallowedInvite } from '../features/filter/invite.js';
import { isPhishingLink } from '../features/filter/phishing.js';
import { matchProfanity } from '../features/filter/profanity.js';
import { recordAndAnnounce } from '../features/punishment/modlog.js';
import { logger } from '../core/logger.js';
import { bump } from '../features/stats/counters.js';
import { t } from '../core/i18n.js';
export default defineEvent({
    name: Events.MessageCreate,
    async execute(message) {
        if (!message.inGuild() || message.author.bot || message.system)
            return;
        if (message.member?.permissions.has(PermissionFlagsBits.ManageMessages))
            return;
        bump('messages_processed');
        const guildId = message.guildId;
        const userId = message.author.id;
        try {
            const settings = getGuildSettings(guildId);
            const content = message.content ?? '';
            if (settings.invite_filter_enabled && detectDisallowedInvite(guildId, content)) {
                await safeDelete(message);
                await safeWarn(message, t('filter.invite_blocked'));
                bump('invites_blocked');
                return;
            }
            if (settings.phishing_filter_enabled) {
                const phish = isPhishingLink(content);
                if (phish.matched) {
                    await safeDelete(message);
                    await message.member?.timeout(10 * 60 * 1000, `Shield: phishing link (${phish.domain})`).catch(() => null);
                    await recordAndAnnounce({
                        client: message.client,
                        guildId,
                        userId,
                        modId: message.client.user.id,
                        action: 'timeout',
                        reason: `Phishing link: ${phish.domain}`,
                        durationMs: 10 * 60 * 1000,
                    });
                    bump('phishing_blocked');
                    return;
                }
            }
            if (settings.profanity_filter_enabled) {
                const matched = matchProfanity(guildId, content);
                if (matched) {
                    await safeDelete(message);
                    await safeWarn(message, t('filter.word_blocked'));
                    bump('words_filtered');
                    return;
                }
            }
            if (isMassMention(message, settings.mention_max_users)) {
                await safeDelete(message);
                await message.member?.timeout(5 * 60 * 1000, 'Shield: mass mention').catch(() => null);
                await recordAndAnnounce({
                    client: message.client,
                    guildId,
                    userId,
                    modId: message.client.user.id,
                    action: 'timeout',
                    reason: 'Mass mention',
                    durationMs: 5 * 60 * 1000,
                });
                bump('spam_actions');
                return;
            }
            if (isCapsFlood(content, settings.caps_min_length, settings.caps_ratio) ||
                isEmojiFlood(content)) {
                await safeDelete(message);
                await safeWarn(message, t('spam.caps'));
                bump('spam_actions');
                return;
            }
            if (consume(guildId, userId, settings.message_rate_count, settings.message_rate_window_s)) {
                await message.member?.timeout(5 * 60 * 1000, 'Shield: rate limit').catch(() => null);
                await recordAndAnnounce({
                    client: message.client,
                    guildId,
                    userId,
                    modId: message.client.user.id,
                    action: 'timeout',
                    reason: 'Rate limit exceeded',
                    durationMs: 5 * 60 * 1000,
                });
                bump('spam_actions');
                return;
            }
            if (recordAndCheck(guildId, userId, message.channelId, content, settings.duplicate_message_count, settings.duplicate_window_s)) {
                await safeDelete(message);
                await message.member?.timeout(5 * 60 * 1000, 'Shield: duplicate spam').catch(() => null);
                await recordAndAnnounce({
                    client: message.client,
                    guildId,
                    userId,
                    modId: message.client.user.id,
                    action: 'timeout',
                    reason: 'Duplicate message spam',
                    durationMs: 5 * 60 * 1000,
                });
                bump('spam_actions');
                return;
            }
        }
        catch (err) {
            logger.error({ err }, 'messageCreate handler failed');
        }
    },
});
async function safeDelete(message) {
    try {
        await message.delete();
    }
    catch {
        /* ignore */
    }
}
async function safeWarn(message, text) {
    const channel = message.channel;
    if (!('send' in channel) || typeof channel.send !== 'function')
        return;
    try {
        const reply = await channel.send({ content: `<@${message.author.id}> ${text}` });
        setTimeout(() => reply.delete().catch(() => null), 8000);
    }
    catch {
        /* ignore */
    }
}
