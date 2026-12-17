export const CRYPTO_ASSETS = Object.freeze({
  BTC: { id: 'bitcoin', name: 'Bitcoin' },
  ETH: { id: 'ethereum', name: 'Ethereum' },
  SOL: { id: 'solana', name: 'Solana' },
  BNB: { id: 'binancecoin', name: 'BNB' },
  XRP: { id: 'ripple', name: 'XRP' },
  ADA: { id: 'cardano', name: 'Cardano' },
  DOGE: { id: 'dogecoin', name: 'Dogecoin' },
});

export const FOREX_ASSETS = Object.freeze({
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  TRY: 'Turkish Lira',
  CHF: 'Swiss Franc',
  JPY: 'Japanese Yen',
});

export const SUPPORTED_BASE_CURRENCIES = Object.freeze([
  'USD',
  'TRY',
  'EUR',
  'GBP',
  'CHF',
  'JPY',
]);

export const FALLBACK_CRYPTO = Object.freeze({
  BTC: { symbol: 'BTC', name: 'Bitcoin', price_usd: 89300, change_24h: 2.45 },
  ETH: { symbol: 'ETH', name: 'Ethereum', price_usd: 3100, change_24h: -0.8 },
  SOL: { symbol: 'SOL', name: 'Solana', price_usd: 236.4, change_24h: 3.12 },
  BNB: { symbol: 'BNB', name: 'BNB', price_usd: 642.5, change_24h: 1.15 },
  XRP: { symbol: 'XRP', name: 'XRP', price_usd: 2.38, change_24h: 4.1 },
  ADA: { symbol: 'ADA', name: 'Cardano', price_usd: 0.98, change_24h: -0.45 },
  DOGE: { symbol: 'DOGE', name: 'Dogecoin', price_usd: 0.39, change_24h: 2.05 },
});

export const FALLBACK_FOREX = Object.freeze({
  USD: { symbol: 'USD', name: 'US Dollar', price_usd: 1, change_24h: 0 },
  EUR: { symbol: 'EUR', name: 'Euro', price_usd: 1.05, change_24h: 0.15 },
  GBP: { symbol: 'GBP', name: 'British Pound', price_usd: 1.26, change_24h: -0.12 },
  TRY: { symbol: 'TRY', name: 'Turkish Lira', price_usd: 0.028694, change_24h: 0 },
  CHF: { symbol: 'CHF', name: 'Swiss Franc', price_usd: 1.13, change_24h: 0.08 },
  JPY: { symbol: 'JPY', name: 'Japanese Yen', price_usd: 0.0065, change_24h: -0.2 },
});

export const FALLBACK_RATES_FROM_USD = Object.freeze({
  USD: 1,
  EUR: 0.9524,
  GBP: 0.7937,
  TRY: 34.85,
  CHF: 0.885,
  JPY: 153.85,
});

export const FALLBACK_RATES = Object.freeze({
  usd_try: 34.85,
  eur_try: 36.59,
});

export const SUPPORTED_ASSETS_LIST = Object.freeze({
  crypto: Object.entries(CRYPTO_ASSETS).map(([symbol, meta]) => ({
    symbol,
    name: meta.name,
  })),
  forex: Object.entries(FOREX_ASSETS).map(([symbol, name]) => ({
    symbol,
    name,
  })),
});
