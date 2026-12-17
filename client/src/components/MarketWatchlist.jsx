import { useState } from 'react';
import { formatPercent, getAssetBadgeStyle } from '../utils/formatters.js';

function TrendSparkline({ change }) {
  if (change === null || change === undefined) {
    return <span className="badge bg-light text-secondary border ft-xs">DAILY RATE</span>;
  }
  const positive = Number(change) >= 0;
  const stroke = positive ? '#10b981' : '#ef4444';
  const points = positive
    ? '2,20 12,15 22,17 34,9 46,12 58,4'
    : '2,6 12,11 22,9 34,16 46,14 58,20';

  return (
    <svg width="60" height="24" viewBox="0 0 60 24" aria-hidden="true">
      <polyline fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

function formatWatchlistPrice(item) {
  const num = Number(item.price || 0);
  if (item.currency === 'TRY') {
    return `${num.toFixed(2)} \u20BA`;
  }
  const decimals = num < 10 ? 2 : 2;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export default function MarketWatchlist({ marketData, compact = false, onViewMarkets }) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const watchlist = Array.isArray(marketData?.watchlist) ? marketData.watchlist : [];
  const items = compact
    ? watchlist.filter((item) => ['BTC / USD', 'ETH / USD', 'EUR / USD', 'EUR / TRY'].includes(item.pair))
    : watchlist.filter((item) => {
        const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q || item.pair.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      });

  return (
    <div className="card ft-card p-4 h-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <span className="ft-section-icon">
            <i className="bi bi-globe2"></i>
          </span>
          <div>
            <h6 className="fw-bold mb-0">Market watchlist</h6>
            <p className="text-muted ft-xs mb-0">CoinGecko &amp; Frankfurter rates</p>
          </div>
        </div>

        {compact ? (
          <button
            type="button"
            className="btn btn-link btn-sm text-primary text-decoration-none p-0 fw-semibold"
            onClick={onViewMarkets}
          >
            View markets <i className="bi bi-arrow-right ms-1"></i>
          </button>
        ) : (
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="btn-group btn-group-sm" role="group" aria-label="Market category filter">
              <button
                type="button"
                className={`btn ${categoryFilter === 'all' ? 'btn-primary ft-primary-btn' : 'btn-outline-secondary'}`}
                onClick={() => setCategoryFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`btn ${categoryFilter === 'crypto' ? 'btn-primary ft-primary-btn' : 'btn-outline-secondary'}`}
                onClick={() => setCategoryFilter('crypto')}
              >
                Crypto
              </button>
              <button
                type="button"
                className={`btn ${categoryFilter === 'forex' ? 'btn-primary ft-primary-btn' : 'btn-outline-secondary'}`}
                onClick={() => setCategoryFilter('forex')}
              >
                Forex
              </button>
            </div>

            <input
              type="text"
              className="form-control form-control-sm"
              style={{ width: '170px' }}
              placeholder="Search pair..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="list-group list-group-flush">
        {items.length === 0 ? (
          <div className="text-center text-muted py-4 small">No matching market pairs.</div>
        ) : (
          items.map((item) => {
            const style = getAssetBadgeStyle(item.symbol.slice(0, 3));
            const isPositive = Number(item.change_24h || 0) >= 0;
            return (
              <div
                key={item.pair}
                className="list-group-item px-0 py-3 d-flex justify-content-between align-items-center gap-3"
              >
                <div className="d-flex align-items-center gap-3" style={{ minWidth: '170px' }}>
                  <span className="ft-symbol-dot" style={{ backgroundColor: style.bg, color: style.color }}>
                    {item.symbol.slice(0, 1)}
                  </span>
                  <div>
                    <div className="fw-semibold text-dark small">{item.pair}</div>
                    <div className="ft-xs text-muted">{item.name}</div>
                  </div>
                </div>

                <div className="d-none d-sm-flex align-items-center justify-content-center">
                  <TrendSparkline change={item.change_24h} />
                </div>

                <div className="text-end">
                  <div className="fw-bold text-dark small">{formatWatchlistPrice(item)}</div>
                  {item.change_24h === null ? (
                    <div className="ft-xs text-muted">Reference rate</div>
                  ) : (
                    <div className={`ft-xs fw-semibold ${isPositive ? 'text-success' : 'text-danger'}`}>
                      {formatPercent(item.change_24h)}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="pt-3 mt-auto border-top ft-xs text-muted d-flex justify-content-between align-items-center">
        <span>
          <i className="bi bi-clock me-1"></i>
          {marketData?.stale ? 'Cached / fallback snapshot' : 'Live CoinGecko & Frankfurter prices'}
        </span>
        <span>{marketData?.source ? `Source: ${marketData.source}` : ''}</span>
      </div>
    </div>
  );
}
