import { useCallback, useEffect, useRef, useState } from 'react';
import { Asset, ChartType, OhlcBar, Timeframe } from '../types/terminal';
import { formatAssetPrice } from '../utils/format';
import { LottieIcon } from './LottieIcon';

interface MainChartProps {
  asset: Asset;
  timeframe: Timeframe;
  chartType: ChartType;
  showMA: boolean;
  loading: boolean;
  tickVersion: number;
}

export function MainChart({ asset, timeframe, chartType, showMA, loading, tickVersion }: MainChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1, y: -1, active: false });
  const [hoveredBar, setHoveredBar] = useState<OhlcBar | null>(null);

  const getBars = useCallback(() => {
    const base = asset.history;
    if (timeframe === '1D') return base.slice(-34);
    if (timeframe === '1W') return base.slice(-48);
    if (timeframe === '1M') return base.slice(-60);
    return base;
  }, [asset.history, timeframe]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (w <= 0 || h <= 0) return;

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const bars = getBars();
    if (!bars.length) {
      ctx.restore();
      return;
    }

    const padL = 12;
    const padR = 68;
    const padT = 16;
    const padB = 26;
    const volH = 52;
    const plotW = w - padL - padR;
    const plotH = Math.max(80, h - padT - padB - volH - 12);

    const highs = bars.map((b) => b.h);
    const lows = bars.map((b) => b.l);
    let maxP = Math.max(...highs);
    let minP = Math.min(...lows);
    const padRange = (maxP - minP) * 0.1 || 1;
    maxP += padRange;
    minP -= padRange;
    const maxVol = Math.max(...bars.map((b) => b.v)) || 1;

    const yForPrice = (p: number) => padT + ((maxP - p) / (maxP - minP)) * plotH;
    const stepX = plotW / bars.length;

    // Grid lines & right axis prices
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748b';
    ctx.font = "11px 'JetBrains Mono', monospace";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH / 4) * i;
      const pVal = maxP - ((maxP - minP) / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(pVal.toFixed(pVal < 10 ? 3 : 2), w - padR + 6, y + 4);
    }

    // Volume histogram
    bars.forEach((b, i) => {
      const x = padL + i * stepX;
      const barH = (b.v / maxVol) * volH;
      const isUp = b.c >= b.o;
      ctx.fillStyle = isUp ? 'rgba(0, 245, 155, 0.25)' : 'rgba(255, 59, 92, 0.25)';
      ctx.fillRect(x + stepX * 0.18, h - padB - barH, Math.max(2, stepX * 0.64), barH);
    });

    // Price series
    if (chartType === 'candle') {
      bars.forEach((b, i) => {
        const cx = padL + i * stepX + stepX * 0.5;
        const isUp = b.c >= b.o;
        const color = isUp ? '#00f59b' : '#ff3b5c';
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, yForPrice(b.h));
        ctx.lineTo(cx, yForPrice(b.l));
        ctx.stroke();

        const yO = yForPrice(b.o);
        const yC = yForPrice(b.c);
        const bodyTop = Math.min(yO, yC);
        const bodyH = Math.max(2, Math.abs(yC - yO));
        const bw = Math.max(3, stepX * 0.58);
        ctx.fillRect(cx - bw / 2, bodyTop, bw, bodyH);
      });
    } else {
      const isOverallUp = bars[bars.length - 1].c >= bars[0].o;
      const lineColor = isOverallUp ? '#00f59b' : '#ff3b5c';
      ctx.beginPath();
      bars.forEach((b, i) => {
        const cx = padL + i * stepX + stepX * 0.5;
        const cy = yForPrice(b.c);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      if (chartType === 'area') {
        ctx.lineTo(padL + (bars.length - 1) * stepX + stepX * 0.5, padT + plotH);
        ctx.lineTo(padL + stepX * 0.5, padT + plotH);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
        grad.addColorStop(0, isOverallUp ? 'rgba(0, 245, 155, 0.28)' : 'rgba(255, 59, 92, 0.28)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }

    // Moving Average (MA20 simulated)
    if (showMA) {
      ctx.beginPath();
      const period = 8;
      bars.forEach((_b, i) => {
        const slice = bars.slice(Math.max(0, i - period + 1), i + 1);
        const avg = slice.reduce((s, x) => s + x.c, 0) / slice.length;
        const cx = padL + i * stepX + stepX * 0.5;
        const cy = yForPrice(avg);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.strokeStyle = '#f5c451';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Live Last Price Dashed Tag
    const lastY = yForPrice(asset.price);
    ctx.strokeStyle = 'rgba(245, 196, 81, 0.5)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(padL, lastY);
    ctx.lineTo(w - padR, lastY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f5c451';
    ctx.fillRect(w - padR + 2, lastY - 9, padR - 4, 18);
    ctx.fillStyle = '#04060c';
    ctx.font = "bold 10.5px 'JetBrains Mono', monospace";
    ctx.fillText(asset.price.toFixed(asset.price < 10 ? 3 : 2), w - padR + 5, lastY + 4);

    // Interactive Crosshair on Hover
    const mouse = mouseRef.current;
    if (mouse.active && mouse.x >= padL && mouse.x <= w - padR) {
      const idx = Math.min(bars.length - 1, Math.max(0, Math.floor((mouse.x - padL) / stepX)));
      const snapX = padL + idx * stepX + stepX * 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(snapX, padT);
      ctx.lineTo(snapX, h - padB);
      ctx.moveTo(padL, mouse.y);
      ctx.lineTo(w - padR, mouse.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }, [asset.price, chartType, getBars, showMA]);

  useEffect(() => {
    draw();
  }, [draw, tickVersion]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [draw]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    mouseRef.current = { x, y, active: true };
    const bars = getBars();
    const padL = 12;
    const padR = 68;
    const plotW = r.width - padL - padR;
    if (x >= padL && x <= r.width - padR && bars.length > 0) {
      const stepX = plotW / bars.length;
      const idx = Math.min(bars.length - 1, Math.max(0, Math.floor((x - padL) / stepX)));
      setHoveredBar(bars[idx]);
    }
    draw();
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
    setHoveredBar(null);
    draw();
  };

  const bars = getBars();
  const displayBar = hoveredBar || bars[bars.length - 1];
  const barCls = displayBar && displayBar.c >= displayBar.o ? 'pos' : 'neg';

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex items-center flex-wrap gap-x-4 gap-y-1 px-3 py-[7px] rounded-[9px] bg-white/[0.025] border border-white/[0.075] mono text-[11.5px] mb-2.5">
        {displayBar ? (
          <>
            <span>
              O: <strong className={hoveredBar ? barCls : ''}>{formatAssetPrice(asset, displayBar.o)}</strong>
            </span>
            <span>
              H: <strong className={hoveredBar ? barCls : 'pos'}>{formatAssetPrice(asset, displayBar.h)}</strong>
            </span>
            <span>
              L: <strong className={hoveredBar ? barCls : 'neg'}>{formatAssetPrice(asset, displayBar.l)}</strong>
            </span>
            <span>
              C: <strong className={hoveredBar ? barCls : 'gold'}>{formatAssetPrice(asset, displayBar.c)}</strong>
            </span>
            {hoveredBar ? (
              <span>
                Vol: <strong className="gold">{(displayBar.v / 1000).toFixed(1)}K</strong>
              </span>
            ) : (
              <span className="muted ml-auto">Timeframe: {timeframe}</span>
            )}
          </>
        ) : (
          <span className="muted">Hover chart for OHLCV</span>
        )}
      </div>

      <div ref={wrapRef} className="relative flex-1 min-h-[340px] w-full">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full block cursor-crosshair"
        />
        <div
          className={`absolute inset-0 grid place-items-center bg-[#060a14]/75 backdrop-blur-sm z-10 transition-opacity duration-200 ${loading ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        >
          <div className="text-center">
            <LottieIcon name="chartLoading" loop className="w-[76px] h-[76px] mx-auto" />
            <div className="mono text-[11px] text-[#f5c451] mt-1">SYNCING ORDERBOOK...</div>
          </div>
        </div>
      </div>
    </div>
  );
}
