import { Request, Response, NextFunction } from 'express';
import { MemoryStore } from '../stores/memoryStore';
import { RedisStore } from '../stores/redisStore';
import { log } from '../utils/logger';
import { RateLimiterOptions, Store } from '../types';

const defaultOptions: Required<RateLimiterOptions> = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    store: 'memory',
    redisUrl: '',
    message: 'Too many requests, please try again later.',
    skip: () => false,
};

export const rateLimiter = (opts: RateLimiterOptions = {}) => {
    const options = { ...defaultOptions, ...opts };

    let store: Store;
    if (typeof options.store === 'string') {
        if (options.store === 'redis') {
            store = new RedisStore(options.redisUrl);
        } else {
            store = new MemoryStore();
        }
    } else if (options.store) {
        store = options.store;
    } else {
        store = new MemoryStore();
    }

    return async (req: Request, res: Response, next: NextFunction) => {
        if (options.skip(req)) {
            return next();
        }

        const ip = req.ip || req.connection.remoteAddress || 'unknown';

        try {
            const count = await store.increment(ip, options.windowMs);

            const remaining = Math.max(options.max - count, 0);
            const resetSeconds = Math.ceil(options.windowMs / 1000);

            // set informative headers
            res.setHeader('X-RateLimit-Limit', String(options.max));
            res.setHeader('X-RateLimit-Remaining', String(remaining));
            res.setHeader('X-RateLimit-Reset', String(resetSeconds));

            if (count > options.max) {
                log(`Blocked IP: ${ip} - exceeded limit of ${options.max} requests`);
                res.setHeader('Retry-After', String(resetSeconds));
                return res.status(429).send(options.message);
            }

            next();
        } catch (error: any) {
            log(`Error in rate limiter for IP: ${ip} - ${error?.message || error}`);
            // on store failure, fail open (let request through) but log
            next();
        }
    };
};