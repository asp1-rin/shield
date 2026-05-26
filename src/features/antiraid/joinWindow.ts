const joinBuffers = new Map<string, number[]>();
const leaveBuffers = new Map<string, number[]>();

function prune(buf: number[], windowMs: number, now: number): number[] {
  const cutoff = now - windowMs;
  while (buf.length > 0 && buf[0]! < cutoff) buf.shift();
  return buf;
}

export function pushJoin(guildId: string, windowS: number): number {
  const now = Date.now();
  const buf = joinBuffers.get(guildId) ?? [];
  buf.push(now);
  prune(buf, windowS * 1000, now);
  joinBuffers.set(guildId, buf);
  return buf.length;
}

export function pushLeave(guildId: string, windowS: number): number {
  const now = Date.now();
  const buf = leaveBuffers.get(guildId) ?? [];
  buf.push(now);
  prune(buf, windowS * 1000, now);
  leaveBuffers.set(guildId, buf);
  return buf.length;
}

export function recentJoinCount(guildId: string, windowS: number): number {
  const now = Date.now();
  const buf = joinBuffers.get(guildId);
  if (!buf) return 0;
  return prune(buf, windowS * 1000, now).length;
}

export function gcWindows(): void {
  const now = Date.now();
  for (const [key, buf] of joinBuffers) {
    prune(buf, 5 * 60 * 1000, now);
    if (buf.length === 0) joinBuffers.delete(key);
  }
  for (const [key, buf] of leaveBuffers) {
    prune(buf, 5 * 60 * 1000, now);
    if (buf.length === 0) leaveBuffers.delete(key);
  }
}
