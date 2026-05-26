import { EmbedBuilder } from 'discord.js';
import { COLORS, EMBED_FOOTER } from '../config/constants.js';
export function makeEmbed(variant, title, description) {
    const embed = new EmbedBuilder()
        .setColor(COLORS[variant])
        .setTitle(title)
        .setTimestamp(new Date())
        .setFooter({ text: EMBED_FOOTER });
    if (description)
        embed.setDescription(description);
    return embed;
}
export const successEmbed = (title, description) => makeEmbed('success', title, description);
export const errorEmbed = (title, description) => makeEmbed('danger', title, description);
export const infoEmbed = (title, description) => makeEmbed('info', title, description);
export const warnEmbed = (title, description) => makeEmbed('warning', title, description);
