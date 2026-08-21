/* ═══════════════════════════════════════════════════════
   Micraft Live Preview — Side Panel Script
   ═══════════════════════════════════════════════════════ */

const BASE_URL = 'http://localhost:3000';

/* ── State ─────────────────────────────────────────────── */
let currentPath   = '/';
let currentWidth  = '100%';
let isOnline      = false;
let pingInterval  = null;

/* ── DOM refs ──────────────────────────────────────────── */
const frame        = document.getElementById('preview-frame');
const frameScaler  = document.getElementById('frame-scaler');
const offlineOvl   = document.getElementById('offline-overlay');
const shimmer      = document.getElementById('loading-shimmer');
const statusDot    = document.getElementById('status-dot');
const statusText   = document.getElementById('status-text');
const currentLabel = document.getElementById('current-url-label');
const urlInput     = document.getElementById('url-input');
const footerSize   = document.getElementById('footer-size');
const footerScale  = document.getElementById('footer-scale');
const footerMsg    = document.getElementById('footer-msg');

/* ── Helpers ────────────────────────────────────────────── */
function setOnline(online) {
  isOnline = online;
  statusDot.className = 'status-dot ' + (online ? 'online' : 'offline');
  statusText.textContent = online ? 'Dev server running' : 'Dev server offline';
  offlineOvl.hidden = online;
}

function showShimmer(show) {
  shimmer.hidden = !show;
}

function navigateTo(path) {
  if (!path.startsWith('/')) path = '/' + path;
  currentPath = path;
  const fullUrl = BASE_URL + path;

  showShimmer(true);
  frame.src = fullUrl;
  urlInput.value = path;
  currentLabel.textContent = path;

  // Update quick-nav pill active state
  document.querySelectorAll('.qnav-pill').forEach(pill => {
    const pillPath = pill.dataset.path;
    pill.classList.toggle('active',
      path === pillPath || (pillPath !== '/' && path.startsWith(pillPath))
    );
  });

  // Persist
  chrome.runtime.sendMessage({ type: 'SAVE_URL', url: fullUrl });
}

function setDeviceWidth(width, label) {
  currentWidth = width;
  frameScaler.style.width  = width;
  frameScaler.style.margin = width === '100%' ? '0' : '0 auto';
  footerSize.textContent   = label;
  updateFooterScale();
}

function updateFooterScale() {
  const containerW = document.getElementById('preview-container').offsetWidth;
  const frameW = currentWidth === '100%' ? containerW : parseInt(currentWidth);
  const pct = Math.round((Math.min(frameW, containerW) / containerW) * 100);
  footerScale.textContent = pct + '%';
}

/* ── Connectivity ping ──────────────────────────────────── */
async function ping() {
  try {
    const r = await fetch(BASE_URL, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' });
    setOnline(true);
  } catch {
    setOnline(false);
  }
}

/* ── Frame events ───────────────────────────────────────── */
frame.addEventListener('load', () => {
  showShimmer(false);
  setOnline(true);
  try {
    const loc = new URL(frame.src);
    currentPath = loc.pathname;
    urlInput.value = currentPath;
    currentLabel.textContent = currentPath;
  } catch {}
});

frame.addEventListener('error', () => {
  showShimmer(false);
  setOnline(false);
});

/* ── Button: Refresh ────────────────────────────────────── */
document.getElementById('btn-refresh').addEventListener('click', async function() {
  this.classList.add('spinning');
  showShimmer(true);
  await ping();
  if (isOnline) frame.src = BASE_URL + currentPath;
  setTimeout(() => this.classList.remove('spinning'), 600);
});

/* ── Button: Retry (offline overlay) ───────────────────── */
document.getElementById('btn-retry').addEventListener('click', async () => {
  await ping();
  if (isOnline) navigateTo(currentPath);
});

/* ── Button: Open in browser tab ───────────────────────── */
document.getElementById('btn-open').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  await chrome.tabs.create({ url: BASE_URL + currentPath });
});

/* ── Device toggle buttons ──────────────────────────────── */
document.querySelectorAll('.device-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.device-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    const w = this.dataset.width;
    const id = this.id;
    const label = id === 'btn-desktop' ? 'Full width' : id === 'btn-tablet' ? '768 px' : '390 px';
    setDeviceWidth(w, label);
  });
});

/* ── Quick-nav pills ────────────────────────────────────── */
document.querySelectorAll('.qnav-pill').forEach(pill => {
  pill.addEventListener('click', () => navigateTo(pill.dataset.path));
});

/* ── URL input ──────────────────────────────────────────── */
document.getElementById('btn-go').addEventListener('click', () => {
  navigateTo(urlInput.value.trim() || '/');
});

urlInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') navigateTo(urlInput.value.trim() || '/');
});

/* ── Keyboard shortcut: Ctrl+R to refresh ───────────────── */
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
    e.preventDefault();
    document.getElementById('btn-refresh').click();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
    e.preventDefault();
    urlInput.focus();
    urlInput.select();
  }
});

/* ── Init ───────────────────────────────────────────────── */
async function init() {
  // Restore last URL from storage
  const response = await chrome.runtime.sendMessage({ type: 'GET_URL' });
  const saved = response?.url ?? BASE_URL;
  try {
    const u = new URL(saved);
    currentPath = u.pathname;
  } catch {
    currentPath = '/';
  }

  urlInput.value = currentPath;
  footerMsg.textContent = 'Micraft Lead Intelligence';
  footerSize.textContent = 'Full width';
  footerScale.textContent = '100%';

  // Initial connectivity check
  await ping();
  if (isOnline) {
    navigateTo(currentPath);
  }

  // Poll every 5s for server up/down
  pingInterval = setInterval(async () => {
    const wasOnline = isOnline;
    await ping();
    if (!wasOnline && isOnline) {
      // Server just came back — reload
      navigateTo(currentPath);
    }
  }, 5000);
}

init();
