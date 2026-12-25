import { X } from 'lucide-react';
import { Asset } from '../types/terminal';
import { formatAssetPrice, formatCompact } from '../utils/format';

interface StockDetailDrawerProps {
  asset: Asset | null;
  starred: boolean;
  onClose: () => void;
  onLoadChart: (symbol: string) => void;
  onTrade: (symbol: string) => void;
  onToggleWatchlist: (symbol: string) => void;
  onAskAi: (symbol: string) => void;
}

export function StockDetailDrawer({
  asset,
  starred,
  onClose,
  onLoadChart,
  onTrade,
  onToggleWatchlist,
  onAskAi,
}: StockDetailDrawerProps) {
  const open = Boolean(asset);
  if (!asset) {
    return (
      <>
        <div className="fixed inset-0 bg-[#02040a]/65 backdrop-blur-sm z-[75] opacity-0 pointer-events-none transition-opacity" />
        <aside className="fixed top-0 right-0 bottom-0 w-[min(520px,100vw)] bg-[#080d1a]/[0.97] border-l border-white/[0.075] z-[76] translate-x-full transition-transform duration-300" />
      </>
    );
  }

  const isPos = asset.change >= 0;
  const recent = asset.history.slice(-8);
  const dayLow = Math.min(...recent.map((b) => b.l));
  const dayHigh = Math.max(...recent.map((b) => b.h));
  const posPct = Math.min(98, Math.max(2, ((asset.price - dayLow) / (dayHigh - dayLow || 1)) * 100));

  const buyPct = asset.change > 0 ? 68 : 52;
  const holdPct = 24;
  const sellPct = 100 - buyPct - holdPct;
  const targetPrice = asset.price * (1.12 + buyPct / 500);

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-[#02040a]/65 backdrop-blur-sm z-[75] transition-opacity duration-200 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      />
      <aside
        className={`fixed top-0 right-0 bottom-0 w-[min(520px,100vw)] bg-[#080d1a]/[0.97] backdrop-blur-2xl border-l border-white/[0.075] z-[76] p-[22px] overflow-y-auto shadow-[-20px_0_60px_rgba(0,0,0,0.7)] transition-transform duration-300 ease-out ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex justify-between items-start gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 text-[11.5px] font-semibold">
              <span className="text-[#94a3b8]">{asset.market}</span>
              <span className="text-[#64748b]" aria-hidden="true">·</span>
              <span className="text-[#f5c451]">{asset.sector}</span>
            </div>
            <h2 className="text-[22px] font-extrabold mt-1">
              {asset.symbol} — {asset.name}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close drawer">
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>

        <div className="flex items-baseline gap-3 mb-3.5 flex-wrap">
          <span className="mono text-[32px] font-extrabold">{formatAssetPrice(asset)}</span>
          <span className={`mono text-[15px] font-bold ${isPos ? 'pos' : 'neg'}`}>
            {isPos ? '+' : ''}
            {asset.change.toFixed(2)}% Today
          </span>
        </div>

        <div className="flex gap-2 flex-wrap mb-[18px]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLoadChart(asset.symbol);
            }}
            className="btn-primary"
          >
            Load in Chart
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onTrade(asset.symbol);
            }}
            className="btn-ghost"
          >
            Trade {asset.symbol}
          </button>
          <button
            type="button"
            onClick={() => onToggleWatchlist(asset.symbol)}
            className="btn-ghost"
          >
            {starred ? 'Starred' : 'Add Watchlist'}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onAskAi(asset.symbol);
            }}
            className="btn-ghost"
          >
            AI Analysis
          </button>
        </div>

        <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075] mb-3.5">
          <div className="flex justify-between text-[11.5px] mb-2.5">
            <span className="muted">Intraday Range</span>
            <span className="mono">
              {formatAssetPrice(asset, dayLow)} — {formatAssetPrice(asset, dayHigh)}
            </span>
          </div>
          <div className="range-track mb-1.5">
            <div className="range-dot" style={{ left: `${posPct}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 my-4">
          <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075]">
            <div className="muted text-[11px]">Market Cap</div>
            <div className="mono font-bold">{formatCompact(asset.marketCap)}</div>
          </div>
          <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075]">
            <div className="muted text-[11px]">P/E Ratio</div>
            <div className="mono font-bold">{asset.market === 'Crypto' ? 'N/A' : `${asset.pe}x`}</div>
          </div>
          <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075]">
            <div className="muted text-[11px]">EPS (TTM)</div>
            <div className="mono font-bold">
              {asset.market === 'Crypto' ? 'N/A' : formatAssetPrice(asset, asset.eps)}
            </div>
          </div>
          <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075]">
            <div className="muted text-[11px]">Dividend Yield</div>
            <div className="mono font-bold">{asset.divYield}%</div>
          </div>
          <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075]">
            <div className="muted text-[11px]">52W High / Low</div>
            <div className="mono font-bold text-[12px]">
              {formatAssetPrice(asset, asset.high52)} / {formatAssetPrice(asset, asset.low52)}
            </div>
          </div>
          <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075]">
            <div className="muted text-[11px]">24h Volume / Beta</div>
            <div className="mono font-bold text-[12px]">
              {(asset.volume / 1e6).toFixed(1)}M · β {asset.beta}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075] mb-3.5">
          <div className="flex justify-between items-center gap-2">
            <span className="font-bold text-[13px]">Institutional Analyst Consensus</span>
            <span className="mono gold font-bold text-[12px]">
              Target: {formatAssetPrice(asset, targetPrice)}
            </span>
          </div>
          <div className="flex h-2.5 rounded-full overflow-hidden gap-0.5 my-2">
            <div style={{ width: `${buyPct}%`, background: 'var(--green)' }} />
            <div style={{ width: `${holdPct}%`, background: 'var(--gold)' }} />
            <div style={{ width: `${sellPct}%`, background: 'var(--red)' }} />
          </div>
          <div className="flex justify-between text-[11px] mono">
            <span className="pos">Buy {buyPct}%</span>
            <span className="gold">Hold {holdPct}%</span>
            <span className="neg">Sell {sellPct}%</span>
          </div>
        </div>

        <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075]">
          <div className="font-bold text-[13px] mb-1.5">About {asset.name}</div>
          <p className="muted text-[12.5px] leading-[1.6]">
            {asset.name} ({asset.symbol}) is a premier constituent within the {asset.market} {asset.sector}{' '}
            complex. Institutional desk telemetry tracks strong liquidity depth, active derivatives positioning,
            and consistent benchmark correlation across global macro cycles.
          </p>
        </div>
      </aside>
    </>
  );
}
