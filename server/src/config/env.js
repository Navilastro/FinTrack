import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env') });

function failConfig(message) {
  console.error(`Configuration error: ${message}`);
  process.exit(1);
}

function parsePositiveInt(raw, fallback, name) {
  if (raw === undefined || raw === '') {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    failConfig(`${name} must be a positive integer`);
  }
  return parsed;
}

function resolveDbConfig() {
  const databaseUrl = typeof process.env.DATABASE_URL === 'string' ? process.env.DATABASE_URL.trim() : '';
  if (databaseUrl) {
    if (databaseUrl.includes('replace-with-db-password')) {
      failConfig('DATABASE_URL contains placeholder password');
    }
    return Object.freeze({ connectionString: databaseUrl });
  }

  const host = typeof process.env.PGHOST === 'string' ? process.env.PGHOST.trim() : '';
  const user = typeof process.env.PGUSER === 'string' ? process.env.PGUSER.trim() : '';
  const password = typeof process.env.PGPASSWORD === 'string' ? process.env.PGPASSWORD : '';
  const database = typeof process.env.PGDATABASE === 'string' ? process.env.PGDATABASE.trim() : '';

  if (host && user && password && database) {
    return Object.freeze({
      host,
      port: parsePositiveInt(process.env.PGPORT, 5432, 'PGPORT'),
      user,
      password,
      database,
    });
  }

  failConfig('DATABASE_URL or PGHOST/PGUSER/PGPASSWORD/PGDATABASE must be set');
}

function resolveJwtSecret() {
  const secret = typeof process.env.JWT_SECRET === 'string' ? process.env.JWT_SECRET.trim() : '';
  if (!secret || secret.length < 32 || secret === 'replace-with-a-random-secret-of-at-least-32-characters') {
    failConfig('JWT_SECRET must be set, non-placeholder, and at least 32 characters long');
  }
  return secret;
}

function resolveClientOrigins() {
  const raw =
    typeof process.env.CLIENT_ORIGIN === 'string'
      ? process.env.CLIENT_ORIGIN
      : 'http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173,http://127.0.0.1:4173';
  const origins = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  if (origins.length === 0) {
    failConfig('CLIENT_ORIGIN must contain at least one valid origin');
  }
  return Object.freeze(origins);
}

function resolveRssFeedUrls() {
  const fallback =
    'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664,https://finance.yahoo.com/news/rssindex';
  const raw = typeof process.env.RSS_FEED_URLS === 'string' && process.env.RSS_FEED_URLS.trim()
    ? process.env.RSS_FEED_URLS
    : fallback;
  const urls = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  if (urls.length === 0) {
    failConfig('RSS_FEED_URLS must contain at least one URL');
  }
  return Object.freeze(urls);
}

const port = parsePositiveInt(process.env.PORT, 3001, 'PORT');
if (port > 65535) {
  failConfig('PORT must be between 1 and 65535');
}

const bcryptCost = parsePositiveInt(process.env.BCRYPT_COST, 12, 'BCRYPT_COST');
if (bcryptCost < 10 || bcryptCost > 15) {
  failConfig('BCRYPT_COST must be between 10 and 15');
}

const config = Object.freeze({
  port,
  db: resolveDbConfig(),
  jwtSecret: resolveJwtSecret(),
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '1h').trim(),
  bcryptCost,
  clientOrigins: resolveClientOrigins(),
  marketCacheTtlMs: parsePositiveInt(process.env.MARKET_CACHE_TTL_MS, 60000, 'MARKET_CACHE_TTL_MS'),
  newsCacheTtlMs: parsePositiveInt(process.env.NEWS_CACHE_TTL_MS, 300000, 'NEWS_CACHE_TTL_MS'),
  externalApiTimeoutMs: parsePositiveInt(process.env.EXTERNAL_API_TIMEOUT_MS, 8000, 'EXTERNAL_API_TIMEOUT_MS'),
  coingeckoApiUrl: (process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3/simple/price').trim(),
  frankfurterApiUrl: (process.env.FRANKFURTER_API_URL || 'https://api.frankfurter.app/latest').trim(),
  rssFeedUrls: resolveRssFeedUrls(),
  seedPassword: (process.env.SEED_PASSWORD || '').trim(),
});

export default config;
