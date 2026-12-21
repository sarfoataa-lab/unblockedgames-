import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ConnectionQuality,
  DiagnosticEntry,
  OptimizationProfile,
} from '../types';

interface NetworkInformationLike extends EventTarget {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

interface NetworkContextValue {
  online: boolean;
  quality: ConnectionQuality;
  latencyMs: number | null;
  effectiveType: string | null;
  downlinkMbps: number | null;
  browserSaveData: boolean;
  pageLoadMs: number | null;
  lowDataMode: boolean;
  setLowDataMode: (enabled: boolean) => void;
  profile: OptimizationProfile;
  shouldUseCompactMedia: boolean;
  shouldReduceMotion: boolean;
  checking: boolean;
  reconnecting: boolean;
  reconnectAttempt: number;
  maxReconnectAttempts: number;
  justReconnected: boolean;
  dismissReconnected: () => void;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  lastError: string | null;
  cacheStatus: 'active' | 'unsupported' | 'unavailable';
  diagnostics: DiagnosticEntry[];
  runCheck: (reason?: string) => Promise<void>;
  dashboardOpen: boolean;
  openDashboard: () => void;
  closeDashboard: () => void;
}

const LOW_DATA_KEY = 'kwasi_low_data_mode_v1';
const MAX_RECONNECT_ATTEMPTS = 3;
const PROBE_TIMEOUT_MS = 4500;
const AUTO_CHECK_INTERVAL_FAST_MS = 120_000; // 2 min on normal networks
const MAX_DIAGNOSTICS = 8;

const NetworkContext = createContext<NetworkContextValue | null>(null);

function readConnectionInfo(): NetworkInformationLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as unknown as {
    connection?: NetworkInformationLike;
    mozConnection?: NetworkInformationLike;
    webkitConnection?: NetworkInformationLike;
  };
  return nav.connection || nav.mozConnection || nav.webkitConnection || null;
}

function readInitialLowData(): boolean {
  try {
    const saved = localStorage.getItem(LOW_DATA_KEY);
    if (saved !== null) return saved === 'true';
  } catch {
    // ignore storage errors
  }
  const conn = readConnectionInfo();
  return Boolean(conn?.saveData);
}

function classifyQuality(
  online: boolean,
  latencyMs: number | null,
  effectiveType: string | null,
  browserSaveData: boolean
): ConnectionQuality {
  if (!online) return 'offline';
  if (effectiveType === 'slow-2g' || effectiveType === '2g') return 'weak';
  if (latencyMs !== null) {
    if (latencyMs <= 140 && effectiveType !== '3g' && !browserSaveData) {
      return 'excellent';
    }
    if (latencyMs <= 340) return 'good';
    return 'weak';
  }
  if (effectiveType === '3g' || browserSaveData) return 'weak';
  if (effectiveType === '4g') return 'good';
  return 'good';
}

function measurePageLoadMs(): number | null {
  try {
    if (typeof performance === 'undefined') return null;
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries.length > 0) {
      const entry = navEntries[0];
      const value = entry.domContentLoadedEventEnd || entry.responseEnd;
      if (value > 0) return Math.round(value);
    }
  } catch {
    // ignore
  }
  return null;
}

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [effectiveType, setEffectiveType] = useState<string | null>(
    () => readConnectionInfo()?.effectiveType ?? null
  );
  const [downlinkMbps, setDownlinkMbps] = useState<number | null>(() => {
    const val = readConnectionInfo()?.downlink;
    return typeof val === 'number' && val > 0 ? val : null;
  });
  const [browserSaveData, setBrowserSaveData] = useState<boolean>(() =>
    Boolean(readConnectionInfo()?.saveData)
  );
  const [pageLoadMs, setPageLoadMs] = useState<number | null>(null);

  const [lowDataMode, setLowDataModeState] = useState<boolean>(readInitialLowData);
  const [checking, setChecking] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const [justReconnected, setJustReconnected] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [lastSuccessAt, setLastSuccessAt] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [diagnostics, setDiagnostics] = useState<DiagnosticEntry[]>([]);
  const [cacheStatus, setCacheStatus] = useState<'active' | 'unsupported' | 'unavailable'>(
    'unsupported'
  );
  const [dashboardOpen, setDashboardOpen] = useState(false);

  const retryTimerRef = useRef<number | null>(null);
  const wasOfflineRef = useRef<boolean>(false);
  const mountedRef = useRef<boolean>(true);
  const checkingRef = useRef<boolean>(false);

  const clearRetryTimer = () => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  };

  const pushDiagnostic = useCallback(
    (entry: Omit<DiagnosticEntry, 'id' | 'timestamp'>) => {
      const next: DiagnosticEntry = {
        ...entry,
        id: `diag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };
      setDiagnostics((prev) => [next, ...prev].slice(0, MAX_DIAGNOSTICS));
    },
    []
  );

  const setLowDataMode = useCallback((enabled: boolean) => {
    setLowDataModeState(enabled);
    try {
      localStorage.setItem(LOW_DATA_KEY, String(enabled));
    } catch {
      // ignore
    }
  }, []);

  const syncBrowserConnectionInfo = useCallback(() => {
    const conn = readConnectionInfo();
    if (!conn) return;
    setEffectiveType(conn.effectiveType ?? null);
    setDownlinkMbps(
      typeof conn.downlink === 'number' && conn.downlink > 0 ? conn.downlink : null
    );
    setBrowserSaveData(Boolean(conn.saveData));
  }, []);

  const runCheck = useCallback(
    async (reason = 'Manual check') => {
      if (checkingRef.current) return;
      checkingRef.current = true;
      setChecking(true);
      syncBrowserConnectionInfo();

      const nowLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLastCheckedAt(nowLabel);

      const conn = readConnectionInfo();
      const currentEffective = conn?.effectiveType ?? null;
      const currentSaveData = Boolean(conn?.saveData);

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        wasOfflineRef.current = true;
        setOnline(false);
        setLatencyMs(null);
        setLastError(
          'Device reports no active internet connection. Cached pages and built-in games remain usable.'
        );
        pushDiagnostic({
          ok: false,
          latencyMs: null,
          quality: 'offline',
          note: `${reason} — device offline`,
        });
        checkingRef.current = false;
        setChecking(false);
        return;
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
      const startedAt = performance.now();

      try {
        // Lightweight same-origin authorized probe; bypasses SW cache via _probe param
        const res = await fetch(`./favicon.svg?_probe=${Date.now()}`, {
          method: 'HEAD',
          cache: 'no-store',
          signal: controller.signal,
        });
        window.clearTimeout(timeoutId);
        if (!mountedRef.current) return;

        const elapsed = Math.max(1, Math.round(performance.now() - startedAt));
        if (!res.ok) {
          setLatencyMs(null);
          setLastError(`Site returned HTTP ${res.status}.`);
          pushDiagnostic({
            ok: false,
            latencyMs: elapsed,
            quality: 'weak',
            note: `${reason} — HTTP ${res.status}`,
          });
        } else {
          const nextQuality = classifyQuality(
            true,
            elapsed,
            currentEffective,
            currentSaveData
          );
          setOnline(true);
          setLatencyMs(elapsed);
          setLastError(null);
          setLastSuccessAt(nowLabel);
          setReconnecting(false);
          setReconnectAttempt(0);
          clearRetryTimer();

          if (wasOfflineRef.current) {
            wasOfflineRef.current = false;
            setJustReconnected(true);
            window.setTimeout(() => {
              if (mountedRef.current) setJustReconnected(false);
            }, 4500);
          }

          pushDiagnostic({
            ok: true,
            latencyMs: elapsed,
            quality: nextQuality,
            note: reason,
          });
        }
      } catch (err) {
        window.clearTimeout(timeoutId);
        if (!mountedRef.current) return;
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        const message = isAbort
          ? 'Connection check timed out after 4.5s. The network may be slow or restricting requests.'
          : 'Could not reach the site endpoint. Check your authorized network connection.';
        setLatencyMs(null);
        setLastError(message);
        pushDiagnostic({
          ok: false,
          latencyMs: null,
          quality: navigator.onLine ? 'weak' : 'offline',
          note: isAbort ? `${reason} — timed out` : `${reason} — unreachable`,
        });
        if (!navigator.onLine) {
          wasOfflineRef.current = true;
          setOnline(false);
        }
      } finally {
        checkingRef.current = false;
        if (mountedRef.current) setChecking(false);
      }
    },
    [pushDiagnostic, syncBrowserConnectionInfo]
  );

  const scheduleReconnect = useCallback(
    (attempt: number) => {
      clearRetryTimer();
      if (attempt > MAX_RECONNECT_ATTEMPTS) {
        setReconnecting(false);
        setReconnectAttempt(MAX_RECONNECT_ATTEMPTS);
        return;
      }
      setReconnecting(true);
      setReconnectAttempt(attempt);
      const delayMs = attempt === 1 ? 1500 : attempt === 2 ? 3000 : 6000;
      retryTimerRef.current = window.setTimeout(async () => {
        if (!mountedRef.current) return;
        await runCheck(`Recovery attempt ${attempt}`);
        if (mountedRef.current && wasOfflineRef.current && navigator.onLine) {
          scheduleReconnect(attempt + 1);
        } else if (mountedRef.current && !navigator.onLine) {
          // Stop burning retries while OS explicitly reports offline
          setReconnecting(false);
        }
      }, delayMs);
    },
    [runCheck]
  );

  // Lifecycle: initial measurement, SW registration, and event listeners
  useEffect(() => {
    mountedRef.current = true;

    const loadTimer = window.setTimeout(() => {
      setPageLoadMs(measurePageLoadMs());
    }, 300);

    // Safe Service Worker registration for static-asset caching (HTTPS or localhost only)
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .then(() => {
          if (mountedRef.current) setCacheStatus('active');
        })
        .catch(() => {
          if (mountedRef.current) setCacheStatus('unavailable');
        });
    } else {
      setCacheStatus('unsupported');
    }

    // Initial lightweight check after first render settles
    const initTimer = window.setTimeout(() => {
      runCheck('Initial check');
    }, 600);

    const handleOnline = () => {
      setOnline(true);
      syncBrowserConnectionInfo();
      scheduleReconnect(1);
    };

    const handleOffline = () => {
      clearRetryTimer();
      wasOfflineRef.current = true;
      setOnline(false);
      setReconnecting(false);
      setReconnectAttempt(0);
      setLatencyMs(null);
      setLastError('Connection lost. Built-in games remain playable if already loaded.');
      pushDiagnostic({
        ok: false,
        latencyMs: null,
        quality: 'offline',
        note: 'Connection interrupted',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const conn = readConnectionInfo();
    const handleConnChange = () => {
      syncBrowserConnectionInfo();
      if (!document.hidden && navigator.onLine) {
        runCheck('Network changed');
      }
    };
    conn?.addEventListener?.('change', handleConnChange);

    // Calm periodic check only when tab is visible and not in Low-Data Mode
    const intervalId = window.setInterval(() => {
      if (document.hidden || !navigator.onLine) return;
      if (localStorage.getItem(LOW_DATA_KEY) === 'true') return;
      runCheck('Periodic check');
    }, AUTO_CHECK_INTERVAL_FAST_MS);

    return () => {
      mountedRef.current = false;
      clearRetryTimer();
      window.clearTimeout(loadTimer);
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      conn?.removeEventListener?.('change', handleConnChange);
    };
  }, [pushDiagnostic, runCheck, scheduleReconnect, syncBrowserConnectionInfo]);

  const quality: ConnectionQuality = useMemo(
    () => classifyQuality(online, latencyMs, effectiveType, browserSaveData),
    [online, latencyMs, effectiveType, browserSaveData]
  );

  const profile: OptimizationProfile = useMemo(() => {
    if (lowDataMode || quality === 'offline' || quality === 'weak') return 'low-data';
    if (quality === 'good' || browserSaveData) return 'balanced';
    return 'standard';
  }, [lowDataMode, quality, browserSaveData]);

  const shouldUseCompactMedia = profile === 'low-data';
  const shouldReduceMotion = profile === 'low-data';

  // Apply root optimization attributes so CSS reacts cleanly without rerendering the tree
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.kwasiNetwork = profile;
    if (shouldReduceMotion) {
      root.dataset.kwasiMotion = 'reduced';
    } else {
      delete root.dataset.kwasiMotion;
    }
  }, [profile, shouldReduceMotion]);

  const value: NetworkContextValue = useMemo(
    () => ({
      online,
      quality,
      latencyMs,
      effectiveType,
      downlinkMbps,
      browserSaveData,
      pageLoadMs,
      lowDataMode,
      setLowDataMode,
      profile,
      shouldUseCompactMedia,
      shouldReduceMotion,
      checking,
      reconnecting,
      reconnectAttempt,
      maxReconnectAttempts: MAX_RECONNECT_ATTEMPTS,
      justReconnected,
      dismissReconnected: () => setJustReconnected(false),
      lastCheckedAt,
      lastSuccessAt,
      lastError,
      cacheStatus,
      diagnostics,
      runCheck,
      dashboardOpen,
      openDashboard: () => setDashboardOpen(true),
      closeDashboard: () => setDashboardOpen(false),
    }),
    [
      online,
      quality,
      latencyMs,
      effectiveType,
      downlinkMbps,
      browserSaveData,
      pageLoadMs,
      lowDataMode,
      setLowDataMode,
      profile,
      shouldUseCompactMedia,
      shouldReduceMotion,
      checking,
      reconnecting,
      reconnectAttempt,
      justReconnected,
      lastCheckedAt,
      lastSuccessAt,
      lastError,
      cacheStatus,
      diagnostics,
      runCheck,
      dashboardOpen,
    ]
  );

  return (
    <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>
  );
};

export function useNetwork(): NetworkContextValue {
  const ctx = useContext(NetworkContext);
  if (!ctx) {
    throw new Error('useNetwork must be used inside a NetworkProvider');
  }
  return ctx;
}
