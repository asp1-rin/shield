import { listFilterWords } from '../../db/repos/filters.js';
const cache = new Map();
const TTL = 60_000;
function compile(words) {
    return words.map((w) => {
        if (w.match_type === 'regex') {
            try {
                return { kind: 'regex', pattern: w.pattern, regex: new RegExp(w.pattern, 'i') };
            }
            catch {
                return { kind: 'substring', pattern: w.pattern };
            }
        }
        if (w.match_type === 'word') {
            const escaped = w.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return { kind: 'word', pattern: w.pattern, regex: new RegExp(`\\b${escaped}\\b`, 'i') };
        }
        return { kind: 'substring', pattern: w.pattern };
    });
}
export function matchProfanity(guildId, content) {
    const now = Date.now();
    let comp = cache.get(guildId);
    if (!comp || now - comp.fetchedAt > TTL) {
        const list = listFilterWords(guildId);
        comp = { fetchedAt: now, rules: compile(list) };
        cache.set(guildId, comp);
    }
    const lower = content.toLowerCase();
    for (const r of comp.rules) {
        if (r.kind === 'substring' && lower.includes(r.pattern.toLowerCase()))
            return r.pattern;
        if (r.regex && r.regex.test(content))
            return r.pattern;
    }
    return null;
}
export function invalidateProfanityCache(guildId) {
    if (guildId)
        cache.delete(guildId);
    else
        cache.clear();
}
