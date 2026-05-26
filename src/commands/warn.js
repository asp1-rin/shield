import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { addWarn } from '../db/repos/warns.js';
import { addModlog } from '../db/repos/modlogs.js';
import { successEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
import { applyEscalation } from '../features/punishment/escalation.js';
import { recordAndAnnounce } from '../features/punishment/modlog.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Warn a member; auto-escalates per config')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(true)),
    tier: 'mod',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const target = interaction.options.getUser('user', true);
        const reason = interaction.options.getString('reason', true);
        const guildId = interaction.guildId;
        const id = addWarn(guildId, target.id, interaction.user.id, reason);
        addModlog(guildId, target.id, interaction.user.id, 'warn', reason);
        await recordAndAnnounce({
            client: interaction.client,
            guildId,
            userId: target.id,
            modId: interaction.user.id,
            action: 'warn',
            reason,
        });
        let escalation = 'none';
        try {
            const member = await interaction.guild.members.fetch(target.id);
            escalation = await applyEscalation(interaction.client, member, reason);
        }
        catch {
            // member may have left
        }
        const embed = successEmbed(t('punishment.warned', { user: target.tag, reason }))
            .addFields({ name: 'Warn #', value: String(id), inline: true }, { name: 'Escalation', value: escalation, inline: true });
        await interaction.reply({ embeds: [embed], ephemeral: false });
    },
});
