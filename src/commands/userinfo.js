import { SlashCommandBuilder } from 'discord.js';
import { defineCommand } from './types.js';
import { infoEmbed } from '../core/embeds.js';
import { discordTimestamp } from '../core/time.js';
import { countWarns } from '../db/repos/warns.js';
import { listModlogs } from '../db/repos/modlogs.js';
import { findBlacklist } from '../db/repos/blacklist.js';
import { getFlag } from '../db/repos/suspiciousFlags.js';
export default defineCommand({
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('Show profile, history, and flags for a user')
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true)),
    tier: 'helper',
    async execute(interaction) {
        if (!interaction.inGuild())
            return;
        const user = interaction.options.getUser('user', true);
        const guildId = interaction.guildId;
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);
        const warns = countWarns(guildId, user.id);
        const modlogs = listModlogs(guildId, user.id, 5);
        const blacklist = findBlacklist(user.id);
        const flag = getFlag(guildId, user.id);
        const embed = infoEmbed(user.tag).addFields({ name: 'User', value: `<@${user.id}>`, inline: true }, { name: 'Account created', value: discordTimestamp(user.createdTimestamp), inline: true }, ...(member?.joinedTimestamp
            ? [{ name: 'Joined', value: discordTimestamp(member.joinedTimestamp), inline: true }]
            : []), { name: 'Warns', value: String(warns), inline: true }, { name: 'Blacklist', value: blacklist.length ? `${blacklist.length} entries` : 'none', inline: true }, { name: 'Flags', value: flag ? flag.join(', ') : 'none', inline: false }, {
            name: 'Recent mod logs',
            value: modlogs.length
                ? modlogs.map((r) => `#${r.id} ${r.action} — ${r.reason.slice(0, 60)}`).join('\n')
                : 'none',
        });
        if (user.displayAvatarURL())
            embed.setThumbnail(user.displayAvatarURL());
        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
});
