import KpiCards from '../components/KpiCards.jsx';
import AssetTable from '../components/AssetTable.jsx';

export default function PortfolioTab({
  assets,
  summary,
  baseCurrency,
  fxRate,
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
      <KpiCards summary={summary} baseCurrency={baseCurrency} fxRate={fxRate} isDemo={isDemo} />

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
