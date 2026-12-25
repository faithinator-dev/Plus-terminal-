import { ToastItem } from '../types/terminal';

interface ToastStackProps {
  toasts: ToastItem[];
}

export function ToastStack({ toasts }: ToastStackProps) {
  return (
    <div className="fixed bottom-[74px] md:bottom-[22px] right-3 md:right-[22px] z-[95] flex flex-col gap-2.5 pointer-events-none">
      {toasts.map((t) => {
        const accent = t.tone === 'green' ? '#00f59b' : t.tone === 'red' ? '#ff3b5c' : '#f5c451';
        return (
          <div
            key={t.id}
            className="toast-enter pointer-events-auto min-w-[270px] max-w-[380px] px-[15px] py-3 rounded-[13px] bg-[#0c1222]/[0.96] backdrop-blur-xl border border-white/[0.08] shadow-[0_18px_42px_rgba(0,0,0,0.65)] flex items-center gap-3"
          >
            <div
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: accent, boxShadow: `0 0 10px ${accent}` }}
            />
            <div className="flex-1 min-w-0">
              <div className="font-bold text-[12.5px]">{t.title}</div>
              <div className="muted text-[11.5px]">{t.message}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
