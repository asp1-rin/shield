import { ModalSubmitInteraction } from 'discord.js';
import { getPending, deletePending } from '../db/repos/verification.js';
import { checkCaptcha } from '../features/verification/captcha.js';
import { getGuildSettings } from '../db/repos/guildSettings.js';
import { postWelcome } from '../features/verification/pipeline.js';
import { successEmbed, errorEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
import { bump } from '../features/stats/counters.js';
import { logger } from '../core/logger.js';

export async function handleVerifyModal(interaction: ModalSubmitInteraction, token: string): Promise<void> {
  if (!interaction.inGuild()) return;
  const pending = getPending(interaction.guildId!, interaction.user.id);
  if (!pending || pending.token !== token || pending.expires_at < Date.now()) {
    await interaction.reply({ embeds: [errorEmbed(t('verify.expired'))], ephemeral: true });
    return;
  }
  const input = interaction.fields.getTextInputValue('captcha');
  if (!checkCaptcha(input, pending.answer)) {
    await interaction.reply({ embeds: [errorEmbed(t('verify.failed'))], ephemeral: true });
    return;
  }

  const settings = getGuildSettings(interaction.guildId!);
  const member = await interaction.guild!.members.fetch(interaction.user.id);

  try {
    if (settings.unverified_role_id) {
      await member.roles.remove(settings.unverified_role_id, 'Shield: verified');
    }
    if (settings.verified_role_id) {
      await member.roles.add(settings.verified_role_id, 'Shield: verified');
    }
    const autoroles: string[] = settings.autoroles_json ? JSON.parse(settings.autoroles_json) : [];
    for (const roleId of autoroles) {
      await member.roles.add(roleId, 'Shield: autorole').catch(() => null);
    }
  } catch (err) {
    logger.error({ err }, 'role transition failed during verify');
  }

  deletePending(interaction.guildId!, interaction.user.id);
  bump('verified');

  await interaction.reply({ embeds: [successEmbed(t('verify.success'))], ephemeral: true });

  if (settings.welcome_on_verify) {
    await postWelcome(interaction.client, member);
  }
}
