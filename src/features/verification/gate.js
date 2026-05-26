import { ActionRowBuilder, ButtonBuilder, ButtonStyle, TextChannel, } from 'discord.js';
import { nanoid } from 'nanoid';
import { generateCaptcha } from './captcha.js';
import { setPending } from '../../db/repos/verification.js';
import { getGuildSettings } from '../../db/repos/guildSettings.js';
import { DEFAULT_SETTINGS } from '../../config/constants.js';
import { infoEmbed } from '../../core/embeds.js';
import { t } from '../../core/i18n.js';
import { logger } from '../../core/logger.js';
export async function applyGate(member) {
    const settings = getGuildSettings(member.guild.id);
    if (settings.unverified_role_id) {
        try {
            await member.roles.add(settings.unverified_role_id, 'Shield: pending verification');
        }
        catch (err) {
            logger.warn({ err, memberId: member.id }, 'apply unverified role failed');
        }
    }
    const captcha = generateCaptcha();
    const token = nanoid(16);
    setPending({
        guild_id: member.guild.id,
        user_id: member.id,
        token,
        answer: captcha.answer,
        expires_at: Date.now() + DEFAULT_SETTINGS.verify_token_ttl_ms,
    });
    if (settings.verify_channel_id) {
        try {
            const ch = await member.guild.channels.fetch(settings.verify_channel_id);
            if (ch instanceof TextChannel) {
                const embed = infoEmbed(t('verify.panel.title'), t('verify.panel.description'))
                    .addFields({ name: 'Code', value: `\`${captcha.display}\`` });
                const row = new ActionRowBuilder().addComponents(new ButtonBuilder()
                    .setCustomId(`verify:${token}`)
                    .setLabel(t('verify.button.label'))
                    .setStyle(ButtonStyle.Primary));
                await ch.send({ content: `<@${member.id}>`, embeds: [embed], components: [row] });
            }
        }
        catch (err) {
            logger.warn({ err, memberId: member.id }, 'verify panel post failed');
        }
    }
    try {
        await member.send(`Welcome to **${member.guild.name}** — please complete verification in the verify channel.`);
    }
    catch {
        // DMs disabled — non-fatal
    }
}
