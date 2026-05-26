const ring = new Map();
const SIZE = 6;
function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}
export function recordAndCheck(guildId, userId, channelId, content, needed, windowS) {
    if (content.trim().length === 0)
        return false;
    const k = `${guildId}:${userId}`;
    const now = Date.now();
    const windowMs = windowS * 1000;
    const h = hash(content.toLowerCase().trim());
    const entry = ring.get(k) ?? { hashes: [] };
    entry.hashes.push({ hash: h, channelId, at: now });
    while (entry.hashes.length > SIZE)
        entry.hashes.shift();
    ring.set(k, entry);
    const recent = entry.hashes.filter((e) => now - e.at <= windowMs && e.hash === h);
    return recent.length >= needed;
}
export function gcDuplicates() {
    const now = Date.now();
    for (const [k, entry] of ring) {
        entry.hashes = entry.hashes.filter((e) => now - e.at < 60_000);
        if (entry.hashes.length === 0)
            ring.delete(k);
    }
}
