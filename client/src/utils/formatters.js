export function formatUsd(value, maxDecimals = 2) {
  const num = Number(value || 0);
  const absVal = Math.abs(num);
  const decimals = absVal > 0 && absVal < 1 ? Math.max(maxDecimals, 4) : maxDecimals;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatSignedUsd(value) {
  const num = Number(value || 0);
  const formatted = formatUsd(Math.abs(num));
  if (num > 0) return `+${formatted}`;
  if (num < 0) return `-${formatted}`;
  return formatted;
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
  const styles = {
    BTC: { bg: '#fff4e5', color: '#d97706' },
    ETH: { bg: '#eef2ff', color: '#4f46e5' },
    SOL: { bg: '#f3e8ff', color: '#7e22ce' },
    EUR: { bg: '#ecfdf5', color: '#059669' },
    GBP: { bg: '#fdf2f8', color: '#be185d' },
    USD: { bg: '#eff6ff', color: '#2563eb' },
    TRY: { bg: '#f1f5f9', color: '#334155' },
  };
  return styles[key] || { bg: '#eef2ff', color: '#1d4ed8' };
}
