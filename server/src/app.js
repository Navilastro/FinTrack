import express from 'express';
import cors from 'cors';
import config from './config/env.js';
import { requestLogger } from './middleware/requestLogger.js';
import { requireAuth } from './middleware/auth.js';
import { apiNotFound, errorMiddleware } from './middleware/errorHandler.js';
import authRouter, { meHandler } from './routes/auth.js';
import assetsRouter from './routes/assets.js';
import marketRouter from './routes/market.js';
import newsRouter from './routes/news.js';

const app = express();

app.use(requestLogger);
app.use(
  cors({
    origin: config.clientOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Location'],
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  return res.status(200).json({ status: 'ok', service: 'fintrack-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/market', marketRouter);
app.use('/api/news', newsRouter);

app.get('/api/me', requireAuth, meHandler);
app.use('/api/assets', requireAuth, assetsRouter);

app.use('/api', apiNotFound);
app.use(errorMiddleware);

export default app;
