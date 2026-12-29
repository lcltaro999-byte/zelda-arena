'use strict';
/* ===================== ZELDA CLOUD — ĐỒNG BỘ TÀI KHOẢN ĐA GAME ZELDA PHONE =====================
 * Dùng chung 1 tài khoản duy nhất (Tên tài khoản / Mật khẩu & Google OAuth 2.0) với:
 *   - Ngư Long Truyền Kỳ (vn.zeldaphone.ngulong)
 *   - Zombie Phone Smash (vn.zeldaphone.zombiephone)
 *   - Cổng tài khoản Web ZELDA PHONE (https://zeldaphone.store/taikhoan)
 * Bảo toàn nguyên vẹn hồ cá Ngư Long (fish) và tiệm Zombie (_zombieSave), lưu riêng Zelda Arena vào _arenaSave.
 */
window.ZeldaCloud = (() => {
  const AUTH_KEY = 'zp_arena_auth_v1';
  const SHARED_AUTH_KEYS = ['zp_zombie_auth_v1', 'ngulong_auth_v1'];
  const CONTAINER_KEY = 'zp_arena_cloud_container_v1';
  const VAULT_KEY = 'zp_arena_vault_v1';
  const SHARED_VAULT_KEYS = ['zp_zombie_vault_v1', 'ngulong_local_vault_v1'];
  const LAST_CLOUD_SAVE_KEY = 'zp_arena_last_cloud_save_v1';

  const FIREBASE_DEFAULT = {
    apiKey: 'AIzaSyCREuHJKrINsUpke5HBZOcmk4R-NN-3iWw',
    authDomain: 'zp-live.firebaseapp.com',
    projectId: 'zp-live',
  };
  const PROD_APIS = [
    'https://zeldaphone.store/api/ngulong',
    'https://zelda-phone.zelda-phone-web.workers.dev/api/ngulong',
  ];

  const Cap = () => window.Capacitor;
  const isNative = () => !!(Cap() && Cap().isNativePlatform && Cap().isNativePlatform());
  const NativeGoogleAuth = () => {
    const C = Cap();
    if (!C || !isNative()) return null;
    return (C.Plugins && C.Plugins.NativeGoogleAuth) || (C.registerPlugin ? C.registerPlugin('NativeGoogleAuth') : null);
  };

  let auth = null;
  let syncTimer = null;
  let hooks = {
    getState: () => ({}),
    applyState: () => {},
    setLocalName: () => {},
    calcPower: () => 0,
    onAuthChange: () => {},
    toast: () => {},
    openModal: () => {},
    closeModal: () => {},
    setModalLocked: () => {},
    reopenSettings: () => {}
  };

  // Tự động nhận diện phiên đăng nhập từ chính Zelda Arena hoặc từ các game ZELDA PHONE khác trên cùng trình duyệt
  try {
    auth = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
    if (!auth || !auth.token) {
      for (const k of SHARED_AUTH_KEYS) {
        const other = JSON.parse(localStorage.getItem(k) || 'null');
        if (other && other.token && other.username) {
          auth = Object.assign({}, other);
          localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
          break;
        }
      }
    }
  } catch (e) {
    auth = null;
  }

  function persistAuth() {
    try {
      if (auth) localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
      else localStorage.removeItem(AUTH_KEY);
    } catch (e) {}
    hooks.onAuthChange(auth);
  }

  function getBaseContainer() {
    try { return JSON.parse(localStorage.getItem(CONTAINER_KEY) || 'null'); } catch (e) { return null; }
  }

  function setBaseContainer(rawCloudSave) {
    if (!rawCloudSave || typeof rawCloudSave !== 'object') return;
    const copy = Object.assign({}, rawCloudSave);
    if (copy._arenaSave && typeof copy._arenaSave === 'object') {
      try { localStorage.setItem(LAST_CLOUD_SAVE_KEY, JSON.stringify(copy._arenaSave)); } catch (e) {}
    }
    delete copy._arenaSave;
    try { localStorage.setItem(CONTAINER_KEY, JSON.stringify(copy)); } catch (e) {}
  }

  function getLastCloudArenaSave() {
    try { const c = JSON.parse(localStorage.getItem(LAST_CLOUD_SAVE_KEY) || 'null'); if (!c || (c.season || 1) < 2) return null; } catch (e) { return null; }
    try { return JSON.parse(localStorage.getItem(LAST_CLOUD_SAVE_KEY) || 'null'); } catch (e) { return null; }
  }

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isLoggedIn = () => !!(auth && auth.token && auth.username);
  const getAuth = () => auth;

  function cleanDisplayName(raw, fallback = '') {
    const v = String(raw || '').replace(/[\r\n\t<>]/g, '').trim().slice(0, 20);
    return v.length >= 2 ? v : fallback;
  }

  function deriveGameId(seed) {
    let h = 2166136261;
    const s = 'nlid:' + String(seed || '').toLowerCase();
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'NL-' + (100000 + ((h >>> 0) % 900000));
  }

  function randHex(bytes = 16) {
    const a = new Uint8Array(bytes);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(a);
    else for (let i = 0; i < bytes; i++) a[i] = Math.floor(Math.random() * 256);
    return Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
  }

  async function sha256Hex(raw) {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    }
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < raw.length; i++) {
      const c = raw.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  /* ---------- Kho lưu tài khoản dự phòng trên máy (tự đẩy lên mây khi có mạng) ---------- */
  function loadVault() {
    const merged = { users: {} };
    for (const key of [...SHARED_VAULT_KEYS, VAULT_KEY]) {
      try {
        const v = JSON.parse(localStorage.getItem(key) || 'null');
        if (v && v.users && typeof v.users === 'object') {
          Object.assign(merged.users, v.users);
        }
      } catch (e) {}
    }
    return merged;
  }

  function saveVault(v) {
    try { localStorage.setItem(VAULT_KEY, JSON.stringify(v)); } catch (e) {}
  }

  async function localVaultCall(path, method, body) {
    const vault = loadVault(), b = body || {}, now = Date.now();
    if (path === '/register') {
      const username = String(b.username || '').trim().toLowerCase();
      const password = String(b.password || '');
      if (!/^[a-z0-9_]{3,20}$/.test(username)) return { ok: false, error: 'Tên tài khoản cần 3–20 ký tự chữ thường (a-z), số (0-9) hoặc dấu _.' };
      if (password.length < 4) return { ok: false, error: 'Mật khẩu cần ít nhất 4 ký tự.' };
      if (vault.users[username]) return { ok: false, error: 'Tên tài khoản này đã tồn tại trên máy.' };
      const displayName = cleanDisplayName(b.displayName, username);
      const salt = randHex(12), passHash = await sha256Hex(`ngulong:${salt}:${password}`), token = 'lv_' + randHex(20);
      const gameId = deriveGameId(username);
      vault.users[username] = { username, displayName, gameId, salt, passHash, token, pendingPw: password, save: b.save || null, updatedAt: now };
      saveVault(vault);
      return { ok: true, localVault: true, token, user: { username, displayName, gameId, updatedAt: now }, save: b.save || null };
    }
    if (path === '/login') {
      const username = String(b.username || '').trim().toLowerCase();
      const password = String(b.password || '');
      const row = vault.users[username];
      if (!row) return { ok: false, error: 'Không tìm thấy tài khoản (hãy kiểm tra mạng nếu tài khoản tạo trên game khác).' };
      const h = await sha256Hex(`ngulong:${row.salt}:${password}`);
      if (h !== row.passHash) return { ok: false, error: 'Mật khẩu chưa đúng.' };
      return { ok: true, localVault: true, token: row.token, user: { username, displayName: row.displayName, gameId: row.gameId || deriveGameId(username), updatedAt: row.updatedAt }, save: row.save };
    }
    const me = (auth && vault.users[auth.username]) || Object.values(vault.users).find(u => auth && u.token === auth.token);
    if (!me) return { ok: false, error: 'Phiên đăng nhập đã hết hạn.' };
    if (path === '/sync') {
      if (b.displayName) me.displayName = cleanDisplayName(b.displayName, me.displayName);
      if (b.save) {
        me.save = Object.assign({}, me.save || {}, b.save);
      }
      me.updatedAt = now;
      saveVault(vault);
      return { ok: true, localVault: true, user: { username: me.username, displayName: me.displayName, gameId: me.gameId, updatedAt: now } };
    }
    if (path === '/profile') {
      if (b.displayName) me.displayName = cleanDisplayName(b.displayName, me.displayName);
      if (b.newPassword) {
        if (String(b.newPassword).length < 4) return { ok: false, error: 'Mật khẩu mới cần ít nhất 4 ký tự.' };
        const curH = await sha256Hex(`ngulong:${me.salt}:${b.oldPassword || ''}`);
        if (curH !== me.passHash) return { ok: false, error: 'Mật khẩu hiện tại chưa đúng.' };
        me.salt = randHex(12);
        me.passHash = await sha256Hex(`ngulong:${me.salt}:${b.newPassword}`);
        me.pendingPw = b.newPassword;
      }
      me.updatedAt = now;
      saveVault(vault);
      return { ok: true, localVault: true, user: { username: me.username, displayName: me.displayName, gameId: me.gameId, updatedAt: now } };
    }
    return { ok: false, error: 'Chưa kết nối được máy chủ đám mây ZELDA PHONE.' };
  }

  async function fetchOne(base, path, method, body, tokenOverride) {
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
    const tk = tokenOverride !== undefined ? tokenOverride : (auth && auth.token);
    if (tk && !String(tk).startsWith('lv_')) headers.Authorization = 'Bearer ' + tk;
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 6000);
    try {
      const res = await fetch(base + path, {
        method, headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: ctl.signal, cache: 'no-store'
      });
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch (e) { data = null; }
      if (!data || typeof data !== 'object' || typeof data.ok !== 'boolean') return { _unavail: true, status: res.status };
      return { _unavail: false, status: res.status, data };
    } catch (e) {
      return { _unavail: true, status: 0 };
    } finally {
      clearTimeout(tm);
    }
  }

  async function tryPromoteLocal(base) {
    if (!auth || !String(auth.token || '').startsWith('lv_')) return;
    const vault = loadVault(), lu = vault.users[auth.username];
    if (!lu || !lu.pendingPw) return;
    const log = await fetchOne(base, '/login', 'POST', { username: lu.username, password: lu.pendingPw }, '');
    if (!log._unavail && log.data && log.data.ok) {
      auth.token = log.data.token;
      auth.localVault = false;
      if (log.data.save) setBaseContainer(log.data.save);
      if (log.data.user) storeNgulongSnap(log.data.user);
      delete lu.pendingPw; saveVault(vault); persistAuth();
      return;
    }
    const reg = await fetchOne(base, '/register', 'POST', {
      username: lu.username,
      displayName: auth.displayName || lu.displayName,
      password: lu.pendingPw,
      snapshot: buildSafeSnapshot(),
      save: buildMergedCloudSave()
    }, '');
    if (!reg._unavail && reg.data && reg.data.ok) {
      auth.token = reg.data.token;
      auth.localVault = false;
      delete lu.pendingPw; saveVault(vault); persistAuth();
    }
  }

  async function callApi(path, method = 'GET', body = null) {
    for (const base of PROD_APIS) {
      if (auth && String(auth.token || '').startsWith('lv_') && (path === '/sync' || path === '/profile')) {
        await tryPromoteLocal(base);
      }
      const r = await fetchOne(base, path, method, body);
      if (r._unavail) continue;
      if (r.status === 401 && path !== '/login') {
        if (auth && String(auth.token || '').startsWith('lv_')) return localVaultCall(path, method, body);
        auth = null;
        persistAuth();
      }
      return r.data;
    }
    return localVaultCall(path, method, body);
  }

  function storeNgulongSnap(u) {
    if (!u || !auth) return;
    if (Array.isArray(u.fish) && (u.fish.length > 0 || (u.pts && u.pts !== 1000) || u.power > 0)) {
      auth.ngulongSnap = {
        pts: u.pts || 1000,
        power: u.power || 0,
        ownerLv: u.ownerLv || 1,
        wins: u.wins || 0,
        losses: u.losses || 0,
        fish: u.fish
      };
    }
    if (u.saveSummary && typeof u.saveSummary === 'object') {
      auth.saveSummary = u.saveSummary;
    }
  }

  function buildSafeSnapshot() {
    // Giữ nguyên điểm BXH Ngư Long nếu người chơi có hồ cá Ngư Long Truyền Kỳ!
    if (auth && auth.ngulongSnap) return auth.ngulongSnap;
    const st = hooks.getState() || {};
    const pwr = Math.min(9999999, Math.max(0, Math.round(hooks.calcPower() || 0)));
    const totalWins = Array.isArray(st.cards) ? st.cards.reduce((s, c) => s + (c.wins || 0), 0) : 0;
    return {
      pts: Math.max(800, Math.min(99999, 1000 + Math.round(st.trophies || 0))),
      power: pwr,
      ownerLv: Math.max(1, Math.min(999, Math.round(st.lv || 1))),
      wins: totalWins,
      losses: 0,
      fish: []
    };
  }

  function buildMergedCloudSave() {
    const base = getBaseContainer() || { _zpShared: true };
    const arenaSave = JSON.parse(JSON.stringify(hooks.getState() || {}));
    try { localStorage.setItem(LAST_CLOUD_SAVE_KEY, JSON.stringify(arenaSave)); } catch (e) {}
    return Object.assign({}, base, { _arenaSave: arenaSave });
  }

  // Bản lưu Arena của mùa cũ (trước khi reset toàn bộ) coi như không có. Giữ khớp với SEASON trong game.js
  const ARENA_SEASON = 2;
  function extractArenaSave(cloudSave) {
    const sv = extractArenaSaveRaw(cloudSave);
    return sv && (sv.season || 1) >= ARENA_SEASON ? sv : null;
  }
  function extractArenaSaveRaw(cloudSave) {
    if (!cloudSave || typeof cloudSave !== 'object') return null;
    if (cloudSave._arenaSave && typeof cloudSave._arenaSave === 'object') return cloudSave._arenaSave;
    // Trường hợp hiếm nếu save gốc chính là Zelda Arena
    if (Array.isArray(cloudSave.cards) && Array.isArray(cloudSave.squad) && !Array.isArray(cloudSave.fish)) return cloudSave;
    return null;
  }

  function getLinkedGames() {
    const base = getBaseContainer() || {};
    const sum = (auth && auth.saveSummary) || {};
    const hasNgulong = Array.isArray(base.fish) || !!(auth && auth.ngulongSnap) || !!sum.hasNgulong;
    const zObj = (base._zombieSave && typeof base._zombieSave === 'object') ? base._zombieSave : null;
    const hasZombie = !!zObj || !!sum.zombie;
    const zombieZone = zObj ? (Math.floor((+zObj.maxStage || 0) / 10) + 1) : (sum.zombie ? sum.zombie.zone : 0);
    const ngulongFish = Array.isArray(base.fish) ? base.fish.length : (sum.fishCount || (auth && auth.ngulongSnap && auth.ngulongSnap.fish ? auth.ngulongSnap.fish.length : 0));
    return { hasNgulong, ngulongFish, hasZombie, zombieZone };
  }

  /* ---------- Google OAuth (Android Native + Firebase zp-live) ---------- */
  let fbPromise = null;
  async function loadFirebaseGoogle() {
    if (!fbPromise) {
      fbPromise = (async () => {
        const [{ initializeApp, getApps }, { getAuth, GoogleAuthProvider, signInWithPopup }] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js'),
        ]);
        const ex = getApps().find(a => a.name === 'zp-arena-gg');
        const app = ex || initializeApp(FIREBASE_DEFAULT, 'zp-arena-gg');
        return { fbAuth: getAuth(app), GoogleAuthProvider, signInWithPopup };
      })().catch(e => { fbPromise = null; throw e; });
    }
    return fbPromise;
  }

  async function performGoogleOAuth() {
    const NGA = NativeGoogleAuth();
    if (isNative() && NGA) {
      try {
        const nRes = await NGA.signIn();
        if (!nRes || nRes.cancelled) return { ok: false, cancelled: true };
        if (nRes.ok && (nRes.accessToken || nRes.email)) {
          return {
            ok: true,
            tokens: {
              accessToken: nRes.accessToken || '',
              nativeAndroidAccount: !!nRes.nativeAndroidAccount,
              email: nRes.email || '',
              sub: nRes.sub || '',
              name: nRes.name || '',
              picture: nRes.picture || '',
              nativeSig: nRes.nativeSig || '',
            }
          };
        }
        return { ok: false, error: 'Chưa lấy được tài khoản Google trên thiết bị.' };
      } catch (e) {
        return { ok: false, error: (e && e.message) || 'Hãy đăng nhập tài khoản Google trong Cài đặt máy trước.' };
      }
    }

    try {
      const { fbAuth, GoogleAuthProvider, signInWithPopup } = await loadFirebaseGoogle();
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(fbAuth, provider);
      const cred = GoogleAuthProvider.credentialFromResult(result);
      const firebaseIdToken = await result.user.getIdToken();
      return {
        ok: true,
        tokens: {
          accessToken: (cred && cred.accessToken) || '',
          idToken: (cred && cred.idToken) || '',
          firebaseIdToken
        }
      };
    } catch (err) {
      const code = String((err && err.code) || '');
      if (code.includes('popup-closed') || code.includes('cancelled')) return { ok: false, cancelled: true };
      if (code === 'auth/popup-blocked') return { ok: false, error: 'Trình duyệt chặn cửa sổ đăng nhập Google. Hãy cho phép popup hoặc đăng nhập bằng Tên tài khoản & Mật khẩu.' };
      return { ok: false, error: 'Trên trình duyệt này hãy dùng Tên tài khoản & Mật khẩu (bản APK Android hỗ trợ chọn Google 1 chạm ngay trong game!).' };
    }
  }

  /* ---------- Sao lưu & Đồng bộ ---------- */
  async function syncCloud(manual = false) {
    if (!isLoggedIn()) return { ok: false, error: 'Bạn chưa đăng nhập tài khoản ZELDA CLOUD.' };
    if (!getBaseContainer() && !auth.localVault) {
      for (const base of PROD_APIS) {
        const me = await fetchOne(base, '/me', 'GET');
        if (!me._unavail && me.data && me.data.ok && me.data.user) storeNgulongSnap(me.data.user);
        if (!me._unavail) break;
      }
    }
    const st = hooks.getState() || {};
    const disp = cleanDisplayName(st.name && st.name !== 'ZeldaMaster' ? st.name : auth.displayName, auth.username);
    const res = await callApi('/sync', 'POST', {
      displayName: disp,
      gameId: auth.gameId || deriveGameId(auth.username),
      snapshot: buildSafeSnapshot(),
      save: buildMergedCloudSave()
    });
    if (res && res.ok) {
      auth.displayName = (res.user && res.user.displayName) || disp;
      auth.gameId = (res.user && res.user.gameId) || auth.gameId || deriveGameId(auth.username);
      auth.lastSync = Date.now();
      auth.localVault = !!res.localVault;
      if (res.user) storeNgulongSnap(res.user);
      persistAuth();
      if (manual) hooks.toast('☁ Đã đồng bộ dữ liệu lên ZELDA CLOUD!');
    }
    return res;
  }

  function scheduleSync() {
    if (!isLoggedIn()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { syncCloud(false).catch(() => {}); }, 2800);
  }

  function finishAuthSession(res) {
    const u = res.user || {};
    auth = {
      token: res.token,
      username: u.username,
      gameId: u.gameId || deriveGameId(u.username),
      displayName: u.displayName || u.username,
      email: u.email || '',
      picture: u.picture || '',
      provider: u.provider || 'password',
      lastSync: u.updatedAt || Date.now(),
      localVault: !!res.localVault,
      ngulongSnap: null,
      saveSummary: u.saveSummary || null
    };
    storeNgulongSnap(u);
    if (res.save) setBaseContainer(res.save);
    persistAuth();
  }

  async function setPlayerName(rawName) {
    const clean = cleanDisplayName(rawName, '');
    if (!clean) {
      return { ok: false, error: 'Tên chiến binh cần từ 2 đến 20 ký tự!' };
    }
    hooks.setLocalName(clean);
    if (isLoggedIn()) {
      auth.displayName = clean;
      persistAuth();
      const r = await callApi('/profile', 'POST', { displayName: clean });
      if (r && r.ok && r.user && r.user.displayName) {
        auth.displayName = r.user.displayName;
        hooks.setLocalName(auth.displayName);
        persistAuth();
      }
      scheduleSync();
    }
    return { ok: true, name: clean };
  }

  function openNameSetupModal(suggestedName, onComplete) {
    const defVal = cleanDisplayName(suggestedName, 'Chiến Binh Z');
    hooks.openModal(`
      <div style="text-align:center">
        <div style="font-size:15px;font-weight:900;color:var(--gold-bright);margin-bottom:6px">✨ ĐẶT TÊN CHIẾN BINH CỦA BẠN</div>
        <div style="font-size:11.5px;color:#cbd5e1;line-height:1.45;margin-bottom:10px">
          Chào mừng tài khoản <b style="color:#7cf29c">@${esc(auth ? auth.username : 'zelda')}</b> đến với <b>Zelda Arena</b>!<br>
          Hãy đặt tên hiển thị trên Đấu Trường &amp; Bảng Xếp Hạng TOP:
        </div>
        <input id="zc-setup-name-inp" class="zc-input" maxlength="20" value="${esc(defVal)}" placeholder="Nhập tên nhân vật (2–20 ký tự)..." style="text-align:center;font-size:14px;margin-bottom:8px">
        <div id="zc-setup-name-err" style="color:#fb7185;font-size:11px;min-height:15px;margin-bottom:6px"></div>
        <button class="primary-btn gold-btn" id="zc-setup-name-ok">⚔️ XÁC NHẬN TÊN &amp; VÀO GAME</button>
      </div>
    `);
    const inp = document.getElementById('zc-setup-name-inp');
    const errEl = document.getElementById('zc-setup-name-err');
    if (inp) setTimeout(() => { inp.focus(); inp.select(); }, 60);
    const submit = async () => {
      const btn = document.getElementById('zc-setup-name-ok');
      const v = inp ? inp.value.trim() : '';
      if (v.length < 2) {
        if (errEl) errEl.textContent = 'Tên hiển thị cần ít nhất 2 ký tự!';
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang lưu tên...'; }
      await setPlayerName(v);
      await syncCloud(false);
      hooks.toast(`🎉 Đã đặt tên chiến binh: ${cleanDisplayName(v, defVal)}!`);
      if (onComplete) onComplete();
      else hooks.reopenSettings();
    };
    const okBtn = document.getElementById('zc-setup-name-ok');
    if (okBtn) okBtn.onclick = submit;
    if (inp) inp.onkeydown = e => { if (e.key === 'Enter') submit(); };
  }

  async function handlePostAuth(res, explicitName = '') {
    finishAuthSession(res);
    const cloudArena = extractArenaSave(res.save);
    const curS = hooks.getState() || {};
    const isLocalDefault =
      (curS.clearedStage || 0) <= 2 &&
      Array.isArray(curS.cards) && curS.cards.length <= 13 &&
      (curS.trophies || 0) <= 175 &&
      (!Array.isArray(curS.usedCodes) || curS.usedCodes.length === 0);

    if (cloudArena && isLocalDefault) {
      hooks.applyState(cloudArena);
      if (cloudArena.name && cloudArena.name !== 'ZeldaMaster') {
        auth.displayName = cloudArena.name;
        persistAuth();
      } else if (auth.displayName) {
        hooks.setLocalName(auth.displayName);
      }
      hooks.toast(`☁ Đã khôi phục đội hình của ${auth.displayName}!`);
      hooks.reopenSettings();
      return;
    }

    if (cloudArena) {
      const cCards = Array.isArray(cloudArena.cards) ? cloudArena.cards.length : 0;
      const lCards = Array.isArray(curS.cards) ? curS.cards.length : 0;
      hooks.setModalLocked(true);
      hooks.openModal(`
        <div>
          <div style="font-size:14.5px;font-weight:900;color:var(--gold-bright);margin-bottom:6px">☁ PHÁT HIỆN DỮ LIỆU ĐÁM MÂY</div>
          <div style="font-size:11.5px;color:#cbd5e1;margin-bottom:9px">
            Tài khoản <b style="color:#7cf29c">${esc(auth.displayName)}</b> (@${esc(auth.username)}) đã có bản lưu Zelda Arena trên mây. Bạn muốn dùng bản nào?
          </div>
          <div class="list-card-row" style="border-color:#38bdf8;background:#0d1a2a;display:block">
            <div style="font-weight:900;font-size:11.5px;color:#38bdf8">☁ Bản trên ZELDA CLOUD (${esc(cloudArena.name || auth.displayName)})</div>
            <div style="font-size:10.5px;color:#e2e8f0;margin-top:2px">LV.${cloudArena.lv || 1} • ${cCards} thẻ tướng • Tháp Tầng ${cloudArena.towerFloor || 1} • 💎 ${Math.floor(cloudArena.gems || 0).toLocaleString('vi-VN')}</div>
          </div>
          <div class="list-card-row" style="border-color:var(--gold);background:#1b160c;display:block;margin-bottom:10px">
            <div style="font-weight:900;font-size:11.5px;color:var(--gold-bright)">📱 Bản đang chơi trên Máy này (${esc(curS.name || 'ZeldaMaster')})</div>
            <div style="font-size:10.5px;color:#e2e8f0;margin-top:2px">LV.${curS.lv || 1} • ${lCards} thẻ tướng • Tháp Tầng ${curS.towerFloor || 1} • 💎 ${Math.floor(curS.gems || 0).toLocaleString('vi-VN')}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px">
            <button class="primary-btn gold-btn" id="zc-pick-cloud">⬇️ Tải Bản Đám Mây Về Máy</button>
            <button class="back-btn" id="zc-pick-local" style="padding:9px;font-size:12px">⬆️ Giữ Bản Trên Máy &amp; Lưu Đè Lên Mây</button>
          </div>
        </div>
      `);
      document.getElementById('zc-pick-cloud').onclick = () => {
        hooks.setModalLocked(false);
        hooks.applyState(cloudArena);
        hooks.toast('☁ Đã tải đội hình từ ZELDA CLOUD thành công!');
        hooks.reopenSettings();
      };
      document.getElementById('zc-pick-local').onclick = async () => {
        hooks.setModalLocked(false);
        if (curS.name === 'ZeldaMaster' && auth.displayName) hooks.setLocalName(auth.displayName);
        await syncCloud(true);
        hooks.reopenSettings();
      };
      return;
    }

    // Tài khoản mới hoặc từ Ngư Long / Zombie Phone sang chơi Zelda Arena lần đầu -> cho đặt tên chiến binh!
    const chosen = cleanDisplayName(explicitName, '');
    if (chosen) {
      hooks.setLocalName(chosen);
      auth.displayName = chosen;
      persistAuth();
      await syncCloud(false);
      hooks.toast(`🎉 Chào mừng ${chosen}! Đã đồng bộ ZELDA CLOUD!`);
      hooks.reopenSettings();
      return;
    }

    if (!curS.name || curS.name === 'ZeldaMaster') {
      const suggest = cleanDisplayName(auth.displayName, auth.username);
      openNameSetupModal(suggest, () => hooks.reopenSettings());
      return;
    }

    await syncCloud(false);
    hooks.toast(`🎉 Đã liên kết ZELDA CLOUD (@${auth.username})!`);
    hooks.reopenSettings();
  }

  async function loginAccount(usernameRaw, passwordRaw) {
    const u = String(usernameRaw || '').trim().toLowerCase();
    const p = String(passwordRaw || '');
    if (!/^[a-z0-9_]{3,20}$/.test(u)) return { ok: false, error: 'Tên tài khoản cần 3–20 ký tự chữ thường (a-z), số hoặc dấu _.' };
    if (p.length < 4) return { ok: false, error: 'Mật khẩu cần tối thiểu 4 ký tự.' };
    const res = await callApi('/login', 'POST', { username: u, password: p });
    if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'Đăng nhập chưa thành công.' };
    await handlePostAuth(res, '');
    return { ok: true };
  }

  async function registerAccount(usernameRaw, displayNameRaw, passwordRaw) {
    const u = String(usernameRaw || '').trim().toLowerCase();
    const p = String(passwordRaw || '');
    const cleanDisp = cleanDisplayName(displayNameRaw, '');
    if (!/^[a-z0-9_]{3,20}$/.test(u)) return { ok: false, error: 'Tên tài khoản cần 3–20 ký tự chữ thường (a-z), số hoặc dấu _.' };
    if (cleanDisp && cleanDisp.length < 2) return { ok: false, error: 'Tên nhân vật cần từ 2–20 ký tự.' };
    if (p.length < 4) return { ok: false, error: 'Mật khẩu cần tối thiểu 4 ký tự.' };
    const finalDisp = cleanDisp || u;
    hooks.setLocalName(finalDisp);
    const res = await callApi('/register', 'POST', {
      username: u,
      displayName: finalDisp,
      password: p,
      snapshot: buildSafeSnapshot(),
      save: buildMergedCloudSave()
    });
    if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'Tạo tài khoản chưa thành công.' };
    await handlePostAuth(res, cleanDisp);
    return { ok: true };
  }

  async function loginWithGoogle() {
    const g = await performGoogleOAuth();
    if (!g.ok) return { ok: false, cancelled: !!g.cancelled, error: g.error || '' };
    const res = await callApi('/google', 'POST', Object.assign({}, g.tokens, {
      snapshot: buildSafeSnapshot(),
      save: buildMergedCloudSave()
    }));
    if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'Chưa xác thực được tài khoản Google.' };
    await handlePostAuth(res, '');
    return { ok: true };
  }

  function restoreCachedCloudSave() {
    const cached = getLastCloudArenaSave();
    if (!cached) return { ok: false, error: 'Chưa có bản sao lưu đám mây nào khác để khôi phục.' };
    hooks.applyState(cached);
    hooks.toast('☁ Đã khôi phục bản lưu ZELDA CLOUD!');
    return { ok: true };
  }

  function logout() {
    clearTimeout(syncTimer);
    auth = null;
    try { localStorage.removeItem(CONTAINER_KEY); } catch (e) {}
    persistAuth();
    hooks.toast('Đã đăng xuất tài khoản ZELDA CLOUD');
  }

  function timeAgo(ts) {
    if (!ts) return 'chưa đồng bộ';
    const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (s < 15) return 'vừa xong';
    if (s < 60) return s + ' giây trước';
    const m = Math.floor(s / 60);
    if (m < 60) return m + ' phút trước';
    return Math.floor(m / 60) + ' giờ trước';
  }

  async function refreshAccountStatus() {
    if (!isLoggedIn() || auth.localVault) return;
    for (const base of PROD_APIS) {
      const me = await fetchOne(base, '/me', 'GET');
      if (!me._unavail && me.data && me.data.ok && me.data.user) {
        storeNgulongSnap(me.data.user);
        if (me.data.user.gameId) auth.gameId = me.data.user.gameId;
        persistAuth();
        break;
      }
      if (!me._unavail) break;
    }
  }

  function init(cfg) {
    hooks = Object.assign(hooks, cfg || {});
    hooks.onAuthChange(auth);
    if (isLoggedIn()) {
      setTimeout(() => refreshAccountStatus().catch(() => {}), 1500);
    }
  }

  return {
    init,
    isLoggedIn,
    getAuth,
    getLinkedGames,
    deriveGameId,
    timeAgo,
    loginAccount,
    registerAccount,
    loginWithGoogle,
    setPlayerName,
    openNameSetupModal,
    syncCloud,
    scheduleSync,
    restoreCachedCloudSave,
    logout
  };
})();
