import { Events } from 'discord.js';
import { defineEvent } from './types.js';
import { loadCommands } from '../commands/_registry.js';
import { hasTier } from '../core/permissions.js';
import { getGuildSettings } from '../db/repos/guildSettings.js';
import { errorEmbed } from '../core/embeds.js';
import { UserFacingError } from '../core/errors.js';
import { logger } from '../core/logger.js';
import { handleVerifyButton } from '../interactions/verifyButton.js';
import { handleVerifyModal } from '../interactions/verifyModal.js';
import { handleTicketOpen } from '../interactions/ticketButton.js';
import { t } from '../core/i18n.js';
export default defineEvent({
    name: Events.InteractionCreate,
    async execute(interaction) {
        try {
            if (interaction.isButton()) {
                const [kind, payload] = interaction.customId.split(':');
                if (kind === 'verify' && payload) {
                    await handleVerifyButton(interaction, payload);
                    return;
                }
                if (kind === 'ticket' && payload === 'open') {
                    await handleTicketOpen(interaction);
                    return;
                }
                return;
            }
            if (interaction.isModalSubmit()) {
                const [kind, payload] = interaction.customId.split(':');
                if (kind === 'verify-modal' && payload) {
                    await handleVerifyModal(interaction, payload);
                    return;
                }
                return;
            }
            if (!interaction.isChatInputCommand())
                return;
            const commands = await loadCommands();
            const command = commands.get(interaction.commandName);
            if (!command)
                return;
            if (!interaction.inGuild()) {
                await interaction.reply({ embeds: [errorEmbed(t('common.guild_only'))], ephemeral: true });
                return;
            }
            const member = await interaction.guild.members.fetch(interaction.user.id);
            const settings = getGuildSettings(interaction.guildId);
            if (!hasTier(member, command.tier, settings)) {
                await interaction.reply({ embeds: [errorEmbed(t('common.no_permission'))], ephemeral: true });
                return;
            }
            await command.execute(interaction);
        }
        catch (err) {
            if (err instanceof UserFacingError) {
                const payload = { embeds: [errorEmbed(err.message)], ephemeral: true };
                if (interaction.isRepliable()) {
                    if (interaction.replied || interaction.deferred) {
                        await interaction.followUp(payload).catch(() => null);
                    }
                    else {
                        await interaction.reply(payload).catch(() => null);
                    }
                }
                return;
            }
            logger.error({ err }, 'interaction handler failed');
            if (interaction.isRepliable()) {
                const payload = { embeds: [errorEmbed(t('common.error'))], ephemeral: true };
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp(payload).catch(() => null);
                }
                else {
                    await interaction.reply(payload).catch(() => null);
                }
            }
        }
    },
});
