import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { AiChatMessage, Asset, CurrencyMode, PortfolioState } from '../../types/terminal';
import { formatAssetPrice, formatPortfolioMoney } from '../../utils/format';

interface AiAnalystPageProps {
  assets: Asset[];
  assetMap: Record<string, Asset>;
  selectedSymbol: string;
  portfolio: PortfolioState;
  currency: CurrencyMode;
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
  onSelectChartStock: (symbol: string) => void;
  onOpenTradeModal: (symbol: string) => void;
}

const QUICK_PROMPTS = [
  { label: 'Analyse NVDA', query: 'Analyse NVDA' },
  { label: 'Should I buy MTN Nigeria?', query: 'Should I buy MTNN?' },
  { label: 'Bitcoin Technical Outlook', query: 'Analyse BTC' },
  { label: 'Dangote Cement Valuation', query: 'Analyse DANGCEM' },
  { label: 'Apple Risk & Support', query: 'Analyse AAPL' },
  { label: 'Audit My Portfolio', query: 'Portfolio health check' },
];

export function AiAnalystPage({
  assets,
  assetMap,
  selectedSymbol,
  portfolio,
  currency,
  pendingPrompt,
  onClearPendingPrompt,
  onSelectChartStock,
  onOpenTradeModal,
}: AiAnalystPageProps) {
  const [messages, setMessages] = useState<AiChatMessage[]>([
    { id: 'welcome', role: 'bot', kind: 'welcome' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const submitQuery = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setInput('');
    setBusy(true);

    const userId = `u-${Date.now()}`;
    const botId = `b-${Date.now() + 1}`;
    setMessages((prev) => [
      ...prev,
      { id: userId, role: 'user', text },
      { id: botId, role: 'bot', typing: true },
    ]);

    window.setTimeout(() => {
      const upper = text.toUpperCase();
      if (upper.includes('PORTFOLIO')) {
        setMessages((prev) =>
          prev.map((m) => (m.id === botId ? { id: botId, role: 'bot', kind: 'portfolio' } : m))
        );
      } else {
        const matched =
          assets.find((a) => upper.includes(a.symbol)) ||
          assets.find((a) => upper.includes(a.name.toUpperCase().split(' ')[0])) ||
          assetMap[selectedSymbol] ||
          assets[0];
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? { id: botId, role: 'bot', kind: 'asset', assetSymbol: matched.symbol }
              : m
          )
        );
      }
      setBusy(false);
    }, 620);
  };

  useEffect(() => {
    if (pendingPrompt) {
      submitQuery(pendingPrompt);
      onClearPendingPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuery(input);
  };

  return (
    <div className="page-fade">
      <div className="mb-4">
        <h2 className="text-[19px] font-bold tracking-[-0.02em]">PULSE AI — Quant Research Analyst</h2>
        <p className="text-[12.5px] text-[#94a3b8]">
          Live telemetry synthesis using real-time simulated market orderflow & technicals
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 lg:h-[calc(100vh-210px)] min-h-[520px]">
        <div className="glass-card p-4 flex flex-col gap-2.5 overflow-y-auto">
          <div className="text-[12px] font-bold text-[#f5c451] tracking-[0.04em]">
            Quick Institutional Prompts
          </div>
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => submitQuery(p.query)}
              className="btn-ghost !justify-start text-left w-full"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="glass-card flex flex-col overflow-hidden min-h-[440px]">
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
            {messages.map((m) => {
              if (m.role === 'user') {
                return (
                  <div
                    key={m.id}
                    className="self-end max-w-[84%] px-4 py-3.5 rounded-[14px] text-[13.5px] leading-[1.6] bg-gradient-to-br from-[#f5c451]/20 to-[#f5c451]/[0.08] border border-[#f5c451]/30 slide-up"
                  >
                    {m.text}
                  </div>
                );
              }
              if (m.typing) {
                return (
                  <div
                    key={m.id}
                    className="self-start w-full max-w-[92%] px-4 py-3.5 rounded-[14px] bg-white/[0.035] border border-white/[0.075] slide-up"
                  >
                    <span className="mono gold text-[13px]">
                      PULSE AI is synthesizing live orderflow &amp; technicals...
                    </span>
                  </div>
                );
              }
              if (m.kind === 'welcome') {
                return (
                  <div
                    key={m.id}
                    className="self-start w-full max-w-[92%] px-4 py-3.5 rounded-[14px] bg-white/[0.035] border border-white/[0.075] text-[13.5px] leading-[1.6]"
                  >
                    <div className="font-bold text-[#f5c451] mb-1">PULSE AI Quant Engine Ready</div>
                    <p className="text-[#cbd5e1]">
                      Connected to {assets.length} live market instruments across US Equities, Nigerian Exchange (NGX),
                      Crypto, and Commodities. Ask me to analyse any ticker (e.g.,{' '}
                      <strong>&quot;Analyse NVDA&quot;</strong>, <strong>&quot;Should I buy MTNN?&quot;</strong>, or{' '}
                      <strong>&quot;Portfolio health check&quot;</strong>).
                    </p>
                  </div>
                );
              }
              if (m.kind === 'portfolio') {
                return (
                  <div
                    key={m.id}
                    className="self-start w-full max-w-[92%] px-4 py-3.5 rounded-[14px] bg-white/[0.035] border border-white/[0.075] text-[13.5px] leading-[1.6]"
                  >
                    <div className="font-bold text-[#f5c451] mb-2">Institutional Portfolio Audit</div>
                    <p>
                      You currently hold <strong>{portfolio.holdings.length} active positions</strong> with{' '}
                      <strong>{formatPortfolioMoney(portfolio.cashUSD, currency)}</strong> in dry-powder cash reserves.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2.5">
                      <div className="p-2.5 px-3 rounded-[10px] bg-[#04060c]/55 border border-white/[0.075]">
                        <div className="muted text-[11px]">Diversification</div>
                        <strong>US Tech + NGX + BTC</strong>
                      </div>
                      <div className="p-2.5 px-3 rounded-[10px] bg-[#04060c]/55 border border-white/[0.075]">
                        <div className="muted text-[11px]">Risk Posture</div>
                        <strong className="pos">Balanced Growth</strong>
                      </div>
                      <div className="p-2.5 px-3 rounded-[10px] bg-[#04060c]/55 border border-white/[0.075]">
                        <div className="muted text-[11px]">Currency Hedge</div>
                        <strong className="gold">Dual USD / NGN</strong>
                      </div>
                      <div className="p-2.5 px-3 rounded-[10px] bg-[#04060c]/55 border border-white/[0.075]">
                        <div className="muted text-[11px]">Desk Verdict</div>
                        <strong className="pos">Maintain Core &amp; Trail Stops</strong>
                      </div>
                    </div>
                  </div>
                );
              }
              const matched = (m.assetSymbol && assetMap[m.assetSymbol]) || assets[0];
              const isUp = matched.change >= 0;
              const support = matched.price * 0.945;
              const resistance = matched.price * 1.062;
              const trend =
                matched.change > 1.2
                  ? 'Strong Bullish Breakout'
                  : matched.change >= 0
                    ? 'Constructive Uptrend'
                    : matched.change > -1.5
                      ? 'Healthy Consolidation'
                      : 'Short-Term Pullback';
              const risk =
                matched.beta > 1.35 || matched.market === 'Crypto'
                  ? 'Elevated Volatility (High Beta)'
                  : 'Moderate Institutional Risk';
              const verdict =
                matched.change >= -0.4 ? 'Accumulate / Buy on Dips' : 'Hold / Await Base Confirmation';
              const vCls = matched.change >= -0.4 ? 'pos' : 'gold';

              return (
                <div
                  key={m.id}
                  className="self-start w-full max-w-[92%] px-4 py-3.5 rounded-[14px] bg-white/[0.035] border border-white/[0.075] text-[13.5px] leading-[1.6]"
                >
                  <div className="flex justify-between items-center mb-2 flex-wrap gap-1.5">
                    <span className="font-extrabold text-[15px]">
                      {matched.symbol} — {matched.name}
                    </span>
                    <span className={`mono font-bold ${isUp ? 'pos' : 'neg'}`}>
                      Live: {formatAssetPrice(matched)} ({isUp ? '+' : ''}
                      {matched.change.toFixed(2)}%)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-2.5 px-3 rounded-[10px] bg-[#04060c]/55 border border-white/[0.075]">
                      <div className="muted text-[11px]">Primary Trend</div>
                      <strong className={isUp ? 'pos' : 'neg'}>{trend}</strong>
                    </div>
                    <div className="p-2.5 px-3 rounded-[10px] bg-[#04060c]/55 border border-white/[0.075]">
                      <div className="muted text-[11px]">Key Support / Resistance</div>
                      <strong className="mono text-[12.5px]">
                        {formatAssetPrice(matched, support)} / {formatAssetPrice(matched, resistance)}
                      </strong>
                    </div>
                    <div className="p-2.5 px-3 rounded-[10px] bg-[#04060c]/55 border border-white/[0.075]">
                      <div className="muted text-[11px]">Risk Assessment</div>
                      <strong className="gold">
                        {risk} (β {matched.beta})
                      </strong>
                    </div>
                    <div className="p-2.5 px-3 rounded-[10px] bg-[#04060c]/55 border border-white/[0.075]">
                      <div className="muted text-[11px]">Desk Verdict</div>
                      <strong className={vCls}>{verdict}</strong>
                    </div>
                  </div>
                  <div className="mt-2.5 flex gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onSelectChartStock(matched.symbol)}
                      className="btn-ghost !py-[5px] !px-2.5 !text-[11.5px]"
                    >
                      Open Chart
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTradeModal(matched.symbol)}
                      className="btn-ghost !py-[5px] !px-2.5 !text-[11.5px]"
                    >
                      Trade {matched.symbol}
                    </button>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3.5 px-4 border-t border-white/[0.075] flex gap-2.5 bg-[#060a14]/65"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="terminal-input flex-1"
              placeholder="Ask about any ticker e.g. 'Analyse TSLA', 'Should I buy GTCO?'..."
              autoComplete="off"
            />
            <button type="submit" disabled={busy} className="btn-primary">
              <span>Analyze</span>
              <Send size={15} strokeWidth={2.4} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
