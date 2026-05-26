import { upsertPhishingDomains, allPhishingDomains } from '../../db/repos/phishing.js';
import { phishingListUrls } from '../../config/env.js';
import { loadPhishingDomains } from './phishing.js';
import { logger } from '../../core/logger.js';
export async function refreshPhishingLists() {
    if (phishingListUrls.length === 0) {
        loadPhishingDomains(allPhishingDomains());
        return 0;
    }
    const all = [];
    for (const url of phishingListUrls) {
        try {
            const res = await fetch(url, { headers: { 'user-agent': 'shield-bot' } });
            if (!res.ok) {
                logger.warn({ url, status: res.status }, 'phishing fetch non-200');
                continue;
            }
            const text = await res.text();
            const domains = parseDomains(text);
            for (const d of domains)
                all.push({ domain: d, source: url });
        }
        catch (err) {
            logger.warn({ err, url }, 'phishing fetch error');
        }
    }
    if (all.length > 0)
        upsertPhishingDomains(all);
    loadPhishingDomains(allPhishingDomains());
    return all.length;
}
function parseDomains(text) {
    text = text.trim();
    if (text.startsWith('[') || text.startsWith('{')) {
        try {
            const json = JSON.parse(text);
            if (Array.isArray(json))
                return json.filter((s) => typeof s === 'string');
            if (json && Array.isArray(json.domains))
                return json.domains.filter((s) => typeof s === 'string');
        }
        catch {
            // fall through
        }
    }
    return text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith('#'));
}
