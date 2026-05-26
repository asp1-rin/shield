import {
  ActionRowBuilder,
  ButtonInteraction,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} from 'discord.js';
import { getPending } from '../db/repos/verification.js';
import { t } from '../core/i18n.js';
import { errorEmbed } from '../core/embeds.js';

export async function handleVerifyButton(interaction: ButtonInteraction, token: string): Promise<void> {
  if (!interaction.inGuild()) return;
  const pending = getPending(interaction.guildId!, interaction.user.id);
  if (!pending || pending.token !== token) {
    await interaction.reply({
      embeds: [errorEmbed(t('verify.expired'))],
      ephemeral: true,
    });
    return;
  }
  if (pending.expires_at < Date.now()) {
    await interaction.reply({ embeds: [errorEmbed(t('verify.expired'))], ephemeral: true });
    return;
  }

  const modal = new ModalBuilder().setCustomId(`verify-modal:${token}`).setTitle(t('verify.modal.title'));
  const input = new TextInputBuilder()
    .setCustomId('captcha')
    .setLabel(t('verify.modal.input.label'))
    .setPlaceholder(t('verify.modal.input.placeholder'))
    .setStyle(TextInputStyle.Short)
    .setMinLength(3)
    .setMaxLength(40)
    .setRequired(true);
  modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(input));
  await interaction.showModal(modal);
}
