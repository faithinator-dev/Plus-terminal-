import { useMemo, useState } from 'react';
import { Asset } from '../../types/terminal';
import { formatAssetPrice, formatCompact } from '../../utils/format';
import { PillTabs } from '../PillTabs';
import { Sparkline } from '../Sparkline';
import { StarButton } from '../StarButton';

interface MarketsPageProps {
  assets: Asset[];
  watchlist: string[];
  onOpenStockDetail: (symbol: string) => void;
  onToggleWatchlist: (symbol: string) => void;
}

type MarketCat = 'ALL' | 'US' | 'Nigeria' | 'Crypto';

export function MarketsPage({
  assets,
  watchlist,
  onOpenStockDetail,
  onToggleWatchlist,
}: MarketsPageProps) {
  const [cat, setCat] = useState<MarketCat>('ALL');

  const filtered = useMemo(
    () => assets.filter((a) => cat === 'ALL' || a.market === cat),
    [assets, cat]
  );

  return (
    <div className="page-fade">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h2 className="text-[19px] font-bold tracking-[-0.02em]">Global Markets Directory</h2>
          <p className="text-[12.5px] text-[#94a3b8]">
            Real-time feed across US Equities, Nigerian Exchange (NGX), Crypto & Global Commodities
          </p>
        </div>
        <PillTabs
          value={cat}
          onChange={setCat}
          options={[
            { value: 'ALL', label: `All (${assets.length})` },
            { value: 'US', label: 'US Equities' },
            { value: 'Nigeria', label: 'Nigeria NGX' },
            { value: 'Crypto', label: 'Crypto & Commodities' },
          ]}
        />
      </div>

      <div className="glass-card p-3.5">
        <div className="overflow-x-auto">
          <table className="terminal-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Company / Asset</th>
                <th>Market</th>
                <th>Sector</th>
                <th>Price</th>
                <th>24h Change</th>
                <th>Volume</th>
                <th>Market Cap</th>
                <th>7D Trend</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => {
                const isPos = a.change >= 0;
                return (
                  <tr key={a.symbol} onClick={() => onOpenStockDetail(a.symbol)}>
                    <td className="mono font-bold">{a.symbol}</td>
                    <td>{a.name}</td>
                    <td>
                      <span className="mono text-[10.5px] text-[#94a3b8]">{a.market}</span>
                    </td>
                    <td className="muted">{a.sector}</td>
                    <td className={`mono ${a.flash}`}>{formatAssetPrice(a)}</td>
                    <td className={`mono ${isPos ? 'pos' : 'neg'}`}>
                      {isPos ? '+' : ''}
                      {a.change.toFixed(2)}%
                    </td>
                    <td className="mono muted">{(a.volume / 1e6).toFixed(1)}M</td>
                    <td className="mono">{formatCompact(a.marketCap)}</td>
                    <td>
                      <Sparkline history={a.history} isPos={isPos} />
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <StarButton
                        starred={watchlist.includes(a.symbol)}
                        onToggle={() => onToggleWatchlist(a.symbol)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
