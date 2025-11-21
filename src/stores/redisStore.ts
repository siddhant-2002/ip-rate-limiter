import IORedis from 'ioredis';
import { Store } from '../types';

export class RedisStore implements Store {
    private client: IORedis;

    constructor(redisUrl?: string) {
        this.client = new IORedis(redisUrl || process.env.REDIS_URL || 'redis://127.0.0.1:6379');
    }

    async increment(ip: string, windowMs: number): Promise<number> {
        const key = `rate:${ip}`;
        // INCR and set TTL if first set
        const txn = this.client.multi();
        txn.incr(key);
        txn.pttl(key);
        const results = await txn.exec();
        if (!results) throw new Error('Redis transaction failed');
        const incrRes = results[0][1] as number;
        const pttlRes = results[1][1] as number;

        if (pttlRes === -1 || pttlRes === -2) {
            // set TTL in ms
            await this.client.pexpire(key, windowMs);
        }
        return incrRes;
    }

    async reset(ip: string): Promise<void> {
        await this.client.del(`rate:${ip}`);
    }
}