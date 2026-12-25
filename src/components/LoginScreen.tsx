import { Activity, Bell, Globe, ShieldCheck, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginScreen() {
  const { signInWithGoogle, authLoading, authError } = useAuth();

  return (
    <div className="min-h-screen w-full bg-[#04060c] text-[#f4f7fb] relative overflow-hidden flex flex-col justify-center items-center p-5">
      <div className="ambient-bg" />
      <div className="grid-overlay" />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Brand header */}
        <div className="flex items-center justify-center gap-3 mb-7">
          <div className="w-[44px] h-[44px] rounded-[13px] bg-gradient-to-br from-[#f5c451]/[0.24] to-[#00f59b]/[0.14] border border-[#f5c451]/45 grid place-items-center shadow-[0_0_28px_rgba(245,196,81,0.2)]">
            <Activity size={23} className="text-[#f5c451]" strokeWidth={2.4} />
          </div>
          <div>
            <div className="font-extrabold text-[18px] tracking-[0.09em] leading-tight">
              PULSE TERMINAL
            </div>
            <div className="text-[11px] text-[#f5c451] tracking-[0.05em] font-medium">
              Markets. Intelligence. Speed.
            </div>
          </div>
        </div>

        {/* Sign-in card */}
        <div className="glass-card p-6 sm:p-8 border border-white/[0.09] shadow-[0_28px_80px_rgba(0,0,0,0.68)]">
          <div className="text-center mb-6">
            <h1 className="text-[22px] font-extrabold tracking-[-0.02em] mb-1.5">
              Sign in to your desk
            </h1>
            <p className="text-[13px] text-[#94a3b8] leading-relaxed">
              Access your cloud-synced paper portfolio, custom watchlists, price alerts, and live market workspace.
            </p>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-3 p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.06]">
              <Globe size={17} className="text-[#f5c451] shrink-0" />
              <div className="text-[12.5px] text-[#cbd5e1]">
                127 live instruments across NYSE/NASDAQ, Nigeria NGX &amp; Crypto
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.06]">
              <Wallet size={17} className="text-[#00f59b] shrink-0" />
              <div className="text-[12.5px] text-[#cbd5e1]">
                Private $10,000 paper portfolio saved automatically to your account
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-[11px] bg-white/[0.03] border border-white/[0.06]">
              <Bell size={17} className="text-[#38bdf8] shrink-0" />
              <div className="text-[12.5px] text-[#cbd5e1]">
                Persistent price alerts, USD/NGN toggle &amp; terminal preferences
              </div>
            </div>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-[10px] bg-[#ff3b5c]/[0.12] border border-[#ff3b5c]/[0.35] text-[12px] text-[#ff8fa3] font-medium">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={authLoading}
            onClick={() => void signInWithGoogle()}
            className="w-full h-[46px] rounded-[12px] bg-[#f5c451] hover:bg-[#ffd166] active:scale-[0.99] text-[#04060c] font-bold text-[14px] flex items-center justify-center gap-2.5 cursor-pointer transition-all shadow-[0_8px_24px_rgba(245,196,81,0.25)] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#04060c"
                d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"
              />
            </svg>
            <span>{authLoading ? 'Connecting…' : 'Continue with Google'}</span>
          </button>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#64748b]">
            <ShieldCheck size={13} className="text-[#00f59b]" />
            <span>Secured with Google Authentication · Private account data</span>
          </div>
        </div>
      </div>
    </div>
  );
}
