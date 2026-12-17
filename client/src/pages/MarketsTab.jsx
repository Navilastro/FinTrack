import MarketWatchlist from '../components/MarketWatchlist.jsx';

export default function MarketsTab({ marketData, baseCurrency, fxRate }) {
  return <MarketWatchlist marketData={marketData} baseCurrency={baseCurrency} fxRate={fxRate} />;
}
