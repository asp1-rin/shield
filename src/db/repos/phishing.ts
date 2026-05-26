import { db } from '../client.js';

export function upsertPhishingDomains(domains: Array<{ domain: string; source: string }>): number {
  const now = Date.now();
  const stmt = db().prepare(
    `INSERT INTO phishing_domains (domain, source, fetched_at) VALUES (?, ?, ?)
     ON CONFLICT(domain) DO UPDATE SET source = excluded.source, fetched_at = excluded.fetched_at`,
  );
  const tx = db().transaction((rows: Array<{ domain: string; source: string }>) => {
    for (const r of rows) stmt.run(r.domain.toLowerCase(), r.source, now);
  });
  tx(domains);
  return domains.length;
}

export function allPhishingDomains(): string[] {
  return (
    db().prepare('SELECT domain FROM phishing_domains').all() as Array<{ domain: string }>
  ).map((r) => r.domain);
}
