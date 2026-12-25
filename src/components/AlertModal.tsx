import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Asset } from '../types/terminal';

interface AlertModalProps {
  open: boolean;
  initialSymbol: string;
  assets: Asset[];
  assetMap: Record<string, Asset>;
  onClose: () => void;
  onSave: (symbol: string, condition: 'ABOVE' | 'BELOW', target: number) => void;
}

export function AlertModal({
  open,
  initialSymbol,
  assets,
  assetMap,
  onClose,
  onSave,
}: AlertModalProps) {
  const [symbol, setSymbol] = useState(initialSymbol);
  const [condition, setCondition] = useState<'ABOVE' | 'BELOW'>('ABOVE');
  const [target, setTarget] = useState('');

  useEffect(() => {
    if (open) {
      setSymbol(initialSymbol);
      setCondition('ABOVE');
      const a = assetMap[initialSymbol] || assets[0];
      setTarget(String(+(a.price * 1.02).toFixed(2)));
    }
  }, [open, initialSymbol, assetMap, assets]);

  if (!open) return null;

  const handleSymbolChange = (sym: string) => {
    setSymbol(sym);
    const a = assetMap[sym];
    if (a) setTarget(String(+(a.price * 1.02).toFixed(2)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(target);
    if (!num || num <= 0) return;
    onSave(symbol, condition, num);
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#02040a]/75 backdrop-blur-md z-[80] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[540px] bg-[#0a0f1d]/[0.97] border border-white/[0.12] rounded-[20px] p-[22px] shadow-[0_30px_80px_rgba(0,0,0,0.8)]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[17px] font-bold">Create Price Alert</h3>
          <button type="button" onClick={onClose} className="icon-btn !w-8 !h-8" aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-[#94a3b8]">Asset</label>
            <select
              value={symbol}
              onChange={(e) => handleSymbolChange(e.target.value)}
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
              <label className="text-[11px] font-semibold text-[#94a3b8]">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as 'ABOVE' | 'BELOW')}
                className="terminal-select"
              >
                <option value="ABOVE">Crosses Above</option>
                <option value="BELOW">Crosses Below</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-[#94a3b8]">Target Price</label>
              <input
                type="number"
                step="any"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="terminal-input mono"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary h-[42px] w-full">
            Activate Real-Time Alert
          </button>
        </form>
      </div>
    </div>
  );
}
