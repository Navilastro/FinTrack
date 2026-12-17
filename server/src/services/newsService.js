import Parser from 'rss-parser';
import config from '../config/env.js';

const FALLBACK_NEWS = [
  {
    id: 'fallback-1',
    title: 'Global markets steady ahead of central bank rate decisions',
    link: 'https://www.cnbc.com/markets/',
    source: 'CNBC Finance',
    category: 'Global economy',
    pub_date: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    summary: 'Investors monitor inflation reports and interest rate guidance across major economies.',
  },
  {
    id: 'fallback-2',
    title: 'Digital asset inflows continue as institutional interest grows',
    link: 'https://finance.yahoo.com/topic/crypto/',
    source: 'Yahoo Finance',
    category: 'Crypto currency',
    pub_date: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    summary: 'Bitcoin and Ethereum trading volumes remain resilient across global spot markets.',
  },
  {
    id: 'fallback-3',
    title: 'Euro holds steady as traders assess the economic outlook',
    link: 'https://www.cnbc.com/currencies/',
    source: 'Market Overview',
    category: 'Foreign exchange',
    pub_date: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    summary: 'Major currency pairs trade within tight ranges ahead of quarterly macro releases.',
  },
];

let newsCache = {
  items: null,
  updatedAt: null,
  expiresAt: 0,
};

function stripHtml(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyNewsCategory(title, summary) {
  const haystack = `${title} ${summary}`.toLowerCase();
  if (/(bitcoin|btc|ethereum|eth|crypto|solana|blockchain|token|coinbase|defi)/.test(haystack)) {
    return 'Crypto currency';
  }
  if (/(euro|eur|dollar|usd|pound|gbp|yen|jpy|lira|forex|currency|currencies|exchange rate)/.test(haystack)) {
    return 'Foreign exchange';
  }
  return 'Global economy';
}

function deriveSourceLabel(feedTitle, url) {
  const lowerUrl = String(url || '').toLowerCase();
  if (lowerUrl.includes('cnbc')) return 'CNBC Finance';
  if (lowerUrl.includes('yahoo')) return 'Yahoo Finance';
  return stripHtml(feedTitle).slice(0, 40) || 'Financial RSS';
}

export async function getFinancialNews() {
  const now = Date.now();
  if (newsCache.items && now < newsCache.expiresAt) {
    return {
      articles: newsCache.items,
      updated_at: newsCache.updatedAt,
      source: 'cache',
      stale: false,
    };
  }

  const parser = new Parser({
    timeout: config.externalApiTimeoutMs,
    headers: {
      'User-Agent': 'FinTrack/1.0',
    },
  });

  const feedResults = await Promise.allSettled(
    config.rssFeedUrls.map(async (url) => {
      const feed = await parser.parseURL(url);
      const sourceName = deriveSourceLabel(feed?.title, url);
      const items = Array.isArray(feed?.items) ? feed.items : [];
      return items.slice(0, 10).map((item, idx) => {
        const title = stripHtml(item.title);
        const summary = stripHtml(item.contentSnippet || item.summary || item.content || '').slice(0, 180);
        const parsedTime = item.isoDate || item.pubDate ? new Date(item.isoDate || item.pubDate) : new Date();
        const pubDate = Number.isNaN(parsedTime.getTime()) ? new Date().toISOString() : parsedTime.toISOString();
        return {
          id: `${sourceName}-${idx}-${pubDate}`,
          title: title || 'Market update',
          link: typeof item.link === 'string' && item.link.startsWith('http') ? item.link : '#',
          source: sourceName,
          category: classifyNewsCategory(title, summary),
          pub_date: pubDate,
          summary,
        };
      });
    })
  );

  const merged = [];
  for (const result of feedResults) {
    if (result.status === 'fulfilled' && Array.isArray(result.value)) {
      merged.push(...result.value);
    }
  }

  if (merged.length > 0) {
    const articles = merged
      .sort((a, b) => new Date(b.pub_date).getTime() - new Date(a.pub_date).getTime())
      .slice(0, 15);
    const updatedAt = new Date().toISOString();
    newsCache = {
      items: articles,
      updatedAt,
      expiresAt: now + config.newsCacheTtlMs,
    };
    return {
      articles,
      updated_at: updatedAt,
      source: 'live',
      stale: false,
    };
  }

  if (newsCache.items) {
    return {
      articles: newsCache.items,
      updated_at: newsCache.updatedAt,
      source: 'stale-cache',
      stale: true,
    };
  }

  return {
    articles: FALLBACK_NEWS,
    updated_at: new Date().toISOString(),
    source: 'fallback',
    stale: true,
  };
}
