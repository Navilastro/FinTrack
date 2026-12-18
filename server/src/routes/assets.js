import express from 'express';
import { pool } from '../db/pool.js';
import {
  getKnownAssetName,
  getLiveMarketData,
  resolveAssetLivePrice,
} from '../services/marketService.js';

const router = express.Router();
const ALLOWED_ASSET_TYPES = new Set(['crypto', 'forex']);
const SYMBOL_PATTERN = /^[A-Z0-9]{2,12}$/;

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateAssetId(req, res, next) {
  const raw = req.params.id;
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) {
    return res.status(400).json({ error: 'Asset id must be a positive integer' });
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed)) {
    return res.status(400).json({ error: 'Asset id must be a positive integer' });
  }
  req.assetId = parsed;
  return next();
}

const STRICT_POSITIVE_DECIMAL_PATTERN = /^\d+(\.\d+)?$/;

function parsePositiveNumber(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0 || value >= 1e10) {
      return null;
    }
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!STRICT_POSITIVE_DECIMAL_PATTERN.test(trimmed)) {
      return null;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed >= 1e10) {
      return null;
    }
    return parsed;
  }
  return null;
}

function validateAssetPayload(body) {
  if (!isPlainObject(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  if (typeof body.asset_type !== 'string') {
    return { error: "asset_type must be 'crypto' or 'forex'" };
  }
  const assetType = body.asset_type.trim().toLowerCase();
  if (!ALLOWED_ASSET_TYPES.has(assetType)) {
    return { error: "asset_type must be 'crypto' or 'forex'" };
  }

  if (typeof body.symbol !== 'string') {
    return { error: 'symbol must be 2 to 12 alphanumeric characters' };
  }
  const symbol = body.symbol.trim().toUpperCase();
  if (!SYMBOL_PATTERN.test(symbol)) {
    return { error: 'symbol must be 2 to 12 alphanumeric characters' };
  }

  let assetName;
  if (body.asset_name !== undefined) {
    if (typeof body.asset_name !== 'string') {
      return { error: 'asset_name must be a non-empty string up to 100 characters' };
    }
    const trimmedName = body.asset_name.trim();
    if (!trimmedName || trimmedName.length > 100) {
      return { error: 'asset_name must be a non-empty string up to 100 characters' };
    }
    assetName = trimmedName;
  } else {
    assetName = getKnownAssetName(assetType, symbol) || symbol;
  }

  const quantity = parsePositiveNumber(body.quantity);
  if (quantity === null) {
    return { error: 'quantity must be a number greater than 0' };
  }

  const avgBuyPrice = parsePositiveNumber(body.avg_buy_price);
  if (avgBuyPrice === null) {
    return { error: 'avg_buy_price must be a number greater than 0' };
  }

  return {
    data: {
      asset_type: assetType,
      symbol,
      asset_name: assetName,
      quantity,
      avg_buy_price: avgBuyPrice,
    },
  };
}

function enrichAsset(row, marketData) {
  const quantity = Number(row.quantity);
  const avgBuyPrice = Number(row.avg_buy_price);
  const livePrice = resolveAssetLivePrice(marketData, row.asset_type, row.symbol, avgBuyPrice);
  const initialCost = quantity * avgBuyPrice;
  const currentValue = quantity * livePrice;
  const profitLoss = currentValue - initialCost;
  const profitLossPercent = initialCost > 0 ? (profitLoss / initialCost) * 100 : 0;

  return {
    id: row.id,
    user_id: row.user_id,
    asset_type: row.asset_type,
    symbol: row.symbol,
    asset_name: row.asset_name,
    quantity: Number(quantity.toFixed(8)),
    avg_buy_price: Number(avgBuyPrice.toFixed(6)),
    live_price: Number(livePrice.toFixed(6)),
    initial_cost: Number(initialCost.toFixed(2)),
    current_value: Number(currentValue.toFixed(2)),
    profit_loss: Number(profitLoss.toFixed(2)),
    profit_loss_percent: Number(profitLossPercent.toFixed(2)),
    updated_at: row.updated_at,
  };
}

function buildPortfolioSummary(enrichedAssets, marketData) {
  let totalPortfolioValue = 0;
  let totalInitialCost = 0;
  let bestPerformer = null;

  for (const item of enrichedAssets) {
    totalPortfolioValue += item.current_value;
    totalInitialCost += item.initial_cost;
    if (!bestPerformer || item.profit_loss_percent > bestPerformer.profit_loss_percent) {
      bestPerformer = {
        symbol: item.symbol,
        asset_name: item.asset_name,
        profit_loss_percent: item.profit_loss_percent,
      };
    }
  }

  const netProfitLoss = totalPortfolioValue - totalInitialCost;
  const netProfitLossPercent = totalInitialCost > 0 ? (netProfitLoss / totalInitialCost) * 100 : 0;

  return {
    total_portfolio_value: Number(totalPortfolioValue.toFixed(2)),
    total_initial_cost: Number(totalInitialCost.toFixed(2)),
    net_profit_loss: Number(netProfitLoss.toFixed(2)),
    net_profit_loss_percent: Number(netProfitLossPercent.toFixed(2)),
    best_performer: bestPerformer,
    usd_try_rate: marketData?.rates?.usd_try ?? null,
    asset_count: enrichedAssets.length,
  };
}

router.get('/', async (req, res) => {
  const typeFilter = typeof req.query.type === 'string' ? req.query.type.trim().toLowerCase() : '';
  if (typeFilter && !ALLOWED_ASSET_TYPES.has(typeFilter)) {
    return res.status(400).json({ error: "type query parameter must be 'crypto' or 'forex'" });
  }
  const searchQuery = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

  const [dbResult, marketData] = await Promise.all([
    pool.query(
      'SELECT id, user_id, asset_type, symbol, asset_name, quantity, avg_buy_price, updated_at FROM portfolio_assets WHERE user_id = $1 ORDER BY id ASC',
      [req.user.id]
    ),
    getLiveMarketData(),
  ]);

  const allEnriched = dbResult.rows.map((row) => enrichAsset(row, marketData));
  const summary = buildPortfolioSummary(allEnriched, marketData);

  const filteredAssets = allEnriched.filter((item) => {
    const matchesType = !typeFilter || item.asset_type === typeFilter;
    const matchesSearch =
      !searchQuery ||
      item.symbol.toLowerCase().includes(searchQuery) ||
      item.asset_name.toLowerCase().includes(searchQuery);
    return matchesType && matchesSearch;
  });

  return res.status(200).json({
    assets: filteredAssets,
    summary,
    market: {
      source: marketData.source,
      stale: marketData.stale,
      updated_at: marketData.updated_at,
      rates_from_usd: marketData.rates_from_usd,
    },
  });
});

router.get('/:id', validateAssetId, async (req, res) => {
  const dbResult = await pool.query(
    'SELECT id, user_id, asset_type, symbol, asset_name, quantity, avg_buy_price, updated_at FROM portfolio_assets WHERE id = $1',
    [req.assetId]
  );

  if (dbResult.rowCount === 0) {
    return res.status(404).json({ error: 'Asset not found' });
  }

  const row = dbResult.rows[0];
  if (Number(row.user_id) !== Number(req.user.id)) {
    return res.status(403).json({ error: 'Forbidden: you do not have permission to access this asset' });
  }

  const marketData = await getLiveMarketData();
  return res.status(200).json(enrichAsset(row, marketData));
});

router.post('/', async (req, res) => {
  const validation = validateAssetPayload(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const { asset_type, symbol, asset_name, quantity, avg_buy_price } = validation.data;
  const result = await pool.query(
    'INSERT INTO portfolio_assets (user_id, asset_type, symbol, asset_name, quantity, avg_buy_price) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, user_id, asset_type, symbol, asset_name, quantity, avg_buy_price, updated_at',
    [req.user.id, asset_type, symbol, asset_name, quantity, avg_buy_price]
  );

  const marketData = await getLiveMarketData();
  const enriched = enrichAsset(result.rows[0], marketData);
  return res.status(201).location(`/api/assets/${enriched.id}`).json(enriched);
});

router.put('/:id', validateAssetId, async (req, res) => {
  const existing = await pool.query('SELECT id, user_id FROM portfolio_assets WHERE id = $1', [req.assetId]);
  if (existing.rowCount === 0) {
    return res.status(404).json({ error: 'Asset not found' });
  }

  if (Number(existing.rows[0].user_id) !== Number(req.user.id)) {
    return res.status(403).json({ error: 'Forbidden: you do not have permission to modify this asset' });
  }

  const validation = validateAssetPayload(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const { asset_type, symbol, asset_name, quantity, avg_buy_price } = validation.data;
  const updated = await pool.query(
    'UPDATE portfolio_assets SET asset_type = $1, symbol = $2, asset_name = $3, quantity = $4, avg_buy_price = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6 AND user_id = $7 RETURNING id, user_id, asset_type, symbol, asset_name, quantity, avg_buy_price, updated_at',
    [asset_type, symbol, asset_name, quantity, avg_buy_price, req.assetId, req.user.id]
  );

  const marketData = await getLiveMarketData();
  return res.status(200).json(enrichAsset(updated.rows[0], marketData));
});

router.delete('/:id', validateAssetId, async (req, res) => {
  const existing = await pool.query('SELECT id, user_id FROM portfolio_assets WHERE id = $1', [req.assetId]);
  if (existing.rowCount === 0) {
    return res.status(404).json({ error: 'Asset not found' });
  }

  if (Number(existing.rows[0].user_id) !== Number(req.user.id)) {
    return res.status(403).json({ error: 'Forbidden: you do not have permission to delete this asset' });
  }

  await pool.query('DELETE FROM portfolio_assets WHERE id = $1 AND user_id = $2', [req.assetId, req.user.id]);
  return res.status(204).end();
});

export default router;
