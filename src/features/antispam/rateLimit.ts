interface Bucket {
  count: number;
  windowStart: number;
}

const buckets = new Map<string, Bucket>();

function key(guildId: string, userId: string): string {
  return `${guildId}:${userId}`;
}

export function consume(guildId: string, userId: string, limit: number, windowS: number): boolean {
  const now = Date.now();
  const k = key(guildId, userId);
  const windowMs = windowS * 1000;
  const b = buckets.get(k);
  if (!b || now - b.windowStart > windowMs) {
    buckets.set(k, { count: 1, windowStart: now });
    return false;
  }
  b.count++;
  return b.count > limit;
}

export function gcRateLimit(): void {
  const now = Date.now();
  for (const [k, b] of buckets) {
    if (now - b.windowStart > 60_000) buckets.delete(k);
  }
}
