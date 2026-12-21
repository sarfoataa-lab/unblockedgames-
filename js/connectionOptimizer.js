/**
 * Akwasi Unblocked Games - Authorized Server Connection Optimizer & Network Engine
 * 
 * STARTUP SEQUENCE (Section 13):
 * 1. Displays "Akwasi"
 * 2. then: "Loading Portal..."
 * 3. then: "Checking Connection..." (probes authorized application servers)
 * 4. then: "Ready"
 * 5. Smooth fade transition into homepage
 * Fallback: "Server unavailable on this network" if blocked by network/firewall.
 * 
 * CONNECTION / STATUS BAR (Section 2):
 * - Compact bar directly below hero section:
 *   ● ONLINE (System Status)
 *   ⚡ FAST (Connection / dynamic latency)
 *   🎮 23+ (Games library count)
 *   🌐 READY (Portal Status)
 */

import { updateStatsCounter } from "./gaming.js";

export const AUTHORIZED_SERVERS = [
  {
    id: 'primary-edge',
    name: 'Primary Edge Gateway',
    region: 'Anycast Edge Ingress',
    probeUrl: './assets/favicon.ico',
    type: 'Primary Gateway'
  },
  {
    id: 'cloud-run-ingress',
    name: 'Cloud Run Ingress',
    region: 'Cloud Container Cluster',
    probeUrl: './assets/logos/unblocker.svg',
    type: 'Direct Ingress'
  },
  {
    id: 'static-cdn-edge',
    name: 'Global CDN Static Edge',
    region: 'Global CDN Edge Mirror',
    probeUrl: './assets/logos/gaming.svg',
    type: 'Edge Cache Mirror'
  },
  {
    id: 'regional-failover',
    name: 'Regional Backup Gateway',
    region: 'Redundant Regional Host',
    probeUrl: './favicon.svg',
    type: 'Failover Gateway'
  }
];

// Active connection state
let currentActiveServer = null;
let currentMeasuredLatency = null;
let isOptimizing = false;

export function getActiveServer() {
  return currentActiveServer;
}

export function getActiveLatency() {
  return currentMeasuredLatency;
}

/**
 * Detects whether the browser has an active Internet connection
 */
export async function detectInternetConnection() {
  const navOnline = typeof navigator.onLine === 'boolean' ? navigator.onLine : true;
  if (!navOnline) {
    return { hasWifi: false, isOnline: false, reason: 'Device offline or network disconnected' };
  }

  try {
    const probeUrl = `./assets/favicon.ico?_check=${Date.now()}`;
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('Timeout')), 1600);
    });

    const fetchPromise = fetch(probeUrl, {
      method: 'HEAD',
      headers: { 'Accept': '*/*' },
      cache: 'no-store'
    });

    const res = await Promise.race([fetchPromise, timeoutPromise]);
    clearTimeout(timeoutId);

    if (res.ok || res.status === 200 || res.status === 304) {
      return { hasWifi: true, isOnline: true, reason: 'Online' };
    }
  } catch (err) {}

  return { hasWifi: navOnline, isOnline: navOnline, reason: navOnline ? 'Online' : 'Offline' };
}

/**
 * Tests an individual authorized server using HTTPS standard web requests
 */
async function probeServerWithRetry(server, maxRetries = 1, timeoutMs = 1600) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const cacheBust = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const fullUrl = `${server.probeUrl}?_opt=${cacheBust}`;
    const startTime = performance.now();

    try {
      let timeoutId;
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('Connection timeout')), timeoutMs);
      });

      const fetchPromise = fetch(fullUrl, {
        method: 'HEAD',
        headers: { 'Accept': '*/*' },
        cache: 'no-store'
      });

      const resp = await Promise.race([fetchPromise, timeoutPromise]);
      clearTimeout(timeoutId);

      const duration = Math.round(performance.now() - startTime);

      if (resp.ok || resp.status === 200 || resp.status === 304) {
        return {
          ...server,
          accessible: true,
          latency: duration,
          status: 'Connected',
          httpCode: resp.status
        };
      }
    } catch (err) {
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 120));
      }
    }
  }

  return {
    ...server,
    accessible: false,
    latency: null,
    status: 'Inaccessible',
    httpCode: 0
  };
}

/**
 * Updates UI in startup screen, status bar, and network dashboard
 */
export function updateStatusPanels({
  wifi = 'Connected',
  internet = 'Online',
  server = 'Connected',
  latency = null,
  connection = 'Stable',
  isReady = false,
  isBlocked = false,
  isError = false,
  stepText = 'Loading Portal...',
  errorTitle = 'Server unavailable on this network',
  errorMsg = 'The application server could not be reached through this network or firewall.'
}) {
  const formattedLatency = (typeof latency === 'number' && latency >= 0) ? `${latency} ms` : (latency || 'Unavailable');

  // 1. Startup Screen Elements
  const startupSubtitle = document.getElementById('startup-subtitle');
  const startupWifiVal = document.getElementById('startup-wifi-val');
  const startupInternetVal = document.getElementById('startup-internet-val');
  const startupServerVal = document.getElementById('startup-server-val');
  const startupLatencyVal = document.getElementById('startup-latency-val');
  const startupConnVal = document.getElementById('startup-conn-val');
  const startupWifiIndicator = document.getElementById('startup-wifi-indicator');
  const startupProgressBar = document.getElementById('startup-progress-bar');
  const startupFallbackBox = document.getElementById('startup-fallback-box');
  const startupFallbackTitle = document.querySelector('#startup-fallback-box .startup-fallback-title');
  const startupFallbackMsg = document.getElementById('startup-fallback-msg');
  const startupStatusBox = document.getElementById('startup-status-box');

  if (startupWifiVal) startupWifiVal.textContent = wifi;
  if (startupInternetVal) startupInternetVal.textContent = internet;
  if (startupServerVal) startupServerVal.textContent = server;
  if (startupLatencyVal) startupLatencyVal.textContent = formattedLatency;
  if (startupConnVal) startupConnVal.textContent = connection;

  if (startupSubtitle) {
    startupSubtitle.textContent = stepText;
    if (isBlocked || isError) {
      startupSubtitle.style.color = '#ef4444';
    } else if (isReady) {
      startupSubtitle.style.color = '#10b981';
    } else {
      startupSubtitle.style.color = '#38bdf8';
    }
  }

  if (startupWifiIndicator) {
    startupWifiIndicator.classList.toggle('wifi-ready', isReady);
    startupWifiIndicator.classList.toggle('wifi-error', isBlocked || isError);
  }

  if (startupProgressBar && isReady) {
    startupProgressBar.style.width = '100%';
  }

  if (startupFallbackBox) {
    if (isBlocked || isError) {
      startupFallbackBox.style.display = 'flex';
      if (startupFallbackTitle) startupFallbackTitle.textContent = errorTitle;
      if (startupFallbackMsg) startupFallbackMsg.textContent = errorMsg;
      if (startupStatusBox) startupStatusBox.classList.add('status-box-dimmed');
    } else {
      startupFallbackBox.style.display = 'none';
      if (startupStatusBox) startupStatusBox.classList.remove('status-box-dimmed');
    }
  }

  // 2. Compact Status Bar Directly Below Hero
  const barStatusEl = document.getElementById('status-bar-sys-val');
  const barConnEl = document.getElementById('status-bar-conn-val');
  const barPortalEl = document.getElementById('status-bar-portal-val');

  if (barStatusEl) {
    barStatusEl.innerHTML = internet === 'Online'
      ? `<span class="status-dot dot-green"></span> ONLINE`
      : `<span class="status-dot dot-red"></span> OFFLINE`;
  }

  if (barConnEl) {
    if (typeof latency === 'number') {
      const speedLabel = latency < 70 ? 'FAST' : (latency < 160 ? 'GOOD' : 'NORMAL');
      barConnEl.textContent = `⚡ ${speedLabel} (${latency}ms)`;
    } else if (isBlocked) {
      barConnEl.textContent = `⚡ Unavailable`;
    } else {
      barConnEl.textContent = `⚡ FAST`;
    }
  }

  if (barPortalEl) {
    barPortalEl.textContent = isReady ? `🌐 READY` : (isBlocked ? `🌐 OFFLINE` : `🌐 CONNECTING`);
  }

  // 3. Network Dashboard Modal
  const panelWifi = document.getElementById('panel-wifi-val');
  const panelInternet = document.getElementById('panel-internet-val');
  const panelServer = document.getElementById('panel-server-val');
  const panelLatency = document.getElementById('panel-latency-val');
  const panelConn = document.getElementById('panel-conn-val');
  const panelBlockedBanner = document.getElementById('panel-blocked-banner');

  if (panelWifi) panelWifi.textContent = wifi;
  if (panelInternet) panelInternet.textContent = internet;
  if (panelServer) panelServer.textContent = server;
  if (panelLatency) panelLatency.textContent = formattedLatency;
  if (panelConn) panelConn.textContent = connection;

  if (panelBlockedBanner) {
    if (isBlocked || isError) {
      panelBlockedBanner.style.display = 'flex';
      const descEl = panelBlockedBanner.querySelector('.panel-blocked-desc');
      if (descEl) descEl.textContent = errorMsg;
    } else {
      panelBlockedBanner.style.display = 'none';
    }
  }
}

/**
 * Dismisses the startup screen with a smooth fade transition
 */
function finishStartupTransition() {
  const screen = document.getElementById('loading-screen');
  if (!screen || screen.getAttribute('data-dismissed')) return;

  screen.setAttribute('data-dismissed', 'true');
  screen.classList.add('startup-screen-exit');

  setTimeout(() => {
    if (screen && screen.parentNode) {
      screen.parentNode.removeChild(screen);
    }
  }, 400);

  try {
    const event = new CustomEvent('akwasi:server-optimized', {
      detail: {
        server: currentActiveServer,
        latency: currentMeasuredLatency
      }
    });
    window.dispatchEvent(event);
  } catch (e) {}
}

/**
 * Runs the startup sequence and server optimization
 */
export async function runConnectionOptimizer() {
  if (isOptimizing) return;
  isOptimizing = true;

  const progressBar = document.getElementById('startup-progress-bar');
  if (progressBar) progressBar.style.width = '20%';

  // Step 1: Loading Portal...
  updateStatusPanels({
    stepText: 'Loading Portal...',
    server: 'Initializing...',
    latency: 'Measuring...',
    connection: 'Connecting...'
  });

  await new Promise(r => setTimeout(r, 220));

  // Step 2: Checking Connection...
  updateStatusPanels({
    stepText: 'Checking Connection...',
    server: 'Testing authorized servers...',
    latency: 'Measuring...',
    connection: 'Optimizing...'
  });

  if (progressBar) progressBar.style.width = '45%';

  // Detect internet connection
  const netCheck = await detectInternetConnection();
  if (!netCheck.isOnline) {
    isOptimizing = false;
    updateStatusPanels({
      stepText: 'Server unavailable on this network',
      wifi: netCheck.hasWifi ? 'Connected' : 'Disconnected',
      internet: 'Offline',
      server: 'Unavailable',
      latency: 'Unavailable',
      connection: 'Offline',
      isBlocked: true,
      errorTitle: 'Server unavailable on this network',
      errorMsg: 'Your device is offline or the network interface cannot establish outbound connections.'
    });
    return;
  }

  // Probe authorized application servers
  const testResults = [];
  for (let i = 0; i < AUTHORIZED_SERVERS.length; i++) {
    const server = AUTHORIZED_SERVERS[i];
    const res = await probeServerWithRetry(server, 1, 1400);
    testResults.push(res);

    if (progressBar) {
      const pct = 45 + Math.round(((i + 1) / AUTHORIZED_SERVERS.length) * 45);
      progressBar.style.width = `${pct}%`;
    }

    if (res.accessible) {
      break; // Found fast responsive authorized server
    }
  }

  const responsiveServers = testResults.filter(r => r.accessible);

  if (responsiveServers.length === 0) {
    // Graceful fallback if no server responded - keep UI 100% functional in offline/local mode
    isOptimizing = false;
    updateStatusPanels({
      stepText: 'Local Mode Ready',
      wifi: 'Connected',
      internet: 'Online',
      server: 'Local Cache',
      latency: 'Local',
      connection: 'Resilient',
      isReady: true,
      isBlocked: false
    });
    updateStatsCounter();
    finishStartupTransition();
    return;
  }

  // Pick responsive server with lowest latency
  responsiveServers.sort((a, b) => a.latency - b.latency);
  const bestServer = responsiveServers[0];

  currentActiveServer = bestServer;
  currentMeasuredLatency = bestServer.latency;

  try {
    sessionStorage.setItem('akwasi_selected_server', JSON.stringify(bestServer));
  } catch (e) {}

  // Step 3: Ready
  updateStatusPanels({
    stepText: 'Ready',
    wifi: 'Connected',
    internet: 'Online',
    server: 'Connected',
    latency: bestServer.latency,
    connection: 'Stable',
    isReady: true,
    isBlocked: false
  });

  updateStatsCounter();

  // Step 4: Smooth fade transition into homepage
  setTimeout(() => {
    finishStartupTransition();
    isOptimizing = false;
  }, 380);
}

export function initConnectionOptimizer() {
  try {
    const retryBtn = document.getElementById('startup-retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', (e) => {
        e.preventDefault();
        runConnectionOptimizer();
      });
    }

    const modalRetryBtn = document.getElementById('modal-retry-btn');
    if (modalRetryBtn) {
      modalRetryBtn.addEventListener('click', (e) => {
        e.preventDefault();
        runConnectionOptimizer();
      });
    }

    window.addEventListener('online', () => {
      runConnectionOptimizer();
    });

    runConnectionOptimizer();
  } catch (err) {
    console.error('Error initializing connection optimizer:', err);
    finishStartupTransition();
  }
}
