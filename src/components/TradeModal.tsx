import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Asset, CurrencyMode, TradeSide } from '../types/terminal';
import { formatPortfolioMoney, toUSD } from '../utils/format';
import { HoldButton } from './HoldButton';
import { LottieIcon } from './LottieIcon';
import { PillTabs } from './PillTabs';

interface TradeModalProps {
  open: boolean;
  initialSymbol: string;
  assets: Asset[];
  assetMap: Record<string, Asset>;
  currency: CurrencyMode;
  onClose: () => void;
  onExecute: (symbol: string, side: TradeSide, qty: number) => boolean;
}

export function TradeModal({
  open,
  initialSymbol,
  assets,
  assetMap,
  currency,
  onClose,
  onExecute,
}: TradeModalProps) {
  const [side, setSide] = useState<TradeSide>('BUY');
  const [symbol, setSymbol] = useState(initialSymbol);
  const [qty, setQty] = useState('5');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSymbol(initialSymbol);
      setSide('BUY');
      setQty('5');
      setSuccessMsg(null);
    }
  }, [open, initialSymbol]);

  if (!open) return null;

  const asset = assetMap[symbol] || assets[0];
  const unitUSD = toUSD(asset, asset.price);
  const numQty = Math.max(0, Number(qty) || 0);
  const totalUSD = unitUSD * numQty;

  const handleConfirm = () => {
    const ok = onExecute(symbol, side, numQty);
    if (ok) {
      setSuccessMsg(`${side} ${numQty} ${symbol} @ ${formatPortfolioMoney(unitUSD, currency)} settled.`);
      window.setTimeout(onClose, 1600);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#02040a]/75 backdrop-blur-md z-[80] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto bg-[#0a0f1d]/[0.97] border border-white/[0.12] rounded-[20px] p-[22px] shadow-[0_30px_80px_rgba(0,0,0,0.8)]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[17px] font-bold">Institutional Order Ticket</h3>
          <button type="button" onClick={onClose} className="icon-btn !w-8 !h-8" aria-label="Close">
            <X size={15} />
          </button>
        </div>

        {successMsg ? (
          <div className="text-center py-5 px-2.5">
            <LottieIcon name="successCheck" loop={false} className="w-[110px] h-[110px] mx-auto" />
            <h4 className="text-[17px] font-bold text-[#00f59b] mt-2">Order Executed</h4>
            <p className="muted text-[13px] mt-1">{successMsg}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            <PillTabs
              fullWidth
              value={side}
              onChange={setSide}
              options={[
                { value: 'BUY', label: 'BUY ORDER' },
                { value: 'SELL', label: 'SELL ORDER' },
              ]}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-[#94a3b8]">Instrument</label>
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="terminal-select"
              >
                {assets.map((a) => (
                  <option key={a.symbol} value={a.symbol}>
                    {a.symbol} — {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-[#94a3b8]">Quantity</label>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="terminal-input mono"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-[#94a3b8]">Live Market Price</label>
                <div className="terminal-input mono flex items-center text-[#f5c451]">
                  {formatPortfolioMoney(unitUSD, currency)}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.075] flex justify-between items-center">
              <span className="muted">Estimated Order Value</span>
              <span className="mono text-[16px] font-bold">
                {formatPortfolioMoney(totalUSD, currency)}
              </span>
            </div>

            <HoldButton durationMs={800} onComplete={handleConfirm} className="w-full h-[44px]">
              Hold 0.8s to Confirm Order
            </HoldButton>
          </div>
        )}
      </div>
    </div>
  );
}
