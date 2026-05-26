import { compareTwoStrings } from 'string-similarity';
const recentByGuild = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const SIMILARITY_THRESHOLD = 0.9;
export function recordAndCheckDuplicate(member) {
    const now = Date.now();
    const list = recentByGuild.get(member.guild.id) ?? [];
    const pruned = list.filter((r) => now - r.joinedAt < WINDOW_MS);
    const name = (member.displayName || member.user.username).toLowerCase();
    const avatarHash = member.user.avatar;
    let match;
    for (const r of pruned) {
        const nameSim = compareTwoStrings(name, r.name);
        if (nameSim >= SIMILARITY_THRESHOLD) {
            match = r;
            break;
        }
        if (avatarHash && r.avatarHash && avatarHash === r.avatarHash) {
            match = r;
            break;
        }
    }
    pruned.push({ userId: member.id, name, avatarHash, joinedAt: now });
    recentByGuild.set(member.guild.id, pruned);
    return match ? { duplicate: true, matchedUserId: match.userId } : { duplicate: false };
}
export function gcDuplicates() {
    const now = Date.now();
    for (const [key, list] of recentByGuild) {
        const pruned = list.filter((r) => now - r.joinedAt < WINDOW_MS);
        if (pruned.length === 0)
            recentByGuild.delete(key);
        else
            recentByGuild.set(key, pruned);
    }
}
