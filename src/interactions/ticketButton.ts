import { ButtonInteraction } from 'discord.js';
import { openTicket } from '../features/tickets/panel.js';
import { successEmbed, errorEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
import { logger } from '../core/logger.js';

export async function handleTicketOpen(interaction: ButtonInteraction): Promise<void> {
  if (!interaction.inGuild()) return;
  try {
    const channel = await openTicket(interaction.guild!, interaction.user.id);
    await interaction.reply({
      embeds: [successEmbed(t('ticket.opened', { channel: `<#${channel.id}>` }))],
      ephemeral: true,
    });
  } catch (err) {
    logger.error({ err }, 'ticket open failed');
    await interaction.reply({ embeds: [errorEmbed('Failed to open ticket')], ephemeral: true });
  }
}
