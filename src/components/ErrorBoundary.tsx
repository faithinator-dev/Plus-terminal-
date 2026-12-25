import React from 'react';
import { Activity, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Pulse Terminal boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayMsg = 'Something went wrong while communicating with your account.';
      if (this.state.message.includes('Quota exceeded')) {
        displayMsg = 'Daily database quota exceeded. Quota resets at midnight Pacific time.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        displayMsg = 'Permission denied while accessing your account data. Try signing in again.';
      }

      return (
        <div className="min-h-screen w-full bg-[#04060c] text-[#f4f7fb] flex items-center justify-center p-6">
          <div className="max-w-md w-full glass-card p-6 border border-[#ff3b5c]/30 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#ff3b5c]/15 border border-[#ff3b5c]/40 grid place-items-center mx-auto mb-4">
              <Activity size={22} className="text-[#ff3b5c]" />
            </div>
            <h1 className="text-[18px] font-bold mb-2">Session Interrupted</h1>
            <p className="text-[13px] text-[#94a3b8] mb-5">{displayMsg}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-gold inline-flex items-center gap-2 !px-5 !py-2.5"
            >
              <RotateCcw size={15} />
              <span>Reload Terminal</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
