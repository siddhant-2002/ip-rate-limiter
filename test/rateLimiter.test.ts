import express from 'express';
import request from 'supertest';
import { rateLimiter } from '../src/middleware/rateLimiter';
import { MemoryStore } from '../src/stores/memoryStore';

describe('rate limiter middleware', () => {
    let app: express.Application;
    let store: MemoryStore;

    beforeEach(() => {
        store = new MemoryStore();
        app = express();
        app.use(rateLimiter({ windowMs: 1000, max: 2, store })); // small window for test
        app.get('/', (req, res) => res.send('ok'));
    });

    it('allows up to max requests then returns 429', async () => {
        await request(app).get('/').expect(200);
        await request(app).get('/').expect(200);
        const res = await request(app).get('/');
        expect(res.status).toBe(429);
        expect(res.text).toMatch(/Too many requests/);
    });

    it('sets rate limit headers', async () => {
        const res = await request(app).get('/');
        expect(res.status).toBe(200);
        expect(res.headers['x-ratelimit-limit']).toBe('2');
        expect(res.headers['x-ratelimit-remaining']).toBe('1');
        expect(res.headers['x-ratelimit-reset']).toBeDefined();
    });
});