import { INVITE_REGEX } from '../../config/constants.js';
import { listInviteWhitelist } from '../../db/repos/filters.js';
export function detectDisallowedInvite(guildId, content) {
    INVITE_REGEX.lastIndex = 0;
    const allowed = new Set(listInviteWhitelist(guildId));
    for (const match of content.matchAll(INVITE_REGEX)) {
        const code = match[2];
        if (!code)
            continue;
        if (allowed.has(code))
            continue;
        return true;
    }
    return false;
}
