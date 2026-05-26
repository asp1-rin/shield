import { TextChannel } from 'discord.js';
import { getGuildSettings } from '../../db/repos/guildSettings.js';
import { isBotWhitelisted } from '../../db/repos/botWhitelist.js';
import { quarantineBot } from '../adminProtection/botQuarantine.js';
import { pushJoin } from '../antiraid/joinWindow.js';
import { raiseVerification } from '../antiraid/verificationLevel.js';
import { recordAndCheckDuplicate } from '../antiraid/duplicateProfile.js';
import { findBlacklist } from '../../db/repos/blacklist.js';
import { getSubscription, isTrusted } from '../../db/repos/blacklistSubscriptions.js';
import { setFlag } from '../../db/repos/suspiciousFlags.js';
import { applyGate } from './gate.js';
import { sendLog } from '../logging/dispatcher.js';
import { warnEmbed, infoEmbed } from '../../core/embeds.js';
import { t } from '../../core/i18n.js';
import { logger } from '../../core/logger.js';
import { bump } from '../stats/counters.js';
import { DEFAULT_SETTINGS } from '../../config/constants.js';
import { discordTimestamp } from '../../core/time.js';
export async function onMemberJoin(client, member) {
    bump('joins');
    if (member.user.bot) {
        if (!isBotWhitelisted(member.guild.id, member.id)) {
            await quarantineBot(client, member);
        }
        return;
    }
    const settings = getGuildSettings(member.guild.id);
    const joinCount = pushJoin(member.guild.id, settings.mass_join_window_s);
    if (joinCount >= settings.mass_join_threshold) {
        await raiseVerification(member.guild);
        settings.raid_mode_until = Date.now() + DEFAULT_SETTINGS.raid_mode_duration_ms;
        const embed = warnEmbed(t('raid.detected'))
            .addFields({ name: 'Joins', value: `${joinCount} in ${settings.mass_join_window_s}s`, inline: true });
        await sendLog(client, member.guild.id, 'raid', embed);
        bump('raid_alerts');
    }
    const ageMs = Date.now() - member.user.createdTimestamp;
    const minAgeMs = settings.min_account_age_days * 86400000;
    if (settings.min_account_age_days > 0 && ageMs < minAgeMs) {
        try {
            await member.kick(`Shield: account too young (min ${settings.min_account_age_days} days)`);
            const embed = warnEmbed('Auto-kick: account too young')
                .addFields({ name: 'User', value: `<@${member.id}>`, inline: true }, { name: 'Account created', value: discordTimestamp(member.user.createdTimestamp), inline: true });
            await sendLog(client, member.guild.id, 'mod', embed);
        }
        catch (err) {
            logger.warn({ err, memberId: member.id }, 'kick young account failed');
        }
        return;
    }
    const dup = recordAndCheckDuplicate(member);
    const flagReasons = [];
    if (!member.user.avatar)
        flagReasons.push('no avatar');
    if (ageMs < 30 * 86400000)
        flagReasons.push('young account');
    if (/^(?:user|discord)?\d{4,}$/i.test(member.user.username))
        flagReasons.push('default-name pattern');
    if (dup.duplicate)
        flagReasons.push(`duplicate of <@${dup.matchedUserId}>`);
    if (flagReasons.length > 0) {
        setFlag(member.guild.id, member.id, flagReasons);
        const embed = infoEmbed('Suspicious account flagged')
            .addFields({ name: 'User', value: `<@${member.id}>`, inline: true }, { name: 'Reasons', value: flagReasons.join(', ') });
        await sendLog(client, member.guild.id, 'raid', embed);
    }
    const entries = findBlacklist(member.id);
    if (entries.length > 0) {
        const sub = getSubscription(member.guild.id);
        const banEntry = entries.find((e) => e.severity === 'ban' &&
            (e.source_guild_id === member.guild.id || (sub && isTrusted(sub, e.source_guild_id))));
        if (banEntry) {
            try {
                await member.ban({ reason: `Shield blacklist: ${banEntry.reason}` });
                const embed = warnEmbed(t('blacklist.match_ban'))
                    .addFields({ name: 'User', value: `<@${member.id}>`, inline: true }, { name: 'Source', value: banEntry.source_guild_id, inline: true }, { name: 'Reason', value: banEntry.reason });
                await sendLog(client, member.guild.id, 'mod', embed);
            }
            catch (err) {
                logger.warn({ err }, 'blacklist auto-ban failed');
            }
            return;
        }
        setFlag(member.guild.id, member.id, ['blacklist match (flag severity)']);
        const embed = infoEmbed(t('blacklist.match_flag'))
            .addFields({ name: 'User', value: `<@${member.id}>`, inline: true });
        await sendLog(client, member.guild.id, 'raid', embed);
    }
    if (settings.unverified_role_id && settings.verify_channel_id) {
        await applyGate(member);
    }
    else {
        if (settings.verified_role_id) {
            try {
                await member.roles.add(settings.verified_role_id, 'Shield: autorole (no gate)');
            }
            catch {
                /* ignore */
            }
        }
        if (!settings.welcome_on_verify && settings.welcome_channel_id) {
            await postWelcome(client, member);
        }
    }
}
export async function postWelcome(client, member) {
    const settings = getGuildSettings(member.guild.id);
    if (!settings.welcome_channel_id)
        return;
    try {
        const ch = await client.channels.fetch(settings.welcome_channel_id);
        if (ch instanceof TextChannel) {
            await ch.send({ content: t('verify.welcome', { user: `<@${member.id}>`, guild: member.guild.name }) });
        }
    }
    catch (err) {
        logger.warn({ err }, 'welcome post failed');
    }
}
