export type StoreType = 'memory' | 'redis';

export interface RateLimiterOptions {
    windowMs?: number;
    max?: number;
    store?: StoreType | Store;
    redisUrl?: string;
    message?: string;
    skip?: (req: any) => boolean;
}

export interface Store {
    increment(ip: string, windowMs: number): Promise<number>;
    reset?(ip: string): Promise<void>;
    resetAll?(): Promise<void>;
}