import KpiCards from '../components/KpiCards.jsx';
import AssetTable from '../components/AssetTable.jsx';

export default function PortfolioTab({
  assets,
  summary,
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
      <KpiCards summary={summary} isDemo={isDemo} />

      <AssetTable
        assets={assets}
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
