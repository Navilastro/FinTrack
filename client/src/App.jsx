import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import {
  createPortfolioAsset,
  deletePortfolioAsset,
  fetchPortfolioAssets,
  updatePortfolioAsset,
} from './api/assets.js';
import { fetchMarketData, fetchNewsData } from './api/market.js';
import { BASE_CURRENCIES } from './data/assetCatalog.js';
import {
  FALLBACK_MARKET_SNAPSHOT,
  FALLBACK_NEWS_SNAPSHOT,
  computeDemoPortfolio,
} from './data/demoPortfolio.js';
import { convertFromUsd, getFxRate } from './utils/formatters.js';
import Navbar from './components/Navbar.jsx';
import AuthModal from './components/AuthModal.jsx';
import AssetModal from './components/AssetModal.jsx';
import DeleteConfirmModal from './components/DeleteConfirmModal.jsx';
import OverviewTab from './pages/OverviewTab.jsx';
import PortfolioTab from './pages/PortfolioTab.jsx';
import MarketsTab from './pages/MarketsTab.jsx';
import NewsTab from './pages/NewsTab.jsx';

const BASE_CURRENCY_STORAGE_KEY = 'fintrack_base_currency';

const EMPTY_PORTFOLIO = {
  assets: [],
  summary: {
    total_portfolio_value: 0,
    total_initial_cost: 0,
    net_profit_loss: 0,
    net_profit_loss_percent: 0,
    best_performer: null,
    usd_try_rate: null,
    asset_count: 0,
  },
};

function readInitialBaseCurrency() {
  try {
    const saved = localStorage.getItem(BASE_CURRENCY_STORAGE_KEY);
    if (saved && BASE_CURRENCIES.some((item) => item.code === saved)) {
      return saved;
    }
  } catch (_err) {
    return 'USD';
  }
  return 'USD';
}

const TAB_HEADINGS = {
  overview: {
    title: 'Portfolio Overview',
    subtitle: 'Summary of holdings, market rates, and financial news.',
  },
  portfolio: {
    title: 'My Portfolio',
    subtitle: 'Manage your crypto and forex holdings.',
  },
  markets: {
    title: 'Markets',
    subtitle: 'Live cryptocurrency prices and foreign exchange rates.',
  },
  news: {
    title: 'Financial News',
    subtitle: 'Recent market headlines from public RSS feeds.',
  },
};

function formatStatusTimestamp(iso) {
  if (!iso) return 'Live market snapshot';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Live market snapshot';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getLatestPortfolioTimestamp(assets, fallbackIso) {
  if (!Array.isArray(assets) || assets.length === 0) {
    return fallbackIso;
  }
  let latestMs = -Infinity;
  let latestIso = fallbackIso;
  for (const item of assets) {
    if (!item?.updated_at) continue;
    const ms = Date.parse(item.updated_at);
    if (Number.isFinite(ms) && ms > latestMs) {
      latestMs = ms;
      latestIso = item.updated_at;
    }
  }
  return latestIso;
}

export default function App() {
  const { user, isAuthenticated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [baseCurrency, setBaseCurrency] = useState(readInitialBaseCurrency);
  const [compareCurrency, setCompareCurrency] = useState(() =>
    readInitialBaseCurrency() === 'USD' ? 'TRY' : 'USD'
  );

  const [marketData, setMarketData] = useState(FALLBACK_MARKET_SNAPSHOT);
  const [newsData, setNewsData] = useState(FALLBACK_NEWS_SNAPSHOT);
  const [userPortfolio, setUserPortfolio] = useState(null);
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);
  const [portfolioError, setPortfolioError] = useState('');

  const [authModalState, setAuthModalState] = useState({ show: false, mode: 'login', notice: '' });
  const [assetModalState, setAssetModalState] = useState({ show: false, editingAsset: null });
  const [deletingAsset, setDeletingAsset] = useState(null);

  const loadMarketAndNews = useCallback(async () => {
    const [marketRes, newsRes] = await Promise.allSettled([fetchMarketData(), fetchNewsData()]);
    if (marketRes.status === 'fulfilled' && marketRes.value) {
      setMarketData(marketRes.value);
    }
    if (newsRes.status === 'fulfilled' && newsRes.value) {
      setNewsData(newsRes.value);
    }
  }, []);

  const loadUserPortfolio = useCallback(async () => {
    if (!isAuthenticated) {
      setUserPortfolio(null);
      setPortfolioError('');
      return;
    }
    setLoadingPortfolio(true);
    setPortfolioError('');
    try {
      const data = await fetchPortfolioAssets();
      setUserPortfolio(data);
    } catch (err) {
      setPortfolioError(err.message || 'Could not load portfolio');
    } finally {
      setLoadingPortfolio(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadMarketAndNews();
  }, [loadMarketAndNews]);

  useEffect(() => {
    loadUserPortfolio();
  }, [loadUserPortfolio]);

  useEffect(() => {
    try {
      localStorage.setItem(BASE_CURRENCY_STORAGE_KEY, baseCurrency);
    } catch (_err) {
    }
  }, [baseCurrency]);

  useEffect(() => {
    if (compareCurrency === baseCurrency) {
      setCompareCurrency(baseCurrency === 'USD' ? 'TRY' : 'USD');
    }
  }, [baseCurrency, compareCurrency]);

  const fxRate = useMemo(() => getFxRate(marketData, baseCurrency), [marketData, baseCurrency]);
  const demoPortfolio = useMemo(() => computeDemoPortfolio(marketData), [marketData]);
  const activePortfolio = isAuthenticated ? (userPortfolio || EMPTY_PORTFOLIO) : demoPortfolio;
  const activeAssets = activePortfolio?.assets || [];
  const activeSummary = activePortfolio?.summary || EMPTY_PORTFOLIO.summary;
  const statusTimestamp = useMemo(() => {
    if (isAuthenticated) {
      return getLatestPortfolioTimestamp(
        userPortfolio?.assets,
        userPortfolio?.market?.updated_at || marketData?.updated_at
      );
    }
    return marketData?.updated_at;
  }, [isAuthenticated, userPortfolio, marketData]);

  function openAuthPrompt(mode = 'login', notice = '') {
    setAuthModalState({ show: true, mode, notice });
  }

  function handleProtectedAdd() {
    if (!isAuthenticated) {
      openAuthPrompt('login', 'Sign in or create an account to add assets to your personal portfolio.');
      return;
    }
    setAssetModalState({ show: true, editingAsset: null });
  }

  function handleProtectedEdit(asset) {
    if (!isAuthenticated) {
      openAuthPrompt('login', 'Sign in to edit and save your own portfolio holdings.');
      return;
    }
    setAssetModalState({ show: true, editingAsset: asset });
  }

  function handleProtectedDelete(asset) {
    if (!isAuthenticated) {
      openAuthPrompt('login', 'Sign in to remove holdings from your saved portfolio.');
      return;
    }
    setDeletingAsset(asset);
  }

  async function handleSaveAsset(payload) {
    if (assetModalState.editingAsset) {
      await updatePortfolioAsset(assetModalState.editingAsset.id, payload);
    } else {
      await createPortfolioAsset(payload);
    }
    await loadUserPortfolio();
  }

  async function handleConfirmDelete(asset) {
    await deletePortfolioAsset(asset.id);
    setDeletingAsset(null);
    await loadUserPortfolio();
  }

  function handleExportCsv() {
    const header = [
      'Asset Name',
      'Symbol',
      'Type',
      'Quantity',
      `Avg Buy Price (${baseCurrency})`,
      `Live Price (${baseCurrency})`,
      `Current Value (${baseCurrency})`,
      `Profit/Loss (${baseCurrency})`,
    ];
    const rows = activeAssets.map((item) => [
      `"${String(item.asset_name).replace(/"/g, '""')}"`,
      item.symbol,
      item.asset_type,
      item.quantity,
      Number(convertFromUsd(item.avg_buy_price, fxRate).toFixed(4)),
      Number(convertFromUsd(item.live_price, fxRate).toFixed(4)),
      Number(convertFromUsd(item.current_value, fxRate).toFixed(2)),
      Number(convertFromUsd(item.profit_loss, fxRate).toFixed(2)),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = isAuthenticated ? 'fintrack-portfolio.csv' : 'fintrack-demo-portfolio.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  const heading = TAB_HEADINGS[activeTab] || TAB_HEADINGS.overview;

  return (
    <div className="min-vh-100 d-flex flex-column ft-page-bg">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        isAuthenticated={isAuthenticated}
        onOpenAuth={(mode) => openAuthPrompt(mode, '')}
        onLogout={logout}
      />

      <main className="container-xl py-4 flex-grow-1">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
          <div>
            <h1 className="ft-page-title mb-1">{heading.title}</h1>
            <p className="text-muted mb-0">{heading.subtitle}</p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button type="button" className="btn btn-white border bg-white btn-sm px-3 py-2" onClick={handleExportCsv}>
              <i className="bi bi-download me-2"></i>
              Export portfolio
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm px-3 py-2 ft-primary-btn"
              onClick={handleProtectedAdd}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Add asset
            </button>
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 ft-xs text-muted">
          <div className="d-flex align-items-center gap-2">
            <span className={`ft-status-dot ${isAuthenticated && !marketData?.stale ? 'live' : 'demo'}`}></span>
            {!isAuthenticated && (
              <>
                <span>Demo sample portfolio</span>
                <span>/</span>
              </>
            )}
            <span>Last updated: {formatStatusTimestamp(statusTimestamp)}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="base-currency-select" className="mb-0">
              Base currency
            </label>
            <select
              id="base-currency-select"
              className="form-select form-select-sm w-auto"
              value={baseCurrency}
              onChange={(e) => setBaseCurrency(e.target.value)}
            >
              {BASE_CURRENCIES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!isAuthenticated && (
          <div className="alert alert-light border d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 py-2 px-3">
            <div className="small text-secondary">
              <i className="bi bi-info-circle text-primary me-2"></i>
              You are previewing FinTrack with sample portfolio data. Sign in to save, edit, or delete real assets.
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => openAuthPrompt('login', '')}
            >
              Sign In / Register
            </button>
          </div>
        )}

        {portfolioError && (
          <div className="alert alert-danger py-2 px-3 small mb-4" role="alert">
            {portfolioError}
          </div>
        )}

        {loadingPortfolio ? (
          <div className="card ft-card p-5 text-center text-muted mb-4">
            <div className="spinner-border text-primary mx-auto mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            Loading your portfolio...
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewTab
                assets={activeAssets}
                summary={activeSummary}
                marketData={marketData}
                newsData={newsData}
                baseCurrency={baseCurrency}
                fxRate={fxRate}
                compareCurrency={compareCurrency}
                onCompareCurrencyChange={setCompareCurrency}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                typeFilter={typeFilter}
                onTypeFilterChange={setTypeFilter}
                onAddAsset={handleProtectedAdd}
                onEditAsset={handleProtectedEdit}
                onDeleteAsset={handleProtectedDelete}
                onTabChange={setActiveTab}
                isDemo={!isAuthenticated}
              />
            )}

            {activeTab === 'portfolio' && (
              <PortfolioTab
                assets={activeAssets}
                summary={activeSummary}
                marketData={marketData}
                baseCurrency={baseCurrency}
                fxRate={fxRate}
                compareCurrency={compareCurrency}
                onCompareCurrencyChange={setCompareCurrency}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                typeFilter={typeFilter}
                onTypeFilterChange={setTypeFilter}
                onAddAsset={handleProtectedAdd}
                onEditAsset={handleProtectedEdit}
                onDeleteAsset={handleProtectedDelete}
                isDemo={!isAuthenticated}
              />
            )}

            {activeTab === 'markets' && (
              <MarketsTab marketData={marketData} baseCurrency={baseCurrency} fxRate={fxRate} />
            )}

            {activeTab === 'news' && <NewsTab newsData={newsData} />}
          </>
        )}
      </main>

      <footer className="py-4 text-center ft-xs text-muted border-top bg-white mt-4">
        <div className="container-xl">
          FinTrack is a portfolio tracking tool, not financial advice.
        </div>
      </footer>

      <AuthModal
        show={authModalState.show}
        initialMode={authModalState.mode}
        notice={authModalState.notice}
        onClose={() => setAuthModalState({ show: false, mode: 'login', notice: '' })}
      />

      <AssetModal
        show={assetModalState.show}
        editingAsset={assetModalState.editingAsset}
        marketData={marketData}
        baseCurrency={baseCurrency}
        fxRate={fxRate}
        onClose={() => setAssetModalState({ show: false, editingAsset: null })}
        onSave={handleSaveAsset}
      />

      <DeleteConfirmModal
        asset={deletingAsset}
        onCancel={() => setDeletingAsset(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
