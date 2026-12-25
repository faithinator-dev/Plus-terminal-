import { useMemo, useState } from 'react';
import { NewsArticle } from '../../types/terminal';
import { NEWS_ARTICLES } from '../../data/markets';
import { PillTabs } from '../PillTabs';

interface NewsPageProps {
  onOpenArticle: (article: NewsArticle) => void;
}

type NewsCat = 'ALL' | 'US Markets' | 'Nigeria NGX' | 'Crypto' | 'Macro';

export function NewsPage({ onOpenArticle }: NewsPageProps) {
  const [cat, setCat] = useState<NewsCat>('ALL');

  const items = useMemo(
    () => NEWS_ARTICLES.filter((n) => cat === 'ALL' || n.cat === cat),
    [cat]
  );

  return (
    <div className="page-fade">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h2 className="text-[19px] font-bold tracking-[-0.02em]">
            Institutional Wire & Market Intelligence
          </h2>
          <p className="text-[12.5px] text-[#94a3b8]">
            Curated macro, equity, NGX, and digital asset dispatches
          </p>
        </div>
        <PillTabs
          value={cat}
          onChange={setCat}
          options={[
            { value: 'ALL', label: 'All Wire' },
            { value: 'US Markets', label: 'US Markets' },
            { value: 'Nigeria NGX', label: 'Nigeria NGX' },
            { value: 'Crypto', label: 'Crypto' },
            { value: 'Macro', label: 'Macro' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((n) => {
          const sColor =
            n.sentiment === 'Bullish'
              ? 'text-[#00f59b]'
              : n.sentiment === 'Bearish'
                ? 'text-[#ff3b5c]'
                : 'text-[#94a3b8]';
          return (
            <article
              key={n.id}
              onClick={() => onOpenArticle(n)}
              className="glass-card lift p-[18px] flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5 text-[11.5px]">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <span className="text-[#f5c451]">{n.cat}</span>
                    <span className="text-[#64748b]" aria-hidden="true">·</span>
                    <span className={sColor}>{n.sentiment}</span>
                  </div>
                  <span className="muted">{n.time}</span>
                </div>
                <h3 className="text-[15.5px] font-bold leading-[1.4] mb-2">{n.title}</h3>
                <p className="muted text-[12.5px] leading-[1.55]">{n.summary}</p>
              </div>
              <div className="flex justify-between items-center pt-2.5 border-t border-white/[0.075]">
                <span className="mono text-[11px] font-bold text-[#f5c451]">{n.ticker}</span>
                <span className="text-[12px] text-[#f5c451] font-semibold">Read Brief &rarr;</span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
