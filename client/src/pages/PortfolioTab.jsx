import KpiCards from '../components/KpiCards.jsx';
import AssetTable from '../components/AssetTable.jsx';

export default function PortfolioTab({
  assets,
  summary,
  marketData,
  baseCurrency,
  fxRate,
  compareCurrency,
  onCompareCurrencyChange,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onAddAsset,
  onEditAsset,
  onDeleteAsset,
  isDemo,
}) {
  return (
    <>
      <KpiCards
        summary={summary}
        marketData={marketData}
        baseCurrency={baseCurrency}
        fxRate={fxRate}
        compareCurrency={compareCurrency}
        onCompareCurrencyChange={onCompareCurrencyChange}
        isDemo={isDemo}
      />

      <AssetTable
        assets={assets}
        baseCurrency={baseCurrency}
        fxRate={fxRate}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        typeFilter={typeFilter}
        onTypeFilterChange={onTypeFilterChange}
        onAddAsset={onAddAsset}
        onEditAsset={onEditAsset}
        onDeleteAsset={onDeleteAsset}
        isDemo={isDemo}
      />
    </>
  );
}
