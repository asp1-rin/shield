import { logger } from '../../core/logger.js';
export function sanitizeNickname(input, rule) {
    let out = input;
    if (rule.allowed_charset) {
        const re = new RegExp(`[^${rule.allowed_charset}]`, 'gu');
        out = out.replace(re, '');
    }
    if (rule.max_length && out.length > rule.max_length)
        out = out.slice(0, rule.max_length);
    if (rule.min_length && out.length < rule.min_length)
        out = (out + 'user').slice(0, rule.min_length);
    if (rule.banned_patterns) {
        for (const p of rule.banned_patterns) {
            try {
                out = out.replace(new RegExp(p, 'gi'), '');
            }
            catch {
                // invalid regex stored — ignore
            }
        }
    }
    return out.trim() || 'user';
}
export async function enforceNickname(member, settings) {
    if (!settings.nickname_rule_json)
        return;
    let rule;
    try {
        rule = JSON.parse(settings.nickname_rule_json);
    }
    catch {
        return;
    }
    const current = member.displayName;
    const sanitized = sanitizeNickname(current, rule);
    if (sanitized === current)
        return;
    try {
        await member.setNickname(sanitized, 'Shield: nickname rule enforcement');
    }
    catch (err) {
        logger.warn({ err, memberId: member.id }, 'nickname enforcement failed (hierarchy?)');
    }
}
