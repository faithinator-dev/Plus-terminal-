import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Asset, PageId } from '../types/terminal';
import { formatAssetPrice } from '../utils/format';

interface CommandPaletteProps {
  open: boolean;
  assets: Asset[];
  onClose: () => void;
  onNavigate: (page: PageId) => void;
  onOpenStockDetail: (symbol: string) => void;
  onToggleCurrency: () => void;
}

interface CmdItem {
  id: string;
  run: () => void;
  render: React.ReactNode;
}

export function CommandPalette({
  open,
  assets,
  onClose,
  onNavigate,
  onOpenStockDetail,
  onToggleCurrency,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<CmdItem[]>(() => {
    const q = query.trim().toLowerCase();
    const stocks = assets
      .filter((a) => !q || a.symbol.toLowerCase().includes(q) || a.name.toLowerCase().includes(q))
      .slice(0, 8)
      .map((a) => ({
        id: `s-${a.symbol}`,
        run: () => {
          onClose();
          onOpenStockDetail(a.symbol);
        },
        render: (
          <>
            <div>
              <span className="mono font-bold">{a.symbol}</span>{' '}
              <span className="muted text-[12.5px]">{a.name}</span>
            </div>
            <span className={`mono text-[12.5px] ${a.change >= 0 ? 'pos' : 'neg'}`}>
              {formatAssetPrice(a)}
            </span>
          </>
        ),
      }));

    const navCmds = [
      { label: 'Go to Dashboard', tag: 'PAGE', action: () => onNavigate('dashboard') },
      { label: 'Go to Markets', tag: 'PAGE', action: () => onNavigate('markets') },
      { label: 'Go to Screener', tag: 'PAGE', action: () => onNavigate('screener') },
      { label: 'Go to Portfolio', tag: 'PAGE', action: () => onNavigate('portfolio') },
      { label: 'Go to Watchlist', tag: 'PAGE', action: () => onNavigate('watchlist') },
      { label: 'Go to News Wire', tag: 'PAGE', action: () => onNavigate('news') },
      { label: 'Go to AI Analyst', tag: 'PAGE', action: () => onNavigate('ai') },
      { label: 'Toggle Currency (USD / NGN)', tag: 'ACTION', action: onToggleCurrency },
    ]
      .filter((c) => !q || c.label.toLowerCase().includes(q))
      .map((c) => ({
        id: `c-${c.label}`,
        run: () => {
          onClose();
          c.action();
        },
        render: (
          <>
            <span>{c.label}</span>
            <span className="mono text-[10px] font-semibold gold">{c.tag}</span>
          </>
        ),
      }));

    return [...stocks, ...navCmds];
  }, [assets, onClose, onNavigate, onOpenStockDetail, onToggleCurrency, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && items[selectedIdx]) {
      e.preventDefault();
      items[selectedIdx].run();
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#02040a]/75 backdrop-blur-md z-[80] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[620px] bg-[#0a0f1d]/[0.97] border border-white/[0.12] rounded-[20px] shadow-[0_30px_80px_rgba(0,0,0,0.8)] overflow-hidden">
        <div className="flex items-center gap-3 px-[18px] py-3.5 border-b border-white/[0.075]">
          <Search size={18} className="text-[#f5c451] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type ticker, company, or command (e.g. 'NVDA', 'Portfolio', 'Screener')..."
            className="flex-1 bg-transparent border-0 outline-none text-[#f4f7fb] text-[15px]"
            autoComplete="off"
          />
          <kbd>ESC</kbd>
        </div>
        <div className="max-h-[360px] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-8 text-center muted text-[13px]">No matching tickers or commands.</div>
          ) : (
            items.map((it, idx) => (
              <button
                type="button"
                key={it.id}
                onClick={it.run}
                onMouseEnter={() => setSelectedIdx(idx)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-left cursor-pointer transition-colors ${idx === selectedIdx ? 'bg-[#f5c451]/[0.12]' : 'hover:bg-white/[0.04]'}`}
              >
                {it.render}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
