import { EmbedBuilder, type ColorResolvable } from 'discord.js';
import { COLORS, EMBED_FOOTER } from '../config/constants.js';

type Variant = keyof typeof COLORS;

export function makeEmbed(variant: Variant, title: string, description?: string): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setColor(COLORS[variant] as ColorResolvable)
    .setTitle(title)
    .setTimestamp(new Date())
    .setFooter({ text: EMBED_FOOTER });
  if (description) embed.setDescription(description);
  return embed;
}

export const successEmbed = (title: string, description?: string) => makeEmbed('success', title, description);
export const errorEmbed = (title: string, description?: string) => makeEmbed('danger', title, description);
export const infoEmbed = (title: string, description?: string) => makeEmbed('info', title, description);
export const warnEmbed = (title: string, description?: string) => makeEmbed('warning', title, description);
