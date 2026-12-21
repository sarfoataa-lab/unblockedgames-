import React from 'react';
import { useNetwork } from '../context/NetworkContext';
import {
  X,
  Wifi,
  WifiOff,
  RefreshCw,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import { sound } from '../utils/audio';

const QUALITY_META = {
  excellent: {
    label: 'Excellent',
    text: 'text-emerald-800',
    bg: 'bg-emerald-50 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  good: {
    label: 'Good',
    text: 'text-[#9A3B1D]',
    bg: 'bg-[#F7E8E1] border-[#B84A27]/30',
    dot: 'bg-[#B84A27]',
  },
  weak: {
    label: 'Weak',
    text: 'text-amber-800',
    bg: 'bg-amber-50 border-amber-200',
    dot: 'bg-amber-600',
  },
  offline: {
    label: 'Offline',
    text: 'text-rose-800',
    bg: 'bg-rose-50 border-rose-200',
    dot: 'bg-rose-600',
  },
} as const;

export const NetworkDashboard: React.FC = () => {
  const {
    online,
    quality,
    latencyMs,
    effectiveType,
    downlinkMbps,
    pageLoadMs,
    lowDataMode,
    setLowDataMode,
    profile,
    shouldUseCompactMedia,
    shouldReduceMotion,
    checking,
    reconnecting,
    reconnectAttempt,
    maxReconnectAttempts,
    lastSuccessAt,
    lastError,
    cacheStatus,
    diagnostics,
    runCheck,
    dashboardOpen,
    closeDashboard,
  } = useNetwork();

  if (!dashboardOpen) return null;

  const meta = QUALITY_META[quality];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141210]/45 backdrop-blur-xs"
      onClick={closeDashboard}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="network-dashboard-title"
        className="relative w-full max-w-md bg-[#FFFDF9] border border-[#E6DDD0] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#F3ECE1] border-b border-[#E6DDD0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#141210] text-[#FBF7F0] flex items-center justify-center shrink-0">
              {online ? (
                <Wifi className="w-4 h-4" />
              ) : (
                <WifiOff className="w-4 h-4 text-rose-300" />
              )}
            </div>
            <div>
              <h2
                id="network-dashboard-title"
                className="font-display text-lg font-bold text-[#141210] leading-tight"
              >
                Network Dashboard
              </h2>
              <p className="text-xs text-[#6B6258]">
                {reconnecting
                  ? `Reconnecting (${reconnectAttempt}/${maxReconnectAttempts})...`
                  : online
                  ? 'Connected · Authorized HTTPS'
                  : 'Offline · Using cached assets'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDashboard}
            aria-label="Close network dashboard"
            className="p-1.5 rounded-lg text-[#6B6258] hover:text-[#141210] hover:bg-[#E6DDD0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Primary Readout */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className={`rounded-xl border p-3 ${meta.bg}`}>
              <div className="text-[11px] font-medium text-[#6B6258] mb-1">
                Quality
              </div>
              <div className={`flex items-center gap-1.5 text-sm font-bold ${meta.text}`}>
                <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
                <span>{meta.label}</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E6DDD0] bg-[#FBF7F0] p-3">
              <div className="text-[11px] font-medium text-[#6B6258] mb-1">
                Response
              </div>
              <div className="text-sm font-bold text-[#141210] font-mono tabular-nums">
                {latencyMs !== null ? `${latencyMs} ms` : '—'}
              </div>
            </div>

            <div className="rounded-xl border border-[#E6DDD0] bg-[#FBF7F0] p-3">
              <div className="text-[11px] font-medium text-[#6B6258] mb-1">
                Last OK
              </div>
              <div className="text-xs font-semibold text-[#141210] font-mono tabular-nums truncate mt-0.5">
                {lastSuccessAt || '—'}
              </div>
            </div>
          </div>

          {lastError && (
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <p className="leading-relaxed">{lastError}</p>
            </div>
          )}

          {/* Low-Data Mode Toggle */}
          <div className="rounded-xl bg-[#FBF7F0] border border-[#E6DDD0] p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-[#141210]">
                Low-Data Mode
              </div>
              <p className="text-xs text-[#6B6258] leading-relaxed mt-0.5">
                Uses lightweight vector thumbnails, cuts animations, and skips background checks.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={lowDataMode}
              aria-label="Toggle low-data mode"
              onClick={() => {
                sound.playClick();
                setLowDataMode(!lowDataMode);
              }}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                lowDataMode ? 'bg-[#B84A27]' : 'bg-[#D4C7B4]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-[#FFFDF9] shadow-xs transition-transform ${
                  lowDataMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Active Optimization Profile */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#141210] flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-[#B84A27]" />
                <span>Smart Optimizer</span>
              </h3>
              <span className="text-xs font-semibold text-[#6B6258] capitalize">
                {profile === 'low-data'
                  ? 'Data-Saver Active'
                  : profile === 'balanced'
                  ? 'Balanced'
                  : 'Full Quality'}
              </span>
            </div>

            <ul className="space-y-1.5 text-xs text-[#2D2926]">
              <li className="flex items-center justify-between py-1 border-b border-[#E6DDD0]/70">
                <span className="text-[#6B6258]">Game Thumbnails</span>
                <span className="font-semibold">
                  {shouldUseCompactMedia ? 'Lightweight SVG' : 'High-Resolution Lazy'}
                </span>
              </li>
              <li className="flex items-center justify-between py-1 border-b border-[#E6DDD0]/70">
                <span className="text-[#6B6258]">Motion &amp; Transitions</span>
                <span className="font-semibold">
                  {shouldReduceMotion ? 'Reduced' : 'Smooth'}
                </span>
              </li>
              <li className="flex items-center justify-between py-1 border-b border-[#E6DDD0]/70">
                <span className="text-[#6B6258]">Game Engines</span>
                <span className="font-semibold">On-demand (when opened)</span>
              </li>
              <li className="flex items-center justify-between py-1">
                <span className="text-[#6B6258]">Static Asset Cache</span>
                <span className="font-semibold">
                  {cacheStatus === 'active'
                    ? 'Active'
                    : cacheStatus === 'unavailable'
                    ? 'Restricted'
                    : 'Not supported'}
                </span>
              </li>
            </ul>
          </div>

          {/* Diagnostics */}
          <div className="space-y-2.5 pt-2 border-t border-[#E6DDD0]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#141210]">
                Network Diagnostics
              </h3>
              <button
                type="button"
                disabled={checking}
                onClick={() => {
                  sound.playClick();
                  runCheck('Manual check');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141210] hover:bg-[#2D2926] disabled:opacity-60 text-[#FBF7F0] text-xs font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
                <span>{checking ? 'Checking...' : 'Run Check'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[#FBF7F0] border border-[#E6DDD0] p-2.5">
                <div className="text-[#6B6258]">Browser Estimate</div>
                <div className="font-semibold text-[#141210] mt-0.5 uppercase">
                  {effectiveType || 'Unavailable'}
                  {downlinkMbps !== null ? ` · ~${downlinkMbps} Mbps` : ''}
                </div>
              </div>
              <div className="rounded-xl bg-[#FBF7F0] border border-[#E6DDD0] p-2.5">
                <div className="text-[#6B6258]">Initial Load</div>
                <div className="font-semibold text-[#141210] mt-0.5 font-mono tabular-nums">
                  {pageLoadMs !== null ? `${pageLoadMs} ms` : 'Unavailable'}
                </div>
              </div>
            </div>

            {diagnostics.length > 0 && (
              <div className="rounded-xl border border-[#E6DDD0] bg-[#FBF7F0] divide-y divide-[#E6DDD0]/80 max-h-36 overflow-y-auto">
                {diagnostics.map((entry) => (
                  <div
                    key={entry.id}
                    className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {entry.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      )}
                      <span className="text-[#2D2926] truncate">{entry.note}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-[11px] text-[#6B6258]">
                      <span>{entry.latencyMs !== null ? `${entry.latencyMs}ms` : '—'}</span>
                      <span>{entry.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Transparency & Compliance Notice */}
          <div className="flex items-start gap-2 text-[11px] text-[#6B6258] pt-1 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#6B6258] shrink-0 mt-0.5" />
            <p>
              Kwasi optimizes performance only on networks you are authorized to access. It does not measure Wi-Fi signal strength, change Wi-Fi connections, or bypass GCPS/school firewall controls.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
