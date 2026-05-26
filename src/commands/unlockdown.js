import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { disableLockdown } from '../features/adminProtection/lockdown.js';
import { successEmbed, infoEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
import { sendLog } from '../features/logging/dispatcher.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('unlockdown')
        .setDescription('Lift the lockdown')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    tier: 'admin',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        await interaction.deferReply({ ephemeral: true });
        const count = await disableLockdown(interaction.guild);
        await interaction.editReply({
            embeds: [successEmbed(t('admin.lockdown_disabled'), `${count} channels unlocked.`)],
        });
        await sendLog(interaction.client, interaction.guildId, 'admin', infoEmbed(t('admin.lockdown_disabled'), `By <@${interaction.user.id}>`));
    },
});
