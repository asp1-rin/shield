import { URL_REGEX } from '../../config/constants.js';
let domainSet = new Set();
export function loadPhishingDomains(domains) {
    domainSet = new Set(domains.map((d) => d.toLowerCase()));
}
export function isPhishingLink(content) {
    URL_REGEX.lastIndex = 0;
    for (const match of content.matchAll(URL_REGEX)) {
        const host = (match[1] ?? '').toLowerCase();
        if (!host)
            continue;
        if (domainSet.has(host))
            return { matched: true, domain: host };
        const parts = host.split('.');
        for (let i = 1; i < parts.length; i++) {
            const candidate = parts.slice(i).join('.');
            if (domainSet.has(candidate))
                return { matched: true, domain: candidate };
        }
    }
    return { matched: false };
}
