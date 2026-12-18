import { BASE_CURRENCIES } from '../data/assetCatalog.js';
import {
  convertFromUsd,
  formatCurrency,
  formatPercent,
  formatSignedCurrency,
  getAssetBadgeStyle,
  getFxRate,
} from '../utils/formatters.js';

export default function KpiCards({
  summary,
  marketData,
  baseCurrency = 'USD',
  fxRate = 1,
  compareCurrency = 'TRY',
  onCompareCurrencyChange,
  isDemo,
}) {
  const totalValue = convertFromUsd(summary?.total_portfolio_value ?? 0, fxRate);
  const totalCost = convertFromUsd(summary?.total_initial_cost ?? 0, fxRate);
  const netProfitLoss = convertFromUsd(summary?.net_profit_loss ?? 0, fxRate);
  const netProfitLossPercent = summary?.net_profit_loss_percent ?? 0;
  const bestPerformer = summary?.best_performer || null;

  const isPositiveNet = netProfitLoss >= 0;
  const bestStyle = getAssetBadgeStyle(bestPerformer?.symbol);

  const fallbackTarget = baseCurrency === 'USD' ? 'TRY' : 'USD';
  const effectiveTarget =
    compareCurrency && compareCurrency !== baseCurrency ? compareCurrency : fallbackTarget;
  const compareOptions = BASE_CURRENCIES.filter((item) => item.code !== baseCurrency);

  const baseRateFromUsd = getFxRate(marketData, baseCurrency);
  const targetRateFromUsd =
    effectiveTarget === 'TRY' && !marketData?.rates_from_usd?.TRY && summary?.usd_try_rate
      ? Number(summary.usd_try_rate)
      : getFxRate(marketData, effectiveTarget);
  const crossRate = baseRateFromUsd > 0 ? targetRateFromUsd / baseRateFromUsd : targetRateFromUsd;

  return (
    <div className="row g-3 mb-4">
      <div className="col-12 col-sm-6 col-xl-3">
        <div className="card ft-kpi-hero h-100 p-4 text-white">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <span className="small opacity-75">Total portfolio value ({baseCurrency})</span>
            <span className="ft-kpi-hero-icon">
              <i className="bi bi-wallet2"></i>
            </span>
          </div>
          <div className="fs-2 fw-bold mb-3">{formatCurrency(totalValue, baseCurrency)}</div>
          <div className="d-flex align-items-center gap-2 mt-auto">
            <span className="ft-hero-return-pill">
              <i className={`bi ${isPositiveNet ? 'bi-arrow-up-right' : 'bi-arrow-down-right'} me-1`}></i>
              {formatPercent(netProfitLossPercent)}
            </span>
            <span className="small opacity-75">all-time return</span>
          </div>
        </div>
      </div>

      <div className="col-12 col-sm-6 col-xl-3">
        <div className="card ft-card h-100 p-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <span className="text-muted small">Net profit / loss</span>
            <span className={`ft-kpi-badge-icon ${isPositiveNet ? 'gain' : 'loss'}`}>
              <i className={`bi ${isPositiveNet ? 'bi-graph-up-arrow' : 'bi-graph-down-arrow'}`}></i>
            </span>
          </div>
          <div className={`fs-2 fw-bold mb-3 ${isPositiveNet ? 'text-success' : 'text-danger'}`}>
            {formatSignedCurrency(netProfitLoss, baseCurrency)}
          </div>
          <div className="text-muted small mt-auto">
            Initial investment <strong className="text-dark ms-1">{formatCurrency(totalCost, baseCurrency)}</strong>
          </div>
        </div>
      </div>

      <div className="col-12 col-sm-6 col-xl-3">
        <div className="card ft-card h-100 p-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <span className="text-muted small">Best performing asset</span>
            <span className="ft-kpi-badge-icon purple">
              <i className="bi bi-stars"></i>
            </span>
          </div>
          {bestPerformer ? (
            <>
              <div className="d-flex align-items-center gap-2 mb-3">
                <span
                  className="ft-symbol-dot"
                  style={{ backgroundColor: bestStyle.bg, color: bestStyle.color }}
                >
                  {bestPerformer.symbol.slice(0, 1)}
                </span>
                <span className="fs-4 fw-bold text-dark text-truncate">{bestPerformer.asset_name}</span>
                <span className="badge bg-light text-secondary border">{bestPerformer.symbol}</span>
              </div>
              <div className="small mt-auto">
                <span className={bestPerformer.profit_loss_percent >= 0 ? 'text-success fw-semibold' : 'text-danger fw-semibold'}>
                  {formatPercent(bestPerformer.profit_loss_percent)}
                </span>
                <span className="text-muted ms-1">since purchase</span>
              </div>
            </>
          ) : (
            <div className="text-muted small my-auto">Add an asset to track top performance.</div>
          )}
        </div>
      </div>

      <div className="col-12 col-sm-6 col-xl-3">
        <div className="card ft-card h-100 p-4">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <span className="text-muted small d-block mb-1">
                {baseCurrency} / {effectiveTarget} exchange rate
              </span>
              <select
                aria-label="Compare base currency against"
                className="form-select form-select-sm w-auto ft-xs py-1"
                value={effectiveTarget}
                onChange={(e) => onCompareCurrencyChange?.(e.target.value)}
              >
                {compareOptions.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <span className="ft-kpi-badge-icon amber">
              <i className="bi bi-globe"></i>
            </span>
          </div>
          <div className="fs-2 fw-bold text-dark mb-3">
            {formatCurrency(crossRate, effectiveTarget, crossRate >= 10 ? 2 : 4)}
          </div>
          <div className="d-flex align-items-center gap-2 mt-auto">
            <span className="badge bg-light text-secondary border">FOREX</span>
            <span className="text-muted small">{isDemo ? 'Reference daily rate' : 'Frankfurter live rate'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
