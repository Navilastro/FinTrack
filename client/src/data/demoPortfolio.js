export const DEMO_HOLDINGS = [
  {
    id: 'demo-1',
    asset_type: 'crypto',
    symbol: 'BTC',
    asset_name: 'Bitcoin',
    quantity: 0.085,
    avg_buy_price: 78200,
  },
  {
    id: 'demo-2',
    asset_type: 'crypto',
    symbol: 'ETH',
    asset_name: 'Ethereum',
    quantity: 0.9,
    avg_buy_price: 3150,
  },
  {
    id: 'demo-3',
    asset_type: 'forex',
    symbol: 'EUR',
    asset_name: 'Euro',
    quantity: 2000,
    avg_buy_price: 1.02,
  },
];

export const FALLBACK_MARKET_SNAPSHOT = {
  crypto: {
    BTC: { symbol: 'BTC', name: 'Bitcoin', price_usd: 89300, change_24h: 2.45 },
    ETH: { symbol: 'ETH', name: 'Ethereum', price_usd: 3100, change_24h: -0.8 },
    SOL: { symbol: 'SOL', name: 'Solana', price_usd: 236.4, change_24h: 3.12 },
    BNB: { symbol: 'BNB', name: 'BNB', price_usd: 642.5, change_24h: 1.15 },
    XRP: { symbol: 'XRP', name: 'XRP', price_usd: 2.38, change_24h: 4.1 },
    ADA: { symbol: 'ADA', name: 'Cardano', price_usd: 0.98, change_24h: -0.45 },
    DOGE: { symbol: 'DOGE', name: 'Dogecoin', price_usd: 0.39, change_24h: 2.05 },
  },
  forex: {
    USD: { symbol: 'USD', name: 'US Dollar', price_usd: 1, change_24h: 0 },
    EUR: { symbol: 'EUR', name: 'Euro', price_usd: 1.05, change_24h: 0.15 },
    GBP: { symbol: 'GBP', name: 'British Pound', price_usd: 1.26, change_24h: -0.12 },
    TRY: { symbol: 'TRY', name: 'Turkish Lira', price_usd: 0.028694, change_24h: 0 },
    CHF: { symbol: 'CHF', name: 'Swiss Franc', price_usd: 1.13, change_24h: 0.08 },
    JPY: { symbol: 'JPY', name: 'Japanese Yen', price_usd: 0.0065, change_24h: -0.2 },
  },
  rates: {
    usd_try: 34.85,
    eur_try: 36.59,
  },
  rates_from_usd: {
    USD: 1,
    EUR: 0.9524,
    GBP: 0.7937,
    TRY: 34.85,
    CHF: 0.885,
    JPY: 153.85,
  },
  watchlist: [
    {
      pair: 'BTC / USD',
      symbol: 'BTC',
      name: 'Bitcoin',
      category: 'crypto',
      price: 89300,
      currency: 'USD',
      change_24h: 2.45,
      provider: 'CoinGecko API',
    },
    {
      pair: 'ETH / USD',
      symbol: 'ETH',
      name: 'Ethereum',
      category: 'crypto',
      price: 3100,
      currency: 'USD',
      change_24h: -0.8,
      provider: 'CoinGecko API',
    },
    {
      pair: 'SOL / USD',
      symbol: 'SOL',
      name: 'Solana',
      category: 'crypto',
      price: 236.4,
      currency: 'USD',
      change_24h: 3.12,
      provider: 'CoinGecko API',
    },
    {
      pair: 'BNB / USD',
      symbol: 'BNB',
      name: 'BNB',
      category: 'crypto',
      price: 642.5,
      currency: 'USD',
      change_24h: 1.15,
      provider: 'CoinGecko API',
    },
    {
      pair: 'XRP / USD',
      symbol: 'XRP',
      name: 'XRP',
      category: 'crypto',
      price: 2.38,
      currency: 'USD',
      change_24h: 4.1,
      provider: 'CoinGecko API',
    },
    {
      pair: 'ADA / USD',
      symbol: 'ADA',
      name: 'Cardano',
      category: 'crypto',
      price: 0.98,
      currency: 'USD',
      change_24h: -0.45,
      provider: 'CoinGecko API',
    },
    {
      pair: 'DOGE / USD',
      symbol: 'DOGE',
      name: 'Dogecoin',
      category: 'crypto',
      price: 0.39,
      currency: 'USD',
      change_24h: 2.05,
      provider: 'CoinGecko API',
    },
    {
      pair: 'EUR / USD',
      symbol: 'EUR',
      name: 'Euro',
      category: 'forex',
      price: 1.05,
      currency: 'USD',
      change_24h: 0.15,
      provider: 'Frankfurter API',
    },
    {
      pair: 'GBP / USD',
      symbol: 'GBP',
      name: 'British Pound',
      category: 'forex',
      price: 1.26,
      currency: 'USD',
      change_24h: -0.12,
      provider: 'Frankfurter API',
    },
    {
      pair: 'CHF / USD',
      symbol: 'CHF',
      name: 'Swiss Franc',
      category: 'forex',
      price: 1.13,
      currency: 'USD',
      change_24h: 0.08,
      provider: 'Frankfurter API',
    },
    {
      pair: 'JPY / USD',
      symbol: 'JPY',
      name: 'Japanese Yen',
      category: 'forex',
      price: 0.0065,
      currency: 'USD',
      change_24h: -0.2,
      provider: 'Frankfurter API',
    },
    {
      pair: 'USD / TRY',
      symbol: 'USDTRY',
      name: 'US Dollar / Turkish Lira',
      category: 'forex',
      price: 34.85,
      currency: 'TRY',
      change_24h: null,
      provider: 'Frankfurter API',
    },
    {
      pair: 'EUR / TRY',
      symbol: 'EURTRY',
      name: 'Euro / Turkish Lira',
      category: 'forex',
      price: 36.59,
      currency: 'TRY',
      change_24h: null,
      provider: 'Frankfurter API',
    },
    {
      pair: 'USD / USD',
      symbol: 'USD',
      name: 'US Dollar',
      category: 'forex',
      price: 1,
      currency: 'USD',
      change_24h: 0,
      provider: 'Frankfurter API',
    },
  ],
  updated_at: '2026-11-23T09:41:00.000Z',
  source: 'fallback',
  stale: true,
};

export const FALLBACK_NEWS_SNAPSHOT = {
  articles: [
    {
      id: 'demo-news-1',
      title: 'Global markets steady ahead of central bank rate decisions',
      link: 'https://www.cnbc.com/markets/',
      source: 'CNBC',
      category: 'Global economy',
      pub_date: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      summary: 'Investors monitor inflation reports and currency fluctuations across major economies.',
    },
    {
      id: 'demo-news-2',
      title: 'Digital asset inflows continue as institutional interest grows',
      link: 'https://finance.yahoo.com/topic/crypto/',
      source: 'Yahoo Finance',
      category: 'Crypto currency',
      pub_date: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      summary: 'Bitcoin and Ethereum trading volumes remain strong across major spot exchanges.',
    },
    {
      id: 'demo-news-3',
      title: 'Euro holds steady as traders assess the economic outlook',
      link: 'https://www.cnbc.com/currencies/',
      source: 'Market Overview',
      category: 'Foreign exchange',
      pub_date: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      summary: 'Currency desks watch upcoming European and US macro indicators closely.',
    },
  ],
  updated_at: '2026-11-23T09:41:00.000Z',
  source: 'fallback',
  stale: true,
};

export function computeDemoPortfolio(marketData) {
  const activeMarket = marketData || FALLBACK_MARKET_SNAPSHOT;
  let totalValue = 0;
  let totalCost = 0;
  let bestPerformer = null;

  const assets = DEMO_HOLDINGS.map((item) => {
    const bucket = item.asset_type === 'crypto' ? activeMarket.crypto : activeMarket.forex;
    const livePrice = bucket?.[item.symbol]?.price_usd || item.avg_buy_price;
    const initialCost = item.quantity * item.avg_buy_price;
    const currentValue = item.quantity * livePrice;
    const profitLoss = currentValue - initialCost;
    const profitLossPercent = initialCost > 0 ? (profitLoss / initialCost) * 100 : 0;

    totalValue += currentValue;
    totalCost += initialCost;

    const enriched = {
      ...item,
      live_price: Number(livePrice.toFixed(6)),
      initial_cost: Number(initialCost.toFixed(2)),
      current_value: Number(currentValue.toFixed(2)),
      profit_loss: Number(profitLoss.toFixed(2)),
      profit_loss_percent: Number(profitLossPercent.toFixed(2)),
    };

    if (!bestPerformer || enriched.profit_loss_percent > bestPerformer.profit_loss_percent) {
      bestPerformer = {
        symbol: enriched.symbol,
        asset_name: enriched.asset_name,
        profit_loss_percent: enriched.profit_loss_percent,
      };
    }

    return enriched;
  });

  const netProfitLoss = totalValue - totalCost;
  const netProfitLossPercent = totalCost > 0 ? (netProfitLoss / totalCost) * 100 : 0;

  return {
    assets,
    summary: {
      total_portfolio_value: Number(totalValue.toFixed(2)),
      total_initial_cost: Number(totalCost.toFixed(2)),
      net_profit_loss: Number(netProfitLoss.toFixed(2)),
      net_profit_loss_percent: Number(netProfitLossPercent.toFixed(2)),
      best_performer: bestPerformer,
      usd_try_rate: activeMarket?.rates?.usd_try ?? 34.85,
      asset_count: assets.length,
    },
  };
}
