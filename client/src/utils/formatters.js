import { ASSET_BADGE_STYLES, BASE_CURRENCIES } from '../data/assetCatalog.js';

export function getCurrencyMeta(currencyCode = 'USD') {
  return BASE_CURRENCIES.find((item) => item.code === currencyCode) || BASE_CURRENCIES[0];
}

export function getFxRate(marketData, baseCurrency = 'USD') {
  if (!baseCurrency || baseCurrency === 'USD') {
    return 1;
  }
  const directRate = marketData?.rates_from_usd?.[baseCurrency];
  if (typeof directRate === 'number' && Number.isFinite(directRate) && directRate > 0) {
    return directRate;
  }
  const unitUsd = marketData?.forex?.[baseCurrency]?.price_usd;
  if (typeof unitUsd === 'number' && Number.isFinite(unitUsd) && unitUsd > 0) {
    return 1 / unitUsd;
  }
  return 1;
}

export function convertFromUsd(amountUsd, fxRate = 1) {
  const num = Number(amountUsd || 0);
  const rate = Number(fxRate || 1);
  return num * rate;
}

export function formatCurrency(amount, currencyCode = 'USD', maxDecimals = null) {
  const meta = getCurrencyMeta(currencyCode);
  const num = Number(amount || 0);
  const absVal = Math.abs(num);
  const baseMinDecimals = meta.decimals;
  const resolvedMax =
    maxDecimals !== null
      ? Math.max(baseMinDecimals, maxDecimals)
      : absVal > 0 && absVal < 1
      ? Math.max(baseMinDecimals, 4)
      : baseMinDecimals;

  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: baseMinDecimals,
    maximumFractionDigits: resolvedMax,
  }).format(absVal);

  const prefix = num < 0 ? '-' : '';
  return `${prefix}${meta.symbol}${formattedNumber}`;
}

export function formatSignedCurrency(amount, currencyCode = 'USD') {
  const num = Number(amount || 0);
  const formatted = formatCurrency(Math.abs(num), currencyCode);
  if (num > 0) return `+${formatted}`;
  if (num < 0) return `-${formatted}`;
  return formatted;
}

export function formatUsd(value, maxDecimals = 2) {
  return formatCurrency(value, 'USD', maxDecimals);
}

export function formatSignedUsd(value) {
  return formatSignedCurrency(value, 'USD');
}

export function formatPercent(value, includeSign = true) {
  const num = Number(value || 0);
  const sign = includeSign && num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
}

export function formatQuantity(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  }).format(num);
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Recently';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMinutes = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hours ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function getInitials(fullName) {
  const parts = String(fullName || 'Guest User')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'GU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAssetBadgeStyle(symbol) {
  const key = String(symbol || '').toUpperCase();
  return ASSET_BADGE_STYLES[key] || { bg: '#eef2ff', color: '#1d4ed8' };
}
