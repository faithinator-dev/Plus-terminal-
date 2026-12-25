import { X } from 'lucide-react';
import { NewsArticle } from '../types/terminal';

interface NewsModalProps {
  article: NewsArticle | null;
  onClose: () => void;
  onInspectTicker: (symbol: string) => void;
}

export function NewsModal({ article, onClose, onInspectTicker }: NewsModalProps) {
  if (!article) return null;

  const sColor =
    article.sentiment === 'Bullish'
      ? 'text-[#00f59b]'
      : article.sentiment === 'Bearish'
        ? 'text-[#ff3b5c]'
        : 'text-[#94a3b8]';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#02040a]/75 backdrop-blur-md z-[80] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[640px] max-h-[90vh] overflow-y-auto bg-[#0a0f1d]/[0.97] border border-white/[0.12] rounded-[20px] p-[22px] shadow-[0_30px_80px_rgba(0,0,0,0.8)]">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2 text-[12px] font-semibold">
            <span className="text-[#f5c451]">{article.cat}</span>
            <span className="text-[#64748b]" aria-hidden="true">·</span>
            <span className={sColor}>{article.sentiment}</span>
          </div>
          <button type="button" onClick={onClose} className="icon-btn !w-8 !h-8" aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <h2 className="text-[20px] font-extrabold leading-[1.35] mb-2">{article.title}</h2>
        <div className="muted text-[12px] mb-4">
          Pulse Institutional Wire · {article.time} · Related:{' '}
          <strong className="gold mono">{article.ticker}</strong>
        </div>

        <div className="text-[14px] leading-[1.75] text-[#cbd5e1] whitespace-pre-line">
          {article.body}
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onInspectTicker(article.ticker);
            }}
            className="btn-primary"
          >
            Inspect {article.ticker}
          </button>
          <button type="button" onClick={onClose} className="btn-ghost">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
