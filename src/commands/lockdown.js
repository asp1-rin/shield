import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { enableLockdown } from '../features/adminProtection/lockdown.js';
import { successEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
import { sendLog } from '../features/logging/dispatcher.js';
import { warnEmbed } from '../core/embeds.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('lockdown')
        .setDescription('Lock all text channels (deny @everyone send)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    tier: 'admin',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        await interaction.deferReply({ ephemeral: true });
        const count = await enableLockdown(interaction.guild);
        await interaction.editReply({
            embeds: [successEmbed(t('admin.lockdown_enabled'), `${count} channels locked.`)],
        });
        await sendLog(interaction.client, interaction.guildId, 'admin', warnEmbed(t('admin.lockdown_enabled'), `By <@${interaction.user.id}> — ${count} channels`));
    },
});
