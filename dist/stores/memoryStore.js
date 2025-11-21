"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryStore = void 0;
class MemoryStore {
    constructor() {
        this.map = new Map();
    }
    async increment(ip, windowMs) {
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
    async reset(ip) {
        this.map.delete(ip);
    }
    async resetAll() {
        this.map.clear();
    }
}
exports.MemoryStore = MemoryStore;
