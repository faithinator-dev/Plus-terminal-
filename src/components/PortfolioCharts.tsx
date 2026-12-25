import { useEffect, useRef } from 'react';

interface DonutSlice {
  label: string;
  val: number;
  color: string;
}

interface PortfolioChartsProps {
  slices: DonutSlice[];
  totalUSD: number;
}

export function AllocationDonut({ slices, totalUSD }: PortfolioChartsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 190 * dpr;
    canvas.height = 190 * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, 190, 190);

    let angle = -Math.PI / 2;
    slices.forEach((s) => {
      const arc = (s.val / (totalUSD || 1)) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(95, 95, 72, angle, angle + arc);
      ctx.arc(95, 95, 46, angle + arc, angle, true);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      angle += arc;
    });
  }, [slices, totalUSD]);

  return (
    <div className="flex items-center gap-[18px] flex-wrap">
      <canvas ref={canvasRef} style={{ width: 190, height: 190 }} className="shrink-0" />
      <div className="flex-1 min-w-[140px] flex flex-col gap-[7px] text-[12px]">
        {slices.map((s) => (
          <div key={s.label} className="flex justify-between items-center">
            <span className="flex items-center gap-[7px]">
              <span className="w-[9px] h-[9px] rounded-[3px] shrink-0" style={{ background: s.color }} />
              {s.label}
            </span>
            <span className="mono muted">{((s.val / (totalUSD || 1)) * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EquityGrowthChart({ currentEquity }: { currentEquity: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;
      const dpr = window.devicePixelRatio || 1;
      const w = wrap.clientWidth || 400;
      const h = 190;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const pts: number[] = [];
      for (let i = 0; i < 30; i++) {
        const t = i / 29;
        const val = currentEquity * (0.86 + 0.14 * t + Math.sin(i * 0.7) * 0.015);
        pts.push(val);
      }
      pts[29] = currentEquity;
      const min = Math.min(...pts) * 0.99;
      const max = Math.max(...pts) * 1.01;

      ctx.beginPath();
      pts.forEach((v, i) => {
        const x = (i / 29) * (w - 20) + 10;
        const y = h - 18 - ((v - min) / (max - min || 1)) * (h - 32);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#00f59b';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.lineTo(w - 10, h - 14);
      ctx.lineTo(10, h - 14);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(0,245,155,0.28)');
      grad.addColorStop(1, 'rgba(0,245,155,0)');
      ctx.fillStyle = grad;
      ctx.fill();
    };

    draw();
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [currentEquity]);

  return (
    <div ref={wrapRef} className="h-[190px] w-full">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
