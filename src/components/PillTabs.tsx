import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface PillOption<T extends string> {
  value: T;
  label: string;
}

interface PillTabsProps<T extends string> {
  options: PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
  className?: string;
}

export function PillTabs<T extends string>({
  options,
  value,
  onChange,
  fullWidth = false,
  className = '',
}: PillTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [glider, setGlider] = useState({ left: 0, width: 0, ready: false });

  const measure = useCallback(() => {
    const activeBtn = btnRefs.current[value];
    if (!activeBtn) return;
    setGlider({
      left: activeBtn.offsetLeft - 3,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [value]);

  useLayoutEffect(() => {
    measure();
  }, [measure, options.length]);

  useEffect(() => {
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [measure]);

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center p-[3px] rounded-[10px] bg-white/[0.04] border border-white/[0.075] gap-0.5 ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      <div
        className="absolute top-[3px] bottom-[3px] left-[3px] rounded-[7px] bg-[#f5c451]/[0.18] border border-[#f5c451]/[0.35] pointer-events-none"
        style={{
          width: glider.width,
          transform: `translateX(${glider.left}px)`,
          opacity: glider.ready ? 1 : 0,
          transition: 'transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.15s',
        }}
      />
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[opt.value] = el;
            }}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`relative z-10 border-0 bg-transparent text-[12px] font-semibold px-[11px] py-[5px] rounded-[7px] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${fullWidth ? 'flex-1' : ''} ${active ? 'text-[#f5c451]' : 'text-[#94a3b8] hover:text-[#f4f7fb]'}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
