export interface Counters {
  messages_processed: number;
  spam_actions: number;
  invites_blocked: number;
  phishing_blocked: number;
  words_filtered: number;
  joins: number;
  leaves: number;
  verified: number;
  raid_alerts: number;
  punishments: number;
  startup_at: number;
}

export const counters: Counters = {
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

export function bump<K extends keyof Counters>(key: K, by = 1): void {
  if (key === 'startup_at') return;
  counters[key] = (counters[key] as number) + by;
}
