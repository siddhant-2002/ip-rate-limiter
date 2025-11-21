import express from 'express';
import { rateLimiter } from '../../src/middleware/rateLimiter';
import { log } from '../../src/utils/logger';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to log requests
app.use((req, res, next) => {
    log(`Received request from ${req.ip}`);
    next();
});

// Apply the rate limiter middleware
app.use(rateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
}));

app.get('/', (req, res) => {
    res.send('Hello, World!');
});

app.listen(PORT, () => {
    log(`Server is running on http://localhost:${PORT}`);
});