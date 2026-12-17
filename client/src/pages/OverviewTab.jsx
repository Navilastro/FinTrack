import KpiCards from '../components/KpiCards.jsx';
import PortfolioCharts from '../components/PortfolioCharts.jsx';
import AssetTable from '../components/AssetTable.jsx';
import MarketWatchlist from '../components/MarketWatchlist.jsx';
import NewsFeed from '../components/NewsFeed.jsx';

export default function OverviewTab({
  assets,
  summary,
  marketData,
  newsData,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onAddAsset,
  onEditAsset,
  onDeleteAsset,
  onTabChange,
  isDemo,
}) {
  return (
    <>
      <KpiCards summary={summary} isDemo={isDemo} />

      <PortfolioCharts assets={assets} />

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

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <MarketWatchlist
            marketData={marketData}
            compact
            onViewMarkets={() => onTabChange('markets')}
          />
        </div>
        <div className="col-12 col-lg-7">
          <NewsFeed newsData={newsData} compact onViewNews={() => onTabChange('news')} />
        </div>
      </div>
    </>
  );
}
