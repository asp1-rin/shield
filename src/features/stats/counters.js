export const counters = {
    messages_processed: 0,
    spam_actions: 0,
    invites_blocked: 0,
    phishing_blocked: 0,
    words_filtered: 0,
    joins: 0,
    leaves: 0,
    verified: 0,
    raid_alerts: 0,
    punishments: 0,
    startup_at: Date.now(),
};
export function bump(key, by = 1) {
    if (key === 'startup_at')
        return;
    counters[key] = counters[key] + by;
}
