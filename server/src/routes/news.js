import express from 'express';
import { getFinancialNews } from '../services/newsService.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  const news = await getFinancialNews();
  return res.status(200).json(news);
});

export default router;
