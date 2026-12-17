export const CRYPTO_OPTIONS = [
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'BNB', name: 'BNB' },
  { symbol: 'XRP', name: 'XRP' },
  { symbol: 'ADA', name: 'Cardano' },
  { symbol: 'DOGE', name: 'Dogecoin' },
];

export const FOREX_OPTIONS = [
  { symbol: 'EUR', name: 'Euro' },
  { symbol: 'GBP', name: 'British Pound' },
  { symbol: 'USD', name: 'US Dollar' },
  { symbol: 'TRY', name: 'Turkish Lira' },
  { symbol: 'CHF', name: 'Swiss Franc' },
  { symbol: 'JPY', name: 'Japanese Yen' },
];

export const BASE_CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($)', decimals: 2 },
  { code: 'TRY', symbol: '\u20BA', label: 'TRY (\u20BA)', decimals: 2 },
  { code: 'EUR', symbol: '\u20AC', label: 'EUR (\u20AC)', decimals: 2 },
  { code: 'GBP', symbol: '\u00A3', label: 'GBP (\u00A3)', decimals: 2 },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF', decimals: 2 },
  { code: 'JPY', symbol: '\u00A5', label: 'JPY (\u00A5)', decimals: 0 },
];

export const QUANTITY_QUICK_FILLS = {
  crypto: ['0.1', '0.5', '1', '5', '10'],
  forex: ['10', '100', '500', '1000'],
};

export const ASSET_BADGE_STYLES = {
  BTC: { bg: '#fff4e5', color: '#d97706' },
  ETH: { bg: '#eef2ff', color: '#4f46e5' },
  SOL: { bg: '#f3e8ff', color: '#7e22ce' },
  BNB: { bg: '#fef9c3', color: '#ca8a04' },
  XRP: { bg: '#e0f2fe', color: '#0284c7' },
  ADA: { bg: '#eff6ff', color: '#1d4ed8' },
  DOGE: { bg: '#fef3c7', color: '#b45309' },
  EUR: { bg: '#ecfdf5', color: '#059669' },
  GBP: { bg: '#fdf2f8', color: '#be185d' },
  USD: { bg: '#eff6ff', color: '#2563eb' },
  TRY: { bg: '#f1f5f9', color: '#334155' },
  CHF: { bg: '#fef2f2', color: '#dc2626' },
  JPY: { bg: '#f0fdf4', color: '#15803d' },
};

export function findKnownAssetName(assetType, symbol) {
  const normalized = String(symbol || '').trim().toUpperCase();
  const list = assetType === 'forex' ? FOREX_OPTIONS : CRYPTO_OPTIONS;
  const match = list.find((item) => item.symbol === normalized);
  return match ? match.name : '';
}
