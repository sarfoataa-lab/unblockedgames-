import React from 'react';
import { useNetwork } from '../context/NetworkContext';
import { WifiOff, RefreshCw, CheckCircle2, X } from 'lucide-react';

export const NetworkBanner: React.FC = () => {
  const {
    online,
    reconnecting,
    reconnectAttempt,
    maxReconnectAttempts,
    justReconnected,
    dismissReconnected,
    runCheck,
    checking,
    openDashboard,
  } = useNetwork();

  if (online && !reconnecting && !justReconnected) return null;

  if (!online && !reconnecting) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full bg-[#141210] text-[#FBF7F0] border-b border-[#2D2926]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <WifiOff className="w-4 h-4 text-rose-300 shrink-0" />
            <span>
              You are offline. Cached pages and built-in games remain playable; external links require a connection.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={checking}
              onClick={() => runCheck('Offline retry')}
              className="px-3 py-1 rounded-lg bg-[#B84A27] hover:bg-[#9A3B1D] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>Retry</span>
            </button>
            <button
              type="button"
              onClick={openDashboard}
              className="px-2.5 py-1 rounded-lg bg-[#2D2926] hover:bg-[#3f3934] text-[#FBF7F0] text-xs font-semibold cursor-pointer"
            >
              Details
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (reconnecting) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full bg-amber-50 text-amber-950 border-b border-amber-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-amber-700 animate-spin shrink-0" />
            <span>
              Reconnecting to Kwasi (attempt {reconnectAttempt} of {maxReconnectAttempts}) — your current page is preserved.
            </span>
          </div>
          <button
            type="button"
            onClick={openDashboard}
            className="text-xs font-semibold text-amber-900 underline underline-offset-2 cursor-pointer shrink-0"
          >
            Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-emerald-50 text-emerald-950 border-b border-emerald-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>Connection restored. Your browsing session is ready.</span>
        </div>
        <button
          type="button"
          onClick={dismissReconnected}
          aria-label="Dismiss message"
          className="p-1 rounded-md text-emerald-800 hover:bg-emerald-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
