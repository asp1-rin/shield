export class TtlCache {
    maxSize;
    ttlMs;
    map = new Map();
    constructor(maxSize, ttlMs) {
        this.maxSize = maxSize;
        this.ttlMs = ttlMs;
    }
    get(key) {
        const e = this.map.get(key);
        if (!e)
            return undefined;
        if (e.expires < Date.now()) {
            this.map.delete(key);
            return undefined;
        }
        return e.value;
    }
    set(key, value) {
        if (this.map.size >= this.maxSize) {
            const first = this.map.keys().next().value;
            if (first !== undefined)
                this.map.delete(first);
        }
        this.map.set(key, { value, expires: Date.now() + this.ttlMs });
    }
    delete(key) {
        this.map.delete(key);
    }
    clear() {
        this.map.clear();
    }
    gc() {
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
