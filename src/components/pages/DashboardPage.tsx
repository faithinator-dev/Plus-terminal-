import { useMemo } from 'react';
import { Asset, ChartType, MarketIndex, MoversTab, Timeframe } from '../../types/terminal';
import { HEAT_PICKS } from '../../data/markets';
import { formatAssetPrice } from '../../utils/format';
import { MainChart } from '../MainChart';
import { PillTabs } from '../PillTabs';
import { Sparkline } from '../Sparkline';
import { StarButton } from '../StarButton';

interface DashboardPageProps {
  indices: MarketIndex[];
  assets: Asset[];
  assetMap: Record<string, Asset>;
  selectedSymbol: string;
  timeframe: Timeframe;
  chartType: ChartType;
  showMA: boolean;
  moversTab: MoversTab;
  watchlist: string[];
  chartLoading: boolean;
  tickVersion: number;
  onSelectChartStock: (symbol: string) => void;
  onOpenStockDetail: (symbol: string) => void;
  onToggleWatchlist: (symbol: string) => void;
  onTimeframeChange: (tf: Timeframe) => void;
  onChartTypeChange: (ct: ChartType) => void;
  onToggleMA: () => void;
  onMoversTabChange: (tab: MoversTab) => void;
}

export function DashboardPage({
  indices,
  assets,
  assetMap,
  selectedSymbol,
  timeframe,
  chartType,
  showMA,
  moversTab,
  watchlist,
  chartLoading,
  tickVersion,
  onSelectChartStock,
  onOpenStockDetail,
  onToggleWatchlist,
  onTimeframeChange,
  onChartTypeChange,
  onToggleMA,
  onMoversTabChange,
}: DashboardPageProps) {
  const activeAsset = assetMap[selectedSymbol] || assets[0];

  const movers = useMemo(() => {
    const list = [...assets];
    if (moversTab === 'gainers') list.sort((a, b) => b.change - a.change);
    else if (moversTab === 'losers') list.sort((a, b) => a.change - b.change);
    else list.sort((a, b) => b.volume - a.volume);
    return list.slice(0, 8);
  }, [assets, moversTab]);

  const fearGreed = useMemo(() => {
    const posCount = assets.filter((a) => a.change >= 0).length;
    const ratio = posCount / (assets.length || 1);
    const score = Math.min(94, Math.max(14, Math.round(35 + ratio * 55)));
    const deg = -90 + (score / 100) * 180;
    let label = 'NEUTRAL';
    let cls = 'gold';
    if (score >= 75) {
      label = 'EXTREME GREED';
      cls = 'pos';
    } else if (score >= 56) {
      label = 'GREED';
      cls = 'pos';
    } else if (score <= 25) {
      label = 'EXTREME FEAR';
      cls = 'neg';
    } else if (score <= 44) {
      label = 'FEAR';
      cls = 'neg';
    }
    return { score, deg, label, cls };
  }, [assets]);

  const handleCardTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(600px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-3px)`;
  };

  const resetCardTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = '';
  };

  return (
    <div className="page-fade">
      {/* 6 Market Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5 mb-[18px]">
        {indices.map((m, idx) => {
          const isPos = m.change >= 0;
          return (
            <div
              key={m.id}
              onClick={() => onSelectChartStock(m.linkSym)}
              onMouseMove={handleCardTilt}
              onMouseLeave={resetCardTilt}
              className="glass-card lift p-3.5 cursor-pointer will-change-transform slide-up"
              style={{ animationDelay: `${idx * 0.04}s` }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] font-semibold text-[#94a3b8] truncate">{m.name}</span>
                <span className="mono text-[10px] px-1.5 py-0.5 rounded-[5px] bg-white/[0.06] text-[#64748b] whitespace-nowrap shrink-0">
                  {m.tag}
                </span>
              </div>
              <div className="mono text-[17px] font-bold tracking-[-0.02em] mb-1">
                {m.isCurrency ? '$' : ''}
                {m.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="flex items-end justify-between gap-1.5">
                <span className={`mono text-[11.5px] font-semibold ${isPos ? 'pos' : 'neg'}`}>
                  {isPos ? '+' : ''}
                  {m.change.toFixed(2)}%
                </span>
                <Sparkline history={m.history} isPos={isPos} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Chart + Movers Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.65fr_1fr] gap-4 mb-[18px]">
        <div className="glass-card p-[18px] flex flex-col min-h-[495px] slide-up">
          <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-[42px] h-[42px] rounded-[12px] bg-gradient-to-br from-[#f5c451]/[0.18] to-[#38bdf8]/[0.12] border border-[#f5c451]/[0.35] grid place-items-center mono font-bold text-[11px] text-[#f5c451] shrink-0">
                {activeAsset.symbol.slice(0, 6)}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-[17px] font-bold">{activeAsset.name}</h2>
                  <span className="mono text-[10px] px-1.5 py-0.5 rounded-[5px] bg-white/[0.06] text-[#94a3b8]">
                    {activeAsset.market} · {activeAsset.sector}
                  </span>
                  <StarButton
                    starred={watchlist.includes(activeAsset.symbol)}
                    onToggle={() => onToggleWatchlist(activeAsset.symbol)}
                    size={16}
                  />
                </div>
                <div className="flex items-baseline gap-2.5 mt-0.5 flex-wrap">
                  <span className="mono text-[21px] font-bold">{formatAssetPrice(activeAsset)}</span>
                  <span className={`mono text-[12.5px] font-semibold ${activeAsset.change >= 0 ? 'pos' : 'neg'}`}>
                    {activeAsset.change >= 0 ? '+' : ''}
                    {activeAsset.change.toFixed(2)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenStockDetail(activeAsset.symbol)}
                    className="btn-ghost !py-[3px] !px-2.5 !text-[11px] ml-1"
                  >
                    Full Fundamentals
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-2">
              <PillTabs
                value={timeframe}
                onChange={onTimeframeChange}
                options={[
                  { value: '1D', label: '1D' },
                  { value: '1W', label: '1W' },
                  { value: '1M', label: '1M' },
                  { value: '1Y', label: '1Y' },
                ]}
              />
              <PillTabs
                value={chartType}
                onChange={onChartTypeChange}
                options={[
                  { value: 'candle', label: 'Candlestick' },
                  { value: 'line', label: 'Line' },
                  { value: 'area', label: 'Area' },
                ]}
              />
              <button
                type="button"
                onClick={onToggleMA}
                className={`btn-ghost !py-1.5 !px-2.5 !text-[11.5px] ${showMA ? '!border-[#f5c451]/40 !text-[#f5c451]' : '!text-[#94a3b8]'}`}
              >
                MA20: {showMA ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <MainChart
            asset={activeAsset}
            timeframe={timeframe}
            chartType={chartType}
            showMA={showMA}
            loading={chartLoading}
            tickVersion={tickVersion}
          />
        </div>

        {/* Live Market Movers */}
        <div className="glass-card p-[18px] flex flex-col slide-up" style={{ animationDelay: '0.08s' }}>
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <h3 className="text-[15px] font-bold">Live Market Movers</h3>
            <PillTabs
              value={moversTab}
              onChange={onMoversTabChange}
              options={[
                { value: 'gainers', label: 'Gainers' },
                { value: 'losers', label: 'Losers' },
                { value: 'active', label: 'Active' },
              ]}
            />
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="terminal-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Price</th>
                  <th>24h %</th>
                  <th>Vol</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {movers.map((a) => {
                  const isPos = a.change >= 0;
                  return (
                    <tr key={a.symbol} onClick={() => onSelectChartStock(a.symbol)}>
                      <td>
                        <div className="font-bold mono">{a.symbol}</div>
                        <div className="muted text-[11px] max-w-[110px] truncate">{a.name}</div>
                      </td>
                      <td className={`mono ${a.flash}`}>{formatAssetPrice(a)}</td>
                      <td className={`mono ${isPos ? 'pos' : 'neg'}`}>
                        {isPos ? '+' : ''}
                        {a.change.toFixed(2)}%
                      </td>
                      <td className="mono muted">{(a.volume / 1e6).toFixed(1)}M</td>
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

      {/* Heatmap + Fear & Greed Gauge */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.75fr_1fr] gap-4">
        <div className="glass-card p-[18px] slide-up" style={{ animationDelay: '0.14s' }}>
          <div className="flex items-start justify-between flex-wrap gap-2 mb-1">
            <div>
              <h3 className="text-[15px] font-bold">Market Cap & Sector Heatmap</h3>
              <p className="text-[12.5px] text-[#94a3b8]">
                Technology, Banking, Oil & Gas, Telecom, Consumer — sized by cap
              </p>
            </div>
            <span className="mono text-[10px] px-1.5 py-0.5 rounded-[5px] bg-white/[0.06] text-[#94a3b8] whitespace-nowrap">
              LIVE INTENSITY
            </span>
          </div>
          <div className="grid grid-cols-6 md:grid-cols-12 auto-rows-[52px] gap-1.5 mt-3">
            {HEAT_PICKS.map((item) => {
              const a = assetMap[item.sym];
              if (!a) return null;
              const intensity = Math.min(0.82, Math.max(0.18, Math.abs(a.change) * 0.22 + 0.16));
              const bg = a.change >= 0 ? `rgba(0, 210, 130, ${intensity})` : `rgba(235, 48, 82, ${intensity})`;
              return (
                <button
                  type="button"
                  key={item.sym}
                  onClick={() => onOpenStockDetail(a.symbol)}
                  style={{
                    gridColumn: `span ${item.col}`,
                    gridRow: `span ${item.row}`,
                    background: bg,
                  }}
                  className="text-left rounded-[9px] px-2.5 py-2 flex flex-col justify-between cursor-pointer border border-white/[0.08] overflow-hidden transition-transform duration-200 hover:scale-[1.025] hover:brightness-110 hover:z-10"
                >
                  <div>
                    <div className="mono font-bold text-[12px] text-white truncate">{a.symbol}</div>
                    <div className="text-[10px] text-white/80 truncate">{a.sector}</div>
                  </div>
                  <div className="mono text-[11px] font-bold text-white">
                    {a.change >= 0 ? '+' : ''}
                    {a.change.toFixed(2)}%
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-card p-[18px] slide-up" style={{ animationDelay: '0.18s' }}>
          <div className="flex items-start justify-between flex-wrap gap-2 mb-1">
            <div>
              <h3 className="text-[15px] font-bold">Fear & Greed Index</h3>
              <p className="text-[12.5px] text-[#94a3b8]">Multi-factor liquidity & momentum</p>
            </div>
            <span className="mono text-[10px] px-1.5 py-0.5 rounded-[5px] bg-white/[0.06] text-[#94a3b8] whitespace-nowrap">
              {fearGreed.label}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center pt-3 pb-1">
            <svg width="260" height="150" viewBox="0 0 260 150" className="max-w-full">
              <defs>
                <linearGradient id="fgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ff3b5c" />
                  <stop offset="45%" stopColor="#f5c451" />
                  <stop offset="100%" stopColor="#00f59b" />
                </linearGradient>
              </defs>
              <path
                d="M 30 125 A 100 100 0 0 1 230 125"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d="M 30 125 A 100 100 0 0 1 230 125"
                fill="none"
                stroke="url(#fgGrad)"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <g className="gauge-needle" style={{ transform: `rotate(${fearGreed.deg}deg)` }}>
                <polygon points="127,125 130,36 133,125" fill="#f4f7fb" />
                <circle cx="130" cy="125" r="9" fill="#f5c451" stroke="#04060c" strokeWidth="3" />
              </g>
            </svg>
            <div className="mono text-[32px] font-extrabold -mt-1.5">{fearGreed.score}</div>
            <div className={`text-[13px] font-bold tracking-[0.06em] ${fearGreed.cls}`}>{fearGreed.label}</div>
            <div className="flex justify-between w-full mt-3 pt-2.5 border-t border-white/[0.075] text-[11.5px] text-[#94a3b8]">
              <span>
                Prev Close: <strong className="mono text-[#f4f7fb]">64</strong>
              </span>
              <span>
                1W Ago: <strong className="mono text-[#f4f7fb]">59</strong>
              </span>
              <span>
                1M Ago: <strong className="mono text-[#f4f7fb]">51</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
