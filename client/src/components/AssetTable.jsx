import {
  convertFromUsd,
  formatCurrency,
  formatPercent,
  formatQuantity,
  formatSignedCurrency,
  getAssetBadgeStyle,
} from '../utils/formatters.js';

export default function AssetTable({
  assets,
  baseCurrency = 'USD',
  fxRate = 1,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onEditAsset,
  onDeleteAsset,
  onAddAsset,
  isDemo,
}) {
  const allAssets = Array.isArray(assets) ? assets : [];
  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredAssets = allAssets.filter((item) => {
    const matchesType = typeFilter === 'all' || item.asset_type === typeFilter;
    const matchesSearch =
      !normalizedSearch ||
      item.symbol.toLowerCase().includes(normalizedSearch) ||
      item.asset_name.toLowerCase().includes(normalizedSearch);
    return matchesType && matchesSearch;
  });

  return (
    <div className="card ft-card p-4 mb-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h5 className="fw-bold mb-0">My portfolio assets</h5>
            <span className="badge rounded-pill bg-light text-secondary border">{allAssets.length}</span>
          </div>
          <p className="text-muted small mb-0">Crypto and forex holdings ({baseCurrency})</p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="input-group input-group-sm" style={{ width: '220px' }}>
            <span className="input-group-text bg-white border-end-0 text-muted">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Search assets..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <select
            className="form-select form-select-sm"
            style={{ width: '140px' }}
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value)}
            aria-label="Filter by asset type"
          >
            <option value="all">All assets</option>
            <option value="crypto">Crypto</option>
            <option value="forex">Forex</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0 ft-table">
          <thead>
            <tr>
              <th>ASSET</th>
              <th>TYPE</th>
              <th className="text-end">QUANTITY</th>
              <th className="text-end">AVG. BUY PRICE</th>
              <th className="text-end">CURRENT PRICE</th>
              <th className="text-end">CURRENT VALUE</th>
              <th className="text-end">PROFIT / LOSS</th>
              <th className="text-end">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredAssets.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-5 text-muted">
                  <div className="mb-2">No portfolio assets match your current filter.</div>
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={onAddAsset}>
                    <i className="bi bi-plus-lg me-1"></i>
                    Add asset
                  </button>
                </td>
              </tr>
            ) : (
              filteredAssets.map((asset) => {
                const badgeStyle = getAssetBadgeStyle(asset.symbol);
                const isGain = Number(asset.profit_loss) >= 0;
                const convertedAvgBuy = convertFromUsd(asset.avg_buy_price, fxRate);
                const convertedLivePrice = convertFromUsd(asset.live_price, fxRate);
                const convertedCurrentVal = convertFromUsd(asset.current_value, fxRate);
                const convertedProfitLoss = convertFromUsd(asset.profit_loss, fxRate);

                return (
                  <tr key={asset.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <span
                          className="ft-symbol-dot"
                          style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }}
                        >
                          {asset.symbol.slice(0, 1)}
                        </span>
                        <div>
                          <div className="fw-semibold text-dark">{asset.asset_name}</div>
                          <div className="ft-xs text-muted">{asset.symbol}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`ft-type-badge ${asset.asset_type}`}>
                        {asset.asset_type === 'crypto' ? 'Crypto' : 'Forex'}
                      </span>
                    </td>
                    <td className="text-end fw-medium">{formatQuantity(asset.quantity)}</td>
                    <td className="text-end">{formatCurrency(convertedAvgBuy, baseCurrency, 4)}</td>
                    <td className="text-end">{formatCurrency(convertedLivePrice, baseCurrency, 4)}</td>
                    <td className="text-end fw-bold text-dark">{formatCurrency(convertedCurrentVal, baseCurrency)}</td>
                    <td className="text-end">
                      <span className={`ft-pl-pill ${isGain ? 'gain' : 'loss'}`}>
                        <i className={`bi ${isGain ? 'bi-arrow-up-right' : 'bi-arrow-down-right'} me-1`}></i>
                        {formatPercent(asset.profit_loss_percent)}
                      </span>
                      <div className="ft-xs text-muted mt-1">{formatSignedCurrency(convertedProfitLoss, baseCurrency)}</div>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-link text-secondary p-1 me-1"
                        title="Edit asset"
                        onClick={() => onEditAsset(asset)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-link text-danger p-1"
                        title="Delete asset"
                        onClick={() => onDeleteAsset(asset)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="pt-3 mt-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2 ft-xs text-muted">
        <span>
          Showing {filteredAssets.length} of {allAssets.length} assets
        </span>
        <span>
          {isDemo
            ? 'Demo portfolio values; sign in to save your own holdings'
            : 'Prices from CoinGecko & Frankfurter APIs'}
        </span>
      </div>
    </div>
  );
}
