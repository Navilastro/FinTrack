import { useEffect, useState } from 'react';
import {
  CRYPTO_OPTIONS,
  FOREX_OPTIONS,
  QUANTITY_QUICK_FILLS,
  findKnownAssetName,
} from '../data/assetCatalog.js';
import { convertFromUsd, formatCurrency } from '../utils/formatters.js';

function blockNonPositiveNumberKeys(event) {
  if (['-', '+', 'e', 'E'].includes(event.key)) {
    event.preventDefault();
  }
}

function formatPricePreset(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '';
  const decimals = num >= 1 ? 2 : 4;
  return String(Number(num.toFixed(decimals)));
}

export default function AssetModal({
  show,
  editingAsset,
  marketData,
  baseCurrency = 'USD',
  fxRate = 1,
  onClose,
  onSave,
}) {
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

  const catalogOptions = assetType === 'forex' ? FOREX_OPTIONS : CRYPTO_OPTIONS;
  const normalizedSymbol = symbol.trim().toUpperCase();
  const marketBucket = assetType === 'forex' ? marketData?.forex : marketData?.crypto;
  const rawLivePriceUsd = marketBucket?.[normalizedSymbol]?.price_usd;
  const livePriceUsd =
    typeof rawLivePriceUsd === 'number' && Number.isFinite(rawLivePriceUsd) && rawLivePriceUsd > 0
      ? rawLivePriceUsd
      : 0;

  const quantityStep = assetType === 'crypto' ? '0.1' : '1';
  const priceStep = assetType === 'forex' || (livePriceUsd > 0 && livePriceUsd < 10) ? '0.01' : '1';
  const quantityPresets = QUANTITY_QUICK_FILLS[assetType] || QUANTITY_QUICK_FILLS.crypto;
  const pricePresets =
    livePriceUsd > 0
      ? [
          { label: '-5%', value: formatPricePreset(livePriceUsd * 0.95) },
          { label: 'Live', value: formatPricePreset(livePriceUsd) },
          { label: '+5%', value: formatPricePreset(livePriceUsd * 1.05) },
        ]
      : [
          { label: '$1', value: '1' },
          { label: '$10', value: '10' },
          { label: '$100', value: '100' },
          { label: '$1000', value: '1000' },
        ];

  function handleQuickPick(item) {
    setSymbol(item.symbol);
    setAssetName(item.name);
  }

  function handleSymbolChange(nextRaw) {
    const nextSym = nextRaw.toUpperCase();
    setSymbol(nextSym);
    const knownName = findKnownAssetName(assetType, nextSym);
    if (knownName && !editingAsset) {
      setAssetName(knownName);
    }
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
        symbol: normalizedSymbol,
        asset_name: assetName.trim() || normalizedSymbol,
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

  const parsedBuyPreview = Number(avgBuyPrice);
  const showBasePreview =
    baseCurrency !== 'USD' && Number.isFinite(parsedBuyPreview) && parsedBuyPreview > 0;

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

          <form onSubmit={handleSubmit} noValidate>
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
                      const nextList = nextType === 'forex' ? FOREX_OPTIONS : CRYPTO_OPTIONS;
                      const first = nextList[0];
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
                <label className="form-label small fw-semibold mb-1" htmlFor="asset-symbol">
                  Asset Symbol
                </label>
                <div className="d-flex gap-1 flex-wrap mb-2">
                  {catalogOptions.map((item) => (
                    <button
                      key={item.symbol}
                      type="button"
                      className={`btn btn-xs ${
                        normalizedSymbol === item.symbol ? 'btn-primary ft-primary-btn' : 'btn-light border'
                      }`}
                      onClick={() => handleQuickPick(item)}
                    >
                      {item.symbol}
                    </button>
                  ))}
                </div>
                <input
                  id="asset-symbol"
                  type="text"
                  className="form-control text-uppercase"
                  placeholder="e.g., BTC, ETH, XRP, EUR, CHF"
                  value={symbol}
                  onChange={(e) => handleSymbolChange(e.target.value)}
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
                    step={quantityStep}
                    min={quantityStep}
                    className="form-control"
                    placeholder={assetType === 'crypto' ? '0.5' : '100'}
                    value={quantity}
                    onKeyDown={blockNonPositiveNumberKeys}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                  <div className="d-flex gap-1 flex-wrap mt-2">
                    {quantityPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`btn btn-xs ${
                          quantity === preset ? 'btn-primary ft-primary-btn' : 'btn-light border'
                        }`}
                        onClick={() => setQuantity(preset)}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-sm-6">
                  <label className="form-label small fw-semibold" htmlFor="asset-buy-price">
                    Avg. Buy Price (USD)
                  </label>
                  <input
                    id="asset-buy-price"
                    type="number"
                    step={priceStep}
                    min={priceStep}
                    className="form-control"
                    placeholder={livePriceUsd > 0 ? formatPricePreset(livePriceUsd) : '100.00'}
                    value={avgBuyPrice}
                    onKeyDown={blockNonPositiveNumberKeys}
                    onChange={(e) => setAvgBuyPrice(e.target.value)}
                    required
                  />
                  <div className="d-flex gap-1 flex-wrap mt-2">
                    {pricePresets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        className={`btn btn-xs ${
                          avgBuyPrice === preset.value ? 'btn-primary ft-primary-btn' : 'btn-light border'
                        }`}
                        onClick={() => setAvgBuyPrice(preset.value)}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  {showBasePreview && (
                    <div className="ft-xs text-muted mt-1">
                      &approx; {formatCurrency(convertFromUsd(parsedBuyPreview, fxRate), baseCurrency, 4)} in {baseCurrency}
                    </div>
                  )}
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
