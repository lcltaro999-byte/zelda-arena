// ZELDA ARENA – Hệ Thống Tự Động Kiểm Tra & Tải Nền Bản Cập Nhật Trong Game
// Hỗ trợ song song 2 kênh từ kho GitHub lcltaro999-byte/zelda-arena:
//  1. Bản cập nhật nhỏ (Web OTA qua @capgo/capacitor-updater): tự tải ngầm gói .zip có SHA-256 checksum, áp dụng ngay không cần cài lại APK.
//  2. Bản cập nhật lớn (APK qua plugin Java ApkUpdater): hiện popup thông báo -> tải APK trực tiếp trong nền game (có % / MB & nút "Chạy ngầm") -> tự mở trình cài đặt Android.
window.UPDATER = (() => {
  const UPDATE_URL = 'https://raw.githubusercontent.com/lcltaro999-byte/zelda-arena/main/version.json';
  const SNOOZE_KEY = 'zelda_arena_upd_snooze';
  const SEEN_VER_KEY = 'zelda_arena_seen_ver';
  const SEEN_NEWS_KEY = 'zelda_arena_seen_news';

  const Cap = window.Capacitor;
  const isNative = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
  const getPlugin = (name) => {
    if (!isNative || !Cap) return null;
    if (Cap.Plugins && Cap.Plugins[name]) return Cap.Plugins[name];
    if (typeof Cap.registerPlugin === 'function') return Cap.registerPlugin(name);
    return null;
  };

  const AppPlugin = getPlugin('App');
  const CapUpdater = getPlugin('CapacitorUpdater');
  const ApkUpdater = getPlugin('ApkUpdater');

  const VER = window.APP_VERSION_INFO || { webVersion: '1.0.0', apkCode: 1, apkName: '1.0', notes: [] };
  const appInfo = {
    build: Number(VER.apkCode) || 1,
    name: VER.apkName || '1.0',
    webVersion: VER.webVersion || '1.0.0'
  };

  let hooks = {
    openModal: null,
    closeModal: null,
    toast: null,
    onRemoteLoaded: null,
    setModalLocked: null
  };

  let busy = false;
  let hasUpdateAvailable = false;
  let remoteData = null;
  let readyWebBundle = null;
  let apkDownloading = null; // { info, pct, loaded, total, inBackground, simTimer }
  let apkReadyInfo = null;
  let pendingInstallPerm = null;

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mbStr = (b) => (b / 1048576).toFixed(1).replace('.', ',');
  const cmpSemver = (a, b) => {
    const pa = String(a || '0.0.0').split('.').map(Number);
    const pb = String(b || '0.0.0').split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d !== 0) return d;
    }
    return 0;
  };

  function setHudBadge(show) {
    hasUpdateAvailable = !!show;
    const dot = document.getElementById('upd-badge-dot');
    if (dot) dot.style.display = show ? 'block' : 'none';
  }

  // Thanh hiển thị tiến trình khi người chơi bấm "Chạy ngầm" để vừa đánh trận vừa tải bản cập nhật
  function renderBgPill(text, pct, onClick) {
    let pill = document.getElementById('bg-update-pill');
    if (!text) {
      if (pill) pill.remove();
      return;
    }
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'bg-update-pill';
      pill.className = 'bg-update-pill';
      const shell = document.getElementById('phone-shell') || document.body;
      shell.appendChild(pill);
    }
    const safePct = Math.max(0, Math.min(100, pct || 0));
    const ico = window.ART ? window.ART.ico('download', 14) : '';
    pill.innerHTML = `
      <div class="bg-upd-row">
        <span class="bg-upd-txt">${ico} <span>${text}</span></span>
        <span class="bg-upd-btn">Xem</span>
      </div>
      <div class="bg-upd-track"><i style="width:${safePct}%"></i></div>
    `;
    pill.onclick = onClick || null;
  }

  async function init(uiHooks) {
    hooks = Object.assign(hooks, uiHooks || {});

    if (isNative) {
      if (CapUpdater && CapUpdater.notifyAppReady) {
        try { await CapUpdater.notifyAppReady(); } catch (e) {}
      }
      if (AppPlugin && AppPlugin.getInfo) {
        try {
          const info = await AppPlugin.getInfo();
          appInfo.build = Number(info.build) || appInfo.build;
          appInfo.name = info.version || appInfo.name;
        } catch (e) {}
      }
    }

    // Hiện bảng "Có gì mới" 1 lần duy nhất ngay sau khi vừa cập nhật thành công lên bản mới
    try {
      const seenVer = localStorage.getItem(SEEN_VER_KEY);
      const pendingNotes = JSON.parse(localStorage.getItem('zelda_arena_pending_notes') || 'null');
      if (seenVer && seenVer !== appInfo.webVersion) {
        localStorage.removeItem('zelda_arena_pending_notes');
        setTimeout(() => showWhatsNewModal(appInfo.webVersion, pendingNotes || VER.notes), 600);
      }
      localStorage.setItem(SEEN_VER_KEY, appInfo.webVersion);
    } catch (e) {}

    // Tự động kiểm tra cập nhật sau 2.5 giây khi mở game & định kỳ mỗi 30 phút
    const isTestMode = location.search.includes('updtest');
    setTimeout(() => check(false), isTestMode ? 700 : 2500);
    setInterval(() => check(false), 30 * 60 * 1000);

    if (isNative && AppPlugin && AppPlugin.addListener) {
      AppPlugin.addListener('resume', async () => {
        if (pendingInstallPerm && ApkUpdater && ApkUpdater.canInstall) {
          try {
            const { allowed } = await ApkUpdater.canInstall();
            if (allowed) {
              const inf = pendingInstallPerm;
              pendingInstallPerm = null;
              await promptInstallApk(inf);
              return;
            }
          } catch (e) {}
        }
        if (!apkDownloading && !pendingInstallPerm) check(false);
      });
    }
  }

  function showWhatsNewModal(ver, notes) {
    if (!hooks.openModal) return;
    const list = Array.isArray(notes) && notes.length ? notes : VER.notes;
    const ico = window.ART ? window.ART.ico('trophy', 18) : '';
    hooks.openModal(`
      <div class="upd-modal-wrap">
        <div class="upd-title">${ico} <span>ĐÃ CẬP NHẬT BẢN ${esc(ver)}</span></div>
        <div class="upd-sub">Toàn bộ thẻ tướng, trang bị, cấp độ và Ngọc Đỏ của bạn được giữ nguyên!</div>
        ${list && list.length ? `<ul class="upd-notes-list">${list.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        <button class="primary-btn gold-btn" id="btn-wn-ok">Vào Chiến Ngay</button>
      </div>
    `);
    const ok = document.getElementById('btn-wn-ok');
    if (ok) ok.onclick = () => hooks.closeModal && hooks.closeModal();
  }

  async function fetchVersionJson() {
    if (location.search.includes('updtest')) {
      return {
        apk: {
          code: appInfo.build + 1,
          name: '1.1',
          size: '16,4 MB',
          url: '#sim-apk',
          force: false,
          notes: [
            'Thêm tính năng Liên Đấu Quân Đoàn & Boss Rồng Hắc Ám',
            'Tối ưu hiệu ứng xuất chiêu 60 FPS mượt hơn trên mọi dòng máy',
            'Tải cập nhật trực tiếp trong nền game không cần mở trình duyệt'
          ]
        },
        gifts: [
          { code: 'CAPNHAT11', gems: 500, gold: 100000, msg: 'Quà mừng hệ thống Cập Nhật Tự Động ZELDA ARENA!' }
        ]
      };
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const res = await fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store', signal: ctl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function check(manual = false) {
    if (apkDownloading) {
      if (manual) openApkProgressModal();
      return;
    }
    if (apkReadyInfo) {
      await promptInstallApk(apkReadyInfo);
      return;
    }
    if (readyWebBundle) {
      promptApplyWebBundle(readyWebBundle.info, readyWebBundle.bundle);
      return;
    }
    if (busy) return;
    busy = true;

    try {
      const v = await fetchVersionJson();
      if (!v) {
        if (manual && hooks.toast) hooks.toast('Chưa có kết nối mạng, bạn kiểm tra lại Wi-Fi / 4G nhé.');
        return;
      }
      remoteData = v;
      if (hooks.onRemoteLoaded) hooks.onRemoteLoaded(v);

      // 1. Kiểm tra bản cập nhật lớn APK (hoặc chế độ test ?updtest)
      const remoteApk = v.apk || (v.code ? { code: v.code, name: v.version, url: v.url || v.apkUrl, size: v.size, force: v.force, notes: v.notes } : null);
      if (remoteApk && Number(remoteApk.code) > appInfo.build && remoteApk.url) {
        setHudBadge(true);
        const snooze = JSON.parse(localStorage.getItem(SNOOZE_KEY) || '{}');
        const snoozed = !manual && !remoteApk.force && snooze.code === Number(remoteApk.code) && (Date.now() - (snooze.at || 0) < 24 * 3600 * 1000);
        if (!snoozed) {
          promptApkUpdate(remoteApk);
        }
        return;
      }

      // 2. Kiểm tra bản cập nhật nhỏ Web OTA ngầm (chỉ trên bản cài Android có CapacitorUpdater)
      if (isNative && CapUpdater && v.web && cmpSemver(v.web.version, appInfo.webVersion) > 0 && (Number(v.web.minApk) || 0) <= appInfo.build) {
        setHudBadge(true);
        await startSilentWebDownload(v.web);
        return;
      }

      setHudBadge(false);

      // 3. Thông báo sự kiện từ xa (nếu có và chưa đọc)
      if (!manual && v.news && v.news.id) {
        const seenNews = JSON.parse(localStorage.getItem(SEEN_NEWS_KEY) || '[]');
        const modalOpen = document.getElementById('modal-backdrop')?.classList.contains('open');
        if (!seenNews.includes(v.news.id) && !modalOpen && hooks.openModal) {
          seenNews.push(v.news.id);
          localStorage.setItem(SEEN_NEWS_KEY, JSON.stringify(seenNews.slice(-30)));
          hooks.openModal(`
            <div class="upd-modal-wrap">
              <div class="upd-title">${window.ART ? window.ART.ico('gift', 17) : ''} <span>${esc(v.news.title || 'THÔNG BÁO SỰ KIỆN')}</span></div>
              <div class="upd-sub" style="margin:8px 0 14px;line-height:1.55">${esc(v.news.text || '')}</div>
              <button class="primary-btn gold-btn" id="btn-news-ok">Đã hiểu</button>
            </div>
          `);
          const ok = document.getElementById('btn-news-ok');
          if (ok) ok.onclick = () => hooks.closeModal && hooks.closeModal();
        }
      }

      if (manual && hooks.toast) {
        hooks.toast(`Bạn đang dùng phiên bản mới nhất (v${appInfo.webVersion})!`);
      }
    } catch (e) {
      if (manual && hooks.toast) {
        hooks.toast('Không kiểm tra được máy chủ cập nhật, thử lại sau nhé.');
      }
    } finally {
      busy = false;
    }
  }

  // ================= KÊNH 1: TẢI NGẦM WEB OTA (@capgo/capacitor-updater) =================
  async function startSilentWebDownload(webInfo) {
    if (!CapUpdater) return;
    try {
      const listRes = await CapUpdater.list().catch(() => ({ bundles: [] }));
      let bundle = (listRes.bundles || []).find(b => b.version === webInfo.version && b.status !== 'error');

      if (!bundle) {
        renderBgPill(`Đang tải ngầm bản ${webInfo.version}: 0%`, 0, () => {
          if (hooks.toast) hooks.toast(`Đang tải ngầm gói cập nhật nhẹ ${webInfo.version}…`);
        });
        let sub = null;
        if (CapUpdater.addListener) {
          sub = await CapUpdater.addListener('updaterEvent', (ev) => {
            if (ev && ev.type === 'download') {
              const p = Math.round(ev.data?.percent || 0);
              renderBgPill(`Đang tải ngầm bản ${webInfo.version}: ${p}%`, p, null);
            }
          });
        }
        try {
          const dlOpts = { url: webInfo.url, version: webInfo.version };
          if (webInfo.checksum) dlOpts.checksum = webInfo.checksum;
          bundle = await CapUpdater.download(dlOpts);
        } finally {
          if (sub && sub.remove) sub.remove();
          renderBgPill(null);
        }
      }

      if (bundle) {
        readyWebBundle = { info: webInfo, bundle };
        localStorage.setItem('zelda_arena_pending_notes', JSON.stringify(webInfo.notes || []));
        // Cài sẵn để kể cả người chơi bấm "Để lần sau", lần mở app tới cũng tự lên bản mới
        if (CapUpdater.next) CapUpdater.next({ id: bundle.id }).catch(() => {});
        promptApplyWebBundle(webInfo, bundle);
      }
    } catch (err) {
      renderBgPill(null);
    }
  }

  function promptApplyWebBundle(webInfo, bundle) {
    if (!hooks.openModal) return;
    const notes = Array.isArray(webInfo.notes) ? webInfo.notes : [];
    const ico = window.ART ? window.ART.ico('download', 17) : '';
    hooks.openModal(`
      <div class="upd-modal-wrap">
        <div class="upd-title">${ico} <span>BẢN ${esc(webInfo.version)} ĐÃ TẢI XONG!</span></div>
        <div class="upd-sub">Gói cập nhật đã được tải ngầm hoàn tất. Khởi động lại game 1 giây để áp dụng ngay (giữ nguyên 100% dữ liệu)!</div>
        ${notes.length ? `<ul class="upd-notes-list">${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        <div class="upd-btn-row">
          <button class="back-btn" id="btn-web-later">Để lần sau</button>
          <button class="primary-btn gold-btn" id="btn-web-apply">Áp dụng ngay</button>
        </div>
      </div>
    `);
    const bLater = document.getElementById('btn-web-later');
    const bApply = document.getElementById('btn-web-apply');
    if (bLater) bLater.onclick = () => hooks.closeModal && hooks.closeModal();
    if (bApply) bApply.onclick = () => {
      if (CapUpdater && CapUpdater.set) CapUpdater.set({ id: bundle.id });
    };
  }

  // ================= KÊNH 2: POPUP & TẢI NỀN TRỰC TIẾP FILE APK TRONG GAME =================
  function promptApkUpdate(apkInfo) {
    if (!hooks.openModal) return;
    if (hooks.setModalLocked) hooks.setModalLocked(!!apkInfo.force);
    const notes = Array.isArray(apkInfo.notes) ? apkInfo.notes : [];
    const ico = window.ART ? window.ART.ico('download', 18) : '';

    hooks.openModal(`
      <div class="upd-modal-wrap">
        <div class="upd-badge-ver">PHIÊN BẢN MỚI v${esc(apkInfo.name || apkInfo.code)}</div>
        <div class="upd-title">${ico} <span>CẬP NHẬT ZELDA ARENA</span></div>
        <div class="upd-sub">
          ${apkInfo.force
            ? 'Bản cập nhật quan trọng bắt buộc nâng cấp để tiếp tục chiến đấu.'
            : 'Tải trực tiếp ngay trên nền game (có chế độ <b>Chạy ngầm</b> vừa chơi vừa tải), không cần mở trình duyệt ngoài!'}
          <br><span style="color:#4ade80;font-weight:800">Toàn bộ thẻ tướng, trang bị và tiến trình giữ nguyên 100%.</span>
        </div>
        ${notes.length ? `
          <div class="upd-notes-head">Điểm mới trong bản ${esc(apkInfo.name || apkInfo.code)}:</div>
          <ul class="upd-notes-list">${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
        ` : ''}
        <div class="upd-btn-row" style="grid-template-columns:${apkInfo.force ? '1fr' : '1fr 1.45fr'}">
          ${apkInfo.force ? '' : '<button class="back-btn" id="btn-apk-later">Nhắc tôi sau</button>'}
          <button class="primary-btn gold-btn" id="btn-apk-now">Cập nhật ngay${apkInfo.size ? ` (${esc(apkInfo.size)})` : ''}</button>
        </div>
      </div>
    `);

    const bLater = document.getElementById('btn-apk-later');
    if (bLater) {
      bLater.onclick = () => {
        localStorage.setItem(SNOOZE_KEY, JSON.stringify({ code: Number(apkInfo.code), at: Date.now() }));
        if (hooks.setModalLocked) hooks.setModalLocked(false);
        if (hooks.closeModal) hooks.closeModal();
        if (hooks.toast) hooks.toast('Đã tạm ẩn, bạn có thể bấm nút Cập nhật trên góc màn hình bất cứ lúc nào.');
      };
    }
    const bNow = document.getElementById('btn-apk-now');
    if (bNow) {
      bNow.onclick = () => startInGameApkDownload(apkInfo);
    }
  }

  function syncApkProgressUI() {
    const st = apkDownloading;
    if (!st) return;
    const p = st.pct >= 0 ? Math.min(100, Math.round(st.pct)) : 0;
    const detail = st.total > 0
      ? `${mbStr(st.loaded)} / ${mbStr(st.total)} MB`
      : st.loaded > 0
      ? `${mbStr(st.loaded)} MB`
      : 'Đang kết nối máy chủ GitHub…';

    if (st.inBackground) {
      renderBgPill(
        `Đang tải nền bản ${st.info.name}: ${st.pct >= 0 ? p + '%' : '…'} (${detail})`,
        p,
        () => openApkProgressModal()
      );
    } else {
      renderBgPill(null);
      const pctEl = document.getElementById('upd-dl-pct');
      const mbEl = document.getElementById('upd-dl-mb');
      const fillEl = document.getElementById('upd-dl-fill');
      if (pctEl) pctEl.textContent = (st.pct >= 0 ? p : '…') + '%';
      if (mbEl) mbEl.textContent = detail;
      if (fillEl) fillEl.style.width = p + '%';
    }
  }

  function openApkProgressModal() {
    const st = apkDownloading;
    if (!st || !hooks.openModal) return;
    st.inBackground = false;
    if (hooks.setModalLocked) hooks.setModalLocked(true);
    const ico = window.ART ? window.ART.ico('download', 18) : '';

    hooks.openModal(`
      <div class="upd-modal-wrap">
        <div class="upd-title">${ico} <span>ĐANG TẢI BẢN ${esc(st.info.name)}</span></div>
        <div class="upd-prog-card">
          <div class="upd-prog-top">
            <b id="upd-dl-pct">0%</b>
            <span id="upd-dl-mb">Đang kết nối máy chủ…</span>
          </div>
          <div class="upd-prog-track"><i id="upd-dl-fill" style="width:0%"></i></div>
        </div>
        <div class="upd-sub">
          ${st.info.force
            ? 'Đang tải trực tiếp vào bộ nhớ đệm, hoàn tất sẽ mở hộp thoại cài đặt ngay.'
            : 'Bạn có thể bấm <b>Chạy ngầm</b> để đóng bảng này và tiếp tục chơi trong lúc game tải nền!'}
        </div>
        ${st.info.force ? '' : `
          <div class="upd-btn-row">
            <button class="back-btn" id="btn-apk-cancel" style="border-color:#b91c1c;color:#fca5a5">Hủy tải</button>
            <button class="primary-btn gold-btn" id="btn-apk-bg">Chạy ngầm</button>
          </div>
        `}
      </div>
    `);
    syncApkProgressUI();

    const bBg = document.getElementById('btn-apk-bg');
    if (bBg) {
      bBg.onclick = () => {
        if (!apkDownloading) return;
        apkDownloading.inBackground = true;
        if (hooks.setModalLocked) hooks.setModalLocked(false);
        if (hooks.closeModal) hooks.closeModal();
        syncApkProgressUI();
        if (hooks.toast) hooks.toast('Đang tải nền bản cập nhật! Tải xong game sẽ tự nhắc cài đặt.');
      };
    }
    const bCancel = document.getElementById('btn-apk-cancel');
    if (bCancel) {
      bCancel.onclick = () => {
        if (!apkDownloading) return;
        if (apkDownloading.simTimer) clearInterval(apkDownloading.simTimer);
        if (ApkUpdater && ApkUpdater.cancel) ApkUpdater.cancel().catch(() => {});
        apkDownloading = null;
        renderBgPill(null);
        if (hooks.setModalLocked) hooks.setModalLocked(false);
        if (hooks.closeModal) hooks.closeModal();
        if (hooks.toast) hooks.toast('Đã hủy tải bản cập nhật.');
      };
    }
  }

  async function startInGameApkDownload(apkInfo) {
    if (apkDownloading) {
      openApkProgressModal();
      return;
    }

    // Chế độ mô phỏng trực quan trên trình duyệt (?updtest) để duyệt thử thanh tiến trình & nút Chạy ngầm
    if (apkInfo.url === '#sim-apk') {
      const totalBytes = 16.4 * 1048576;
      apkDownloading = { info: apkInfo, pct: 0, loaded: 0, total: totalBytes, inBackground: false, simTimer: null };
      openApkProgressModal();
      apkDownloading.simTimer = setInterval(() => {
        if (!apkDownloading) return;
        apkDownloading.loaded = Math.min(totalBytes, apkDownloading.loaded + totalBytes * 0.14);
        apkDownloading.pct = Math.round((apkDownloading.loaded / totalBytes) * 100);
        syncApkProgressUI();
        if (apkDownloading.pct >= 100) {
          clearInterval(apkDownloading.simTimer);
          apkDownloading = null;
          renderBgPill(null);
          if (hooks.setModalLocked) hooks.setModalLocked(false);
          hooks.openModal(`
            <div class="upd-modal-wrap">
              <div class="upd-title">${window.ART ? window.ART.ico('trophy', 18) : ''} <span>TẢI NỀN HOÀN TẤT (BẢN THỬ)!</span></div>
              <div class="upd-sub">Trên máy Android thật, ngay khoảnh khắc này hộp thoại <b>Cài đặt nâng cấp Android</b> sẽ tự động bật lên để cài đè giữ nguyên dữ liệu.</div>
              <button class="primary-btn gold-btn" id="btn-sim-done">Hoàn tất</button>
            </div>
          `);
          const b = document.getElementById('btn-sim-done');
          if (b) b.onclick = () => hooks.closeModal && hooks.closeModal();
        }
      }, 280);
      return;
    }

    // Nếu mở bằng trình duyệt web thông thường (không phải APK native), tải thẳng file APK về máy
    if (!isNative || !ApkUpdater) {
      window.open(apkInfo.url, '_blank');
      return;
    }

    apkDownloading = { info: apkInfo, pct: 0, loaded: 0, total: 0, inBackground: false, simTimer: null };
    openApkProgressModal();

    let sub = null;
    try {
      if (ApkUpdater.addListener) {
        sub = await ApkUpdater.addListener('progress', (ev) => {
          if (!apkDownloading) return;
          apkDownloading.pct = typeof ev.percent === 'number' ? ev.percent : -1;
          apkDownloading.loaded = ev.loaded || 0;
          apkDownloading.total = ev.total || 0;
          syncApkProgressUI();
        });
      }
      const sep = apkInfo.url.includes('?') ? '&' : '?';
      await ApkUpdater.download({ url: `${apkInfo.url}${sep}v=${apkInfo.code}`, tag: String(apkInfo.code) });
    } catch (err) {
      if (sub && sub.remove) sub.remove();
      const wasCancelled = err && (err.code === 'CANCELLED' || /hủy|cancel/i.test(err.message || ''));
      apkDownloading = null;
      renderBgPill(null);
      if (hooks.setModalLocked) hooks.setModalLocked(false);
      if (wasCancelled) return;

      if (hooks.openModal) {
        hooks.openModal(`
          <div class="upd-modal-wrap">
            <div class="upd-title">CHƯA TẢI ĐƯỢC BẢN ${esc(apkInfo.name)}</div>
            <div class="upd-sub">Đường truyền mạng bị gián đoạn (${esc(err?.message || 'lỗi kết nối')}). Bạn kiểm tra lại mạng rồi bấm Thử lại nhé!</div>
            <div class="upd-btn-row">
              ${apkInfo.force ? '' : '<button class="back-btn" id="btn-retry-close">Đóng</button>'}
              <button class="primary-btn gold-btn" id="btn-retry-dl">Thử lại ngay</button>
            </div>
          </div>
        `);
        const bc = document.getElementById('btn-retry-close');
        if (bc) bc.onclick = () => hooks.closeModal && hooks.closeModal();
        const br = document.getElementById('btn-retry-dl');
        if (br) br.onclick = () => startInGameApkDownload(apkInfo);
      }
      return;
    }

    if (sub && sub.remove) sub.remove();
    apkDownloading = null;
    renderBgPill(null);
    apkReadyInfo = apkInfo;
    await promptInstallApk(apkInfo);
  }

  async function promptInstallApk(apkInfo) {
    if (!ApkUpdater) return;
    let allowed = true;
    try {
      const res = await ApkUpdater.canInstall();
      allowed = !!res.allowed;
    } catch (e) {}

    if (!allowed) {
      pendingInstallPerm = apkInfo;
      if (hooks.setModalLocked) hooks.setModalLocked(!!apkInfo.force);
      hooks.openModal(`
        <div class="upd-modal-wrap">
          <div class="upd-title">CẤP QUYỀN CÀI BẢN CẬP NHẬT</div>
          <div class="upd-sub">
            Đã tải xong bản <b>${esc(apkInfo.name)}</b> ngay trong game!<br>
            Lần đầu tiên nâng cấp, Android cần bạn gạt bật <b>"Cho phép từ nguồn này"</b> cho <b>Zelda Arena</b> rồi quay lại game để tự cài đặt:
          </div>
          <div class="upd-btn-row" style="grid-template-columns:${apkInfo.force ? '1fr' : '1fr 1.4fr'}">
            ${apkInfo.force ? '' : '<button class="back-btn" id="btn-perm-later">Để sau</button>'}
            <button class="primary-btn gold-btn" id="btn-perm-open">Mở cài đặt quyền</button>
          </div>
        </div>
      `);
      const bl = document.getElementById('btn-perm-later');
      if (bl) bl.onclick = () => {
        pendingInstallPerm = null;
        if (hooks.setModalLocked) hooks.setModalLocked(false);
        if (hooks.closeModal) hooks.closeModal();
      };
      const bo = document.getElementById('btn-perm-open');
      if (bo) bo.onclick = () => ApkUpdater.openInstallSettings().catch(() => {});
      return;
    }

    if (hooks.setModalLocked) hooks.setModalLocked(!!apkInfo.force);
    hooks.openModal(`
      <div class="upd-modal-wrap">
        <div class="upd-title">${window.ART ? window.ART.ico('download', 18) : ''} <span>SẴN SÀNG CÀI ĐẶT BẢN ${esc(apkInfo.name)}</span></div>
        <div class="upd-sub">Bấm <b>Cài đặt</b> trên hộp thoại hệ thống Android vừa hiện để nâng cấp. Toàn bộ thẻ tướng & dữ liệu của bạn được giữ nguyên!</div>
        <div class="upd-btn-row" style="grid-template-columns:${apkInfo.force ? '1fr' : '1fr 1.4fr'}">
          ${apkInfo.force ? '' : '<button class="back-btn" id="btn-inst-close">Đóng</button>'}
          <button class="primary-btn gold-btn" id="btn-inst-now">Cài đặt ngay</button>
        </div>
      </div>
    `);
    const bc = document.getElementById('btn-inst-close');
    if (bc) bc.onclick = () => {
      if (hooks.setModalLocked) hooks.setModalLocked(false);
      if (hooks.closeModal) hooks.closeModal();
    };
    const bi = document.getElementById('btn-inst-now');
    if (bi) bi.onclick = () => ApkUpdater.install().catch((e) => hooks.toast && hooks.toast('Lỗi mở cài đặt: ' + (e?.message || e)));

    try { await ApkUpdater.install(); } catch (e) {}
  }

  return {
    init,
    check,
    showWhatsNewModal,
    getVersionText: () => `v${appInfo.webVersion} (Build ${appInfo.build})`,
    hasUpdate: () => hasUpdateAvailable,
    getRemoteGifts: () => (remoteData && Array.isArray(remoteData.gifts) ? remoteData.gifts : [])
  };
})();
