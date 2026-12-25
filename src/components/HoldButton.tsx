import { useCallback, useEffect, useRef, useState } from 'react';

interface HoldButtonProps {
  durationMs?: number;
  onComplete: () => void;
  variant?: 'primary' | 'danger';
  className?: string;
  children: React.ReactNode;
}

export function HoldButton({
  durationMs = 800,
  onComplete,
  variant = 'primary',
  className = '',
  children,
}: HoldButtonProps) {
  const [pct, setPct] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const cancel = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setPct(0);
  }, []);

  const begin = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      cancel();
      startRef.current = performance.now();
      const loop = (now: number) => {
        const next = Math.min(100, ((now - startRef.current) / durationMs) * 100);
        setPct(next);
        if (next >= 100) {
          setPct(0);
          rafRef.current = null;
          onComplete();
        } else {
          rafRef.current = requestAnimationFrame(loop);
        }
      };
      rafRef.current = requestAnimationFrame(loop);
    },
    [cancel, durationMs, onComplete]
  );

  useEffect(() => () => cancel(), [cancel]);

  const baseClass = variant === 'primary' ? 'btn-primary' : 'btn-ghost border-[#ff3b5c]/40 text-[#ff3b5c] hover:bg-[#ff3b5c]/10 hover:border-[#ff3b5c]/60';
  const fillBg = variant === 'primary' ? 'bg-[#00f59b]/35' : 'bg-[#ff3b5c]/45';

  return (
    <button
      type="button"
      onMouseDown={begin}
      onTouchStart={begin}
      onMouseUp={cancel}
      onMouseLeave={cancel}
      onTouchEnd={cancel}
      onTouchCancel={cancel}
      className={`${baseClass} relative overflow-hidden select-none ${className}`}
    >
      <span
        className={`absolute inset-y-0 left-0 pointer-events-none ${fillBg}`}
        style={{ width: `${pct}%`, transition: pct === 0 ? 'width 0.15s ease' : 'none' }}
      />
      <span className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap">{children}</span>
    </button>
  );
}
