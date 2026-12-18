import { useEffect, useState } from 'react';
import {
  CRYPTO_OPTIONS,
  FOREX_OPTIONS,
  QUANTITY_DELTAS,
  findKnownAssetName,
} from '../data/assetCatalog.js';
import { convertFromUsd, formatCurrency } from '../utils/formatters.js';

const STRICT_DOT_DECIMAL_PATTERN = /^\d+(\.\d+)?$/;

function getNumericInputError(rawValue, fieldLabel, allowEmpty = false) {
  if (rawValue === '') {
    return allowEmpty ? '' : `${fieldLabel} is required`;
  }
  if (
    !/^[0-9.]+$/.test(rawValue) ||
    (rawValue.match(/\./g) || []).length > 1 ||
    rawValue.startsWith('.')
  ) {
    return `${fieldLabel} must contain only digits and a dot (e.g. 1.5)`;
  }
  if (rawValue.endsWith('.')) {
    return '';
  }
  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed >= 1e10) {
    return `${fieldLabel} must be greater than 0`;
  }
  return '';
}

function getSubmitNumericError(rawValue, fieldLabel) {
  if (!STRICT_DOT_DECIMAL_PATTERN.test(rawValue)) {
    return `${fieldLabel} must contain only digits and a dot (e.g. 1.5)`;
  }
  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed >= 1e10) {
    return `${fieldLabel} must be greater than 0`;
  }
  return '';
}

function formatPricePreset(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '';
  const decimals = num >= 1 ? 2 : 4;
  return String(Number(num.toFixed(decimals)));
}

function getDefaultQuantity(type) {
  return type === 'forex' ? '100' : '1';
}

function getMarketPriceUsd(marketData, type, sym) {
  const normalizedSym = String(sym || '').trim().toUpperCase();
  const bucket = type === 'forex' ? marketData?.forex : marketData?.crypto;
  const raw = bucket?.[normalizedSym]?.price_usd;
  return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? raw : 0;
}

function getDefaultBuyPrice(marketData, type, sym) {
  const livePrice = getMarketPriceUsd(marketData, type, sym);
  return livePrice > 0 ? formatPricePreset(livePrice) : '100';
}

function getPriceDeltas(livePriceUsd, type) {
  const ref = livePriceUsd > 0 ? livePriceUsd : type === 'forex' ? 1 : 100;
  if (ref >= 1000) return [-100, -10, 10, 100];
  if (ref >= 10) return [-10, -1, 1, 10];
  if (ref >= 0.5) return [-0.5, -0.1, 0.1, 0.5];
  return [-0.05, -0.01, 0.01, 0.05];
}

function adjustNumericInput(currentValue, delta, minPositive, fallbackValue = minPositive) {
  if (currentValue !== '' && !STRICT_DOT_DECIMAL_PATTERN.test(currentValue)) {
    return currentValue;
  }
  const parsed = Number(currentValue);
  const hasCurrent = currentValue !== '' && Number.isFinite(parsed) && parsed > 0;
  const base = hasCurrent ? parsed : Number(fallbackValue) > 0 ? Number(fallbackValue) : minPositive;
  const next = base + delta;
  const clamped = next > 0 ? next : minPositive;
  return String(Number(clamped.toFixed(6)));
}

function handleArrowStep(event, stepValue, minPositive, fallbackValue, setter) {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  const delta = event.key === 'ArrowUp' ? Number(stepValue) : -Number(stepValue);
  setter((prev) => adjustNumericInput(prev, delta, minPositive, fallbackValue));
}

function formatDeltaLabel(delta) {
  return delta > 0 ? `+${delta}` : `${delta}`;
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
      setQuantity(getDefaultQuantity('crypto'));
      setAvgBuyPrice(getDefaultBuyPrice(marketData, 'crypto', 'BTC'));
    }
  }, [show, editingAsset]);

  if (!show) return null;

  const catalogOptions = assetType === 'forex' ? FOREX_OPTIONS : CRYPTO_OPTIONS;
  const normalizedSymbol = symbol.trim().toUpperCase();
  const livePriceUsd = getMarketPriceUsd(marketData, assetType, normalizedSymbol);

  const quantityStep = assetType === 'crypto' ? '0.1' : '1';
  const priceStep =
    livePriceUsd > 0 && livePriceUsd < 0.5
      ? '0.001'
      : assetType === 'forex' || (livePriceUsd > 0 && livePriceUsd < 10)
        ? '0.01'
        : '1';
  const priceDeltas = getPriceDeltas(livePriceUsd, assetType);
  const defaultQuantity = getDefaultQuantity(assetType);
  const defaultBuyPrice = getDefaultBuyPrice(marketData, assetType, normalizedSymbol);
  const allowEmptyDefaults = !editingAsset;
  const quantityFieldError = getNumericInputError(quantity, 'Quantity', allowEmptyDefaults);
  const buyPriceFieldError = getNumericInputError(avgBuyPrice, 'Average buy price', allowEmptyDefaults);

  function handleQuickPick(item) {
    setSymbol(item.symbol);
    setAssetName(item.name);
    if (!editingAsset) {
      setAvgBuyPrice(getDefaultBuyPrice(marketData, assetType, item.symbol));
    }
  }

  function handleSymbolChange(nextRaw) {
    const nextSym = nextRaw.toUpperCase();
    setSymbol(nextSym);
    const knownName = findKnownAssetName(assetType, nextSym);
    if (knownName && !editingAsset) {
      setAssetName(knownName);
      setAvgBuyPrice(getDefaultBuyPrice(marketData, assetType, nextSym));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const effectiveQuantityRaw = !editingAsset && quantity === '' ? defaultQuantity : quantity;
    const effectiveBuyPriceRaw = !editingAsset && avgBuyPrice === '' ? defaultBuyPrice : avgBuyPrice;

    if (!symbol.trim()) {
      setError('Symbol is required');
      return;
    }

    const qtyValidationError = getSubmitNumericError(effectiveQuantityRaw, 'Quantity');
    if (qtyValidationError) {
      setError(qtyValidationError);
      return;
    }

    const priceValidationError = getSubmitNumericError(effectiveBuyPriceRaw, 'Average buy price');
    if (priceValidationError) {
      setError(priceValidationError);
      return;
    }

    const parsedQuantity = Number(effectiveQuantityRaw);
    const parsedBuyPrice = Number(effectiveBuyPriceRaw);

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

  const parsedBuyPreview = STRICT_DOT_DECIMAL_PATTERN.test(avgBuyPrice) ? Number(avgBuyPrice) : 0;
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
                      setQuantity(getDefaultQuantity(nextType));
                      setAvgBuyPrice(getDefaultBuyPrice(marketData, nextType, first.symbol));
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
                    type="text"
                    inputMode="decimal"
                    className={`form-control ${quantityFieldError ? 'is-invalid' : ''}`}
                    placeholder={assetType === 'crypto' ? '1' : '100'}
                    value={quantity}
                    onKeyDown={(e) =>
                      handleArrowStep(e, quantityStep, Number(quantityStep), defaultQuantity, setQuantity)
                    }
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                  {quantityFieldError && (
                    <div className="invalid-feedback d-block">{quantityFieldError}</div>
                  )}
                  <div className="d-flex gap-1 flex-wrap mt-2">
                    {QUANTITY_DELTAS.map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        className="btn btn-xs btn-light border"
                        onClick={() =>
                          setQuantity((prev) =>
                            adjustNumericInput(prev, delta, Number(quantityStep), defaultQuantity)
                          )
                        }
                      >
                        {formatDeltaLabel(delta)}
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
                    type="text"
                    inputMode="decimal"
                    className={`form-control ${buyPriceFieldError ? 'is-invalid' : ''}`}
                    placeholder={defaultBuyPrice}
                    value={avgBuyPrice}
                    onKeyDown={(e) =>
                      handleArrowStep(e, priceStep, Number(priceStep), defaultBuyPrice, setAvgBuyPrice)
                    }
                    onChange={(e) => setAvgBuyPrice(e.target.value)}
                    required
                  />
                  {buyPriceFieldError && (
                    <div className="invalid-feedback d-block">{buyPriceFieldError}</div>
                  )}
                  <div className="d-flex gap-1 flex-wrap mt-2">
                    {priceDeltas.map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        className="btn btn-xs btn-light border"
                        onClick={() =>
                          setAvgBuyPrice((prev) =>
                            adjustNumericInput(prev, delta, Number(priceStep), defaultBuyPrice)
                          )
                        }
                      >
                        {formatDeltaLabel(delta)}
                      </button>
                    ))}
                  </div>
                  {showBasePreview && (
                    <div className="ft-xs text-muted mt-1">
                      {formatCurrency(convertFromUsd(parsedBuyPreview, fxRate), baseCurrency, 4)} in {baseCurrency}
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
