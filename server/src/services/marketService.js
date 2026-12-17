import config from '../config/env.js';

const CRYPTO_CATALOG = {
  BTC: { id: 'bitcoin', name: 'Bitcoin' },
  ETH: { id: 'ethereum', name: 'Ethereum' },
  SOL: { id: 'solana', name: 'Solana' },
  BNB: { id: 'binancecoin', name: 'BNB' },
  XRP: { id: 'ripple', name: 'XRP' },
  ADA: { id: 'cardano', name: 'Cardano' },
  AVAX: { id: 'avalanche-2', name: 'Avalanche' },
  DOGE: { id: 'dogecoin', name: 'Dogecoin' },
};

const FOREX_CATALOG = {
  EUR: 'Euro',
  GBP: 'British Pound',
  TRY: 'Turkish Lira',
  USD: 'US Dollar',
  CHF: 'Swiss Franc',
  JPY: 'Japanese Yen',
  CAD: 'Canadian Dollar',
};

const FALLBACK_CRYPTO = {
  BTC: { symbol: 'BTC', name: 'Bitcoin', price_usd: 89300, change_24h: 2.45 },
  ETH: { symbol: 'ETH', name: 'Ethereum', price_usd: 3100, change_24h: -0.8 },
  SOL: { symbol: 'SOL', name: 'Solana', price_usd: 236.4, change_24h: 3.12 },
  BNB: { symbol: 'BNB', name: 'BNB', price_usd: 642.5, change_24h: 1.15 },
  XRP: { symbol: 'XRP', name: 'XRP', price_usd: 2.38, change_24h: 4.1 },
  ADA: { symbol: 'ADA', name: 'Cardano', price_usd: 0.98, change_24h: -0.45 },
  AVAX: { symbol: 'AVAX', name: 'Avalanche', price_usd: 42.1, change_24h: 1.9 },
  DOGE: { symbol: 'DOGE', name: 'Dogecoin', price_usd: 0.39, change_24h: 2.05 },
};

const FALLBACK_FOREX = {
  USD: { symbol: 'USD', name: 'US Dollar', price_usd: 1, change_24h: 0 },
  EUR: { symbol: 'EUR', name: 'Euro', price_usd: 1.05, change_24h: 0.15 },
  GBP: { symbol: 'GBP', name: 'British Pound', price_usd: 1.26, change_24h: -0.12 },
  TRY: { symbol: 'TRY', name: 'Turkish Lira', price_usd: 0.028694, change_24h: 0 },
  CHF: { symbol: 'CHF', name: 'Swiss Franc', price_usd: 1.13, change_24h: 0.08 },
  JPY: { symbol: 'JPY', name: 'Japanese Yen', price_usd: 0.0065, change_24h: -0.2 },
  CAD: { symbol: 'CAD', name: 'Canadian Dollar', price_usd: 0.71, change_24h: 0.05 },
};

const FALLBACK_RATES = {
  usd_try: 34.85,
  eur_try: 36.59,
};

let marketCache = {
  data: null,
  expiresAt: 0,
};

function buildWatchlist(crypto, forex, rates) {
  return [
    {
      pair: 'BTC / USD',
      symbol: 'BTC',
      name: 'Bitcoin',
      category: 'crypto',
      price: crypto.BTC.price_usd,
      currency: 'USD',
      change_24h: crypto.BTC.change_24h,
      provider: 'CoinGecko API',
    },
    {
      pair: 'ETH / USD',
      symbol: 'ETH',
      name: 'Ethereum',
      category: 'crypto',
      price: crypto.ETH.price_usd,
      currency: 'USD',
      change_24h: crypto.ETH.change_24h,
      provider: 'CoinGecko API',
    },
    {
      pair: 'EUR / USD',
      symbol: 'EUR',
      name: 'Euro',
      category: 'forex',
      price: forex.EUR.price_usd,
      currency: 'USD',
      change_24h: forex.EUR.change_24h,
      provider: 'Frankfurter API',
    },
    {
      pair: 'SOL / USD',
      symbol: 'SOL',
      name: 'Solana',
      category: 'crypto',
      price: crypto.SOL.price_usd,
      currency: 'USD',
      change_24h: crypto.SOL.change_24h,
      provider: 'CoinGecko API',
    },
    {
      pair: 'GBP / USD',
      symbol: 'GBP',
      name: 'British Pound',
      category: 'forex',
      price: forex.GBP.price_usd,
      currency: 'USD',
      change_24h: forex.GBP.change_24h,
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
    {
      pair: 'USD / TRY',
      symbol: 'USDTRY',
      name: 'US Dollar / Turkish Lira',
      category: 'forex',
      price: rates.usd_try,
      currency: 'TRY',
      change_24h: null,
      provider: 'Frankfurter API',
    },
    {
      pair: 'EUR / TRY',
      symbol: 'EURTRY',
      name: 'Euro / Turkish Lira',
      category: 'forex',
      price: rates.eur_try,
      currency: 'TRY',
      change_24h: null,
      provider: 'Frankfurter API',
    },
  ];
}

async function fetchCoinGeckoPrices() {
  const ids = Object.values(CRYPTO_CATALOG)
    .map((item) => item.id)
    .join(',');
  const url = `${config.coingeckoApiUrl}?ids=${encodeURIComponent(ids)}&vs_currencies=usd&include_24hr_change=true`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'FinTrack/1.0',
    },
    signal: AbortSignal.timeout(config.externalApiTimeoutMs),
  });
  if (!response.ok) {
    throw new Error(`CoinGecko responded with ${response.status}`);
  }
  const raw = await response.json();
  const mapped = {};
  for (const [symbol, meta] of Object.entries(CRYPTO_CATALOG)) {
    const entry = raw?.[meta.id];
    if (entry && typeof entry.usd === 'number' && Number.isFinite(entry.usd) && entry.usd > 0) {
      mapped[symbol] = {
        symbol,
        name: meta.name,
        price_usd: Number(entry.usd.toFixed(4)),
        change_24h:
          typeof entry.usd_24h_change === 'number' && Number.isFinite(entry.usd_24h_change)
            ? Number(entry.usd_24h_change.toFixed(2))
            : 0,
      };
    } else {
      mapped[symbol] = FALLBACK_CRYPTO[symbol];
    }
  }
  return mapped;
}

async function fetchFrankfurterRates() {
  const symbols = Object.keys(FOREX_CATALOG)
    .filter((code) => code !== 'USD')
    .join(',');
  const url = `${config.frankfurterApiUrl}?from=USD&to=${encodeURIComponent(symbols)}`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'FinTrack/1.0',
    },
    signal: AbortSignal.timeout(config.externalApiTimeoutMs),
  });
  if (!response.ok) {
    throw new Error(`Frankfurter responded with ${response.status}`);
  }
  const raw = await response.json();
  const apiRates = raw?.rates;
  if (!apiRates || typeof apiRates !== 'object') {
    throw new Error('Frankfurter returned invalid rates payload');
  }

  const forex = {
    USD: { symbol: 'USD', name: FOREX_CATALOG.USD, price_usd: 1, change_24h: 0 },
  };
  for (const [symbol, name] of Object.entries(FOREX_CATALOG)) {
    if (symbol === 'USD') continue;
    const unitsPerUsd = apiRates[symbol];
    if (typeof unitsPerUsd === 'number' && Number.isFinite(unitsPerUsd) && unitsPerUsd > 0) {
      forex[symbol] = {
        symbol,
        name,
        price_usd: Number((1 / unitsPerUsd).toFixed(6)),
        change_24h: 0,
      };
    } else {
      forex[symbol] = FALLBACK_FOREX[symbol];
    }
  }

  const usdTry =
    typeof apiRates.TRY === 'number' && Number.isFinite(apiRates.TRY) && apiRates.TRY > 0
      ? Number(apiRates.TRY.toFixed(4))
      : FALLBACK_RATES.usd_try;
  const eurPerUsd =
    typeof apiRates.EUR === 'number' && Number.isFinite(apiRates.EUR) && apiRates.EUR > 0
      ? apiRates.EUR
      : 1 / FALLBACK_FOREX.EUR.price_usd;
  const eurTry = Number((usdTry / eurPerUsd).toFixed(2));

  return {
    forex,
    rates: {
      usd_try: Number(usdTry.toFixed(2)),
      eur_try: eurTry,
    },
  };
}

export async function getLiveMarketData() {
  const now = Date.now();
  if (marketCache.data && now < marketCache.expiresAt) {
    return {
      ...marketCache.data,
      source: 'cache',
      stale: false,
    };
  }

  const [cgResult, fxResult] = await Promise.allSettled([
    fetchCoinGeckoPrices(),
    fetchFrankfurterRates(),
  ]);

  const cgOk = cgResult.status === 'fulfilled';
  const fxOk = fxResult.status === 'fulfilled';

  if (cgOk && fxOk) {
    const payload = {
      crypto: cgResult.value,
      forex: fxResult.value.forex,
      rates: fxResult.value.rates,
      watchlist: buildWatchlist(cgResult.value, fxResult.value.forex, fxResult.value.rates),
      updated_at: new Date().toISOString(),
    };
    marketCache = {
      data: payload,
      expiresAt: now + config.marketCacheTtlMs,
    };
    return {
      ...payload,
      source: 'live',
      stale: false,
    };
  }

  if (cgOk || fxOk) {
    const prev = marketCache.data;
    const crypto = cgOk ? cgResult.value : prev?.crypto || FALLBACK_CRYPTO;
    const forex = fxOk ? fxResult.value.forex : prev?.forex || FALLBACK_FOREX;
    const rates = fxOk ? fxResult.value.rates : prev?.rates || FALLBACK_RATES;
    const payload = {
      crypto,
      forex,
      rates,
      watchlist: buildWatchlist(crypto, forex, rates),
      updated_at: new Date().toISOString(),
    };
    marketCache = {
      data: payload,
      expiresAt: now + Math.min(config.marketCacheTtlMs, 15000),
    };
    return {
      ...payload,
      source: 'partial-fallback',
      stale: true,
    };
  }

  if (marketCache.data) {
    return {
      ...marketCache.data,
      source: 'stale-cache',
      stale: true,
    };
  }

  return {
    crypto: FALLBACK_CRYPTO,
    forex: FALLBACK_FOREX,
    rates: FALLBACK_RATES,
    watchlist: buildWatchlist(FALLBACK_CRYPTO, FALLBACK_FOREX, FALLBACK_RATES),
    updated_at: new Date().toISOString(),
    source: 'fallback',
    stale: true,
  };
}

export function getKnownAssetName(assetType, symbol) {
  const normalizedSymbol = String(symbol || '').trim().toUpperCase();
  if (assetType === 'crypto') {
    return CRYPTO_CATALOG[normalizedSymbol]?.name || null;
  }
  if (assetType === 'forex') {
    return FOREX_CATALOG[normalizedSymbol] || null;
  }
  return null;
}

export function resolveAssetLivePrice(marketData, assetType, symbol, fallbackPrice) {
  const normalizedSymbol = String(symbol || '').trim().toUpperCase();
  const bucket = assetType === 'crypto' ? marketData?.crypto : marketData?.forex;
  const price = bucket?.[normalizedSymbol]?.price_usd;
  if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
    return price;
  }
  return Number(fallbackPrice);
}
