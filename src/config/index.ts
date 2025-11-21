import { RateLimiterOptions } from '../types';

const config: RateLimiterOptions = {
    max: 100, // Maximum number of requests allowed
    windowMs: 15 * 60 * 1000, // Time window in milliseconds (15 minutes)
    store: 'memory',
};

export default config;