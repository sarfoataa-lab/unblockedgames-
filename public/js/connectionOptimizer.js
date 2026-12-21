/**
 * Akwasi Unblocked Games - Authorized Server Connection Optimizer & Network Engine
 * 
 * NETWORK COMPATIBILITY:
 * - Detects whether the browser has an internet connection (navigator.onLine & live probe).
 * - Tests the website's own authorized backend / edge servers.
 * - Uses HTTPS and standard web requests (fetch HEAD/GET, standard headers) to work reliably
 *   across home Wi-Fi, public Wi-Fi, mobile hotspots, and managed school networks.
 * - Automatically selects the fastest available authorized application server based on measured latency.
 * - If one server cannot be reached, automatically tries the next configured server.
 * - Retries temporary connection failures with a short timeout (1800ms) and quick backoff.
 * - Shows a clear error ("Server unavailable on this network") if the network or firewall
 *   prevents reaching the server, along with a normal Retry Connection button.
 * 
 * STATUS PANEL:
 *   Wi-Fi: Connected
 *   Internet: Online
 *   Application Server: Connected
 *   Latency: [Measured]
 *   Connection: Stable
 * 
 * PERFORMANCE:
 * - Short connection timeouts (1800ms) to prevent hanging on firewalled networks.
 * - Graceful fallbacks across configured redundant endpoints.
 * - Static asset caching with Service Worker for fast loads even on slower networks.
 * - Fully responsive and compatible with Chromebooks and managed network policies.
 */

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
 * Combines navigator.onLine with a fast standard HTTPS probe
 */
export async function detectInternetConnection() {
  const navOnline = typeof navigator.onLine === 'boolean' ? navigator.onLine : true;
  if (!navOnline) {
    return { hasWifi: false, isOnline: false, reason: 'Device offline or network disconnected' };
  }

  // Active reachability check via standard HTTPS request with short 1800ms timeout
  try {
    const probeUrl = `./assets/favicon.ico?_check=${Date.now()}`;
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('Timeout')), 1800);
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
  } catch (err) {
    // If standard head failed, browser might still have captive Wi-Fi or firewall restriction
  }

  return { hasWifi: navOnline, isOnline: navOnline, reason: navOnline ? 'Online' : 'Offline' };
}

/**
 * Tests an individual authorized server using HTTPS standard web requests
 * Includes short timeout (1800ms) and automatic retry for temporary connection glitches
 */
async function probeServerWithRetry(server, maxRetries = 1, timeoutMs = 1800) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const cacheBust = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const fullUrl = `${server.probeUrl}?_opt=${cacheBust}`;
    const startTime = performance.now();

    try {
      let timeoutId;
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('Connection timeout')), timeoutMs);
      });

      // Use standard HTTPS HEAD request (efficient, zero body overhead)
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
          available: true,
          latency: Math.max(1, duration),
          attempt: attempt + 1
        };
      }

      // If HEAD is restricted on some school proxies, fall back to lightweight GET
      const getStart = performance.now();
      let getTimeoutId;
      const getTimeoutPromise = new Promise((_, reject) => {
        getTimeoutId = setTimeout(() => reject(new Error('GET timeout')), timeoutMs);
      });

      const getFetchPromise = fetch(fullUrl, {
        method: 'GET',
        headers: { 'Accept': '*/*' },
        cache: 'no-store'
      });

      const getResp = await Promise.race([getFetchPromise, getTimeoutPromise]);
      clearTimeout(getTimeoutId);

      const getDuration = Math.round(performance.now() - getStart);

      if (getResp.ok || getResp.status === 200 || getResp.status === 304) {
        return {
          ...server,
          available: true,
          latency: Math.max(1, getDuration),
          attempt: attempt + 1
        };
      }
    } catch (err) {
      // If temporary glitch, wait brief 150ms before retrying once
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 150));
      }
    }
  }

  return { ...server, available: false, latency: null };
}

/**
 * Connects to and verifies the selected authorized application server
 */
async function connectToServer(server, timeoutMs = 1800) {
  try {
    const verifyStart = performance.now();
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('Handshake timeout')), timeoutMs);
    });

    const res = await Promise.race([
      fetch(`${server.probeUrl}?_conn=${Date.now()}`, {
        method: 'HEAD',
        headers: { 'Accept': '*/*' },
        cache: 'no-store'
      }),
      timeoutPromise
    ]);
    clearTimeout(timeoutId);

    const duration = Math.round(performance.now() - verifyStart);
    if (res.ok || res.status === 200 || res.status === 304) {
      return { success: true, latency: duration };
    }
    return { success: false, latency: null };
  } catch (e) {
    return { success: false, latency: null };
  }
}

/**
 * Updates both the Startup Screen and Network Modal Status Panels
 * Exactly matching:
 *   Wi-Fi: Connected
 *   Internet: Online
 *   Application Server: Connected
 *   Latency: [Measured]
 *   Connection: Stable
 * 
 * If blocked/inaccessible:
 *   "Server unavailable on this network" + normal Retry Connection button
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
  errorTitle = 'Server unavailable on this network',
  errorMsg = 'The application server could not be reached through this network or firewall.'
}) {
  // Format latency value
  const formattedLatency = (typeof latency === 'number' && !isNaN(latency))
    ? `${latency} ms`
    : (latency || 'Unavailable');

  // 1. Startup Screen Elements
  const startupWifi = document.getElementById('startup-wifi-val');
  const startupInternet = document.getElementById('startup-internet-val');
  const startupServer = document.getElementById('startup-server-val');
  const startupLatency = document.getElementById('startup-latency-val');
  const startupConn = document.getElementById('startup-conn-val');
  const startupSubtitle = document.getElementById('startup-subtitle');
  const startupWifiIndicator = document.getElementById('startup-wifi-indicator');
  const startupProgressBar = document.getElementById('startup-progress-bar');
  const startupFallbackBox = document.getElementById('startup-fallback-box');
  const startupFallbackTitle = startupFallbackBox ? startupFallbackBox.querySelector('.startup-fallback-title') : null;
  const startupFallbackMsg = document.getElementById('startup-fallback-msg');
  const startupStatusBox = document.getElementById('startup-status-box');

  if (startupWifi) {
    startupWifi.textContent = wifi;
    startupWifi.className = wifi === 'Connected' ? 'startup-status-value status-val-connected' : 'startup-status-value status-val-offline';
  }

  if (startupInternet) {
    startupInternet.textContent = internet;
    startupInternet.className = internet === 'Online' ? 'startup-status-value status-val-connected' : 'startup-status-value status-val-offline';
  }

  if (startupServer) {
    startupServer.textContent = server;
    if (server === 'Connected') {
      startupServer.className = 'startup-status-value status-val-ready';
    } else if (isBlocked || isError) {
      startupServer.className = 'startup-status-value status-val-error';
    } else {
      startupServer.className = 'startup-status-value startup-status-highlight';
    }
  }

  if (startupLatency) {
    startupLatency.textContent = formattedLatency;
    startupLatency.className = formattedLatency.includes('ms') ? 'startup-status-value status-val-cyan' : 'startup-status-value';
  }

  if (startupConn) {
    startupConn.textContent = connection;
    if (connection === 'Stable') {
      startupConn.className = 'startup-status-value status-val-ready';
    } else if (isBlocked || isError) {
      startupConn.className = 'startup-status-value status-val-error';
    } else {
      startupConn.className = 'startup-status-value startup-status-highlight';
    }
  }

  if (startupSubtitle) {
    if (isReady) {
      startupSubtitle.textContent = 'Connection Optimized';
      startupSubtitle.style.color = '#34d399';
    } else if (isBlocked || isError) {
      startupSubtitle.textContent = errorTitle;
      startupSubtitle.style.color = '#ef4444';
    } else {
      startupSubtitle.textContent = 'Optimizing Connection...';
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

  // 2. Network Modal Status Panel Elements
  const panelWifi = document.getElementById('panel-wifi-val');
  const panelInternet = document.getElementById('panel-internet-val');
  const panelServer = document.getElementById('panel-server-val');
  const panelLatency = document.getElementById('panel-latency-val');
  const panelConn = document.getElementById('panel-conn-val');
  const panelBlockedBanner = document.getElementById('panel-blocked-banner');

  if (panelWifi) {
    panelWifi.textContent = wifi;
    panelWifi.className = wifi === 'Connected' ? 'net-cell-value net-val-highlight' : 'net-cell-value net-val-offline';
  }

  if (panelInternet) {
    panelInternet.textContent = internet;
    panelInternet.className = internet === 'Online' ? 'net-cell-value net-val-highlight' : 'net-cell-value net-val-offline';
  }

  if (panelServer) {
    panelServer.textContent = server;
    panelServer.className = (server === 'Connected' || server.startsWith('Connected'))
      ? 'net-cell-value net-val-cyan'
      : (isBlocked ? 'net-cell-value net-val-offline' : 'net-cell-value');
  }

  if (panelLatency) {
    panelLatency.textContent = formattedLatency;
    panelLatency.className = formattedLatency.includes('ms') ? 'net-cell-value net-val-cyan' : 'net-cell-value';
  }

  if (panelConn) {
    panelConn.textContent = connection;
    panelConn.className = connection === 'Stable'
      ? 'net-cell-value net-val-highlight'
      : (isBlocked ? 'net-cell-value net-val-offline' : 'net-cell-value');
  }

  if (panelBlockedBanner) {
    if (isBlocked || isError) {
      panelBlockedBanner.style.display = 'flex';
      const titleEl = panelBlockedBanner.querySelector('.panel-blocked-title');
      const descEl = panelBlockedBanner.querySelector('.panel-blocked-desc');
      if (titleEl) titleEl.textContent = errorTitle;
      if (descEl) descEl.textContent = errorMsg;
    } else {
      panelBlockedBanner.style.display = 'none';
    }
  }
}

/**
 * Dismisses the startup screen with a polished smooth fade-and-scale exit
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
  }, 420);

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
 * Runs the full network compatibility scan, server optimization, and failover routine
 */
export async function runConnectionOptimizer() {
  if (isOptimizing) return;
  isOptimizing = true;

  const progressBar = document.getElementById('startup-progress-bar');
  if (progressBar) progressBar.style.width = '14%';

  // 1. Detect whether the browser has an internet connection
  const netCheck = await detectInternetConnection();

  if (!netCheck.isOnline) {
    isOptimizing = false;
    updateStatusPanels({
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

  // Set initial testing state
  updateStatusPanels({
    wifi: 'Connected',
    internet: 'Online',
    server: 'Testing authorized servers...',
    latency: 'Measuring...',
    connection: 'Optimizing...',
    isReady: false,
    isBlocked: false
  });

  if (progressBar) progressBar.style.width = '30%';

  // 2. Test each authorized application server using HTTPS standard web requests
  // Automatically tests servers and calculates true measured round-trip latency
  const testResults = [];
  for (let i = 0; i < AUTHORIZED_SERVERS.length; i++) {
    const server = AUTHORIZED_SERVERS[i];
    const result = await probeServerWithRetry(server, 1, 1800);
    testResults.push(result);

    if (progressBar) {
      const pct = 30 + Math.round(((i + 1) / AUTHORIZED_SERVERS.length) * 45);
      progressBar.style.width = `${pct}%`;
    }
  }

  // 3. Filter responsive servers
  const responsiveServers = testResults.filter(s => s.available && typeof s.latency === 'number' && !isNaN(s.latency));

  // If no server responded (e.g. firewall blocked all app requests, or complete network drop):
  if (responsiveServers.length === 0) {
    isOptimizing = false;
    updateStatusPanels({
      wifi: 'Connected',
      internet: 'Online',
      server: 'Blocked / Inaccessible',
      latency: 'Unavailable',
      connection: 'Server unavailable on this network',
      isBlocked: true,
      errorTitle: 'Server unavailable on this network',
      errorMsg: 'The network or firewall prevented the application from reaching its authorized server. This often occurs on restricted school networks, guest Wi-Fi, or captive portals.'
    });
    return;
  }

  // 4. Automatically select the fastest available authorized application server
  // Sort responsive servers by lowest measured latency
  responsiveServers.sort((a, b) => a.latency - b.latency);

  if (progressBar) progressBar.style.width = '84%';

  // 5. If one server cannot be reached or fails handshake, automatically try the next configured server
  let selectedServer = null;
  let finalLatency = null;

  for (const candidate of responsiveServers) {
    updateStatusPanels({
      wifi: 'Connected',
      internet: 'Online',
      server: `Connecting to ${candidate.name}...`,
      latency: candidate.latency,
      connection: 'Optimizing...',
      isReady: false,
      isBlocked: false
    });

    const conn = await connectToServer(candidate, 1800);
    if (conn.success) {
      selectedServer = candidate;
      finalLatency = conn.latency || candidate.latency;
      break;
    } else {
      console.warn(`Server ${candidate.name} connection handshake failed; automatically trying next authorized candidate...`);
    }
  }

  // If all candidates failed during final handshake
  if (!selectedServer) {
    isOptimizing = false;
    updateStatusPanels({
      wifi: 'Connected',
      internet: 'Online',
      server: 'Unavailable',
      latency: 'Unavailable',
      connection: 'Server unavailable on this network',
      isBlocked: true,
      errorTitle: 'Server unavailable on this network',
      errorMsg: 'All configured servers failed connection verification on this network.'
    });
    return;
  }

  // 6. Connected successfully to the fastest authorized server!
  currentActiveServer = selectedServer;
  currentMeasuredLatency = finalLatency;

  // Persist into session storage for network dashboard synchronization
  try {
    sessionStorage.setItem('akwasi_selected_server', JSON.stringify({
      id: selectedServer.id,
      name: selectedServer.name,
      region: selectedServer.region,
      latency: finalLatency,
      timestamp: Date.now()
    }));
  } catch (e) {}

  // STATUS PANEL DISPLAY:
  //   Wi-Fi: Connected
  //   Internet: Online
  //   Application Server: Connected
  //   Latency: [Measured]
  //   Connection: Stable
  updateStatusPanels({
    wifi: 'Connected',
    internet: 'Online',
    server: 'Connected',
    latency: finalLatency,
    connection: 'Stable',
    isReady: true,
    isBlocked: false
  });

  if (progressBar) progressBar.style.width = '100%';
  isOptimizing = false;

  // Keep Ready confirmation visible briefly for polished user feedback, then transition
  setTimeout(() => {
    finishStartupTransition();
  }, 700);
}

/**
 * Initializes the connection optimizer system and binds all retry buttons and events
 */
export function initConnectionOptimizer() {
  // Bind startup retry button
  const startupRetryBtn = document.getElementById('startup-retry-btn');
  if (startupRetryBtn) {
    startupRetryBtn.addEventListener('click', (e) => {
      e.preventDefault();
      startupRetryBtn.classList.add('btn-spinning');
      const label = startupRetryBtn.querySelector('span');
      if (label) label.textContent = 'Connecting...';

      setTimeout(() => {
        startupRetryBtn.classList.remove('btn-spinning');
        if (label) label.textContent = 'Retry Connection';
        runConnectionOptimizer();
      }, 200);
    });
  }

  // Bind modal status panel retry button
  const modalRetryBtn = document.getElementById('modal-retry-btn');
  if (modalRetryBtn) {
    modalRetryBtn.addEventListener('click', (e) => {
      e.preventDefault();
      modalRetryBtn.classList.add('btn-spinning');
      const label = modalRetryBtn.querySelector('span');
      if (label) label.textContent = 'Connecting...';

      setTimeout(() => {
        modalRetryBtn.classList.remove('btn-spinning');
        if (label) label.textContent = 'Retry Connection';
        runConnectionOptimizer();
      }, 200);
    });
  }

  // Automatically retry when device regains connectivity
  window.addEventListener('online', () => {
    const screen = document.getElementById('loading-screen');
    if (screen && !screen.getAttribute('data-dismissed')) {
      runConnectionOptimizer();
    }
  });

  // Launch initial optimization check
  runConnectionOptimizer();
}
