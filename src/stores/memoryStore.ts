import { Store } from '../types';

type Entry = { count: number; expiresAt: number };

export class MemoryStore implements Store {
    private map = new Map<string, Entry>();

    async increment(ip: string, windowMs: number): Promise<number> {
        const now = Date.now();
        const entry = this.map.get(ip);

        if (!entry || entry.expiresAt <= now) {
            // new window
            this.map.set(ip, { count: 1, expiresAt: now + windowMs });
            return 1;
        }

        entry.count += 1;
        return entry.count;
    }

    async reset(ip: string): Promise<void> {
        this.map.delete(ip);
    }

    async resetAll(): Promise<void> {
        this.map.clear();
    }
}