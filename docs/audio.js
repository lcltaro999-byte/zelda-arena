// Zelda Arena – Authentic Real-Life Foley Audio Engine (29 Mẫu Thu Âm Đời Thực CC0)
// Lửa cháy thật, gió lốc hú thật, rút kiếm thép, chém kiếm, xoay gậy/đại đao vù vù, cắm đại kiếm ngập đất đá, băng vỡ, sấm sét, cung tên, súng đại bác, xích sắt, xào bài, đàn hạc!
window.SFX = (() => {
  const SAMPLE_LIST = [
    'fire_ignite', 'fire_roar',
    'wind_howl', 'wind_gale',
    'weapon_spin', 'staff_swing',
    'sword_draw', 'sword_slash', 'sword_slash2', 'sword_clash', 'sword_impale',
    'ice_shatter', 'ice_crystal',
    'thunder_strike',
    'arrow_shoot', 'arrow_hit',
    'gun_shot', 'cannon_blast', 'explosion',
    'rock_smash', 'chain_rattle', 'dragon_roar', 'poison_boil',
    'clock_tick', 'rewind_whoosh',
    'harp_strum', 'gong_bell', 'card_riffle', 'magic_shimmer',
    // Tiếng mới tạo bằng ElevenLabs
    'elem_fire', 'elem_ice', 'elem_holy', 'elem_dark', 'elem_wind', 'elem_earth', 'elem_lightning', 'elem_poison', 'skill_heal', 'skill_shield',
    'ui_victory', 'ui_defeat', 'ult_cast', 'ui_levelup', 'ui_summon', 'ui_forge', 'ui_coin', 'ui_evolve',
    // 18 Mẫu Âm Thanh Chiến Đấu Thần Hóa HDR (Sub-Bass Drop + Foley Đa Lớp + Linh Thú Gầm Thét)
    'atk_blade_sonic', 'atk_cleave_titan', 'atk_arrow_plasma', 'atk_gun_cannon', 'atk_arcane_pulse', 'atk_venom_fang',
    'hit_blade_rend', 'hit_armor_crunch', 'hit_frost_thunder', 'hit_crit_cataclysm',
    'ult_timestop_drop', 'ult_dragon_storm', 'ult_lion_heavensword', 'ult_ice_phoenix',
    'ult_demon_supernova', 'ult_blood_abyss', 'ult_inferno_titan', 'ult_celestial_sanctuary',
    // Giao diện: Kenney.nl (CC0, dùng thương mại, không cần ghi tên)
    'k_click', 'k_tab', 'k_equip', 'k_unequip', 'k_coins', 'k_coins_big', 'k_confirm', 'k_error'
  ];

  let ctx = null;
  let dryBus = null;
  let wetBus = null;
  let muted = false;
  try { muted = localStorage.getItem('zelda_arena_muted_v1') === '1'; } catch (e) {}

  const rawBytes = {};
  const decodedBuffers = {};
  const decodingPromises = {};

  // Tải sẵn toàn bộ 29 file Foley (~375 KB) ngay khi mở trang để phát tức thì 0 độ trễ
  function prefetchAll() {
    if (typeof fetch !== 'function') return;
    SAMPLE_LIST.forEach((name) => {
      if (rawBytes[name] || decodedBuffers[name]) return;
      fetch(`sfx/${name}.mp3?v=33`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => {
          if (!ab) return;
          rawBytes[name] = ab;
          if (ctx) decodeOne(ctx, name);
        })
        .catch(() => {});
    });
  }

  if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', prefetchAll);
    } else {
      prefetchAll();
    }
  }

  function buildRoomIR(c, duration = 0.48, decay = 3.4) {
    const len = Math.floor(c.sampleRate * duration);
    const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (i < 400 ? i / 400 : 1);
      }
    }
    return ir;
  }

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();

        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -5.5;
        limiter.knee.value = 9;
        limiter.ratio.value = 4.2;
        limiter.attack.value = 0.002;
        limiter.release.value = 0.11;

        // Mastering EQ chuẩn Thần Hóa: Tăng lực Sub-Bass đầm ngực (85Hz) + Độ bén kim loại/sấm sét (3.1kHz)
        const bassBoost = ctx.createBiquadFilter();
        bassBoost.type = 'lowshelf';
        bassBoost.frequency.value = 85;
        bassBoost.gain.value = 3.6;

        const presenceBoost = ctx.createBiquadFilter();
        presenceBoost.type = 'peaking';
        presenceBoost.frequency.value = 3100;
        presenceBoost.Q.value = 0.9;
        presenceBoost.gain.value = 2.4;

        const masterGain = ctx.createGain();
        masterGain.gain.value = 1.08;

        const convolver = ctx.createConvolver();
        convolver.buffer = buildRoomIR(ctx, 0.54, 3.1);
        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.22;

        dryBus = ctx.createGain();
        dryBus.gain.value = 0.98;
        wetBus = ctx.createGain();
        wetBus.gain.value = 1.0;

        dryBus.connect(bassBoost);
        wetBus.connect(convolver);
        convolver.connect(wetGain);
        wetGain.connect(bassBoost);

        bassBoost.connect(presenceBoost);
        presenceBoost.connect(limiter);
        limiter.connect(masterGain);
        masterGain.connect(ctx.destination);

        SAMPLE_LIST.forEach((name) => decodeOne(ctx, name));
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function decodeOne(c, name) {
    if (decodedBuffers[name] || decodingPromises[name]) return decodingPromises[name] || Promise.resolve(decodedBuffers[name]);
    const ab = rawBytes[name];
    if (!ab) {
      if (typeof fetch !== 'function') return Promise.resolve(null);
      decodingPromises[name] = fetch(`sfx/${name}.mp3?v=33`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((buf) => {
          if (!buf) return null;
          rawBytes[name] = buf;
          return c.decodeAudioData(buf.slice(0));
        })
        .then((audioBuf) => {
          if (audioBuf) decodedBuffers[name] = audioBuf;
          return audioBuf;
        })
        .catch(() => null);
      return decodingPromises[name];
    }
    decodingPromises[name] = c
      .decodeAudioData(ab.slice(0))
      .then((audioBuf) => {
        decodedBuffers[name] = audioBuf;
        return audioBuf;
      })
      .catch(() => null);
    return decodingPromises[name];
  }

  function startBufferNode(c, buf, opts) {
    if (!buf || muted) return;
    const {
      vol = 0.85,
      rate = 1.0,
      delay = 0,
      offset = 0,
      maxDur = 0,
      wet = 0.16
    } = opts;

    const t0 = c.currentTime + Math.max(0, delay);
    const src = c.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(Math.max(0.4, Math.min(2.2, rate)), t0);

    const g = c.createGain();
    g.gain.setValueAtTime(Math.max(0.001, vol), t0);

    const availDur = Math.max(0.05, (buf.duration - offset) / Math.max(0.4, rate));
    const playDur = maxDur > 0 ? Math.min(availDur, maxDur) : availDur;

    if (maxDur > 0 && maxDur < availDur) {
      const fadeStart = t0 + Math.max(0.02, playDur - 0.08);
      g.gain.setValueAtTime(Math.max(0.001, vol), fadeStart);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + playDur);
    }

    src.connect(g);
    if (dryBus) {
      g.connect(dryBus);
      if (wet > 0.01 && wetBus) {
        const wg = c.createGain();
        wg.gain.value = wet;
        g.connect(wg);
        wg.connect(wetBus);
      }
    } else {
      g.connect(c.destination);
    }

    const safeOffset = Math.max(0, Math.min(buf.duration - 0.02, offset));
    if (maxDur > 0) {
      src.start(t0, safeOffset, Math.min(buf.duration - safeOffset, maxDur * rate + 0.05));
    } else {
      src.start(t0, safeOffset);
    }
  }

  // Phát mẫu thu âm Foley thực tế (có hỗ trợ xếp lớp nhiều âm, biến thiên tốc độ/cao độ tự nhiên)
  function play(name, opts = {}) {
    const c = ensure();
    if (!c) return;
    const ready = decodedBuffers[name];
    if (ready) {
      startBufferNode(c, ready, opts);
      return;
    }
    const tCall = c.currentTime;
    decodeOne(c, name).then((buf) => {
      if (!buf || muted) return;
      const elapsed = c.currentTime - tCall;
      const remDelay = Math.max(0, (opts.delay || 0) - elapsed);
      startBufferNode(c, buf, Object.assign({}, opts, { delay: remDelay }));
    });
  }

  // Một âm thanh Click giao diện duy nhất, ấm gọn chuẩn RPG (có khóa chống lặp 55ms để 1 cú chạm chỉ phát đúng 1 tiếng!)
  let lastClickMs = 0;
  function unifiedClick(kind = 'k_click') {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastClickMs < 55) return;
    lastClickMs = now;
    const c = ensure();
    if (!c) return;
    // Ưu tiên tiếng thu âm thật (Kenney); khi chưa tải xong mới dùng tiếng tổng hợp
    if (decodedBuffers[kind]) { play(kind, { vol: kind === 'k_tab' ? 0.55 : 0.8, rate: 0.96 + Math.random() * 0.08, wet: 0 }); return; }
    const t0 = c.currentTime;

    // Thân âm trầm ấm kiểu nút gỗ-vàng cổ điển
    const body = c.createOscillator();
    const gBody = c.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(540, t0);
    body.frequency.exponentialRampToValueAtTime(290, t0 + 0.036);
    gBody.gain.setValueAtTime(0.0001, t0);
    gBody.gain.linearRampToValueAtTime(0.11, t0 + 0.003);
    gBody.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.036);
    body.connect(gBody);
    gBody.connect(dryBus || c.destination);
    body.start(t0);
    body.stop(t0 + 0.042);

    // Điểm nhấn gõ sắc nét cực ngắn ở đầu tiếng click
    const snap = c.createOscillator();
    const gSnap = c.createGain();
    snap.type = 'sine';
    snap.frequency.setValueAtTime(1260, t0);
    snap.frequency.exponentialRampToValueAtTime(720, t0 + 0.014);
    gSnap.gain.setValueAtTime(0.0001, t0);
    gSnap.gain.linearRampToValueAtTime(0.055, t0 + 0.002);
    gSnap.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.014);
    snap.connect(gSnap);
    gSnap.connect(dryBus || c.destination);
    snap.start(t0);
    snap.stop(t0 + 0.018);
  }

  // Tự động đồng bộ mọi thao tác chạm nút / thẻ / tab trên toàn bộ giao diện về đúng 1 tiếng Click duy nhất
  if (typeof document !== 'undefined') {
    const CLICKABLE_SEL = [
      'button', '.nav-tab', '.hub-plaque-btn', '.hub-portal-card', '.sub-tab',
      '.eq-slot', '.synergy-strip', '.afk-left', '.bg-update-pill',
      '[data-go]', '[data-open-slot]', '[data-pick-slot]', '[data-choose-card]',
      '[data-fcell]', '[data-dtab]', '[data-btab]', '[data-eq-slot]', '[data-wear-eq]',
      '[data-codex-hero]', '[data-bag-card]', '[data-chap]', '[data-pvp-swap]',
      '[data-wb-tab]', '[data-wb-claim]', '[data-fg-card]', '[data-fg-slot]',
      '[data-buy-skin]', '[data-toggle-skin]', '[data-buy-eq]', '[data-pick-sp]',
      '[data-switch-slot]', '[data-sel-fr]', '[data-quick-code]', '[data-claim-q]',
      '[data-fodder-uid]', '[data-altar-slot]', '[data-pick-altar]',
      '[data-form-cell]', '[data-form-pick]', '[data-forge-tab]',
      '[data-select-recipe]', '[data-craft-node]', '[data-quick-buy-frag]', '[data-enh-slot]'
    ].join(',');

    document.addEventListener('click', (e) => {
      const t = e.target && e.target.closest ? e.target.closest(CLICKABLE_SEL) : null;
      if (!t || t.disabled) return;
      // Nút Bật/Tắt loa tự xử lý riêng để khi tắt loa thì im lặng ngay
      if (t.id === 'btn-sound') return;
      // Các nút hành động lớn có hiệu ứng âm thanh riêng (Đập Búa Rèn, Ghép Đồ, Cường Hóa, Tiến Hóa, Tế Đàn) không đè tiếng click nhỏ
      const SPECIAL_SFX_IDS = new Set([
        'btn-replay-demo', 'btn-replay-basic',
        'btn-do-forge', 'btn-safe-forge', 'btn-do-craft-eq', 'btn-fast-craft-eq',
        'btn-do-enhance', 'btn-do-evolve', 'btn-do-altar'
      ]);
      if (SPECIAL_SFX_IDS.has(t.id) || (t.hasAttribute && t.hasAttribute('data-upgrade-worn-eq'))) return;
      if (t.classList && t.classList.contains('spell-battle-btn') && !t.classList.contains('on-cd')) return;
      unifiedClick(t.matches('.nav-tab,.sub-tab,[data-dtab],[data-btab],[data-wb-tab],[data-forge-tab]') ? 'k_tab' : 'k_click');
    }, true);
  }

  // ================= ÂM HIỆU ĐỜI THỰC ĐẶC TRƯNG 48 VỊ TƯỚNG =================
  function heroSignature(heroId) {
    switch (heroId) {
      case 'phong_ba':
      case 'song_kiem':
        play('sword_draw', { vol: 0.78, rate: 1.02 });
        play('wind_howl', { vol: 0.62, delay: 0.05, maxDur: 0.95 });
        break;
      case 'kiem_thanh':
      case 'vu_nu_kiem':
        play('sword_slash', { vol: 0.75, rate: 1.05, delay: 0 });
        play('sword_slash2', { vol: 0.75, rate: 1.15, delay: 0.09 });
        play('sword_clash', { vol: 0.70, rate: 1.08, delay: 0.19 });
        break;
      case 'cong_ly':
      case 'thien_than':
        play('sword_draw', { vol: 0.75, rate: 0.94 });
        play('gong_bell', { vol: 0.55, rate: 1.15, delay: 0.06, maxDur: 0.95 });
        break;
      case 'thai_duong':
      case 'chien_than':
        play('fire_ignite', { vol: 0.75, rate: 1.0 });
        play('sword_clash', { vol: 0.72, rate: 0.92, delay: 0.05 });
        break;
      case 'ho_ve_anh_sang':
      case 'cung_bang':
      case 'dieu_thuyen':
      case 'phu_thuy_bang':
        play('ice_shatter', { vol: 0.72, rate: 1.06 });
        play('wind_howl', { vol: 0.48, rate: 1.15, maxDur: 0.8 });
        break;
      case 'anh_vu':
      case 'dao_khach':
      case 'tho_san_moi':
      case 'bong_ma':
        play('sword_draw', { vol: 0.78, rate: 1.18 });
        play('sword_slash2', { vol: 0.76, rate: 1.15, delay: 0.08 });
        break;
      case 'nam_doc':
      case 'chuot_doc':
      case 'boss_void_baron':
        play('poison_boil', { vol: 0.75, maxDur: 0.85 });
        break;
      case 'ung_nhan':
      case 'xa_thu_vu_tru':
      case 'tho_san_dem':
        play('arrow_shoot', { vol: 0.82, rate: 1.0 });
        play('arrow_hit', { vol: 0.72, delay: 0.16 });
        break;
      case 'thoi_gian':
        play('clock_tick', { vol: 0.80, maxDur: 0.75 });
        break;
      case 'nguyet_anh':
      case 'huyet_vuong':
        play('sword_slash2', { vol: 0.78, rate: 0.88 });
        play('wind_gale', { vol: 0.55, rate: 0.95, maxDur: 0.85 });
        break;
      case 'than_bai':
        play('card_riffle', { vol: 0.88, rate: 1.0 });
        break;
      case 'cam_ca':
      case 'tinh_tu':
      case 'tinh_linh_gio':
        play('harp_strum', { vol: 0.78, maxDur: 1.1 });
        break;
      case 'ho_ly':
      case 'quang_cau':
      case 'rong_than':
        play('magic_shimmer', { vol: 0.72, maxDur: 0.9 });
        if (heroId === 'rong_than') play('dragon_roar', { vol: 0.68, delay: 0.05, maxDur: 0.85 });
        break;
      case 'ngo_khong':
        play('weapon_spin', { vol: 0.85, maxDur: 0.85 });
        break;
      case 'quyen_vuong':
      case 'ky_si_rong':
      case 'tho_ren_lua':
      case 'boss_elder_dragon':
        play('dragon_roar', { vol: 0.78, maxDur: 0.9 });
        play('fire_ignite', { vol: 0.72, delay: 0.05 });
        break;
      case 'hoa_vuong':
        play('fire_roar', { vol: 0.78, maxDur: 0.95 });
        break;
      case 'lu_bo':
      case 'quy_kiem':
      case 'ba_vuong':
      case 'may_cat':
        play('staff_swing', { vol: 0.85, rate: 0.82 });
        play('sword_impale', { vol: 0.75, delay: 0.06, maxDur: 0.85 });
        break;
      case 'trieu_van':
      case 'than_sam':
      case 'phap_su_co_ngu':
        play('thunder_strike', { vol: 0.75, maxDur: 1.0 });
        break;
      case 'hoang_tu':
      case 'than_ca_sau':
      case 'nguoi_da':
      case 'ho_ve_rung':
      case 'hoang_de_cat':
        play('rock_smash', { vol: 0.78, maxDur: 0.85 });
        break;
      case 'tay_sung':
      case 'nha_tham_hiem':
      case 'nghe_si_tu_than':
        play('gun_shot', { vol: 0.75, rate: 1.08 });
        break;
      case 'sung_hai_tac':
      case 'phao_thu':
      case 'xa_thu_phao':
        play('cannon_blast', { vol: 0.78, maxDur: 0.9 });
        break;
      case 'nguoi_may':
      case 'cai_nguc':
      case 'khi_khong_lo':
        play('chain_rattle', { vol: 0.85 });
        break;
      case 'nu_hoang_gai':
        play('staff_swing', { vol: 0.78, rate: 1.15 });
        play('poison_boil', { vol: 0.55, delay: 0.06, maxDur: 0.7 });
        break;
      default:
        play('sword_slash', { vol: 0.75 });
    }
  }

  // ================= 1. KHỞI ĐỘNG TỤ CHIÊU & VUNG VŨ KHÍ ĐỜI THỰC =================
  function skillCastWindup(heroId, vfx) {
    switch (vfx) {
      // GIÓ & KIẾM PHONG BA: Tuốt kiếm khỏi vỏ thép thật + Gió bão hú thật!
      case 'tornado_slash':
        play('sword_draw', { vol: 0.88, rate: 1.0 });
        play('wind_howl', { vol: 0.82, delay: 0.04, maxDur: 1.25 });
        break;

      case 'alpha_strike':
        play('sword_draw', { vol: 0.88, rate: 1.12 });
        play('staff_swing', { vol: 0.75, rate: 1.25, delay: 0.08 });
        break;

      // XOAY PHI ĐAO / XOAY GẬY NHƯ Ý / XOAY ĐẠI ĐAO NGOÀI ĐỜI THẬT (VÙ-VÙ-VÙ-VÙ!)
      case 'monkey_cyclone':
        play('weapon_spin', { vol: 0.96, rate: 0.96 });
        play('staff_swing', { vol: 0.82, rate: 0.90, delay: 0.06 });
        break;

      case 'death_lotus_daggers':
        play('sword_draw', { vol: 0.80, rate: 1.26 });
        play('weapon_spin', { vol: 0.92, rate: 1.18, delay: 0.04 });
        break;

      case 'rage_cleave':
      case 'desert_storm':
        play('weapon_spin', { vol: 0.92, rate: 0.84 });
        if (vfx === 'desert_storm') play('wind_howl', { vol: 0.78, rate: 0.88, maxDur: 1.2 });
        break;

      // ĐẠI KIẾM / HỌA KÍCH / CHIẾN RÌU VUNG LÊN TRỜI TRƯỚC KHI CẮM XUỐNG ĐẤT!
      case 'sky_sword':
      case 'halberd_conqueror':
      case 'world_ender':
      case 'guillotine_axe':
        play('sword_draw', { vol: 0.88, rate: vfx === 'sky_sword' ? 0.96 : 0.84 });
        play('wind_gale', { vol: 0.65, rate: 1.05, delay: 0.04, maxDur: 0.65 });
        if (vfx === 'world_ender' || vfx === 'halberd_conqueror') {
          play('dragon_roar', { vol: 0.62, rate: 0.92, delay: 0.02, maxDur: 0.7 });
        }
        break;

      case 'death_mark_x':
      case 'predator_leap':
        if (vfx === 'predator_leap') play('dragon_roar', { vol: 0.80, rate: 1.12, maxDur: 0.75 });
        else play('sword_draw', { vol: 0.85, rate: 1.20 });
        play('staff_swing', { vol: 0.78, rate: 1.18, delay: 0.06 });
        break;

      // LỬA THẬT & RỒNG LỬA GẦM THẬT!
      case 'flame_dragon_dive':
      case 'dragon_kick':
        play('dragon_roar', { vol: 0.88, rate: vfx === 'dragon_kick' ? 1.08 : 0.95 });
        play('fire_ignite', { vol: 0.90, delay: 0.04 });
        break;

      case 'inferno_meteor':
      case 'solar_flare':
        play('fire_ignite', { vol: 0.92, rate: 0.96 });
        play('fire_roar', { vol: 0.68, delay: 0.08, maxDur: 0.8 });
        break;

      // BĂNG TUYẾT & GIÓ BẮC CỰC HÚ THẬT!
      case 'blizzard_lotus':
      case 'ice_arrow':
      case 'frozen_tomb_spikes':
      case 'glacial_fissure_shield':
        play('wind_howl', { vol: 0.80, rate: 1.12, maxDur: 1.1 });
        if (vfx === 'ice_arrow') play('arrow_shoot', { vol: 0.88, rate: 0.92, delay: 0.05 });
        else play('ice_crystal', { vol: 0.62, delay: 0.04, maxDur: 0.75 });
        break;

      // SẤM SÉT TỤ MÂY DÔNG & THƯƠNG RỒNG!
      case 'thunder_bird':
      case 'dragon_spear':
        play('wind_gale', { vol: 0.72, rate: 1.12, maxDur: 0.75 });
        if (vfx === 'dragon_spear') play('staff_swing', { vol: 0.85, rate: 0.95, delay: 0.04 });
        break;

      // CUNG TÊN, SÚNG, ĐẠI BÁC & TÊN LỬA THẬT!
      case 'silver_bolts':
      case 'sun_arrow_rain':
        play('arrow_shoot', { vol: 0.90, rate: 0.95 });
        play('arrow_shoot', { vol: 0.82, rate: 1.08, delay: 0.12 });
        break;

      case 'culling_barrage':
      case 'bullet_time_cone':
        play('sword_clash', { vol: 0.60, rate: 1.55, maxDur: 0.18 });
        play('gun_shot', { vol: 0.72, rate: 1.12, delay: 0.08 });
        break;

      case 'mega_rocket':
        play('cannon_blast', { vol: 0.82, rate: 1.18, maxDur: 0.65 });
        play('wind_gale', { vol: 0.75, rate: 1.25, delay: 0.04, maxDur: 0.65 });
        break;

      case 'venom_spray_bolts':
        play('arrow_shoot', { vol: 0.85, rate: 1.18 });
        break;

      case 'mushroom_bomb':
        play('staff_swing', { vol: 0.78, rate: 1.30 });
        play('staff_swing', { vol: 0.72, rate: 1.45, delay: 0.16 });
        break;

      // XÍCH SẮT QUĂNG LENG KENG THẬT!
      case 'rocket_grab':
      case 'soul_prison_box':
        play('chain_rattle', { vol: 0.92, rate: 1.0 });
        play('chain_rattle', { vol: 0.82, rate: 1.12, delay: 0.18 });
        break;

      // ĐỒNG HỒ CƠ TÍCH TẮC THẬT!
      case 'chrono_rewind':
        play('clock_tick', { vol: 0.92, maxDur: 0.72 });
        break;

      // XÀO BÀI THẬT!
      case 'destiny_cards':
        play('card_riffle', { vol: 0.95, rate: 1.02 });
        break;

      // MA PHÁP, HỒ LY, HUYẾT NGUYỆT
      case 'charm_foxfire':
        play('fire_ignite', { vol: 0.78, rate: 1.15 });
        play('magic_shimmer', { vol: 0.65, maxDur: 0.75 });
        break;

      case 'rainbow_laser':
      case 'trueshot_barrage':
      case 'dark_spheres':
        play('magic_shimmer', { vol: 0.75, rate: vfx === 'dark_spheres' ? 0.82 : 1.05, maxDur: 0.75 });
        play('wind_gale', { vol: 0.58, rate: 1.18, delay: 0.05, maxDur: 0.65 });
        break;

      case 'blood_moon':
      case 'crimson_plague':
        play('wind_gale', { vol: 0.72, rate: 0.92, maxDur: 0.75 });
        if (vfx === 'blood_moon') play('sword_draw', { vol: 0.78, rate: 0.92, delay: 0.04 });
        break;

      // ĐÀN HẠC THẬT & THIÊN SỨ!
      case 'starlight_wish':
      case 'crescendo_wave':
      case 'divine_judgment_wings':
        play('harp_strum', { vol: 0.82, rate: 1.0, maxDur: 0.95 });
        if (vfx === 'divine_judgment_wings') play('wind_gale', { vol: 0.55, rate: 1.15, maxDur: 0.65 });
        break;

      // ĐỊA CHẤN & ĐÁ TẢNG
      default:
        play('staff_swing', { vol: 0.82, rate: 0.85 });
        play('wind_gale', { vol: 0.65, rate: 0.92, maxDur: 0.6 });
        break;
    }
  }

  function heroAttack(heroId, isUlt = false) {
    if (isUlt) {
      const db = window.GAME_DATA || window.DATA;
      const hero = (db && db.HEROES)
        ? (db.HEROES.find((h) => h.id === heroId) || (db.WORLD_BOSSES || []).find((b) => b.id === heroId))
        : null;
      const vfx = (hero && hero.skill && hero.skill.vfx) ? hero.skill.vfx : (hero && hero.vfx ? hero.vfx : 'sky_sword');
      // Cú dậm Sub-Bass Time-Stop Thức Tỉnh Thần Hóa + tiếng tụ chiêu đặc trưng
      play('ult_timestop_drop', { vol: 0.92, rate: 0.98 + Math.random() * 0.05 });
      skillCastWindup(heroId, vfx);
      return;
    }

    // ĐÁNH THƯỜNG THẦN HÓA HDR: Lực chém/bắn đầm ngực (Sub-Bass + Foley vũ khí + Xung nguyên tố)
    const r = 0.96 + Math.random() * 0.09;
    switch (heroId) {
      // 1. Kiếm Khí Cực Tốc & Lưỡi Hái Sát Thủ
      case 'phong_ba':
      case 'song_kiem':
      case 'kiem_thanh':
      case 'vu_nu_kiem':
      case 'anh_vu':
      case 'dao_khach':
      case 'bong_ma':
      case 'tho_san_moi':
      case 'nguyet_anh':
      case 'thoi_gian':
        play('atk_blade_sonic', { vol: 0.90, rate: r });
        break;

      // 2. Đại Kiếm / Chiến Kích / Thiết Bảng / Nộ Quyền Hạng Nặng
      case 'lu_bo':
      case 'quy_kiem':
      case 'ba_vuong':
      case 'may_cat':
      case 'cong_ly':
      case 'trieu_van':
      case 'than_ca_sau':
      case 'ngo_khong':
      case 'quyen_vuong':
      case 'hoang_tu':
      case 'thai_duong':
      case 'chien_than':
      case 'ho_ve_anh_sang':
      case 'khi_khong_lo':
      case 'tho_ren_lua':
      case 'nguoi_da':
      case 'ho_ve_rung':
      case 'ky_si_rong':
      case 'linh_khien':
      case 'boss_elder_dragon':
        play('atk_cleave_titan', { vol: 0.92, rate: r * 0.97 });
        break;

      // 3. Đại Cung & Thần Tiễn Xé Gió
      case 'cung_bang':
      case 'ung_nhan':
      case 'tho_san_dem':
      case 'xa_thu_vu_tru':
      case 'nha_tham_hiem':
        play('atk_arrow_plasma', { vol: 0.90, rate: r });
        break;

      // 4. Hỏa Pháo / Song Súng / Tên Lửa Hạng Nặng
      case 'tay_sung':
      case 'sung_hai_tac':
      case 'phao_thu':
      case 'xa_thu_phao':
      case 'nghe_si_tu_than':
      case 'nguoi_may':
        play('atk_gun_cannon', { vol: 0.88, rate: heroId === 'phao_thu' || heroId === 'nghe_si_tu_than' ? r * 0.90 : r });
        break;

      // 5. Độc Vương / Nỏ Độc / Axit Hư Không
      case 'nam_doc':
      case 'chuot_doc':
      case 'boss_void_baron':
        play('atk_venom_fang', { vol: 0.90, rate: r });
        break;

      // 6. Pháp Sư Cổ Ngữ / Thần Long / Huyết Tộc / Thiên Âm
      default:
        play('atk_arcane_pulse', { vol: 0.88, rate: r });
        if (heroId === 'than_bai') play('card_riffle', { vol: 0.65, rate: 1.18, maxDur: 0.30 });
        else if (heroId === 'cam_ca' || heroId === 'tinh_tu' || heroId === 'thien_than') play('harp_strum', { vol: 0.46, rate: 1.22, maxDur: 0.42 });
        else if (heroId === 'cai_nguc') play('chain_rattle', { vol: 0.58, rate: 1.08, maxDur: 0.32 });
        break;
    }
  }

  // ================= 2. VA CHẠM ĐÁNH THƯỜNG THẦN HÓA ĐẦM LỰC =================
  function basicImpact(heroId) {
    const r = 0.95 + Math.random() * 0.10;
    switch (heroId) {
      case 'cung_bang':
      case 'dieu_thuyen':
      case 'phu_thuy_bang':
      case 'ho_ve_anh_sang':
      case 'than_sam':
      case 'trieu_van':
      case 'phap_su_co_ngu':
      case 'thoi_gian':
      case 'quang_cau':
      case 'rong_than':
        play('hit_frost_thunder', { vol: 0.88, rate: r });
        break;

      case 'lu_bo':
      case 'quy_kiem':
      case 'may_cat':
      case 'ba_vuong':
      case 'cong_ly':
      case 'ngo_khong':
      case 'quyen_vuong':
      case 'nguoi_da':
      case 'khi_khong_lo':
      case 'tho_ren_lua':
      case 'than_ca_sau':
      case 'chien_than':
      case 'hoang_tu':
      case 'thai_duong':
      case 'sung_hai_tac':
      case 'phao_thu':
      case 'xa_thu_phao':
      case 'nghe_si_tu_than':
      case 'boss_elder_dragon':
        play('hit_armor_crunch', { vol: 0.92, rate: r * 0.96 });
        break;

      case 'nam_doc':
      case 'chuot_doc':
      case 'boss_void_baron':
        play('hit_blade_rend', { vol: 0.84, rate: 1.06 });
        play('poison_boil', { vol: 0.65, rate: 1.20, maxDur: 0.42 });
        break;

      default:
        play('hit_blade_rend', { vol: 0.88, rate: r });
        break;
    }
  }

  // ================= 3. ĐẠI BÙNG NỔ TUYỆT KỸ THẦN HÓA HDR (LINH THÚ + SUB-BASS CHẤN ĐỘNG) =================
  function elementLayer(heroId) {
    const db = window.GAME_DATA;
    const hero = db && (db.HEROES.find((h) => h.id === heroId) || (db.WORLD_BOSSES || []).find((b) => b.id === heroId));
    const type = (hero && hero.skill && hero.skill.type) || '';
    if (type.includes('heal')) play('skill_heal', { vol: 0.78 });
    if (type.includes('shield')) play('skill_shield', { vol: 0.72, delay: type.includes('heal') ? 0.22 : 0 });
    if (type.includes('heal') || type === 'self_shield' || type === 'taunt_shield') return;
    const t = window.VFX && window.VFX.HERO_THEME && window.VFX.HERO_THEME[heroId];
    const elem = (t && t.elem) || 'dark';
    play('elem_' + elem, { vol: 0.72 });
  }

  function mythicUltLayer(vfx) {
    switch (vfx) {
      case 'tornado_slash':
      case 'alpha_strike':
      case 'thunder_bird':
      case 'dragon_spear':
      case 'chrono_rewind':
        play('ult_dragon_storm', { vol: 0.96, rate: 0.98 + Math.random() * 0.04 });
        break;

      case 'sky_sword':
      case 'solar_flare':
      case 'cataclysm_crater':
      case 'unstoppable_rock':
      case 'desert_storm':
      case 'trueshot_barrage':
      case 'sun_arrow_rain':
        play('ult_lion_heavensword', { vol: 0.96, rate: 0.98 + Math.random() * 0.04 });
        break;

      case 'ice_arrow':
      case 'blizzard_lotus':
      case 'frozen_tomb_spikes':
      case 'glacial_fissure_shield':
        play('ult_ice_phoenix', { vol: 0.96, rate: 0.98 + Math.random() * 0.04 });
        break;

      case 'mushroom_bomb':
      case 'venom_spray_bolts':
      case 'mega_rocket':
      case 'culling_barrage':
      case 'bullet_time_cone':
        play('ult_demon_supernova', { vol: 0.95, rate: 0.98 + Math.random() * 0.04 });
        break;

      case 'world_ender':
      case 'blood_moon':
      case 'crimson_plague':
      case 'death_mark_x':
      case 'death_lotus_daggers':
      case 'predator_leap':
      case 'guillotine_axe':
      case 'dark_spheres':
      case 'soul_prison_box':
      case 'rocket_grab':
      case 'silver_bolts':
        play('ult_blood_abyss', { vol: 0.96, rate: 0.98 + Math.random() * 0.04 });
        break;

      case 'halberd_conqueror':
      case 'monkey_cyclone':
      case 'flame_dragon_dive':
      case 'dragon_kick':
      case 'inferno_meteor':
      case 'rage_cleave':
      case 'charm_foxfire':
        play('ult_inferno_titan', { vol: 0.96, rate: 0.98 + Math.random() * 0.04 });
        break;

      case 'starlight_wish':
      case 'crescendo_wave':
      case 'divine_judgment_wings':
      case 'rainbow_laser':
      case 'destiny_cards':
        play('ult_celestial_sanctuary', { vol: 0.94, rate: 0.98 + Math.random() * 0.04 });
        break;

      default:
        play('ult_lion_heavensword', { vol: 0.92 });
        break;
    }
  }

  function skillImpact(heroId, vfx) {
    mythicUltLayer(vfx);
    elementLayer(heroId);
    switch (vfx) {
      // --- 1. GIÓ LỐC THẬT + LIÊN HOÀN CHÉM KIẾM THÉP THẬT ---
      case 'tornado_slash':
        play('wind_gale', { vol: 0.92, rate: 1.0 });
        play('wind_howl', { vol: 0.75, rate: 1.08, maxDur: 1.1 });
        play('sword_slash',  { vol: 0.85, rate: 1.00, delay: 0.00 });
        play('sword_slash2', { vol: 0.85, rate: 1.08, delay: 0.07 });
        play('sword_slash',  { vol: 0.85, rate: 1.16, delay: 0.14 });
        play('sword_clash',  { vol: 0.85, rate: 1.05, delay: 0.21 });
        play('sword_impale', { vol: 0.88, rate: 1.04, delay: 0.28 });
        break;

      case 'alpha_strike':
        play('sword_slash',  { vol: 0.88, rate: 1.05, delay: 0.00 });
        play('sword_slash2', { vol: 0.88, rate: 1.14, delay: 0.065 });
        play('sword_slash',  { vol: 0.88, rate: 1.22, delay: 0.13 });
        play('sword_clash',  { vol: 0.90, rate: 1.00, delay: 0.20 });
        break;

      // --- 2. XOAY GẬY NHƯ Ý / XOAY PHI ĐAO / XOAY ĐẠI ĐAO NGOÀI ĐỜI THẬT ---
      case 'monkey_cyclone':
        play('weapon_spin', { vol: 0.98, rate: 0.90 });
        play('wind_gale',   { vol: 0.82, rate: 0.96, delay: 0.02 });
        play('rock_smash',  { vol: 0.85, rate: 0.95, delay: 0.14 });
        play('gong_bell',   { vol: 0.65, rate: 1.12, delay: 0.14, maxDur: 0.95 });
        break;

      case 'death_lotus_daggers':
        play('weapon_spin', { vol: 0.92, rate: 1.15 });
        for (let i = 0; i < 6; i++) {
          const t = i * 0.055;
          play(i % 2 === 0 ? 'sword_slash' : 'sword_slash2', { vol: 0.78, rate: 1.22 + (i % 3) * 0.08, delay: t });
          play('arrow_hit', { vol: 0.74, rate: 1.15, delay: t + 0.02 });
        }
        break;

      case 'rage_cleave':
        play('weapon_spin',  { vol: 0.92, rate: 0.82 });
        play('sword_slash2', { vol: 0.90, rate: 0.85, delay: 0.04 });
        play('sword_impale', { vol: 0.92, rate: 0.92, delay: 0.12 });
        break;

      // --- 3. ĐẠI KIẾM / HỌA KÍCH / QUỶ KIẾM / CHIẾN RÌU CẮM PHẬP NGẬP ĐẤT ĐÁ THẬT ---
      case 'sky_sword':
        play('sword_impale', { vol: 1.00, rate: 0.96 });
        play('gong_bell',    { vol: 0.72, rate: 1.02, delay: 0.06 });
        break;

      case 'halberd_conqueror':
      case 'world_ender':
      case 'guillotine_axe':
        play('sword_impale', { vol: 1.00, rate: 0.88 });
        play('sword_clash',  { vol: 0.85, rate: 0.84, delay: 0.05 });
        if (vfx === 'halberd_conqueror') play('fire_roar', { vol: 0.72, delay: 0.06, maxDur: 1.0 });
        break;

      case 'death_mark_x':
      case 'predator_leap':
        play('sword_slash',  { vol: 0.90, rate: 1.12, delay: 0 });
        play('sword_slash2', { vol: 0.92, rate: 0.95, delay: 0.08 });
        play('sword_impale', { vol: 0.88, rate: 1.06, delay: 0.15 });
        break;

      // --- 4. BIỂN LỬA CHÁY RỰC THẬT & RỒNG LỬA KHÈ LỬA THẬT ---
      case 'flame_dragon_dive':
      case 'dragon_kick':
        play('fire_roar',   { vol: 0.98, rate: 0.96 });
        play('fire_ignite', { vol: 0.90, rate: 0.92, delay: 0.03 });
        play('explosion',   { vol: 0.78, rate: 0.95, delay: 0.06 });
        break;

      case 'inferno_meteor':
      case 'solar_flare':
        play('fire_roar',   { vol: 0.98, rate: 1.0 });
        if (vfx === 'solar_flare') {
          play('sword_impale', { vol: 0.88, rate: 0.96, delay: 0.02 });
        } else {
          play('explosion',  { vol: 0.88, rate: 0.94, delay: 0.02 });
          play('rock_smash', { vol: 0.75, delay: 0.08 });
        }
        break;

      // --- 5. BĂNG VỠ RĂNG RẮC & BÃO TUYẾT THẬT ---
      case 'ice_arrow':
      case 'blizzard_lotus':
      case 'frozen_tomb_spikes':
      case 'glacial_fissure_shield':
        play('ice_shatter', { vol: 0.96, rate: 1.0 });
        if (vfx === 'blizzard_lotus' || vfx === 'frozen_tomb_spikes') {
          play('ice_shatter', { vol: 0.85, rate: 0.86, delay: 0.16 });
          play('wind_howl',   { vol: 0.70, rate: 1.10, maxDur: 1.05 });
        } else if (vfx === 'ice_arrow') {
          play('arrow_hit',   { vol: 0.88, rate: 0.92 });
        } else {
          play('rock_smash',  { vol: 0.72, rate: 1.15, delay: 0.04 });
        }
        break;

      // --- 6. SẤM SÉT ĐÁNH ĐOÀNG & SẤM RỀN THẬT ---
      case 'thunder_bird':
      case 'dragon_spear':
        play('thunder_strike', { vol: 0.98, rate: 1.0 });
        if (vfx === 'dragon_spear') {
          play('sword_impale', { vol: 0.86, rate: 1.02, delay: 0.03 });
        }
        break;

      // --- 7. SÚNG BẮN LIÊN THANH, ĐẠI BÁC HẢI TẶC, TÊN LỬA & MƯA TÊN THẬT ---
      case 'culling_barrage':
        for (let i = 0; i < 6; i++) {
          play('gun_shot', { vol: 0.78, rate: 1.06 + (i % 3) * 0.06, delay: i * 0.058 });
        }
        break;

      case 'bullet_time_cone':
        for (let i = 0; i < 5; i++) {
          play(i === 0 || i === 4 ? 'cannon_blast' : 'gun_shot', {
            vol: 0.84,
            rate: 0.95 + (i % 2) * 0.08,
            delay: i * 0.068,
            maxDur: 0.75
          });
        }
        break;

      case 'mega_rocket':
        play('cannon_blast', { vol: 0.98, rate: 0.92 });
        play('explosion',    { vol: 0.96, rate: 0.96, delay: 0.05 });
        play('fire_roar',    { vol: 0.78, delay: 0.08, maxDur: 1.0 });
        break;

      case 'silver_bolts':
      case 'sun_arrow_rain':
        for (let i = 0; i < 5; i++) {
          const t = i * 0.062;
          play('arrow_shoot', { vol: 0.82, rate: 0.96 + i * 0.05, delay: t });
          play('arrow_hit',   { vol: 0.84, rate: 0.95 + (i % 2) * 0.08, delay: t + 0.045 });
        }
        break;

      // --- 8. NẤM ĐỘC & NỎ ĐỘC SÔI BỌT THẬT ---
      case 'venom_spray_bolts':
        for (let i = 0; i < 4; i++) {
          play('arrow_shoot', { vol: 0.80, rate: 1.15 + i * 0.04, delay: i * 0.055 });
          play('arrow_hit',   { vol: 0.76, rate: 1.1, delay: i * 0.055 + 0.04 });
        }
        play('poison_boil', { vol: 0.88, delay: 0.08 });
        break;

      case 'mushroom_bomb':
        play('explosion',   { vol: 0.78, rate: 1.12, maxDur: 0.65 });
        play('poison_boil', { vol: 0.95, delay: 0.03 });
        break;

      // --- 9. ĐỒNG HỒ TUA NGƯỢC THỜI GIAN & XÍCH SẮT THẬT ---
      case 'chrono_rewind':
        play('rewind_whoosh', { vol: 0.92, rate: 1.0 });
        play('gong_bell',     { vol: 0.82, rate: 1.08, delay: 0.16 });
        break;

      case 'rocket_grab':
      case 'soul_prison_box':
        play('chain_rattle', { vol: 0.95, rate: 0.92 });
        play('sword_clash',  { vol: 0.85, rate: 0.88, delay: 0.04 });
        if (vfx === 'rocket_grab') {
          play('thunder_strike', { vol: 0.78, rate: 1.15, delay: 0.06, maxDur: 0.95 });
        } else {
          play('gong_bell', { vol: 0.76, rate: 0.85, delay: 0.05 });
        }
        break;

      // --- 10. LÁ BÀI, LỬA HỒ LY, PHÁO ÁNH SÁNG, HUYẾT NGUYỆT ---
      case 'destiny_cards':
        for (let i = 0; i < 3; i++) {
          play('card_riffle', { vol: 0.82, rate: 1.15 + i * 0.1, delay: i * 0.085, maxDur: 0.32 });
          play('arrow_hit',   { vol: 0.78, rate: 1.12, delay: i * 0.085 + 0.05 });
        }
        play('magic_shimmer', { vol: 0.72, delay: 0.08 });
        break;

      case 'charm_foxfire':
        play('fire_ignite', { vol: 0.85, rate: 1.08, delay: 0 });
        play('fire_ignite', { vol: 0.85, rate: 1.16, delay: 0.09 });
        play('fire_roar',   { vol: 0.85, rate: 1.04, delay: 0.16, maxDur: 1.0 });
        break;

      case 'rainbow_laser':
      case 'trueshot_barrage':
        play('wind_gale',     { vol: 0.88, rate: 1.15 });
        play('explosion',     { vol: 0.82, rate: 1.05, delay: 0.02 });
        play('magic_shimmer', { vol: 0.88, rate: 1.02, delay: 0.02 });
        break;

      case 'dark_spheres':
        play('explosion',   { vol: 0.90, rate: 0.88 });
        play('fire_ignite', { vol: 0.82, rate: 0.82, delay: 0.04 });
        break;

      case 'blood_moon':
      case 'crimson_plague':
        if (vfx === 'blood_moon') {
          play('sword_slash2', { vol: 0.92, rate: 0.86 });
          play('wind_gale',    { vol: 0.82, rate: 0.94, delay: 0.02 });
        } else {
          play('poison_boil',  { vol: 0.88, rate: 0.86 });
          play('fire_ignite',  { vol: 0.75, rate: 0.84, delay: 0.04 });
        }
        break;

      // --- 11. ĐỊA CHẤN ĐÁ TẢNG & BÃO CÁT SA MẠC THẬT ---
      case 'cataclysm_crater':
      case 'unstoppable_rock':
      case 'desert_storm':
        if (vfx === 'desert_storm') {
          play('weapon_spin', { vol: 0.92, rate: 0.84 });
          play('wind_howl',   { vol: 0.85, rate: 0.92, maxDur: 1.15 });
        }
        play('rock_smash',   { vol: 0.98, rate: 0.92 });
        play('sword_impale', { vol: 0.90, rate: 0.88, delay: 0.03 });
        break;

      // --- 12. ĐÀN HẠC THẬT & THÁNH KIẾM HỘ MỆNH ---
      case 'starlight_wish':
      case 'crescendo_wave':
      case 'divine_judgment_wings':
        play('harp_strum', { vol: 0.92, rate: 1.0 });
        if (vfx === 'divine_judgment_wings') {
          play('sword_impale', { vol: 0.72, rate: 1.08, delay: 0.06 });
          play('gong_bell',    { vol: 0.65, rate: 1.15, delay: 0.08 });
        } else {
          play('magic_shimmer', { vol: 0.72, delay: 0.06 });
        }
        break;

      default:
        play('sword_impale', { vol: 0.92 });
    }
  }

  return {
    toggle() {
      muted = !muted;
      try { localStorage.setItem('zelda_arena_muted_v1', muted ? '1' : '0'); } catch (e) {}
      if (window.BGM) window.BGM.setMuted(muted);
      return !muted;
    },
    isOn() { return !muted; },

    click() { unifiedClick(); },
    tab() { unifiedClick('k_tab'); },

    equipWear() { play('k_equip', { vol: 0.85 }); play('sword_draw', { vol: 0.25, rate: 1.3, maxDur: 0.35 }); },
    equipRemove() { play('k_unequip', { vol: 0.8 }); },

    coinGain() { play('k_coins', { vol: 0.85, rate: 0.95 + Math.random() * 0.1 }); },
    coinBig() { play('k_coins_big', { vol: 0.9 }); },
    confirm() { play('k_confirm', { vol: 0.7 }); },
    error() { play('k_error', { vol: 0.6 }); },

    roll() { play('card_riffle', { vol: 0.75, maxDur: 0.8 }); },

    heroSignature,
    heroAttack,
    basicImpact,
    skillImpact,

    forgeHammer(success = true, nextLv = 1) {
      const pitchStep = Math.min(0.28, Math.max(0, (nextLv - 1) * 0.018));
      // Tiếng búa tạ giáng xuống đe sắt nung đỏ + cộng hưởng chuông kim loại
      play('sword_clash',      { vol: 0.96, rate: 0.88 + pitchStep });
      play('hit_armor_crunch', { vol: 0.84, rate: 0.94 + pitchStep * 0.5 });
      play('fire_ignite',      { vol: 0.78, rate: 1.05, delay: 0.04, maxDur: 0.9 });
      play('ui_forge',         { vol: 0.75, rate: 1.0 + pitchStep * 0.4, delay: 0.02, maxDur: 1.35 });

      const c = ensure();
      if (c) {
        const t0 = c.currentTime;
        // Sub-bass lực nện đe rèn đầm chắc
        const sub = c.createOscillator();
        const gSub = c.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(128, t0);
        sub.frequency.exponentialRampToValueAtTime(38, t0 + 0.16);
        gSub.gain.setValueAtTime(0.001, t0);
        gSub.gain.linearRampToValueAtTime(0.32, t0 + 0.006);
        gSub.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
        sub.connect(gSub);
        gSub.connect(dryBus || c.destination);
        sub.start(t0);
        sub.stop(t0 + 0.2);

        // Hồi âm chuông thép ngân vang trên đe
        const ringFreqs = success ? [1420 * (1 + pitchStep * 0.5), 2135 * (1 + pitchStep * 0.5)] : [620, 465];
        ringFreqs.forEach((freq, idx) => {
          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t0 + 0.01);
          if (!success) osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t0 + 0.28);
          g.gain.setValueAtTime(0.0001, t0 + 0.01);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, t0 + 0.018);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + (success ? 0.46 : 0.3));
          osc.connect(g);
          g.connect(dryBus || c.destination);
          osc.start(t0 + 0.01);
          osc.stop(t0 + 0.5);
        });
      }

      if (success) {
        play('magic_shimmer', { vol: 0.84, rate: 1.04 + pitchStep, delay: 0.16, maxDur: 1.1 });
        play('gong_bell',     { vol: 0.54, rate: 1.35 + pitchStep * 0.5, delay: 0.19, maxDur: 0.9 });
      } else {
        play('rock_smash',    { vol: 0.68, rate: 0.78, delay: 0.14, maxDur: 0.65 });
        play('wind_howl',     { vol: 0.52, rate: 1.28, delay: 0.16, maxDur: 0.6 });
      }
    },

    craftEquip(rarity = 2) {
      // Hai nhịp búa rèn dồn dập hợp kim + bùng lửa đúc thành Thần Khí lớn!
      play('sword_clash',      { vol: 0.86, rate: 0.94, delay: 0 });
      play('hit_armor_crunch', { vol: 0.72, rate: 0.98, delay: 0.01 });
      play('sword_clash',      { vol: 0.96, rate: 1.18, delay: 0.13 });
      play('fire_roar',        { vol: 0.76, rate: 1.12, delay: 0.20, maxDur: 0.85 });
      play('ui_forge',         { vol: 0.88, rate: 1.05, delay: 0.18, maxDur: 1.45 });
      play('magic_shimmer',    { vol: 0.88, rate: 1.06 + rarity * 0.03, delay: 0.30, maxDur: 1.2 });
      if (rarity >= 3) {
        play('ui_levelup',     { vol: 0.84, rate: 1.02, delay: 0.34 });
      }
    },

    summonerSpell(spellId) {
      if (spellId === 'ignite') {
        play('fire_roar', { vol: 0.92, maxDur: 1.0 });
        play('fire_ignite', { vol: 0.85, delay: 0.04 });
      } else if (spellId === 'heal') {
        play('harp_strum', { vol: 0.90, maxDur: 1.2 });
      } else if (spellId === 'barrier') {
        play('gong_bell', { vol: 0.82, rate: 1.18, maxDur: 0.95 });
        play('magic_shimmer', { vol: 0.78, delay: 0.04 });
      } else if (spellId === 'clarity') {
        play('magic_shimmer', { vol: 0.88, rate: 1.12 });
        play('thunder_strike', { vol: 0.55, rate: 1.35, maxDur: 0.7 });
      } else {
        play('chain_rattle', { vol: 0.90, rate: 0.92 });
        play('wind_howl', { vol: 0.65, rate: 0.88, maxDur: 0.85 });
      }
    },

    hit() {
      play('hit_blade_rend', { vol: 0.85 });
    },
    crit() {
      play('hit_crit_cataclysm', { vol: 0.96, rate: 0.98 + Math.random() * 0.05 });
    },
    skill() {
      play('magic_shimmer', { vol: 0.65, maxDur: 0.7 });
    },
    heal() {
      play('harp_strum', { vol: 0.78, maxDur: 1.1 });
    },

    enhanceForge(heroId, skillUp = false) {
      // Luồng linh lực hút thẻ nguyên liệu -> bùng nổ thăng cấp hào quang!
      play('rewind_whoosh', { vol: 0.80, rate: 1.22, maxDur: 0.7 });
      play('ui_evolve',     { vol: 0.78, rate: 1.16, delay: 0.08, maxDur: 1.25 });
      play('ui_levelup',    { vol: 0.92, rate: 1.02, delay: 0.16 });
      play('magic_shimmer', { vol: 0.82, rate: 1.10, delay: 0.18, maxDur: 1.05 });

      const c = ensure();
      if (c) {
        const t0 = c.currentTime;
        // Sóng tụ lực tăng tốc từ trầm lên cao lúc hấp thụ thẻ phôi
        const sweep = c.createOscillator();
        const gSw = c.createGain();
        sweep.type = 'sine';
        sweep.frequency.setValueAtTime(195, t0);
        sweep.frequency.exponentialRampToValueAtTime(780, t0 + 0.22);
        gSw.gain.setValueAtTime(0.001, t0);
        gSw.gain.linearRampToValueAtTime(0.16, t0 + 0.08);
        gSw.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
        sweep.connect(gSw);
        gSw.connect(dryBus || c.destination);
        sweep.start(t0);
        sweep.stop(t0 + 0.27);
      }

      if (skillUp) {
        play('harp_strum', { vol: 0.90, rate: 1.08, delay: 0.26, maxDur: 1.2 });
        play('gong_bell',  { vol: 0.58, rate: 1.32, delay: 0.28, maxDur: 0.95 });
      }
    },

    levelUp() {
      play('ui_levelup', { vol: 0.78 });
    },
    summon() {
      play('ui_summon',     { vol: 0.88 });
      play('magic_shimmer', { vol: 0.78, delay: 0.14, maxDur: 1.2 });
    },

    evolveAscend() {
      play('ui_evolve',     { vol: 0.92 });
      play('gong_bell',     { vol: 0.72, rate: 1.12, delay: 0.10, maxDur: 1.2 });
      play('magic_shimmer', { vol: 0.85, rate: 1.05, delay: 0.18, maxDur: 1.3 });
    },

    evolve() {
      play('ui_evolve', { vol: 0.88 });
    },

    win() {
      play('ui_victory', { vol: 0.88 });
    },

    lose() {
      play('ui_defeat', { vol: 0.88 });
    }
  };
})();

// NHẠC NỀN (Gemini sáng tác): sảnh chính & trận đấu, lặp vô hạn, chuyển bài mượt, tắt cùng nút loa
window.BGM = (() => {
  const TRACKS = { menu: 'music/bgm_menu.mp3?v=1', battle: 'music/bgm_battle.mp3?v=1' };
  const VOL = 0.32;
  const els = {};
  let want = null, cur = null, muted = false, unlocked = false;
  try { muted = localStorage.getItem('zelda_arena_muted_v1') === '1'; } catch (e) {}
  const el = (k) => {
    if (!els[k]) { const a = new Audio(TRACKS[k]); a.loop = true; a.preload = 'auto'; a.volume = 0; els[k] = a; }
    return els[k];
  };
  const fade = (a, to, ms, done) => {
    clearInterval(a._f);
    const from = a.volume, t0 = performance.now();
    a._f = setInterval(() => {
      const p = Math.min(1, (performance.now() - t0) / ms);
      a.volume = Math.max(0, Math.min(1, from + (to - from) * p));
      if (p >= 1) { clearInterval(a._f); if (done) done(); }
    }, 40);
  };
  function apply() {
    if (!unlocked || muted || document.hidden || !want) {
      Object.values(els).forEach((a) => fade(a, 0, 400, () => a.pause()));
      cur = null; return;
    }
    if (cur === want) return;
    if (cur && els[cur]) { const old = els[cur]; fade(old, 0, 700, () => old.pause()); }
    const a = el(want);
    cur = want;
    a.play().then(() => fade(a, VOL, 900)).catch(() => { cur = null; });
  }
  const unlock = () => { if (unlocked) return; unlocked = true; apply(); };
  window.addEventListener('pointerdown', unlock, { once: false, passive: true });
  window.addEventListener('keydown', unlock);
  document.addEventListener('visibilitychange', apply);
  return {
    play(k) { if (!TRACKS[k]) return; want = k; apply(); },
    setMuted(m) { muted = m; apply(); }
  };
})();
