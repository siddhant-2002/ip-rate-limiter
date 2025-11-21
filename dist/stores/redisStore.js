"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisStore = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
class RedisStore {
    constructor(redisUrl) {
        this.client = new ioredis_1.default(redisUrl || process.env.REDIS_URL || 'redis://127.0.0.1:6379');
    }
    async increment(ip, windowMs) {
        const key = `rate:${ip}`;
        // INCR and set TTL if first set
        const txn = this.client.multi();
        txn.incr(key);
        txn.pttl(key);
        const results = await txn.exec();
        if (!results)
            throw new Error('Redis transaction failed');
        const incrRes = results[0][1];
        const pttlRes = results[1][1];
        if (pttlRes === -1 || pttlRes === -2) {
            // set TTL in ms
            await this.client.pexpire(key, windowMs);
        }
        return incrRes;
    }
    async reset(ip) {
        await this.client.del(`rate:${ip}`);
    }
}
exports.RedisStore = RedisStore;
