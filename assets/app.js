'use strict';

const LS_UI = 'view2026planner:ui:v1';
const LS_STATE = 'view2026planner:state:v2';
const LS_STATE_LEGACY = 'view2026planner:state:v1';
const LS_SYNC = 'view2026planner:sync:v1';
const LS_KEY = 'view2026planner:key:v1';
const DATA_URL = 'assets/data.enc.json';
const SYNC_DEBOUNCE_MS = 3000;
const SYNC_POLL_MS = 60000;

const KIND_LABEL = {
  talk: 'Bài giảng',
  oral: 'Oral ngắn',
  poster: 'Poster',
  seminar: 'Seminar ITE',
  event: 'Sự kiện',
  break: 'Nghỉ',
};

const FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'view', label: 'Phiên ViEW', kc: 'var(--c-talk)' },
  { id: 'poster', label: 'Poster', kc: 'var(--c-poster)' },
  { id: 'seminar', label: 'Seminar ITE', kc: 'var(--c-seminar)' },
  { id: 'selected', label: 'Đã chọn' },
  { id: 'noted', label: 'Có ghi chú' },
];

const TABS = [
  { id: 'browse', label: 'Chương trình', icon: 'grid' },
  { id: 'mine', label: 'Lịch của tôi', icon: 'calendar' },
  { id: 'notes', label: 'Ghi chú', icon: 'note' },
];

const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 1 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  note: '<path d="M4 4h12l4 4v12H4z"/><path d="M8 12h8M8 16h5"/>',
  alert: '<path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5M12 18h.01"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cloud: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18H7z"/>',
  cloudOk: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18H7z"/><path d="m9.5 13 2 2 3.5-3.5"/>',
  cloudOff: '<path d="M3 3l18 18M8.5 8.2A5 5 0 0 0 7 18h11M20.6 16.6A4 4 0 0 0 19.5 10 6 6 0 0 0 11 6.3"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>',
};

const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const b64d = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64e = (u8) => {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const norm = (s) => String(s).normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

let ENC = null;
let DATA = null;
let BY_ID = new Map();
let DAY_BY_ID = new Map();
let STATE_KEY = null;
const state = { selected: new Set(), notes: {}, clock: { sel: {}, note: {} }, ...loadUI() };

/* ------------------------------------------------------------------ */
/* Persistence                                                         */
/* ------------------------------------------------------------------ */

// UI preferences are not sensitive and are needed before login, so they stay in plain text.
function loadUI() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(LS_UI)) || {}; } catch { s = {}; }
  if (!s.ui) {
    try {
      const legacy = JSON.parse(localStorage.getItem(LS_STATE_LEGACY));
      if (legacy) s = { ui: legacy.ui, collapsed: legacy.collapsed };
    } catch { /* ignore */ }
  }
  return {
    collapsed: s.collapsed || {},
    ui: Object.assign({ view: 'browse', day: 'd1', filter: 'all', q: '', mineMode: 'timeline' }, s.ui || {}, { q: '' }),
  };
}

function saveUI() {
  const { view, day, filter, mineMode } = state.ui;
  localStorage.setItem(LS_UI, JSON.stringify({ collapsed: state.collapsed, ui: { view, day, filter, mineMode } }));
}

// Selections and notes carry a per-item timestamp so edits from several devices merge
// item by item (last writer wins); deselecting / clearing a note is kept as a tombstone.
let lastStamp = 0;
const stamp = () => (lastStamp = Math.max(Date.now(), lastStamp + 1));

function setSelected(id, on) {
  if (on) state.selected.add(id); else state.selected.delete(id);
  state.clock.sel[id] = stamp();
}

function setNote(id, text) {
  state.notes[id] = text;
  state.clock.note[id] = stamp();
}

function toDoc() {
  const sel = {};
  for (const [id, t] of Object.entries(state.clock.sel)) sel[id] = [state.selected.has(id) ? 1 : 0, t];
  const notes = {};
  for (const [id, t] of Object.entries(state.clock.note)) notes[id] = [state.notes[id] || '', t];
  return { v: 2, sel, notes };
}

const wins = (t, v, curT, curV) => t > curT || (t === curT && String(v) > String(curV));

function mergeDoc(doc) {
  let changed = false;
  for (const [id, [v, t]] of Object.entries(doc?.sel || {})) {
    const curT = state.clock.sel[id] || 0;
    const curV = state.selected.has(id) ? 1 : 0;
    if (!wins(t, v, curT, curV)) continue;
    state.clock.sel[id] = t;
    if (v !== curV) { changed = true; if (v) state.selected.add(id); else state.selected.delete(id); }
    lastStamp = Math.max(lastStamp, t);
  }
  for (const [id, [text, t]] of Object.entries(doc?.notes || {})) {
    const curT = state.clock.note[id] || 0;
    const curV = state.notes[id] || '';
    if (!wins(t, text, curT, curV)) continue;
    state.clock.note[id] = t;
    if (text !== curV) { changed = true; state.notes[id] = text; }
    lastStamp = Math.max(lastStamp, t);
  }
  return changed;
}

function docEqual(a, b) {
  for (const k of ['sel', 'notes']) {
    const x = a[k] || {};
    const y = b[k] || {};
    for (const id of new Set([...Object.keys(x), ...Object.keys(y)])) {
      if (!x[id] || !y[id] || x[id][0] !== y[id][0] || x[id][1] !== y[id][1]) return false;
    }
  }
  return true;
}

async function seal(obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, STATE_KEY, new TextEncoder().encode(JSON.stringify(obj))));
  return { v: 1, alg: 'AES-256-GCM', iv: b64e(iv), ct: b64e(ct) };
}

async function unseal(blob) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(blob.iv) }, STATE_KEY, b64d(blob.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}

async function saveLocal() {
  if (!STATE_KEY) return;
  localStorage.setItem(LS_STATE, JSON.stringify(await seal(toDoc())));
}

let localTimer = 0;
function saveLocalSoon(done) {
  clearTimeout(localTimer);
  localTimer = setTimeout(() => saveLocal().then(() => done && done()), 300);
}

async function loadLocal() {
  const raw = localStorage.getItem(LS_STATE);
  if (raw) {
    try { mergeDoc(await unseal(JSON.parse(raw))); } catch { /* sealed with another key */ }
  }
  const legacy = localStorage.getItem(LS_STATE_LEGACY);
  if (legacy) {
    try {
      const s = JSON.parse(legacy);
      const t = Date.parse(s.savedAt) || Date.now();
      mergeDoc({
        sel: Object.fromEntries((s.selected || []).map((id) => [id, [1, t]])),
        notes: Object.fromEntries(Object.entries(s.notes || {}).filter(([, v]) => v && v.trim()).map(([id, v]) => [id, [v, t]])),
      });
    } catch { /* ignore broken legacy data */ }
    await saveLocal();
    localStorage.removeItem(LS_STATE_LEGACY);
  }
}

function dataChanged(onSaved) {
  saveLocalSoon(onSaved);
  if (sync.cfg) {
    sync.pending = true;
    setSync('pending');
    scheduleSync(SYNC_DEBOUNCE_MS);
  }
}

/* ------------------------------------------------------------------ */
/* Cloud sync (encrypted file in a private GitHub repo)                */
/* ------------------------------------------------------------------ */

const sync = { cfg: null, info: {}, sha: null, status: 'off', lastAt: 0, busy: false, again: false, pending: false, timer: 0, poll: 0, error: '' };
const DEVICE = /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android'
  : /Windows/.test(navigator.userAgent) ? 'Windows' : /Mac/.test(navigator.userAgent) ? 'Mac' : 'Linux';

async function loadSyncConfig() {
  let device = null;
  const raw = localStorage.getItem(LS_SYNC);
  if (raw) {
    try { device = await unseal(JSON.parse(raw)); } catch { device = null; }
  }
  const base = DATA.sync || {};
  const info = {
    repo: base.repo,
    path: base.path || 'state.enc.json',
    branch: base.branch || 'main',
    token: device?.token || base.token || '',
    source: device?.token ? 'device' : base.token ? 'embedded' : '',
  };
  sync.info = info;
  sync.cfg = info.repo && info.token ? info : null;
  sync.sha = null;
}

async function gh(method, body) {
  const { repo, path, branch, token } = sync.cfg;
  const url = `https://api.github.com/repos/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`
    + (method === 'GET' ? `?ref=${encodeURIComponent(branch)}` : '');
  try {
    return await fetch(url, {
      method,
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error('Không có kết nối mạng');
    err.offline = true;
    throw err;
  }
}

function ghError(res) {
  const msg = {
    401: 'Token GitHub không hợp lệ hoặc đã hết hạn (401).',
    403: 'Token không có quyền ghi vào repo dữ liệu (403).',
    404: 'Không tìm thấy repo dữ liệu, hoặc token không có quyền truy cập (404).',
  }[res.status] || `GitHub trả về lỗi ${res.status}.`;
  return new Error(msg);
}

async function pullRemote() {
  const res = await gh('GET');
  if (res.status === 404) { sync.sha = null; return null; }
  if (!res.ok) throw ghError(res);
  const j = await res.json();
  sync.sha = j.sha;
  try {
    return await unseal(JSON.parse(atob(j.content.replace(/\s/g, ''))));
  } catch {
    throw new Error('Không giải mã được dữ liệu trên GitHub (khóa không khớp).');
  }
}

async function pushRemote(doc) {
  const body = {
    message: `sync from ${DEVICE} ${new Date().toISOString()}`,
    content: btoa(JSON.stringify(await seal(doc))),
    branch: sync.cfg.branch,
  };
  if (sync.sha) body.sha = sync.sha;
  const res = await gh('PUT', body);
  if (res.status === 409 || res.status === 422) return false;
  if (!res.ok) throw ghError(res);
  sync.sha = (await res.json()).content.sha;
  return true;
}

function scheduleSync(delay) {
  clearTimeout(sync.timer);
  sync.timer = setTimeout(() => syncNow(), delay);
}

async function syncNow({ manual = false } = {}) {
  if (!sync.cfg || !STATE_KEY) {
    if (manual) toast('Chưa cấu hình đồng bộ – xem tab Ghi chú');
    return;
  }
  if (sync.busy) { sync.again = true; return; }
  clearTimeout(sync.timer);
  sync.busy = true;
  sync.pending = false;
  setSync('syncing');
  try {
    let done = false;
    for (let attempt = 0; attempt < 4 && !done; attempt++) {
      const remote = await pullRemote();
      if (remote && mergeDoc(remote)) {
        await saveLocal();
        refreshAfterRemote();
      }
      const local = toDoc();
      done = (remote && docEqual(local, remote)) || await pushRemote(local);
      if (!done) await sleep(600 * (attempt + 1));
    }
    if (!done) throw new Error('Xung đột khi ghi dữ liệu, sẽ thử lại sau.');
    sync.lastAt = Date.now();
    sync.error = '';
    setSync(sync.pending || sync.again ? 'pending' : 'ok');
    if (manual) toast('Đã đồng bộ');
  } catch (e) {
    sync.error = e.message;
    setSync(e.offline ? 'offline' : 'error');
    if (manual) toast(e.offline ? 'Đang offline – sẽ tự đồng bộ khi có mạng' : `Lỗi đồng bộ: ${e.message}`);
  } finally {
    sync.busy = false;
    if (sync.again) { sync.again = false; scheduleSync(800); }
  }
}

function startSyncLoop() {
  clearInterval(sync.poll);
  if (!sync.cfg) return;
  sync.poll = setInterval(() => { if (!document.hidden) syncNow(); }, SYNC_POLL_MS);
  syncNow();
}

function stopSyncLoop() {
  clearInterval(sync.poll);
  clearTimeout(sync.timer);
}

const SYNC_LABEL = {
  off: ['cloudOff', 'Chỉ lưu trên máy'],
  pending: ['cloud', 'Chờ đồng bộ'],
  syncing: ['refresh', 'Đang đồng bộ…'],
  ok: ['cloudOk', 'Đã đồng bộ'],
  offline: ['cloudOff', 'Offline'],
  error: ['alert', 'Lỗi đồng bộ'],
};

function syncDetail() {
  const s = sync.status;
  if (s === 'off') return 'Chưa bật đồng bộ: dữ liệu chỉ lưu (mã hóa) trên thiết bị này.';
  if (s === 'ok') return `Đã đồng bộ lúc ${new Date(sync.lastAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} với ${sync.cfg.repo}.`;
  if (s === 'pending') return 'Có thay đổi mới, sẽ tự đồng bộ sau vài giây.';
  if (s === 'syncing') return 'Đang đồng bộ…';
  if (s === 'offline') return 'Đang offline. Dữ liệu vẫn lưu trên máy và sẽ tự đồng bộ khi có mạng.';
  return `Lỗi: ${sync.error}`;
}

function setSync(status) {
  sync.status = status;
  const [ic, label] = SYNC_LABEL[status];
  const pill = $('#sync-pill');
  if (pill) {
    pill.dataset.s = status;
    pill.innerHTML = `${icon(ic)}<span>${label}</span>`;
    pill.title = syncDetail();
  }
  const line = $('#sync-status');
  if (line) {
    line.dataset.s = status;
    line.innerHTML = `${icon(ic)}<span>${esc(syncDetail())}</span>`;
  }
}

let pendingRender = false;
function refreshAfterRemote() {
  if (sheetOpen || document.activeElement?.matches?.('textarea.note')) { pendingRender = true; return; }
  pendingRender = false;
  if (state.ui.view === 'browse' && $('#list')) {
    $('#list').innerHTML = browseList();
    renderTabs();
    const seg = $('.toolbar .seg');
    if (seg) seg.outerHTML = dayTabs();
  } else {
    render({ keepScroll: true });
  }
}

/* ------------------------------------------------------------------ */
/* Crypto / login                                                      */
/* ------------------------------------------------------------------ */

async function deriveKey(password, enc) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: b64d(enc.salt), iterations: enc.iter, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    true,
    ['decrypt'],
  );
}

async function decryptWith(key, enc) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(enc.iv) }, key, b64d(enc.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}

function showLogin(message = '') {
  $('#app').hidden = true;
  $('#login').hidden = false;
  $('#login-error').textContent = message;
  $('#pw').value = '';
  setTimeout(() => $('#pw').focus(), 50);
}

async function onLogin(e) {
  e.preventDefault();
  const pw = $('#pw').value;
  if (!pw) return;
  const btn = $('#login-btn');
  btn.disabled = true;
  btn.textContent = 'Đang mở khóa…';
  $('#login-error').textContent = '';
  try {
    if (!ENC) ENC = await fetchEnc();
    const key = await deriveKey(pw, ENC);
    const data = await decryptWith(key, ENC);
    const raw = b64e(new Uint8Array(await crypto.subtle.exportKey('raw', key)));
    localStorage.removeItem(LS_KEY);
    sessionStorage.removeItem(LS_KEY);
    ($('#remember').checked ? localStorage : sessionStorage).setItem(LS_KEY, raw);
    await start(data);
  } catch (err) {
    $('#login-error').textContent = err && err.name === 'OperationError'
      ? 'Sai mật khẩu, vui lòng thử lại.'
      : 'Không tải được dữ liệu. Kiểm tra kết nối mạng rồi thử lại.';
    $('#pw').select();
  } finally {
    btn.disabled = false;
    btn.textContent = 'Đăng nhập';
  }
}

async function fetchEnc() {
  const res = await fetch(DATA_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function logout() {
  clearTimeout(localTimer);
  await saveLocal();
  if (sync.pending) await syncNow();
  stopSyncLoop();
  localStorage.removeItem(LS_KEY);
  sessionStorage.removeItem(LS_KEY);
  closeSheet(true);
  DATA = null;
  STATE_KEY = null;
  sync.cfg = null;
  state.selected.clear();
  state.notes = {};
  state.clock = { sel: {}, note: {} };
  $('#main').innerHTML = '';
  showLogin('Đã đăng xuất. Dữ liệu trên máy được giữ ở dạng mã hóa, đăng nhập lại để xem.');
}

async function boot() {
  $('#login-form').addEventListener('submit', onLogin);
  const toggle = $('#pw-toggle');
  toggle.innerHTML = icon('eye');
  toggle.addEventListener('click', () => {
    const pw = $('#pw');
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    toggle.innerHTML = icon(show ? 'eyeOff' : 'eye');
    toggle.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  });
  $('#logout-btn').innerHTML = icon('logout');

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (!window.crypto || !crypto.subtle) {
    showLogin('Trình duyệt cần mở trang qua HTTPS để giải mã dữ liệu.');
    return;
  }
  try {
    ENC = await fetchEnc();
  } catch {
    showLogin('Không tải được dữ liệu. Kiểm tra kết nối mạng.');
    return;
  }
  const saved = localStorage.getItem(LS_KEY) || sessionStorage.getItem(LS_KEY);
  if (saved) {
    try {
      const key = await crypto.subtle.importKey('raw', b64d(saved), 'AES-GCM', true, ['decrypt']);
      return start(await decryptWith(key, ENC));
    } catch {
      localStorage.removeItem(LS_KEY);
      sessionStorage.removeItem(LS_KEY);
    }
  }
  showLogin();
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

async function start(data) {
  DATA = data;
  for (const it of data.items) {
    it.s = toMin(it.start);
    it.e = toMin(it.end);
    it.haystack = norm([it.id, it.title, it.speakers, it.desc, it.location, it.session, it.extra].join(' '));
  }
  BY_ID = new Map(data.items.map((i) => [i.id, i]));
  DAY_BY_ID = new Map(data.days.map((d) => [d.id, d]));
  STATE_KEY = await crypto.subtle.importKey('raw', b64d(data.sync.stateKey), 'AES-GCM', false, ['encrypt', 'decrypt']);
  state.selected.clear();
  state.notes = {};
  state.clock = { sel: {}, note: {} };
  await loadLocal();
  await loadSyncConfig();
  if (!DAY_BY_ID.has(state.ui.day)) state.ui.day = data.days[0].id;
  const today = jstNow().date;
  const todayDay = data.days.find((d) => d.date === today);
  if (todayDay) state.ui.day = todayDay.id;

  $('#login').hidden = true;
  $('#app').hidden = false;
  render();
  setSync(sync.cfg ? 'pending' : 'off');
  startSyncLoop();
}

const selectedCount = () => DATA.items.reduce((n, i) => n + (state.selected.has(i.id) ? 1 : 0), 0);

function jstNow() {
  const d = new Date(Date.now() + 9 * 3600e3);
  return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

function isLive(it) {
  const now = jstNow();
  const day = DAY_BY_ID.get(it.day);
  return day && day.date === now.date && it.s <= now.min && now.min < it.e;
}

function renderTabs() {
  const count = selectedCount();
  const html = TABS.map((t) => `
    <button class="tab ${state.ui.view === t.id ? 'is-active' : ''}" data-action="tab" data-view="${t.id}">
      ${icon(t.icon)}<span>${t.label}</span>${t.id === 'mine' && count ? `<span class="badge">${count}</span>` : ''}
    </button>`).join('');
  $('#tabs-top').innerHTML = html;
  $('#tabs-bottom').innerHTML = html;
}

function render({ keepScroll = false } = {}) {
  const y = window.scrollY;
  renderTabs();
  const v = state.ui.view;
  $('#main').innerHTML = v === 'mine' ? viewMine() : v === 'notes' ? viewNotes() : viewBrowse();
  $$('textarea.note', $('#main')).forEach(autosize);
  setSync(sync.status);
  if (keepScroll) window.scrollTo(0, y);
}

function dayTabs() {
  return `<div class="seg" role="tablist">${DATA.days.map((d) => {
    const n = DATA.items.filter((i) => i.day === d.id && state.selected.has(i.id)).length;
    return `<button class="${state.ui.day === d.id ? 'is-active' : ''}" data-action="day" data-day="${d.id}">${esc(d.label)}${n ? `<small>(${n})</small>` : ''}</button>`;
  }).join('')}</div>`;
}

/* ------------------------------ Browse ------------------------------ */

function viewBrowse() {
  return `
    <div class="toolbar">
      <div class="toolbar-row top">${dayTabs()}</div>
      <div class="toolbar-row top">
        <label class="search">${icon('search')}
          <input id="q" type="search" placeholder="Tìm: tên, tác giả, ID, từ khóa tiếng Việt…" value="${esc(state.ui.q)}" autocomplete="off" enterkeyhint="search">
        </label>
      </div>
      <div class="chips">${FILTERS.map((f) => `
        <button class="chip ${state.ui.filter === f.id ? 'is-active' : ''}" data-action="filter" data-filter="${f.id}">
          ${f.kc ? `<span class="dot" style="background:${f.kc}"></span>` : ''}${f.label}
        </button>`).join('')}
      </div>
    </div>
    <div id="list">${browseList()}</div>`;
}

function matchesFilter(it) {
  const f = state.ui.filter;
  if (f === 'view') return it.track === 'ViEW2026' && it.kind !== 'poster';
  if (f === 'poster') return it.kind === 'poster';
  if (f === 'seminar') return it.kind === 'seminar';
  if (f === 'selected') return state.selected.has(it.id);
  if (f === 'noted') return !!(state.notes[it.id] || '').trim();
  return true;
}

function browseList() {
  const q = norm(state.ui.q.trim());
  const terms = q ? q.split(/\s+/) : [];
  const filtering = terms.length || state.ui.filter !== 'all';
  const items = DATA.items.filter((it) => it.day === state.ui.day
    && (it.kind !== 'break' || !filtering)
    && matchesFilter(it)
    && terms.every((t) => it.haystack.includes(t)));

  if (!items.length) {
    return `<div class="empty">${icon('search')}<p>Không có mục nào phù hợp với bộ lọc hiện tại.</p></div>`;
  }

  const groups = [];
  const byKey = new Map();
  for (const it of items) {
    const key = it.kind === 'poster' ? `P:${it.session}` : it.kind === 'break' ? `B:${it.id}` : `T:${it.start}`;
    let g = byKey.get(key);
    if (!g) {
      g = { key, s: it.s, e: it.e, poster: it.kind === 'poster', brk: it.kind === 'break', items: [] };
      byKey.set(key, g);
      groups.push(g);
    }
    g.items.push(it);
    g.e = Math.max(g.e, it.e);
  }
  groups.sort((a, b) => a.s - b.s || a.poster - b.poster);

  const count = items.filter((i) => i.kind !== 'break').length;
  return `<p class="result-count">${count} mục${filtering ? ' phù hợp' : ''}</p>` + groups.map((g) => {
    if (g.brk) {
      const b = g.items[0];
      return `<div class="break-row">${icon('clock')}${fmt(b.s)}–${fmt(b.e)} · ${esc(b.desc)}</div>`;
    }
    const gkey = `${state.ui.day}:${g.key}`;
    const collapsed = !!state.collapsed[gkey] && !filtering;
    let label;
    if (g.poster) {
      const sess = g.items[0].session;
      const nSel = DATA.items.filter((i) => i.session === sess && i.kind === 'poster' && state.selected.has(i.id)).length;
      label = `${sess} · Interactive Session (poster) · ${g.items.length} poster${nSel ? ` · đã chọn ${nSel}` : ''}`;
    } else {
      label = [...new Set(g.items.map((it) => (it.kind === 'seminar' ? `Seminar ITE · ${it.session}` : `ViEW · ${KIND_LABEL[it.kind].toLowerCase()}`)))].join(' + ');
    }
    const time = g.poster ? `${fmt(g.s)}–${fmt(g.e)}` : fmt(g.s);
    return `
      <section class="group ${collapsed ? 'is-collapsed' : ''}">
        <button class="group-head" data-action="collapse" data-group="${esc(gkey)}" aria-expanded="${!collapsed}">
          <span class="g-time">${time}</span><span class="g-label">${esc(label)}</span><span class="g-chev">${icon('chevron')}</span>
        </button>
        <div class="group-items ${g.poster || g.items.length > 1 ? 'is-grid' : ''}">${g.items.map((it) => cardHTML(it)).join('')}</div>
      </section>`;
  }).join('');
}

function overlaps(a, b) { return a.s < b.e && b.s < a.e; }
function sameBlock(a, b) { return a.kind === 'poster' && b.kind === 'poster' && a.session === b.session; }

function conflictsFor(it) {
  if (!it.selectable) return [];
  const out = [];
  for (const id of state.selected) {
    const o = BY_ID.get(id);
    if (!o || o.id === it.id || o.day !== it.day || sameBlock(o, it)) continue;
    if (overlaps(o, it)) out.push(o);
  }
  return out;
}

function conflictLabel(list) {
  const posters = new Map();
  const parts = [];
  for (const o of list) {
    if (o.kind === 'poster') posters.set(o.session, (posters.get(o.session) || 0) + 1);
    else parts.push(o.id);
  }
  for (const [sess, n] of posters) parts.push(`${sess} (${n} poster)`);
  return parts.join(', ');
}

function cardHTML(it) {
  const sel = state.selected.has(it.id);
  const note = (state.notes[it.id] || '').trim();
  const conf = conflictsFor(it);
  return `
    <article class="card k-${it.kind} ${sel ? 'is-sel' : ''}" data-action="open" data-id="${esc(it.id)}">
      <div class="card-main">
        <div class="meta">
          <span class="time">${fmt(it.s)}–${fmt(it.e)}</span>
          <span class="tag">${esc(it.id)}</span>
          <span>${KIND_LABEL[it.kind]}</span>
          ${isLive(it) ? '<span class="live">Đang diễn ra</span>' : ''}
        </div>
        <h3 class="card-title">${esc(it.title)}</h3>
        <p class="card-desc">${esc(it.desc)}</p>
        ${it.speakers ? `<p class="card-sub">${icon('user')}<span>${esc(it.speakers)}</span></p>` : ''}
        ${it.location ? `<p class="card-sub">${icon('pin')}<span>${esc(it.location)}</span></p>` : ''}
        ${conf.length ? `<p class="card-warn">${icon('alert')}<span>Trùng giờ với: ${esc(conflictLabel(conf))}</span></p>` : ''}
        ${note ? `<p class="card-note">${icon('note')}<span>${esc(note)}</span></p>` : ''}
      </div>
      ${it.selectable ? selButton(it, sel) : ''}
    </article>`;
}

function selButton(it, sel) {
  return `<button class="sel-btn" data-action="toggle" data-id="${esc(it.id)}" aria-pressed="${sel}" aria-label="${sel ? 'Bỏ chọn' : 'Chọn'} ${esc(it.id)}">
    ${icon(sel ? 'check' : 'plus')}<span>${sel ? 'Đã chọn' : 'Chọn'}</span></button>`;
}

/* ------------------------------ My schedule ------------------------------ */

function mineBlocks(day) {
  const blocks = [];
  const groups = new Map();
  for (const it of DATA.items) {
    if (it.day !== day || !state.selected.has(it.id)) continue;
    if (it.kind === 'poster') {
      let g = groups.get(it.session);
      if (!g) {
        g = { type: 'posters', id: `G-${it.session}`, session: it.session, kind: 'poster', s: it.s, e: it.e, items: [], location: it.location.split(' · bảng')[0] };
        groups.set(it.session, g);
        blocks.push(g);
      }
      g.items.push(it);
    } else {
      blocks.push({ type: 'item', id: it.id, kind: it.kind, s: it.s, e: it.e, item: it });
    }
  }
  blocks.sort((a, b) => a.s - b.s || a.e - b.e);
  for (const b of blocks) b.conf = blocks.filter((o) => o !== b && overlaps(o, b));
  return blocks;
}

function blockTitle(b) {
  return b.type === 'posters' ? `${b.session} · ${b.items.length} poster` : `${b.item.id} · ${b.item.title}`;
}

function viewMine() {
  const day = state.ui.day;
  const blocks = mineBlocks(day);
  const total = selectedCount();
  const pairs = [];
  blocks.forEach((b, i) => blocks.slice(i + 1).forEach((o) => { if (overlaps(b, o)) pairs.push([b, o]); }));

  const head = `
    <div class="toolbar">
      <div class="toolbar-row">${dayTabs()}</div>
      <div class="toolbar-row mine-mode-toggle">
        <div class="seg">
          <button class="${state.ui.mineMode === 'timeline' ? 'is-active' : ''}" data-action="mine-mode" data-mode="timeline">Timeline</button>
          <button class="${state.ui.mineMode === 'list' ? 'is-active' : ''}" data-action="mine-mode" data-mode="list">Danh sách & ghi chú</button>
        </div>
      </div>
    </div>`;

  if (!blocks.length) {
    return head + `<div class="empty">${icon('calendar')}
      <p>${total ? 'Chưa chọn mục nào trong ngày này.' : 'Bạn chưa chọn mục nào.'} Vào tab <b>Chương trình</b> và bấm <b>Chọn</b> ở các mục muốn tham gia.</p>
      <button class="btn btn-primary" data-action="tab" data-view="browse">${icon('grid')}Mở Chương trình</button></div>`;
  }

  const nPosters = blocks.filter((b) => b.type === 'posters').reduce((n, b) => n + b.items.length, 0);
  const nOther = blocks.filter((b) => b.type === 'item').length;
  return head + `
    <div class="mine-summary">${icon('calendar')}<span>${esc(DAY_BY_ID.get(day).label)}: ${nOther} phiên/seminar${nPosters ? ` · ${nPosters} poster` : ''}</span></div>
    ${pairs.length ? `<div class="conflicts"><strong>${icon('alert')}Có ${pairs.length} cặp trùng giờ</strong><ul>${pairs.map(([a, b]) =>
      `<li>${fmt(a.s)}–${fmt(a.e)} ${esc(a.type === 'posters' ? a.session + ' poster' : a.id)} ↔ ${fmt(b.s)}–${fmt(b.e)} ${esc(b.type === 'posters' ? b.session + ' poster' : b.id)}</li>`).join('')}</ul></div>` : ''}
    <div class="mine-grid" data-mode="${state.ui.mineMode}">
      <div class="timeline-wrap">${timelineHTML(blocks, day)}</div>
      <div class="agenda">${blocks.map(agendaHTML).join('')}</div>
    </div>`;
}

function timelineHTML(blocks, day) {
  const wide = window.innerWidth >= 768;
  const ppm = wide ? 1.7 : 1.35;
  const minDisplay = Math.ceil(24 / ppm);
  const breaks = DATA.items.filter((i) => i.day === day && i.kind === 'break');
  const startM = Math.floor(Math.min(9 * 60, ...blocks.map((b) => b.s)) / 60) * 60;
  const endM = Math.ceil(Math.max(18 * 60, ...blocks.map((b) => b.e)) / 60) * 60;

  let clusterEnd = -1;
  let cluster = [];
  const clusters = [];
  for (const b of blocks) {
    b.de = Math.max(b.e, b.s + minDisplay);
    if (cluster.length && b.s >= clusterEnd) { clusters.push(cluster); cluster = []; }
    cluster.push(b);
    clusterEnd = Math.max(clusterEnd, b.de);
  }
  if (cluster.length) clusters.push(cluster);
  for (const c of clusters) {
    const laneEnds = [];
    for (const b of c) {
      let lane = laneEnds.findIndex((end) => end <= b.s);
      if (lane < 0) { lane = laneEnds.length; laneEnds.push(0); }
      laneEnds[lane] = b.de;
      b.lane = lane;
    }
    for (const b of c) b.lanes = laneEnds.length;
  }

  const y = (m) => (m - startM) * ppm;
  let html = `<div class="tl" style="height:${y(endM)}px">`;
  for (let m = startM; m <= endM; m += 60) html += `<div class="tl-hour" style="top:${y(m)}px"><span>${fmt(m)}</span></div>`;
  for (let m = startM + 30; m < endM; m += 60) html += `<div class="tl-half" style="top:${y(m)}px"></div>`;
  for (const br of breaks) html += `<div class="tl-break" style="top:${y(br.s)}px;height:${(br.e - br.s) * ppm}px">${esc(br.desc)}</div>`;
  for (const b of blocks) {
    const h = (b.de - b.s) * ppm - 3;
    const short = h < 40;
    const lines = Math.max(1, Math.min(4, Math.floor((h - 36) / 16)));
    const loc = b.type === 'posters' ? b.location : b.item.location;
    const sub = b.type === 'posters' ? b.items.map((i) => i.id).join(', ') : loc;
    const action = b.type === 'posters' ? `data-action="open-group" data-session="${esc(b.session)}"` : `data-action="open" data-id="${esc(b.id)}"`;
    html += `<button class="tl-block k-${b.kind} ${b.conf.length ? 'is-conf' : ''} ${short ? 'is-short' : ''}" ${action}
      style="top:${y(b.s) + 1}px;height:${h}px;left:calc(${b.lane} * 100% / ${b.lanes} + 2px);width:calc(100% / ${b.lanes} - 6px)"
      title="${esc(`${fmt(b.s)}–${fmt(b.e)} ${blockTitle(b)}`)}">
      <span class="tl-time">${fmt(b.s)}–${fmt(b.e)}</span>
      <span class="tl-title" style="-webkit-line-clamp:${short ? 1 : lines}">${esc(blockTitle(b))}</span>
      <span class="tl-loc">${esc(sub)}</span>
    </button>`;
  }
  const now = jstNow();
  if (DAY_BY_ID.get(day).date === now.date && now.min >= startM && now.min <= endM) {
    html += `<div class="tl-now" style="top:${y(now.min)}px"></div>`;
  }
  return html + '</div>';
}

function noteBox(id) {
  return `<textarea class="note" data-note="${esc(id)}" rows="2" placeholder="Ghi chú cho ${esc(id)}…">${esc(state.notes[id] || '')}</textarea><div class="save-state" data-save="${esc(id)}"></div>`;
}

function agendaHTML(b) {
  const warn = b.conf.length
    ? `<p class="card-warn">${icon('alert')}<span>Trùng giờ với: ${esc(b.conf.map((o) => (o.type === 'posters' ? `${o.session} poster` : o.id)).join(', '))}</span></p>`
    : '';
  if (b.type === 'posters') {
    return `
      <section class="ag k-poster">
        <div class="ag-time">${fmt(b.s)}<small>${fmt(b.e)}</small></div>
        <div class="ag-body">
          <div class="meta"><span class="tag">${esc(b.session)}</span><span>Interactive Session · ${b.items.length} poster</span></div>
          <p class="card-sub">${icon('pin')}<span>${esc(b.location)}</span></p>
          ${warn}
          ${b.items.map((it) => `
            <div class="ag-poster">
              <div class="meta"><span class="tag">${esc(it.id)}</span></div>
              <h3 class="card-title" data-action="open" data-id="${esc(it.id)}">${esc(it.title)}</h3>
              <p class="card-desc">${esc(it.desc)}</p>
              ${noteBox(it.id)}
              <div class="ag-actions">
                <button class="btn" data-action="open" data-id="${esc(it.id)}">Chi tiết</button>
                <button class="btn btn-danger" data-action="toggle" data-id="${esc(it.id)}">${icon('trash')}Bỏ chọn</button>
              </div>
            </div>`).join('')}
        </div>
      </section>`;
  }
  const it = b.item;
  return `
    <section class="ag k-${it.kind}">
      <div class="ag-time">${fmt(it.s)}<small>${fmt(it.e)}</small></div>
      <div class="ag-body">
        <div class="meta"><span class="tag">${esc(it.id)}</span><span>${KIND_LABEL[it.kind]}</span>${isLive(it) ? '<span class="live">Đang diễn ra</span>' : ''}</div>
        <h3 class="card-title" data-action="open" data-id="${esc(it.id)}">${esc(it.title)}</h3>
        ${it.location ? `<p class="card-sub">${icon('pin')}<span>${esc(it.location)}</span></p>` : ''}
        <p class="card-desc">${esc(it.desc)}</p>
        ${warn}
        ${noteBox(it.id)}
        <div class="ag-actions">
          <button class="btn" data-action="open" data-id="${esc(it.id)}">Chi tiết</button>
          <button class="btn btn-danger" data-action="toggle" data-id="${esc(it.id)}">${icon('trash')}Bỏ chọn</button>
        </div>
      </div>
    </section>`;
}

/* ------------------------------ Notes & data ------------------------------ */

function viewNotes() {
  const noted = DATA.items.filter((it) => (state.notes[it.id] || '').trim());
  const byDay = DATA.days.map((d) => ({ d, items: noted.filter((i) => i.day === d.id) })).filter((x) => x.items.length);
  return `
    <div class="panel">
      <h2>Ghi chú của tôi</h2>
      ${noted.length ? byDay.map(({ d, items }) => `
        <h3>${esc(d.label)}</h3>
        ${items.map((it) => `
          <div class="note-item k-${it.kind}">
            <div class="meta"><span class="time">${fmt(it.s)}–${fmt(it.e)}</span><span class="tag">${esc(it.id)}</span><span>${KIND_LABEL[it.kind]}</span></div>
            <h3 class="card-title" data-action="open" data-id="${esc(it.id)}" style="cursor:pointer;color:var(--text)">${esc(it.title)}</h3>
            ${noteBox(it.id)}
          </div>`).join('')}`).join('')
      : '<p>Chưa có ghi chú nào. Mở một mục bất kỳ (hoặc tab Lịch của tôi) để viết ghi chú.</p>'}
    </div>

    <div class="panel">
      <h2>Lưu trữ & đồng bộ (mã hóa)</h2>
      <p class="sync-line" id="sync-status"></p>
      <p>Lựa chọn và ghi chú được mã hóa <b>AES-256-GCM</b> bằng khóa chỉ mở được sau khi đăng nhập, rồi lưu trên thiết bị này${sync.cfg ? ` và trong repo GitHub riêng tư <b>${esc(sync.cfg.repo)}</b>. Đăng nhập cùng mật khẩu trên PC hay iPhone đều thấy cùng dữ liệu; sửa ở nhiều máy sẽ được gộp theo từng mục` : ''}.</p>
      <div class="btn-row">
        <button class="btn btn-primary" data-action="sync-now" ${sync.cfg ? '' : 'disabled'}>${icon('refresh')}Đồng bộ ngay</button>
      </div>
      <details class="token-box" ${sync.cfg && sync.info.source !== 'device' ? '' : 'open'}>
        <summary>Token đồng bộ ${sync.info.source === 'embedded' ? '(đã cấu hình sẵn)' : sync.info.source === 'device' ? '(token riêng của thiết bị này)' : '(chưa có)'}</summary>
        <p>${sync.info.source === 'embedded' ? 'Chỉ cần khi token cấu hình sẵn hết hạn: dán' : 'Để bật đồng bộ giữa các thiết bị, dán'} fine-grained token GitHub có quyền <b>Contents: Read and write</b> trên repo <b>${esc(sync.info.repo || '')}</b>. Token được lưu mã hóa trên thiết bị này.</p>
        <form id="token-form" class="token-form">
          <input id="token-input" type="password" autocomplete="off" placeholder="github_pat_…" spellcheck="false">
          <button class="btn" type="submit">Lưu token</button>
        </form>
        ${sync.info.source === 'device' ? `<button class="btn btn-danger" data-action="clear-token">${icon('trash')}Xóa token riêng của thiết bị</button>` : ''}
      </details>

      <h3>Sao lưu thủ công</h3>
      <div class="btn-row">
        <button class="btn" data-action="copy-md">${icon('copy')}Sao chép lịch + ghi chú</button>
        <button class="btn" data-action="export-md">${icon('download')}Tải Markdown</button>
        <button class="btn" data-action="export-json">${icon('download')}Xuất .json</button>
        <button class="btn" data-action="import-json">${icon('upload')}Nhập .json</button>
        <button class="btn btn-danger" data-action="clear-all">${icon('trash')}Xóa tất cả</button>
      </div>
    </div>

    <div class="panel">
      <h2>Thông tin</h2>
      <p>ViEW2026 (12/3–12/4) dùng phòng F203/F205/F206; seminar Triển lãm ITE2026 ở F201/F202 – đều tại tầng 2 Annex Hall, Pacifico Yokohama. Mô tả tiếng Việt là tóm tắt từ tiêu đề và abstract gốc.</p>
      <ul class="links">${DATA.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join('')}</ul>
      <div class="btn-row"><button class="btn" data-action="logout">${icon('logout')}Đăng xuất</button></div>
    </div>`;
}

function buildMarkdown() {
  const lines = ['# Lịch ViEW2026 × ITE2026 của tôi', ''];
  for (const d of DATA.days) {
    const items = DATA.items.filter((i) => i.day === d.id && (state.selected.has(i.id) || (state.notes[i.id] || '').trim()));
    if (!items.length) continue;
    lines.push(`## ${d.label}`, '');
    for (const it of items) {
      lines.push(`### ${fmt(it.s)}–${fmt(it.e)} · ${it.id}${state.selected.has(it.id) ? '' : ' (chưa chọn)'}`);
      lines.push(`**${it.title}**`, '');
      if (it.location) lines.push(`- Vị trí: ${it.location}`);
      if (it.speakers) lines.push(`- Diễn giả/Tác giả: ${it.speakers}`);
      lines.push(`- Nội dung: ${it.desc}`);
      const note = (state.notes[it.id] || '').trim();
      if (note) lines.push(`- Ghi chú:`, ...note.split('\n').map((l) => `  > ${l}`));
      lines.push('');
    }
  }
  return lines.join('\n');
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function importJSON(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data?.doc?.v === 2) {
      const changed = mergeDoc(data.doc);
      dataChanged();
      render();
      toast(changed ? 'Đã nhập và gộp dữ liệu' : 'Dữ liệu đã có sẵn, không có gì mới');
      return;
    }
    if (!data || (!Array.isArray(data.selected) && typeof data.notes !== 'object')) throw new Error('format');
    let added = 0;
    let notes = 0;
    for (const id of data.selected || []) {
      if (BY_ID.get(id)?.selectable && !state.selected.has(id)) { setSelected(id, true); added++; }
    }
    for (const [id, text] of Object.entries(data.notes || {})) {
      if (!BY_ID.has(id) || !String(text).trim()) continue;
      const cur = (state.notes[id] || '').trim();
      const inc = String(text).trim();
      if (cur === inc) continue;
      setNote(id, cur && !cur.includes(inc) ? `${cur}\n---\n${inc}` : inc);
      notes++;
    }
    dataChanged();
    render();
    toast(`Đã nhập: +${added} mục, ${notes} ghi chú`);
  } catch {
    toast('File không hợp lệ');
  }
}

/* ------------------------------ Sheet ------------------------------ */

let sheetOpen = false;

function openSheet(html, kind) {
  const sheet = $('#sheet');
  sheet.innerHTML = `<div class="sheet-backdrop" data-action="close-sheet"></div><div class="sheet-panel k-${kind}" role="dialog" aria-modal="true">${html}</div>`;
  sheet.hidden = false;
  document.body.classList.add('lock');
  $$('textarea.note', sheet).forEach(autosize);
  if (!sheetOpen) history.pushState({ sheet: true }, '');
  sheetOpen = true;
}

function closeSheet(fromPop = false) {
  if (!sheetOpen) return;
  sheetOpen = false;
  $('#sheet').hidden = true;
  $('#sheet').innerHTML = '';
  document.body.classList.remove('lock');
  if (!fromPop && history.state && history.state.sheet) history.back();
  pendingRender = false;
  if (DATA) render({ keepScroll: true });
}

function openDetail(id) {
  const it = BY_ID.get(id);
  if (!it) return;
  const sel = state.selected.has(it.id);
  const conf = conflictsFor(it);
  const day = DAY_BY_ID.get(it.day);
  openSheet(`
    <div class="sheet-head">
      <div class="meta"><span class="tag">${esc(it.id)}</span><span>${KIND_LABEL[it.kind]}</span><span>${esc(it.track)}</span>${isLive(it) ? '<span class="live">Đang diễn ra</span>' : ''}</div>
      <button class="icon-btn" data-action="close-sheet" aria-label="Đóng">${icon('x')}</button>
    </div>
    <div class="sheet-body">
      <h2>${esc(it.title)}</h2>
      <dl class="facts">
        <dt>Thời gian</dt><dd><b>${esc(day.label)} · ${fmt(it.s)}–${fmt(it.e)}</b></dd>
        ${it.location ? `<dt>Vị trí</dt><dd>${esc(it.location)}</dd>` : ''}
        ${it.speakers ? `<dt>${it.kind === 'poster' ? 'Tác giả' : 'Diễn giả'}</dt><dd>${esc(it.speakers)}</dd>` : ''}
      </dl>
      ${conf.length ? `<p class="card-warn">${icon('alert')}<span>Trùng giờ với mục đã chọn: ${esc(conflictLabel(conf))}</span></p>` : ''}
      <h4>Nội dung (tiếng Việt)</h4>
      <p>${esc(it.desc)}</p>
      ${it.extra ? `<div class="extra">${esc(it.extra)}</div>` : ''}
      ${it.abstract ? `<details class="abstract"><summary>Tóm tắt gốc (tiếng Nhật)</summary><p>${esc(it.abstract)}</p></details>` : ''}
      ${it.url ? `<p><a href="${esc(it.url)}" target="_blank" rel="noopener">Xem trang gốc ${icon('external')}</a></p>` : ''}
      ${it.selectable ? `<h4>Ghi chú</h4>${noteBox(it.id)}` : ''}
    </div>
    ${it.selectable ? `<div class="sheet-foot">
      <button class="btn ${sel ? 'is-sel' : 'btn-primary'}" data-action="toggle" data-id="${esc(it.id)}">${icon(sel ? 'check' : 'plus')}${sel ? 'Đã có trong lịch · bấm để bỏ' : 'Thêm vào lịch của tôi'}</button>
    </div>` : ''}`, it.kind);
}

function openGroup(session) {
  const items = DATA.items.filter((i) => i.session === session && i.kind === 'poster' && state.selected.has(i.id));
  if (!items.length) return closeSheet();
  const first = items[0];
  openSheet(`
    <div class="sheet-head">
      <div class="meta"><span class="tag">${esc(session)}</span><span>${fmt(first.s)}–${fmt(first.e)} · ${items.length} poster đã chọn</span></div>
      <button class="icon-btn" data-action="close-sheet" aria-label="Đóng">${icon('x')}</button>
    </div>
    <div class="sheet-body">
      <p class="card-sub">${icon('pin')}<span>${esc(first.location.split(' · bảng')[0])}</span></p>
      <div class="poster-list">${items.map((it) => cardHTML(it)).join('')}</div>
    </div>`, 'poster');
}

/* ------------------------------ Actions ------------------------------ */

function toggleSelect(id) {
  const it = BY_ID.get(id);
  if (!it || !it.selectable) return;
  const adding = !state.selected.has(id);
  setSelected(id, adding);
  dataChanged();
  toast(adding ? `Đã thêm ${id} vào lịch` : `Đã bỏ ${id} khỏi lịch`);
}

let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), 1800);
}

function autosize(el) {
  el.style.height = 'auto';
  el.style.height = `${Math.max(el.scrollHeight + 2, 64)}px`;
}

function rerenderKeepingAnchor(anchorEl) {
  const id = anchorEl?.closest('[data-id]')?.dataset.id;
  const before = anchorEl?.getBoundingClientRect().top;
  if (sheetOpen) {
    const sheetScroll = $('.sheet-body')?.scrollTop || 0;
    const group = $('#sheet .poster-list') ? $('#sheet .meta .tag')?.textContent : null;
    if (group) openGroup(group); else openDetail($('#sheet [data-action="toggle"]')?.dataset.id || id);
    const body = $('.sheet-body');
    if (body) body.scrollTop = sheetScroll;
    return;
  }
  if (state.ui.view === 'browse') {
    $('#list').innerHTML = browseList();
    renderTabs();
    $('.toolbar .seg').outerHTML = dayTabs();
  } else {
    render({ keepScroll: true });
  }
  if (id && before !== undefined) {
    const el = $(`#main .card[data-id="${CSS.escape(id)}"]`) || $(`#main [data-id="${CSS.escape(id)}"]`);
    if (el) window.scrollBy(0, el.getBoundingClientRect().top - before);
  }
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || (!DATA && el.dataset.action !== 'close-sheet')) return;
  const a = el.dataset.action;
  switch (a) {
    case 'tab':
      state.ui.view = el.dataset.view;
      saveUI();
      closeSheet();
      render();
      window.scrollTo(0, 0);
      break;
    case 'day':
      state.ui.day = el.dataset.day;
      saveUI();
      render();
      window.scrollTo(0, 0);
      break;
    case 'filter':
      state.ui.filter = el.dataset.filter;
      saveUI();
      $$('.chip').forEach((c) => c.classList.toggle('is-active', c.dataset.filter === state.ui.filter));
      $('#list').innerHTML = browseList();
      break;
    case 'collapse': {
      const g = el.dataset.group;
      state.collapsed[g] = !state.collapsed[g];
      saveUI();
      el.closest('.group').classList.toggle('is-collapsed', state.collapsed[g]);
      el.setAttribute('aria-expanded', String(!state.collapsed[g]));
      break;
    }
    case 'toggle':
      toggleSelect(el.dataset.id);
      rerenderKeepingAnchor(el);
      break;
    case 'open':
      openDetail(el.dataset.id);
      break;
    case 'open-group':
      openGroup(el.dataset.session);
      break;
    case 'close-sheet':
      closeSheet();
      break;
    case 'mine-mode':
      state.ui.mineMode = el.dataset.mode;
      saveUI();
      render();
      break;
    case 'logout':
      logout();
      break;
    case 'sync-now':
      if (sync.cfg) syncNow({ manual: true });
      else { state.ui.view = 'notes'; saveUI(); closeSheet(); render(); window.scrollTo(0, 0); }
      break;
    case 'clear-token':
      localStorage.removeItem(LS_SYNC);
      loadSyncConfig().then(() => { render({ keepScroll: true }); setSync(sync.cfg ? 'pending' : 'off'); startSyncLoop(); });
      toast('Đã xóa token riêng của thiết bị');
      break;
    case 'copy-md':
      navigator.clipboard.writeText(buildMarkdown()).then(() => toast('Đã sao chép – dán vào Notes/Slack…'), () => toast('Không sao chép được'));
      break;
    case 'export-md':
      download('view2026-lich-cua-toi.md', buildMarkdown(), 'text/markdown');
      break;
    case 'export-json':
      download(`view2026-planner-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({
        app: 'view2026-planner', exportedAt: new Date().toISOString(), selected: [...state.selected],
        notes: Object.fromEntries(Object.entries(state.notes).filter(([, v]) => v.trim())),
        doc: toDoc(),
      }, null, 2), 'application/json');
      break;
    case 'import-json':
      $('#import-file').click();
      break;
    case 'clear-all':
      if (confirm(sync.cfg ? 'Xóa toàn bộ lựa chọn và ghi chú? Thao tác này cũng xóa trên mọi thiết bị đã đồng bộ.' : 'Xóa toàn bộ lựa chọn và ghi chú trên thiết bị này?')) {
        for (const id of new Set([...state.selected, ...Object.keys(state.clock.sel)])) setSelected(id, false);
        for (const id of new Set([...Object.keys(state.notes), ...Object.keys(state.clock.note)])) setNote(id, '');
        dataChanged();
        render();
        toast('Đã xóa');
      }
      break;
    default:
      break;
  }
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'q') {
    state.ui.q = t.value;
    $('#list').innerHTML = browseList();
    return;
  }
  if (t.matches('textarea.note')) {
    const id = t.dataset.note;
    setNote(id, t.value);
    autosize(t);
    const ind = t.nextElementSibling;
    if (ind) ind.textContent = 'Đang lưu…';
    dataChanged(() => { if (ind) ind.textContent = sync.cfg ? 'Đã lưu (mã hóa) · sẽ đồng bộ' : 'Đã lưu (mã hóa)'; });
  }
});

document.addEventListener('focusout', (e) => {
  if (e.target.matches?.('textarea.note') && pendingRender) setTimeout(() => { if (pendingRender) refreshAfterRemote(); }, 150);
});

document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'token-form') return;
  e.preventDefault();
  const token = $('#token-input').value.trim();
  if (!token) return;
  localStorage.setItem(LS_SYNC, JSON.stringify(await seal({ token })));
  await loadSyncConfig();
  render({ keepScroll: true });
  setSync('pending');
  startSyncLoop();
  toast('Đã lưu token – đang đồng bộ');
});

$('#import-file').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f) importJSON(f);
  e.target.value = '';
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheetOpen) closeSheet();
});

window.addEventListener('popstate', () => { if (sheetOpen) closeSheet(true); });

let resizeTimer = 0;
let lastWide = window.innerWidth >= 768;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const wide = window.innerWidth >= 768;
    if (DATA && state.ui.view === 'mine' && wide !== lastWide && !sheetOpen) render({ keepScroll: true });
    lastWide = wide;
  }, 150);
});

function flush() {
  if (!DATA) return;
  clearTimeout(localTimer);
  saveLocal();
  if (sync.pending) syncNow();
}

window.addEventListener('pagehide', flush);
window.addEventListener('online', () => { if (DATA) syncNow(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
  else if (DATA && sync.cfg && Date.now() - sync.lastAt > 15000) syncNow();
});

boot();
