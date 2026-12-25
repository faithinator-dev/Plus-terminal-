import { Asset, CurrencyMode, OhlcBar } from '../types/terminal';
import { FX_RATE } from '../data/markets';

export function toUSD(asset: Asset, valInAssetCcy: number): number {
  return asset.currency === 'NGN' ? valInAssetCcy / FX_RATE : valInAssetCcy;
}

export function formatAssetPrice(asset: Asset, price = asset.price): string {
  const prefix = asset.currency === 'NGN' ? '₦' : '$';
  const dec = price < 2 ? 4 : price < 20 ? 3 : 2;
  return prefix + price.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

export function formatPortfolioMoney(usdAmount: number, currency: CurrencyMode): string {
  if (currency === 'NGN') {
    const ngn = usdAmount * FX_RATE;
    return '₦' + ngn.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return '$' + usdAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatCompact(num: number): string {
  if (num >= 1e12) return '$' + (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return '$' + (num / 1e9).toFixed(1) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
  return num.toLocaleString('en-US');
}

export function getSparklinePoints(history: OhlcBar[], w = 68, h = 24): string {
  const pts = history.slice(-20).map((b) => b.c);
  if (pts.length < 2) return '';
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || 1;
  return pts
    .map((v, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = h - ((v - min) / span) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function playChime(enabled: boolean, freq = 880): void {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // WebAudio blocked or unsupported
  }
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or restricted context
  }
}
