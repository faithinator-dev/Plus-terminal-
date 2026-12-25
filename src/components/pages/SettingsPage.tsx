import { LogOut, UserCircle2 } from 'lucide-react';
import { CurrencyMode } from '../../types/terminal';
import { HoldButton } from '../HoldButton';

interface SettingsPageProps {
  soundOn: boolean;
  currency: CurrencyMode;
  tickSpeed: number;
  userName: string;
  userEmail: string;
  onToggleSound: () => void;
  onToggleCurrency: () => void;
  onTickSpeedChange: (ms: number) => void;
  onResetTerminal: () => void;
  onSignOut: () => void;
}

export function SettingsPage({
  soundOn,
  currency,
  tickSpeed,
  userName,
  userEmail,
  onToggleSound,
  onToggleCurrency,
  onTickSpeedChange,
  onResetTerminal,
  onSignOut,
}: SettingsPageProps) {
  return (
    <div className="page-fade">
      <div className="mb-4">
        <h2 className="text-[19px] font-bold tracking-[-0.02em]">Terminal Configuration</h2>
        <p className="text-[12.5px] text-[#94a3b8]">
          Customize engine refresh cadence, audio alerts, and terminal preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-5 flex flex-col gap-[18px]">
          <h3 className="text-[15px] font-bold">Engine &amp; Audio Preferences</h3>

          <div className="flex justify-between items-center gap-4">
            <div>
              <div className="font-semibold">Price Alert Sound Chime</div>
              <div className="muted text-[12px]">
                Synthesized WebAudio chime when alert triggers (Off by default)
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Toggle alert sound chime"
              className={`squash-toggle ${soundOn ? 'on' : ''}`}
            >
              <span className="squash-knob" />
            </button>
          </div>

          <div className="flex justify-between items-center gap-4">
            <div>
              <div className="font-semibold">Display Currency</div>
              <div className="muted text-[12px]">
                Switch Portfolio valuation between USD and NGN (Current: {currency})
              </div>
            </div>
            <button type="button" onClick={onToggleCurrency} className="btn-ghost">
              Toggle USD / NGN
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-[#94a3b8]">Live Price Tick Speed</label>
            <select
              value={tickSpeed}
              onChange={(e) => onTickSpeedChange(Number(e.target.value))}
              className="terminal-select"
            >
              <option value={1500}>Real-Time Institutional (1.5s)</option>
              <option value={3000}>Relaxed Stream (3.0s)</option>
              <option value={0}>Paused Feed</option>
            </select>
          </div>

          <div className="pt-3 border-t border-white/[0.075]">
            <div className="font-semibold mb-2 text-[#ff3b5c]">Reset Account Data</div>
            <HoldButton durationMs={1500} variant="danger" onComplete={onResetTerminal}>
              Hold 1.5s to Reset Terminal Data
            </HoldButton>
          </div>
        </div>

        <div className="glass-card p-5 lg:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#f5c451]/15 border border-[#f5c451]/35 grid place-items-center shrink-0">
              <UserCircle2 size={24} className="text-[#f5c451]" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-[14.5px] truncate">{userName}</div>
              <div className="muted text-[12px] truncate">{userEmail}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="btn-ghost inline-flex items-center justify-center gap-2 !border-[#ff3b5c]/35 !text-[#ff8fa3] hover:!bg-[#ff3b5c]/15 shrink-0"
          >
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-[15px] font-bold mb-3.5">Keyboard Shortcuts</h3>
          <div className="grid gap-3 text-[13px]">
            <div className="flex justify-between items-center">
              <span>Open Command Palette</span>
              <kbd>Ctrl + K</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span>Focus Global Search</span>
              <kbd>/</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span>Go to Dashboard</span>
              <kbd>G then D</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span>Go to Screener</span>
              <kbd>G then S</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span>Go to Portfolio</span>
              <kbd>G then P</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span>Close Modal / Drawer</span>
              <kbd>Esc</kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
