import { useEffect, useState } from 'react';

const QUICK_PICKS = {
  crypto: [
    { symbol: 'BTC', name: 'Bitcoin' },
    { symbol: 'ETH', name: 'Ethereum' },
    { symbol: 'SOL', name: 'Solana' },
    { symbol: 'BNB', name: 'BNB' },
  ],
  forex: [
    { symbol: 'EUR', name: 'Euro' },
    { symbol: 'GBP', name: 'British Pound' },
    { symbol: 'USD', name: 'US Dollar' },
    { symbol: 'TRY', name: 'Turkish Lira' },
  ],
};

export default function AssetModal({ show, editingAsset, onClose, onSave }) {
  const [assetType, setAssetType] = useState('crypto');
  const [symbol, setSymbol] = useState('');
  const [assetName, setAssetName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [avgBuyPrice, setAvgBuyPrice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!show) return;
    setError('');
    if (editingAsset) {
      setAssetType(editingAsset.asset_type);
      setSymbol(editingAsset.symbol);
      setAssetName(editingAsset.asset_name);
      setQuantity(String(editingAsset.quantity));
      setAvgBuyPrice(String(editingAsset.avg_buy_price));
    } else {
      setAssetType('crypto');
      setSymbol('BTC');
      setAssetName('Bitcoin');
      setQuantity('');
      setAvgBuyPrice('');
    }
  }, [show, editingAsset]);

  if (!show) return null;

  function handleQuickPick(item) {
    setSymbol(item.symbol);
    setAssetName(item.name);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const parsedQuantity = Number(quantity);
    const parsedBuyPrice = Number(avgBuyPrice);

    if (!symbol.trim()) {
      setError('Symbol is required');
      return;
    }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }
    if (!Number.isFinite(parsedBuyPrice) || parsedBuyPrice <= 0) {
      setError('Average buy price must be greater than 0');
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        asset_type: assetType,
        symbol: symbol.trim().toUpperCase(),
        asset_name: assetName.trim() || symbol.trim().toUpperCase(),
        quantity: parsedQuantity,
        avg_buy_price: parsedBuyPrice,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save asset');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal d-block ft-modal-backdrop" tabIndex="-1" role="dialog" aria-modal="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header border-0 pb-0 px-4 pt-4">
            <h5 className="modal-title fw-bold">
              {editingAsset ? `Edit ${editingAsset.symbol} Holding` : 'Add New Asset to Portfolio'}
            </h5>
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body px-4 pt-3">
              {error && (
                <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                  {error}
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="asset-type">
                  Asset Category
                </label>
                <select
                  id="asset-type"
                  className="form-select"
                  value={assetType}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setAssetType(nextType);
                    if (!editingAsset) {
                      const first = QUICK_PICKS[nextType][0];
                      setSymbol(first.symbol);
                      setAssetName(first.name);
                    }
                  }}
                >
                  <option value="crypto">Cryptocurrency (CoinGecko)</option>
                  <option value="forex">Foreign Currency (Frankfurter)</option>
                </select>
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label small fw-semibold mb-0" htmlFor="asset-symbol">
                    Asset Symbol
                  </label>
                  <div className="d-flex gap-1 flex-wrap">
                    {QUICK_PICKS[assetType].map((item) => (
                      <button
                        key={item.symbol}
                        type="button"
                        className={`btn btn-xs ${
                          symbol.toUpperCase() === item.symbol ? 'btn-primary ft-primary-btn' : 'btn-light border'
                        }`}
                        onClick={() => handleQuickPick(item)}
                      >
                        {item.symbol}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="asset-symbol"
                  type="text"
                  className="form-control text-uppercase"
                  placeholder="e.g., BTC, ETH, EUR"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="asset-name">
                  Asset Name
                </label>
                <input
                  id="asset-name"
                  type="text"
                  className="form-control"
                  placeholder="e.g., Bitcoin, Euro"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  required
                />
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold" htmlFor="asset-quantity">
                    Quantity
                  </label>
                  <input
                    id="asset-quantity"
                    type="number"
                    step="any"
                    min="0.00000001"
                    className="form-control"
                    placeholder="0.50"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold" htmlFor="asset-buy-price">
                    Avg. Buy Price (USD)
                  </label>
                  <input
                    id="asset-buy-price"
                    type="number"
                    step="any"
                    min="0.000001"
                    className="form-control"
                    placeholder="3100.00"
                    value={avgBuyPrice}
                    onChange={(e) => setAvgBuyPrice(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer border-0 px-4 pb-4 pt-3">
              <button type="button" className="btn btn-light border" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary ft-primary-btn px-4" disabled={submitting}>
                {submitting ? 'Saving...' : editingAsset ? 'Update Asset' : 'Save Asset'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
