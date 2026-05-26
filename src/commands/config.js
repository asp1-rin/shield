import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { getGuildSettings, updateGuildSetting } from '../db/repos/guildSettings.js';
import { infoEmbed, successEmbed, errorEmbed } from '../core/embeds.js';
const NUMERIC_KEYS = [
    'min_account_age_days',
    'mass_join_threshold',
    'mass_join_window_s',
    'mass_leave_threshold',
    'mass_leave_window_s',
    'message_rate_count',
    'message_rate_window_s',
    'duplicate_message_count',
    'duplicate_window_s',
    'caps_min_length',
    'mention_max_users',
    'warn_threshold_timeout',
    'warn_threshold_kick',
    'warn_threshold_ban',
    'warn_timeout_duration_ms',
];
const BOOL_KEYS = [
    'invite_filter_enabled',
    'phishing_filter_enabled',
    'profanity_filter_enabled',
    'welcome_on_verify',
];
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('config')
        .setDescription('Get or set Shield configuration')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand((s) => s.setName('get').setDescription('Show all settings'))
        .addSubcommand((s) => s
        .setName('set')
        .setDescription('Set a numeric or boolean setting')
        .addStringOption((o) => o
        .setName('key')
        .setDescription('Setting key')
        .setRequired(true)
        .addChoices(...[...NUMERIC_KEYS, ...BOOL_KEYS].map((k) => ({ name: k, value: k }))))
        .addStringOption((o) => o.setName('value').setDescription('Numeric value or true/false').setRequired(true))),
    tier: 'admin',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const guildId = interaction.guildId;
        const sub = interaction.options.getSubcommand();
        if (sub === 'get') {
            const s = getGuildSettings(guildId);
            const lines = [...NUMERIC_KEYS, ...BOOL_KEYS]
                .map((k) => `\`${k}\` = \`${s[k]}\``)
                .join('\n');
            await interaction.reply({ embeds: [infoEmbed('Shield settings', lines)], ephemeral: true });
            return;
        }
        const key = interaction.options.getString('key', true);
        const valueRaw = interaction.options.getString('value', true);
        if (NUMERIC_KEYS.includes(key)) {
            const n = Number(valueRaw);
            if (!Number.isFinite(n) || n < 0) {
                await interaction.reply({
                    embeds: [errorEmbed('Invalid value', 'Expected a non-negative number.')],
                    ephemeral: true,
                });
                return;
            }
            updateGuildSetting(guildId, key, n);
            await interaction.reply({ embeds: [successEmbed(`${key} = ${n}`)], ephemeral: true });
            return;
        }
        if (BOOL_KEYS.includes(key)) {
            const truthy = ['1', 'true', 'yes', 'on'].includes(valueRaw.toLowerCase());
            const falsy = ['0', 'false', 'no', 'off'].includes(valueRaw.toLowerCase());
            if (!truthy && !falsy) {
                await interaction.reply({
                    embeds: [errorEmbed('Invalid value', 'Expected true/false.')],
                    ephemeral: true,
                });
                return;
            }
            updateGuildSetting(guildId, key, (truthy ? 1 : 0));
            await interaction.reply({ embeds: [successEmbed(`${key} = ${truthy}`)], ephemeral: true });
            return;
        }
    },
});
