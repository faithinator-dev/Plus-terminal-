import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Asset } from '../../types/terminal';
import { formatAssetPrice, formatCompact, toUSD } from '../../utils/format';

interface ScreenerPageProps {
  assets: Asset[];
  onOpenStockDetail: (symbol: string) => void;
  onOpenTradeModal: (symbol: string) => void;
}

type SortKey = 'symbol' | 'price' | 'change' | 'volume' | 'marketCap' | 'pe';

export function ScreenerPage({ assets, onOpenStockDetail, onOpenTradeModal }: ScreenerPageProps) {
  const [search, setSearch] = useState('');
  const [market, setMarket] = useState('ALL');
  const [sector, setSector] = useState('ALL');
  const [changeFilter, setChangeFilter] = useState('ALL');
  const [cap, setCap] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'marketCap', dir: -1 });

  const toggleSort = (key: SortKey) => {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === 1 ? -1 : 1 } : { key, dir: -1 }));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = assets.filter((a) => {
      if (q && !a.symbol.toLowerCase().includes(q) && !a.name.toLowerCase().includes(q)) return false;
      if (market !== 'ALL' && a.market !== market) return false;
      if (sector !== 'ALL' && a.sector !== sector) return false;
      if (toUSD(a, a.price) > maxPrice) return false;
      if (changeFilter === 'POS' && a.change <= 0) return false;
      if (changeFilter === 'STRONG_POS' && a.change <= 2) return false;
      if (changeFilter === 'NEG' && a.change >= 0) return false;
      if (changeFilter === 'DIP' && a.change >= -2) return false;
      if (cap === 'MEGA' && a.marketCap <= 200e9) return false;
      if (cap === 'LARGE' && (a.marketCap < 10e9 || a.marketCap > 200e9)) return false;
      if (cap === 'MID' && a.marketCap >= 10e9) return false;
      return true;
    });
    return list.sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : -1) * sort.dir);
  }, [assets, cap, changeFilter, market, maxPrice, search, sector, sort]);

  const renderSortArrow = (key: SortKey) => {
    if (sort.key !== key) return null;
    return sort.dir === 1 ? (
      <ArrowUp size={12} className="inline ml-1 text-[#f5c451]" />
    ) : (
      <ArrowDown size={12} className="inline ml-1 text-[#f5c451]" />
    );
  };

  return (
    <div className="page-fade">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h2 className="text-[19px] font-bold tracking-[-0.02em]">Institutional Equity & Crypto Screener</h2>
          <p className="text-[12.5px] text-[#94a3b8]">
            Instant multi-factor filtering across all tracked instruments
          </p>
        </div>
        <span className="mono text-[11px] font-semibold text-[#f5c451]">{filtered.length} matches</span>
      </div>

      <div className="glass-card p-4 mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 items-end">
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[#94a3b8]">Search Symbol / Name</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="terminal-input"
            placeholder="e.g. NVDA, GTCO, BTC..."
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[#94a3b8]">Market</label>
          <select value={market} onChange={(e) => setMarket(e.target.value)} className="terminal-select">
            <option value="ALL">All Markets</option>
            <option value="US">United States</option>
            <option value="Nigeria">Nigeria (NGX)</option>
            <option value="Crypto">Crypto & Commodities</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[#94a3b8]">Sector</label>
          <select value={sector} onChange={(e) => setSector(e.target.value)} className="terminal-select">
            <option value="ALL">All Sectors</option>
            <option value="Technology">Technology</option>
            <option value="Banking">Banking</option>
            <option value="Oil & Gas">Oil & Gas</option>
            <option value="Telecom">Telecom</option>
            <option value="Consumer">Consumer</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Crypto">Crypto</option>
            <option value="Commodities">Commodities</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[#94a3b8]">% Change</label>
          <select value={changeFilter} onChange={(e) => setChangeFilter(e.target.value)} className="terminal-select">
            <option value="ALL">Any Performance</option>
            <option value="POS">Gainers (&gt; 0%)</option>
            <option value="STRONG_POS">Breakout (&gt; +2%)</option>
            <option value="NEG">Losers (&lt; 0%)</option>
            <option value="DIP">Pullback (&lt; -2%)</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[#94a3b8]">Market Cap</label>
          <select value={cap} onChange={(e) => setCap(e.target.value)} className="terminal-select">
            <option value="ALL">Any Cap</option>
            <option value="MEGA">Mega (&gt; $200B)</option>
            <option value="LARGE">Large ($10B - $200B)</option>
            <option value="MID">Mid / Small (&lt; $10B)</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-[#94a3b8]">
            Max Price ($): <span className="mono gold">${maxPrice.toLocaleString()}</span>
          </label>
          <input
            type="range"
            className="terminal-range h-[38px]"
            min={10}
            max={100000}
            step={10}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="glass-card p-3.5">
        <div className="overflow-x-auto">
          <table className="terminal-table">
            <thead>
              <tr>
                <th className="sortable" onClick={() => toggleSort('symbol')}>
                  Symbol{renderSortArrow('symbol')}
                </th>
                <th>Market / Sector</th>
                <th className="sortable" onClick={() => toggleSort('price')}>
                  Price{renderSortArrow('price')}
                </th>
                <th className="sortable" onClick={() => toggleSort('change')}>
                  Change %{renderSortArrow('change')}
                </th>
                <th className="sortable" onClick={() => toggleSort('volume')}>
                  Volume{renderSortArrow('volume')}
                </th>
                <th className="sortable" onClick={() => toggleSort('marketCap')}>
                  Market Cap{renderSortArrow('marketCap')}
                </th>
                <th className="sortable" onClick={() => toggleSort('pe')}>
                  P/E{renderSortArrow('pe')}
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 muted">
                    No instruments match the current filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => {
                  const isPos = a.change >= 0;
                  return (
                    <tr key={a.symbol} onClick={() => onOpenStockDetail(a.symbol)}>
                      <td>
                        <span className="mono font-bold">{a.symbol}</span>{' '}
                        <span className="muted text-[11.5px]">{a.name}</span>
                      </td>
                      <td>
                        <span className="mono text-[11px] text-[#94a3b8]">
                          {a.market} · {a.sector}
                        </span>
                      </td>
                      <td className="mono">{formatAssetPrice(a)}</td>
                      <td className={`mono ${isPos ? 'pos' : 'neg'}`}>
                        {isPos ? '+' : ''}
                        {a.change.toFixed(2)}%
                      </td>
                      <td className="mono muted">{(a.volume / 1e6).toFixed(1)}M</td>
                      <td className="mono">{formatCompact(a.marketCap)}</td>
                      <td className="mono muted">{a.market === 'Crypto' ? '—' : `${a.pe}x`}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => onOpenTradeModal(a.symbol)}
                          className="btn-ghost !py-1 !px-2.5 !text-[11px]"
                        >
                          Trade
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
