interface CacheEntry<V> {
  value: V;
  expires: number;
}

export class TtlCache<K, V> {
  private map = new Map<K, CacheEntry<V>>();
  constructor(private maxSize: number, private ttlMs: number) {}

  get(key: K): V | undefined {
    const e = this.map.get(key);
    if (!e) return undefined;
    if (e.expires < Date.now()) {
      this.map.delete(key);
      return undefined;
    }
    return e.value;
  }

  set(key: K, value: V): void {
    if (this.map.size >= this.maxSize) {
      const first = this.map.keys().next().value;
      if (first !== undefined) this.map.delete(first);
    }
    this.map.set(key, { value, expires: Date.now() + this.ttlMs });
  }

  delete(key: K): void {
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }

  gc(): number {
    const now = Date.now();
    let removed = 0;
    for (const [k, e] of this.map) {
      if (e.expires < now) {
        this.map.delete(k);
        removed++;
      }
    }
    return removed;
  }
}
