import { Bell } from 'lucide-react';
import { Asset, PriceAlert } from '../../types/terminal';
import { formatAssetPrice } from '../../utils/format';
import { LottieIcon } from '../LottieIcon';
import { Sparkline } from '../Sparkline';

interface WatchlistPageProps {
  watchlist: string[];
  alerts: PriceAlert[];
  assetMap: Record<string, Asset>;
  onOpenStockDetail: (symbol: string) => void;
  onToggleWatchlist: (symbol: string) => void;
  onOpenAlertModal: (symbol?: string) => void;
  onDeleteAlert: (id: number) => void;
}

export function WatchlistPage({
  watchlist,
  alerts,
  assetMap,
  onOpenStockDetail,
  onToggleWatchlist,
  onOpenAlertModal,
  onDeleteAlert,
}: WatchlistPageProps) {
  return (
    <div className="page-fade">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h2 className="text-[19px] font-bold tracking-[-0.02em]">Watchlist & Price Alerts</h2>
          <p className="text-[12.5px] text-[#94a3b8]">
            Starred instruments persisted locally with automated trigger monitoring
          </p>
        </div>
        <button type="button" onClick={() => onOpenAlertModal()} className="btn-primary">
          <Bell size={15} strokeWidth={2.2} />
          Set Price Alert
        </button>
      </div>

      <div className="glass-card p-4 mb-4">
        {watchlist.length === 0 ? (
          <div className="text-center py-9 px-3">
            <LottieIcon name="emptyState" loop className="w-[110px] h-[110px] mx-auto" />
            <h4 className="mt-2 font-bold text-[15px]">Watchlist is Empty</h4>
            <p className="muted text-[12.5px] mt-1">
              Star any stock across the terminal to track real-time ticks here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="terminal-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Price</th>
                  <th>24h %</th>
                  <th>Trend</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((sym) => {
                  const a = assetMap[sym];
                  if (!a) return null;
                  const isPos = a.change >= 0;
                  return (
                    <tr key={a.symbol} onClick={() => onOpenStockDetail(a.symbol)}>
                      <td>
                        <span className="mono font-bold">{a.symbol}</span>{' '}
                        <span className="muted">{a.name}</span>
                      </td>
                      <td className="mono">{formatAssetPrice(a)}</td>
                      <td className={`mono ${isPos ? 'pos' : 'neg'}`}>
                        {isPos ? '+' : ''}
                        {a.change.toFixed(2)}%
                      </td>
                      <td>
                        <Sparkline history={a.history} isPos={isPos} />
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenAlertModal(a.symbol)}
                            className="btn-ghost !py-1 !px-2.5 !text-[11px]"
                          >
                            Alert
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWatchlist(a.symbol)}
                            className="btn-ghost !py-1 !px-2.5 !text-[11px] !text-[#ff3b5c]"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="glass-card p-4">
        <h3 className="text-[14.5px] font-bold mb-3">Active Price Alerts</h3>
        {alerts.length === 0 ? (
          <div className="muted text-[12.5px]">
            No active price triggers. Click &quot;Set Price Alert&quot; above to monitor breakouts.
          </div>
        ) : (
          <div className="grid gap-2.5">
            {alerts.map((al) => {
              const a = assetMap[al.symbol];
              if (!a) return null;
              return (
                <div
                  key={al.id}
                  className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075] flex justify-between items-center gap-3 flex-wrap"
                >
                  <div className="text-[13px]">
                    <span className="mono font-bold">{al.symbol}</span>
                    <span className="muted mx-1.5">
                      {al.condition === 'ABOVE' ? 'Crosses Above' : 'Crosses Below'}
                    </span>
                    <span className="mono gold font-bold">{formatAssetPrice(a, al.target)}</span>
                    <span className="muted text-[11.5px] ml-2">(Now: {formatAssetPrice(a)})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteAlert(al.id)}
                    className="btn-ghost !py-1 !px-2.5 !text-[11px] !text-[#ff3b5c]"
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
