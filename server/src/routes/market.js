import express from 'express';
import { getLiveMarketData } from '../services/marketService.js';
import { getFinancialNews } from '../services/newsService.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  const market = await getLiveMarketData();
  return res.status(200).json(market);
});

router.get('/rates', async (_req, res) => {
  const market = await getLiveMarketData();
  return res.status(200).json(market);
});

router.get('/news', async (_req, res) => {
  const news = await getFinancialNews();
  return res.status(200).json(news);
});

export default router;
