"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiter = void 0;
const memoryStore_1 = require("../stores/memoryStore");
const redisStore_1 = require("../stores/redisStore");
const logger_1 = require("../utils/logger");
const defaultOptions = {
    windowMs: 15 * 60 * 1000,
    max: 100,
    store: 'memory',
    redisUrl: '',
    message: 'Too many requests, please try again later.',
    skip: () => false,
};
const rateLimiter = (opts = {}) => {
    const options = { ...defaultOptions, ...opts };
    let store;
    if (typeof options.store === 'string') {
        if (options.store === 'redis') {
            store = new redisStore_1.RedisStore(options.redisUrl);
        }
        else {
            store = new memoryStore_1.MemoryStore();
        }
    }
    else if (options.store) {
        store = options.store;
    }
    else {
        store = new memoryStore_1.MemoryStore();
    }
    return async (req, res, next) => {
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
                (0, logger_1.log)(`Blocked IP: ${ip} - exceeded limit of ${options.max} requests`);
                res.setHeader('Retry-After', String(resetSeconds));
                return res.status(429).send(options.message);
            }
            next();
        }
        catch (error) {
            (0, logger_1.log)(`Error in rate limiter for IP: ${ip} - ${error?.message || error}`);
            // on store failure, fail open (let request through) but log
            next();
        }
    };
};
exports.rateLimiter = rateLimiter;
