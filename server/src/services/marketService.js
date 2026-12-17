import config from '../config/env.js';
import {
  CRYPTO_ASSETS,
  FALLBACK_CRYPTO,
  FALLBACK_FOREX,
  FALLBACK_RATES,
  FALLBACK_RATES_FROM_USD,
  FOREX_ASSETS,
  SUPPORTED_ASSETS_LIST,
} from '../config/assetCatalog.js';

let marketCache = {
  data: null,
  expiresAt: 0,
};

function buildWatchlist(crypto, forex, rates) {
  const cryptoItems = Object.entries(CRYPTO_ASSETS).map(([symbol, meta]) => {
    const entry = crypto[symbol] || FALLBACK_CRYPTO[symbol];
    return {
      pair: `${symbol} / USD`,
      symbol,
      name: meta.name,
      category: 'crypto',
      price: entry.price_usd,
      currency: 'USD',
      change_24h: entry.change_24h,
      provider: 'CoinGecko API',
    };
  });

  const forexItems = [
    {
      pair: 'EUR / USD',
      symbol: 'EUR',
      name: FOREX_ASSETS.EUR,
      category: 'forex',
      price: forex.EUR.price_usd,
      currency: 'USD',
      change_24h: forex.EUR.change_24h,
      provider: 'Frankfurter API',
    },
    {
      pair: 'GBP / USD',
      symbol: 'GBP',
      name: FOREX_ASSETS.GBP,
      category: 'forex',
      price: forex.GBP.price_usd,
      currency: 'USD',
      change_24h: forex.GBP.change_24h,
      provider: 'Frankfurter API',
    },
    {
      pair: 'CHF / USD',
      symbol: 'CHF',
      name: FOREX_ASSETS.CHF,
      category: 'forex',
      price: forex.CHF.price_usd,
      currency: 'USD',
      change_24h: forex.CHF.change_24h,
      provider: 'Frankfurter API',
    },
    {
      pair: 'JPY / USD',
      symbol: 'JPY',
      name: FOREX_ASSETS.JPY,
      category: 'forex',
      price: forex.JPY.price_usd,
      currency: 'USD',
      change_24h: forex.JPY.change_24h,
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
    {
      pair: 'USD / USD',
      symbol: 'USD',
      name: FOREX_ASSETS.USD,
      category: 'forex',
      price: 1,
      currency: 'USD',
      change_24h: 0,
      provider: 'Frankfurter API',
    },
  ];

  return [...cryptoItems, ...forexItems];
}

async function fetchCoinGeckoPrices() {
  const ids = Object.values(CRYPTO_ASSETS)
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
  for (const [symbol, meta] of Object.entries(CRYPTO_ASSETS)) {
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
  const symbols = Object.keys(FOREX_ASSETS)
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
    USD: { symbol: 'USD', name: FOREX_ASSETS.USD, price_usd: 1, change_24h: 0 },
  };
  const ratesFromUsd = { USD: 1 };

  for (const [symbol, name] of Object.entries(FOREX_ASSETS)) {
    if (symbol === 'USD') continue;
    const unitsPerUsd = apiRates[symbol];
    if (typeof unitsPerUsd === 'number' && Number.isFinite(unitsPerUsd) && unitsPerUsd > 0) {
      ratesFromUsd[symbol] = Number(unitsPerUsd.toFixed(6));
      forex[symbol] = {
        symbol,
        name,
        price_usd: Number((1 / unitsPerUsd).toFixed(6)),
        change_24h: 0,
      };
    } else {
      ratesFromUsd[symbol] = FALLBACK_RATES_FROM_USD[symbol];
      forex[symbol] = FALLBACK_FOREX[symbol];
    }
  }

  const usdTry = ratesFromUsd.TRY;
  const eurPerUsd = ratesFromUsd.EUR;
  const eurTry = Number((usdTry / eurPerUsd).toFixed(2));

  return {
    forex,
    rates_from_usd: ratesFromUsd,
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
      rates_from_usd: fxResult.value.rates_from_usd,
      watchlist: buildWatchlist(cgResult.value, fxResult.value.forex, fxResult.value.rates),
      supported_assets: SUPPORTED_ASSETS_LIST,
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
    const ratesFromUsd = fxOk
      ? fxResult.value.rates_from_usd
      : prev?.rates_from_usd || FALLBACK_RATES_FROM_USD;
    const payload = {
      crypto,
      forex,
      rates,
      rates_from_usd: ratesFromUsd,
      watchlist: buildWatchlist(crypto, forex, rates),
      supported_assets: SUPPORTED_ASSETS_LIST,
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
    rates_from_usd: FALLBACK_RATES_FROM_USD,
    watchlist: buildWatchlist(FALLBACK_CRYPTO, FALLBACK_FOREX, FALLBACK_RATES),
    supported_assets: SUPPORTED_ASSETS_LIST,
    updated_at: new Date().toISOString(),
    source: 'fallback',
    stale: true,
  };
}

export function getKnownAssetName(assetType, symbol) {
  const normalizedSymbol = String(symbol || '').trim().toUpperCase();
  if (assetType === 'crypto') {
    return CRYPTO_ASSETS[normalizedSymbol]?.name || null;
  }
  if (assetType === 'forex') {
    return FOREX_ASSETS[normalizedSymbol] || null;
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
