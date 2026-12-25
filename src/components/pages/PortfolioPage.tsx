import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { Asset, CurrencyMode, PortfolioState } from '../../types/terminal';
import { formatPortfolioMoney, toUSD } from '../../utils/format';
import { AllocationDonut, EquityGrowthChart } from '../PortfolioCharts';

interface PortfolioPageProps {
  assetMap: Record<string, Asset>;
  portfolio: PortfolioState;
  currency: CurrencyMode;
  onToggleCurrency: () => void;
  onOpenTradeModal: (symbol?: string) => void;
  onOpenStockDetail: (symbol: string) => void;
}

const SLICE_COLORS = ['#f5c451', '#00f59b', '#38bdf8', '#a78bfa', '#ff3b5c', '#fb923c'];

export function PortfolioPage({
  assetMap,
  portfolio,
  currency,
  onToggleCurrency,
  onOpenTradeModal,
  onOpenStockDetail,
}: PortfolioPageProps) {
  const stats = useMemo(() => {
    let investedUSD = 0;
    let costUSD = 0;
    const rows = portfolio.holdings
      .map((h) => {
        const a = assetMap[h.symbol];
        if (!a) return null;
        const liveUSD = toUSD(a, a.price);
        const valUSD = liveUSD * h.qty;
        const cUSD = h.avgCostUSD * h.qty;
        const pnlUSD = valUSD - cUSD;
        const pnlPct = cUSD ? (pnlUSD / cUSD) * 100 : 0;
        investedUSD += valUSD;
        costUSD += cUSD;
        return { h, a, liveUSD, valUSD, pnlUSD, pnlPct };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    const totalUSD = portfolio.cashUSD + investedUSD;
    const totalPnlUSD = totalUSD - portfolio.initialEquityUSD;
    const totalPnlPct = (totalPnlUSD / portfolio.initialEquityUSD) * 100;
    const unrealizedUSD = investedUSD - costUSD;

    const slices = [
      ...rows.map((r, i) => ({
        label: r.a.symbol,
        val: r.valUSD,
        color: SLICE_COLORS[i % SLICE_COLORS.length],
      })),
      { label: 'Cash', val: portfolio.cashUSD, color: '#475569' },
    ];

    return { rows, investedUSD, totalUSD, totalPnlUSD, totalPnlPct, unrealizedUSD, slices };
  }, [assetMap, portfolio]);

  return (
    <div className="page-fade">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h2 className="text-[19px] font-bold tracking-[-0.02em]">Portfolio & Execution Desk</h2>
          <p className="text-[12.5px] text-[#94a3b8]">Multi-currency valuation engine (FX Rate: ₦1,550 / $1.00)</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-white/[0.03] border border-white/[0.075]">
            <span className="mono text-[12px] font-bold">USD</span>
            <button
              type="button"
              onClick={onToggleCurrency}
              aria-label="Toggle USD / NGN currency"
              className={`squash-toggle ${currency === 'NGN' ? 'on' : ''}`}
            >
              <span className="squash-knob" />
            </button>
            <span className="mono gold text-[12px] font-bold">NGN (₦)</span>
          </div>
          <button type="button" onClick={() => onOpenTradeModal()} className="btn-primary">
            <Plus size={15} strokeWidth={2.5} />
            Add Trade
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 mb-4">
        <div className="glass-card lift p-[16px_18px]">
          <div className="text-[11.5px] text-[#94a3b8] mb-1.5">Total Net Equity</div>
          <div className="mono text-[22px] font-bold">{formatPortfolioMoney(stats.totalUSD, currency)}</div>
          <div className={`mono text-[12px] mt-1 ${stats.totalPnlUSD >= 0 ? 'pos' : 'neg'}`}>
            {stats.totalPnlUSD >= 0 ? '+' : ''}
            {formatPortfolioMoney(stats.totalPnlUSD, currency)} ({stats.totalPnlPct >= 0 ? '+' : ''}
            {stats.totalPnlPct.toFixed(2)}%)
          </div>
        </div>

        <div className="glass-card lift p-[16px_18px]">
          <div className="text-[11.5px] text-[#94a3b8] mb-1.5">Invested Market Value</div>
          <div className="mono text-[22px] font-bold">{formatPortfolioMoney(stats.investedUSD, currency)}</div>
          <div className="muted text-[12px] mt-1">{stats.rows.length} Active Positions</div>
        </div>

        <div className="glass-card lift p-[16px_18px]">
          <div className="text-[11.5px] text-[#94a3b8] mb-1.5">Buying Power (Cash)</div>
          <div className="mono text-[22px] font-bold gold">{formatPortfolioMoney(portfolio.cashUSD, currency)}</div>
          <div className="muted text-[12px] mt-1">Instant Settlement</div>
        </div>

        <div className="glass-card lift p-[16px_18px]">
          <div className="text-[11.5px] text-[#94a3b8] mb-1.5">Unrealized P&L</div>
          <div className={`mono text-[22px] font-bold ${stats.unrealizedUSD >= 0 ? 'pos' : 'neg'}`}>
            {stats.unrealizedUSD >= 0 ? '+' : ''}
            {formatPortfolioMoney(stats.unrealizedUSD, currency)}
          </div>
          <div className="muted text-[12px] mt-1">Live Mark-to-Market</div>
        </div>
      </div>

      {/* Allocation Donut + Equity Growth */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.6fr] gap-4 mb-4">
        <div className="glass-card p-[18px]">
          <h3 className="text-[14.5px] font-bold mb-2.5">Asset Allocation</h3>
          <AllocationDonut slices={stats.slices} totalUSD={stats.totalUSD} />
        </div>
        <div className="glass-card p-[18px]">
          <div className="flex justify-between items-center mb-2.5">
            <h3 className="text-[14.5px] font-bold">30-Day Portfolio Equity Curve</h3>
            <span className="mono text-[11px] font-semibold pos">Alpha +14.2%</span>
          </div>
          <EquityGrowthChart currentEquity={stats.totalUSD} />
        </div>
      </div>

      {/* Holdings Table */}
      <div className="glass-card p-4">
        <h3 className="text-[14.5px] font-bold mb-3">Open Holdings</h3>
        <div className="overflow-x-auto">
          <table className="terminal-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Qty</th>
                <th>Avg Cost</th>
                <th>Live Price</th>
                <th>Position Value</th>
                <th>Unrealized P/L</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stats.rows.map((r) => {
                const isPos = r.pnlUSD >= 0;
                return (
                  <tr key={r.a.symbol} onClick={() => onOpenStockDetail(r.a.symbol)}>
                    <td>
                      <span className="mono font-bold">{r.a.symbol}</span>{' '}
                      <span className="muted text-[11.5px]">{r.a.name}</span>
                    </td>
                    <td className="mono">{r.h.qty}</td>
                    <td className="mono muted">{formatPortfolioMoney(r.h.avgCostUSD, currency)}</td>
                    <td className="mono">{formatPortfolioMoney(r.liveUSD, currency)}</td>
                    <td className="mono font-bold">{formatPortfolioMoney(r.valUSD, currency)}</td>
                    <td className={`mono ${isPos ? 'pos' : 'neg'}`}>
                      {isPos ? '+' : ''}
                      {formatPortfolioMoney(r.pnlUSD, currency)} ({r.pnlPct.toFixed(2)}%)
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onOpenTradeModal(r.a.symbol)}
                        className="btn-ghost !py-1 !px-2.5 !text-[11px]"
                      >
                        Buy / Sell
                      </button>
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
