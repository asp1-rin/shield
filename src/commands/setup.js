import { ChannelType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { ensureGuildSettings, updateGuildSetting } from '../db/repos/guildSettings.js';
import { setLogChannel } from '../db/repos/logChannels.js';
import { successEmbed, infoEmbed } from '../core/embeds.js';
import { t } from '../core/i18n.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Initial setup wizard for Shield')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addRoleOption((o) => o.setName('verified_role').setDescription('Role granted after verification'))
        .addRoleOption((o) => o.setName('unverified_role').setDescription('Role applied on join, denies channel access'))
        .addRoleOption((o) => o.setName('mod_role').setDescription('Moderator role'))
        .addRoleOption((o) => o.setName('admin_role').setDescription('Admin role'))
        .addChannelOption((o) => o
        .setName('verify_channel')
        .setDescription('Channel where verification panel is posted')
        .addChannelTypes(ChannelType.GuildText))
        .addChannelOption((o) => o
        .setName('welcome_channel')
        .setDescription('Welcome channel')
        .addChannelTypes(ChannelType.GuildText))
        .addChannelOption((o) => o
        .setName('mod_log_channel')
        .setDescription('Channel for mod action logs')
        .addChannelTypes(ChannelType.GuildText))
        .addChannelOption((o) => o
        .setName('raid_log_channel')
        .setDescription('Channel for raid alerts')
        .addChannelTypes(ChannelType.GuildText))
        .addChannelOption((o) => o
        .setName('admin_log_channel')
        .setDescription('Channel for admin protection alerts')
        .addChannelTypes(ChannelType.GuildText)),
    tier: 'admin',
    async execute(interaction) {
        if (!interaction.inGuild()) {
            await interaction.reply({ content: t('common.guild_only'), ephemeral: true });
            return;
        }
        const guildId = interaction.guildId;
        ensureGuildSettings(guildId);
        const verified = interaction.options.getRole('verified_role');
        const unverified = interaction.options.getRole('unverified_role');
        const modRole = interaction.options.getRole('mod_role');
        const adminRole = interaction.options.getRole('admin_role');
        const verifyCh = interaction.options.getChannel('verify_channel');
        const welcomeCh = interaction.options.getChannel('welcome_channel');
        const modLogCh = interaction.options.getChannel('mod_log_channel');
        const raidLogCh = interaction.options.getChannel('raid_log_channel');
        const adminLogCh = interaction.options.getChannel('admin_log_channel');
        if (verified)
            updateGuildSetting(guildId, 'verified_role_id', verified.id);
        if (unverified)
            updateGuildSetting(guildId, 'unverified_role_id', unverified.id);
        if (modRole)
            updateGuildSetting(guildId, 'mod_role_id', modRole.id);
        if (adminRole)
            updateGuildSetting(guildId, 'admin_role_id', adminRole.id);
        if (verifyCh)
            updateGuildSetting(guildId, 'verify_channel_id', verifyCh.id);
        if (welcomeCh)
            updateGuildSetting(guildId, 'welcome_channel_id', welcomeCh.id);
        if (modLogCh) {
            updateGuildSetting(guildId, 'mod_channel_id', modLogCh.id);
            setLogChannel(guildId, 'mod', modLogCh.id);
            setLogChannel(guildId, 'member', modLogCh.id);
            setLogChannel(guildId, 'message', modLogCh.id);
        }
        if (raidLogCh) {
            updateGuildSetting(guildId, 'raid_channel_id', raidLogCh.id);
            setLogChannel(guildId, 'raid', raidLogCh.id);
        }
        if (adminLogCh) {
            updateGuildSetting(guildId, 'admin_channel_id', adminLogCh.id);
            setLogChannel(guildId, 'admin', adminLogCh.id);
            setLogChannel(guildId, 'role', adminLogCh.id);
            setLogChannel(guildId, 'channel', adminLogCh.id);
            setLogChannel(guildId, 'voice', adminLogCh.id);
        }
        const embed = successEmbed(t('setup.welcome.title'), t('setup.welcome.description'))
            .addFields({ name: 'Saved', value: 'Use `/config get` to review, `/logging set` to fine-tune log channels.' });
        await interaction.reply({ embeds: [embed], ephemeral: true });
        if (verifyCh) {
            const panel = infoEmbed(t('verify.panel.title'), t('verify.panel.description'));
            const ch = await interaction.guild.channels.fetch(verifyCh.id);
            if (ch && ch.isTextBased() && 'send' in ch) {
                await ch.send({ embeds: [panel] });
            }
        }
    },
});
