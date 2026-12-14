// Zelda Arena – Painted Chibi 2D Game VFX Engine (44 Bộ Đồ Họa Chiêu Thức Chibi Vẽ Tay Sống Động • Đủ 44 Tuyệt Kỹ Riêng Biệt)
window.VFX = (() => {
  const SPRITE_NAMES = [
    'vfx_sky_sword', 'vfx_demon_blade', 'vfx_ruyi_staff', 'vfx_blood_axe',
    'vfx_blood_moon', 'vfx_chrono_clock', 'vfx_magic_prism', 'vfx_holy_wings',
    'vfx_ice_lotus', 'vfx_ice_arrow', 'vfx_wind_tornado', 'vfx_earth_crater',
    'vfx_fire_dragon', 'vfx_thunder_phoenix', 'vfx_fire_golem', 'vfx_shark_rocket',
    'vfx_poison_shroom', 'vfx_iron_fist', 'vfx_sun_bolt', 'vfx_explosion_burst',
    // 24 Sprite Tuyệt Kỹ Chuyên Biệt mới (đủ 44/44 loại chiêu thức!)
    'vfx_halberd_slash', 'vfx_rage_greatsword', 'vfx_dragon_kick', 'vfx_solar_sun',
    'vfx_pirate_bullets', 'vfx_ice_spikes', 'vfx_ice_shield', 'vfx_alpha_blade',
    'vfx_crimson_daggers', 'vfx_silver_dragon_spear', 'vfx_soul_chain', 'vfx_destiny_cards',
    'vfx_fox_heart', 'vfx_sun_arrow', 'vfx_light_bullets', 'vfx_silver_crossbow_bolt',
    'vfx_venom_fangs', 'vfx_crimson_bat_orb', 'vfx_void_orb', 'vfx_shadow_shuriken',
    'vfx_panther_claws', 'vfx_sand_spear', 'vfx_star_heal', 'vfx_music_harp_wave'
  ];

  const SPRITES = {};
  function preloadAllSprites() {
    SPRITE_NAMES.forEach(name => {
      if (SPRITES[name]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = `vfx/${name}.webp?v=32`;
      SPRITES[name] = img;
    });
  }
  if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', preloadAllSprites);
    } else {
      preloadAllSprites();
    }
  }

  function waitSprites(names, timeoutMs = 450) {
    preloadAllSprites();
    const pending = names
      .map(n => SPRITES[n])
      .filter(img => img && !img.complete);
    if (!pending.length) return Promise.resolve();
    return Promise.race([
      Promise.all(pending.map(img => new Promise(res => {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      }))),
      new Promise(res => setTimeout(res, timeoutMs))
    ]);
  }

  // Vẽ Sprite Tuyệt Kỹ Thần Hóa HDR 2 lớp: Lõi chi tiết sắc nét (source-over) + Hào quang Neon tự phát sáng (lighter HDR Bloom!)
  function drawSprite(ctx, name, x, y, w, h, rot = 0, alpha = 1, flipX = false) {
    const img = SPRITES[name];
    if (!img || !img.complete || !img.naturalWidth || alpha <= 0.01 || w <= 1 || h <= 1) return false;
    const clampedA = Math.max(0, Math.min(1, alpha));
    const sw = w * 1.15;
    const sh = h * 1.15;

    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (flipX) ctx.scale(-1, 1);

    // Lớp 1: Thân linh thú / thần binh / pháp trận rõ nét
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = clampedA;
    ctx.drawImage(img, -sw / 2, -sh / 2, sw, sh);

    // Lớp 2: Quầng sáng HDR Additive Bloom bùng cháy không viền trên nền tối
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clampedA * 0.56;
    const bw = sw * 1.08;
    const bh = sh * 1.08;
    ctx.drawImage(img, -bw / 2, -bh / 2, bw, bh);

    ctx.restore();
    return true;
  }

  function getWrap(side, slot) {
    return document.getElementById(`bunit-${side === 'enemy' ? 'e' : 'a'}-${slot}`);
  }

  function getCellCenter(stageEl, side, slot) {
    const cell = document.getElementById(`bcell-${side === 'enemy' ? 'e' : 'a'}-${slot}`);
    if (!cell || !stageEl) return { x: 165, y: side === 'enemy' ? 110 : 300, w: 84, h: 92 };
    const sr = stageEl.getBoundingClientRect();
    const cr = cell.getBoundingClientRect();
    return {
      x: cr.left - sr.left + cr.width / 2,
      y: cr.top - sr.top + cr.height / 2,
      w: cr.width,
      h: cr.height
    };
  }

  function ensureOverlay(stageEl) {
    let dim = stageEl.querySelector('.vfx-dim');
    if (!dim) {
      dim = document.createElement('div');
      dim.className = 'vfx-dim';
      stageEl.appendChild(dim);
    }
    let ov = stageEl.querySelector('.vfx-layer');
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'vfx-layer';
      stageEl.appendChild(ov);
    }
    return { ov, dim };
  }

  function flashCard(side, slot, extraClass = null, extraMs = 950) {
    const w = getWrap(side, slot);
    if (!w) return;
    w.classList.add('hit-flash');
    setTimeout(() => w.classList.remove('hit-flash'), 190);
    if (extraClass) {
      w.classList.add(extraClass);
      setTimeout(() => w.classList.remove(extraClass), extraMs);
    }
  }

  function shakeStage(stageEl, strong = false) {
    if (!stageEl) return;
    stageEl.classList.remove('vfx-shake', 'vfx-shake-hard');
    void stageEl.offsetWidth;
    stageEl.classList.add(strong ? 'vfx-shake-hard' : 'vfx-shake');
    setTimeout(() => stageEl.classList.remove('vfx-shake', 'vfx-shake-hard'), 420);
  }

  function makeCanvas(ov, W, H) {
    const cvs = document.createElement('canvas');
    cvs.width = Math.max(1, Math.floor(W * 2));
    cvs.height = Math.max(1, Math.floor(H * 2));
    cvs.style.width = W + 'px';
    cvs.style.height = H + 'px';
    cvs.className = 'vfx-canvas';
    ov.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    ctx.scale(2, 2);
    return { cvs, ctx };
  }

  // Bảng nguyên tố & Sprite đạn đánh thường riêng cho 60 vị tướng + 2 Boss
  const HERO_THEME = {
    phong_ba:       { c1: '#22d3ee', c2: '#ecfeff', elem: 'wind',      style: 'melee', proj: 'vfx_wind_tornado' },
    ba_vuong:       { c1: '#38bdf8', c2: '#e0f2fe', elem: 'wind',      style: 'melee', proj: 'vfx_rage_greatsword' },
    kiem_thanh:     { c1: '#34d399', c2: '#ecfdf5', elem: 'wind',      style: 'melee', proj: 'vfx_alpha_blade' },
    dao_khach:      { c1: '#f43f5e', c2: '#ffe4e6', elem: 'wind',      style: 'melee', proj: 'vfx_crimson_daggers' },

    hoa_vuong:      { c1: '#f97316', c2: '#fef08a', elem: 'fire',      style: 'proj',  proj: 'vfx_fire_golem' },
    ky_si_rong:     { c1: '#ea580c', c2: '#fde047', elem: 'fire',      style: 'melee', proj: 'vfx_fire_dragon' },
    thai_duong:     { c1: '#f97316', c2: '#fef08a', elem: 'fire',      style: 'melee', proj: 'vfx_solar_sun' },
    chien_than:     { c1: '#ef4444', c2: '#fde047', elem: 'fire',      style: 'melee', proj: 'vfx_solar_sun' },
    ngo_khong:      { c1: '#f59e0b', c2: '#fef08a', elem: 'fire',      style: 'melee', proj: 'vfx_ruyi_staff' },
    quyen_vuong:    { c1: '#f97316', c2: '#fef08a', elem: 'fire',      style: 'melee', proj: 'vfx_dragon_kick' },
    lu_bo:          { c1: '#dc2626', c2: '#fde047', elem: 'fire',      style: 'melee', proj: 'vfx_halberd_slash' },
    sung_hai_tac:   { c1: '#f97316', c2: '#fef08a', elem: 'fire',      style: 'proj',  proj: 'vfx_pirate_bullets' },
    phao_thu:       { c1: '#f97316', c2: '#38bdf8', elem: 'fire',      style: 'proj',  proj: 'vfx_shark_rocket' },
    ho_ly:          { c1: '#f472b6', c2: '#38bdf8', elem: 'fire',      style: 'proj',  proj: 'vfx_fox_heart' },

    cung_bang:      { c1: '#38bdf8', c2: '#f0f9ff', elem: 'ice',       style: 'proj',  proj: 'vfx_ice_arrow' },
    dieu_thuyen:    { c1: '#38bdf8', c2: '#ffffff', elem: 'ice',       style: 'proj',  proj: 'vfx_ice_lotus' },
    phu_thuy_bang:  { c1: '#06b6d4', c2: '#e0f2fe', elem: 'ice',       style: 'proj',  proj: 'vfx_ice_spikes' },
    ho_ve_anh_sang: { c1: '#38bdf8', c2: '#f0f9ff', elem: 'ice',       style: 'melee', proj: 'vfx_ice_shield' },

    than_sam:       { c1: '#facc15', c2: '#ffffff', elem: 'lightning', style: 'proj',  proj: 'vfx_thunder_phoenix' },
    trieu_van:      { c1: '#60a5fa', c2: '#ffffff', elem: 'lightning', style: 'melee', proj: 'vfx_silver_dragon_spear' },
    nguoi_may:      { c1: '#38bdf8', c2: '#fef08a', elem: 'lightning', style: 'melee', proj: 'vfx_iron_fist' },
    thoi_gian:      { c1: '#2dd4bf', c2: '#ccfbf1', elem: 'lightning', style: 'proj',  proj: 'vfx_chrono_clock' },

    cong_ly:        { c1: '#f59e0b', c2: '#fef9c3', elem: 'holy',      style: 'melee', proj: 'vfx_sky_sword' },
    quang_cau:      { c1: '#fde047', c2: '#f472b6', elem: 'holy',      style: 'proj',  proj: 'vfx_magic_prism' },
    xa_thu_vu_tru:  { c1: '#facc15', c2: '#ffffff', elem: 'holy',      style: 'proj',  proj: 'vfx_sun_arrow' },
    nha_tham_hiem:  { c1: '#facc15', c2: '#7dd3fc', elem: 'holy',      style: 'proj',  proj: 'vfx_sun_bolt' },
    tay_sung:       { c1: '#fef08a', c2: '#60a5fa', elem: 'holy',      style: 'proj',  proj: 'vfx_light_bullets' },
    thien_than:     { c1: '#facc15', c2: '#fffbeb', elem: 'holy',      style: 'proj',  proj: 'vfx_holy_wings' },
    tinh_tu:        { c1: '#fde047', c2: '#4ade80', elem: 'holy',      style: 'proj',  proj: 'vfx_star_heal' },
    cam_ca:         { c1: '#38bdf8', c2: '#fde047', elem: 'holy',      style: 'proj',  proj: 'vfx_music_harp_wave' },
    than_bai:       { c1: '#facc15', c2: '#ef4444', elem: 'holy',      style: 'proj',  proj: 'vfx_destiny_cards' },
    ung_nhan:       { c1: '#60a5fa', c2: '#f8fafc', elem: 'wind',      style: 'proj',  proj: 'vfx_sun_bolt' },

    hoang_tu:       { c1: '#eab308', c2: '#fef08a', elem: 'earth',     style: 'melee', proj: 'vfx_earth_crater' },
    nguoi_da:       { c1: '#f97316', c2: '#cbd5e1', elem: 'earth',     style: 'melee', proj: 'vfx_earth_crater' },
    than_ca_sau:    { c1: '#10b981', c2: '#fde68a', elem: 'earth',     style: 'melee', proj: 'vfx_sand_spear' },
    linh_khien:     { c1: '#94a3b8', c2: '#f8fafc', elem: 'earth',     style: 'melee', proj: 'vfx_ice_shield' },

    quy_kiem:       { c1: '#dc2626', c2: '#fecaca', elem: 'dark',      style: 'melee', proj: 'vfx_demon_blade' },
    nguyet_anh:     { c1: '#e11d48', c2: '#f5d0fe', elem: 'dark',      style: 'proj',  proj: 'vfx_blood_moon' },
    anh_vu:         { c1: '#e11d48', c2: '#fda4af', elem: 'dark',      style: 'melee', proj: 'vfx_shadow_shuriken' },
    may_cat:        { c1: '#dc2626', c2: '#fecaca', elem: 'dark',      style: 'melee', proj: 'vfx_blood_axe' },
    tho_san_dem:    { c1: '#e2e8f0', c2: '#f43f5e', elem: 'dark',      style: 'proj',  proj: 'vfx_silver_crossbow_bolt' },
    tho_san_moi:    { c1: '#ef4444', c2: '#f8fafc', elem: 'dark',      style: 'melee', proj: 'vfx_panther_claws' },
    nu_hoang_gai:   { c1: '#9333ea', c2: '#f5d0fe', elem: 'dark',      style: 'proj',  proj: 'vfx_void_orb' },
    huyet_vuong:    { c1: '#dc2626', c2: '#fca5a5', elem: 'dark',      style: 'proj',  proj: 'vfx_crimson_bat_orb' },
    cai_nguc:       { c1: '#10b981', c2: '#a7f3d0', elem: 'dark',      style: 'proj',  proj: 'vfx_soul_chain' },
    linh_phep:      { c1: '#a855f7', c2: '#f3e8ff', elem: 'dark',      style: 'proj',  proj: 'vfx_void_orb' },

    nam_doc:        { c1: '#4ade80', c2: '#c084fc', elem: 'poison',    style: 'proj',  proj: 'vfx_poison_shroom' },
    chuot_doc:      { c1: '#4ade80', c2: '#d9f99d', elem: 'poison',    style: 'proj',  proj: 'vfx_venom_fangs' },

    // 12 Vị Tướng Mới v1.2 + 2 Đại Boss Thế Giới
    song_kiem:          { c1: '#ef4444', c2: '#38bdf8', elem: 'wind',      style: 'melee', proj: 'vfx_alpha_blade' },
    rong_than:          { c1: '#60a5fa', c2: '#fde047', elem: 'holy',      style: 'proj',  proj: 'vfx_star_heal' },
    bong_ma:            { c1: '#dc2626', c2: '#f43f5e', elem: 'dark',      style: 'melee', proj: 'vfx_blood_moon' },
    hoang_de_cat:       { c1: '#eab308', c2: '#fef08a', elem: 'earth',     style: 'proj',  proj: 'vfx_sand_spear' },
    nghe_si_tu_than:    { c1: '#f43f5e', c2: '#fde047', elem: 'fire',      style: 'proj',  proj: 'vfx_sun_arrow' },
    vu_nu_kiem:         { c1: '#f472b6', c2: '#fef08a', elem: 'wind',      style: 'melee', proj: 'vfx_alpha_blade' },
    phap_su_co_ngu:     { c1: '#38bdf8', c2: '#c084fc', elem: 'lightning', style: 'proj',  proj: 'vfx_void_orb' },
    khi_khong_lo:       { c1: '#06b6d4', c2: '#cffafe', elem: 'ice',       style: 'melee', proj: 'vfx_ice_shield' },
    tinh_linh_gio:      { c1: '#34d399', c2: '#ecfdf5', elem: 'wind',      style: 'proj',  proj: 'vfx_music_harp_wave' },
    tho_ren_lua:        { c1: '#ea580c', c2: '#fde047', elem: 'fire',      style: 'melee', proj: 'vfx_fire_golem' },
    ho_ve_rung:         { c1: '#22c55e', c2: '#bbf7d0', elem: 'earth',     style: 'melee', proj: 'vfx_earth_crater' },
    xa_thu_phao:        { c1: '#f97316', c2: '#fef08a', elem: 'fire',      style: 'proj',  proj: 'vfx_pirate_bullets' },
    boss_elder_dragon:  { c1: '#f97316', c2: '#fde047', elem: 'fire',      style: 'proj',  proj: 'vfx_fire_dragon' },
    boss_void_baron:    { c1: '#a855f7', c2: '#4ade80', elem: 'poison',    style: 'proj',  proj: 'vfx_venom_fangs' }
  };

  // ================= HIỆU ỨNG PHỤ TRỢ ĐI KÈM SPRITE CHIBI (TIA LỬA, BÔNG TUYẾT, SÉT, KIẾM KHÍ CONG) =================
  function drawScreenFlash(ctx, W, H, rgbStr, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${rgbStr}, ${Math.min(0.55, alpha)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawShockwave(ctx, x, y, r, lineW, color, alpha, scaleY = 0.54) {
    if (alpha <= 0.01 || r <= 1) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y);
    ctx.scale(1, scaleY);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, lineW);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Lưỡi Kiếm Khí Bán Nguyệt Uốn Cong Mềm Mại (Không bao giờ dùng vạch thẳng thô!)
  function drawWindCrescent(ctx, x, y, radius, angle, thickness, c1, c2, alpha = 1) {
    if (alpha <= 0.01 || radius <= 2) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0, radius, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.arc(-thickness * 0.85, 0, Math.max(4, radius - thickness * 0.55), Math.PI * 0.41, -Math.PI * 0.41, true);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.97, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.arc(-thickness * 0.42, 0, Math.max(4, radius * 0.97 - thickness * 0.24), Math.PI * 0.33, -Math.PI * 0.33, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Dải lụa gió uốn chữ S bay quanh Vòi Rồng Chibi
  function drawTempestGale(ctx, W, H, cy, spanH, p, c1 = '#22d3ee', c2 = '#ecfeff') {
    const alpha = Math.sin(p * Math.PI);
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 20; i++) {
      const laneY = cy - spanH * 0.55 + (i / 19) * spanH * 1.1;
      const prog = ((p * 2.3 + (i * 0.14)) % 1);
      const sx = -70 + prog * (W + 160);
      const len = 70 + (i % 4) * 26;
      const amp = (i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 4);
      const grad = ctx.createLinearGradient(sx - len, laneY, sx + 16, laneY);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.6, c1);
      grad.addColorStop(1, c2);
      ctx.strokeStyle = grad;
      ctx.globalAlpha = alpha * 0.62;
      ctx.lineWidth = 2.2 + (i % 2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - len, laneY);
      ctx.bezierCurveTo(sx - len * 0.6, laneY - amp, sx - len * 0.25, laneY + amp, sx + 16, laneY - amp * 0.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Bông tuyết pha lê 6 nhánh & viền băng sương giá
  function drawFrostScreenRim(ctx, W, H, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, Math.min(0.82, alpha));
    const g = ctx.createRadialGradient(W / 2, H * 0.36, W * 0.24, W / 2, H * 0.45, W * 0.85);
    g.addColorStop(0, 'rgba(56, 189, 248, 0)');
    g.addColorStop(0.7, 'rgba(56, 189, 248, 0.18)');
    g.addColorStop(1, 'rgba(224, 242, 254, 0.62)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawSnowflake(ctx, x, y, r, rot, alpha = 1) {
    if (alpha <= 0.01 || r <= 1.5) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.strokeStyle = '#f0f9ff';
    ctx.lineWidth = Math.max(1.2, r * 0.17);
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.58); ctx.lineTo(-r * 0.26, -r * 0.78);
      ctx.moveTo(0, -r * 0.58); ctx.lineTo(r * 0.26, -r * 0.78);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLightningBolt(ctx, x1, y1, x2, y2, jitter = 24, glowCol = '#facc15', width = 4.5, alpha = 1) {
    if (alpha <= 0.02) return;
    const segs = 8;
    const pts = [{ x: x1, y: y1 }];
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter * 2,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter * 0.8
      });
    }
    pts.push({ x: x2, y: y2 });

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = glowCol;
    ctx.lineWidth = width * 2.2;
    ctx.beginPath();
    pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, width * 0.75);
    ctx.stroke();
    ctx.restore();
  }

  // Dòng suối năng lượng xoắn ốc kết nối từ Pháo Lăng Kính Chibi tới mục tiêu (thay hoàn toàn cho thanh chữ nhật thô!)
  function drawArcaneSpiralStream(ctx, x1, y1, x2, y2, time, progress, alpha) {
    if (alpha <= 0.01) return;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const dist = Math.hypot(x2 - x1, y2 - y1) * 1.35;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x1, y1);
    ctx.rotate(ang);
    ctx.globalAlpha = alpha;

    const colors = ['#f472b6', '#fde047', '#38bdf8', '#ffffff'];
    colors.forEach((col, cIdx) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = cIdx === 3 ? 6 : 11 - cIdx * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = t * dist * Math.min(1, progress * 1.8);
        const wave = Math.sin(t * 14 - time * 26 + cIdx * 1.6) * (18 * Math.sin(t * Math.PI));
        if (i === 0) ctx.moveTo(px, wave);
        else ctx.lineTo(px, wave);
      }
      ctx.stroke();
    });
    ctx.restore();
  }

  // ================= 1. ĐÁNH THƯỜNG BẰNG SPRITE CHIBI VẼ TAY =================
  async function playBasicAttack(actor, target, speed = 2) {
    const stageEl = document.querySelector('.arena-stage');
    if (!stageEl || !target) return;
    const theme = HERO_THEME[actor.hero.id] || { c1: '#38bdf8', c2: '#ffffff', elem: 'holy', style: 'proj', proj: 'vfx_sun_bolt' };
    await waitSprites([theme.proj, 'vfx_explosion_burst'], 250);

    return new Promise((resolve) => {
      const { ov } = ensureOverlay(stageEl);
      const sr = stageEl.getBoundingClientRect();
      const W = sr.width || 350, H = sr.height || 450;
      const from = getCellCenter(stageEl, actor.side, actor.slot);
      const to = getCellCenter(stageEl, target.side, target.slot);
      const actorWrap = getWrap(actor.side, actor.slot);
      const isMelee = theme.style === 'melee';

      const { cvs, ctx } = makeCanvas(ov, W, H);
      const dur = speed >= 2 ? 255 : 520;
      const t0 = performance.now();
      let hitTriggered = false;

      const sparks = Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 30 + Math.random() * 58;
        return { vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 2.2 + Math.random() * 3 };
      });

      if (actorWrap) actorWrap.style.zIndex = '44';

      const statusCls = theme.elem === 'fire'      ? 'burning-fire'
                      : theme.elem === 'ice'       ? 'frozen-ice'
                      : theme.elem === 'wind'      ? 'tempest-wind'
                      : theme.elem === 'lightning' ? 'electro-shock'
                      : theme.elem === 'poison'    ? 'poison-cloud' : null;

      function step(now) {
        const p = Math.min(1, (now - t0) / dur);
        const time = (now - t0) / 1000;
        ctx.clearRect(0, 0, W, H);

        if (isMelee) {
          const lunge = p < 0.5 ? (p / 0.5) : (1 - (p - 0.5) / 0.5);
          const ease = lunge * (2 - lunge);
          const dx = (to.x - from.x) * 0.78 * ease;
          const dy = (to.y - from.y) * 0.78 * ease;
          if (actorWrap) {
            const tilt = (to.x - from.x) * 0.09 * ease;
            actorWrap.style.transform = `translate(${dx}px, ${dy}px) scale(${1 + 0.22 * ease}) rotate(${tilt}deg)`;
          }

          if (p >= 0.44) {
            if (!hitTriggered) {
              hitTriggered = true;
              flashCard(target.side, target.slot, statusCls, 520);
              shakeStage(stageEl, false);
              if (window.SFX && window.SFX.basicImpact) window.SFX.basicImpact(actor.hero.id);
            }
            const sp = (p - 0.44) / 0.56;
            drawWindCrescent(ctx, to.x, to.y, 70, -0.6, 22, theme.c1, theme.c2, 1 - sp);
            if (theme.elem === 'fire') {
              drawSprite(ctx, 'vfx_explosion_burst', to.x, to.y, 78 + sp * 28, 78 + sp * 28, sp * 0.4, 1 - sp);
            } else if (theme.elem === 'ice') {
              drawSprite(ctx, 'vfx_ice_lotus', to.x, to.y + 6, 74 + sp * 20, 74 + sp * 20, 0, 1 - sp);
            } else if (theme.elem === 'lightning') {
              drawLightningBolt(ctx, to.x - 32, to.y - 42, to.x + 30, to.y + 34, 15, theme.c1, 4, 1 - sp);
            }
          }
        } else {
          if (actorWrap) {
            const recoil = p < 0.35 ? (p / 0.35) : Math.max(0, 1 - (p - 0.35) / 0.45);
            const dir = actor.side === 'ally' ? 7 : -7;
            actorWrap.style.transform = `translateY(${dir * recoil}px) scale(${1 + 0.12 * recoil})`;
          }

          const fly = Math.min(1, p / 0.54);
          const px = from.x + (to.x - from.x) * fly;
          const py = from.y + (to.y - from.y) * fly;
          const ang = Math.atan2(to.y - from.y, to.x - from.x);

          if (p < 0.56) {
            const isDirectional = theme.proj === 'vfx_ice_arrow' || theme.proj === 'vfx_sun_bolt' || theme.proj === 'vfx_shark_rocket' || theme.proj === 'vfx_iron_fist';
            const rot = isDirectional ? ang : time * 10;
            const sz = isDirectional ? 64 : 52;
            drawSprite(ctx, theme.proj, px, py, sz, sz, rot, 1);
          }

          if (p >= 0.52 && !hitTriggered) {
            hitTriggered = true;
            flashCard(target.side, target.slot, statusCls, 520);
            if (window.SFX && window.SFX.basicImpact) window.SFX.basicImpact(actor.hero.id);
          }

          if (hitTriggered) {
            const ep = Math.min(1, (p - 0.50) / 0.50);
            if (theme.elem === 'fire') {
              drawSprite(ctx, 'vfx_explosion_burst', to.x, to.y, 68 + ep * 36, 68 + ep * 36, 0, 1 - ep);
            } else if (theme.elem === 'ice') {
              drawSprite(ctx, 'vfx_ice_lotus', to.x, to.y, 66 + ep * 26, 66 + ep * 26, 0, 1 - ep);
            }
          }
        }

        if (hitTriggered) {
          const ep = Math.min(1, (p - 0.45) / 0.55);
          drawShockwave(ctx, to.x, to.y, 12 + ep * 52, 4.5 * (1 - ep), theme.c1, 1 - ep, 0.85);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          sparks.forEach((s, idx) => {
            ctx.fillStyle = idx % 2 === 0 ? theme.c2 : theme.c1;
            ctx.globalAlpha = 1 - ep;
            ctx.beginPath();
            ctx.arc(to.x + s.vx * ep, to.y + s.vy * ep, s.r * (1 - ep * 0.6), 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }

        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          if (actorWrap) {
            actorWrap.style.transform = '';
            actorWrap.style.zIndex = '';
          }
          cvs.remove();
          resolve();
        }
      }

      requestAnimationFrame(step);
    });
  }

  // ================= 2. BANNER CUT-IN NHÂN VẬT CHIBI TÁCH NỀN 3D TRÀN VIỀN (TỰ NHẬN SKIN!) =================
  function showCutIn(ov, actor, speed = 1) {
    const artKey = actor.artId || (window.ACTIVE_SKINS && window.ACTIVE_SKINS[actor.hero.id]) || actor.hero.id;
    const banner = document.createElement('div');
    banner.className = `skill-cutin ${actor.side}`;
    banner.innerHTML = `
      <img src="heroes_cut/${artKey}.webp?v=32" onerror="this.src='heroes/${artKey}.webp?v=32'" class="cutin-chibi-pop" alt="">
      <div class="cutin-txt">
        <div class="cutin-hero">${actor.hero.name} • TUYỆT KỸ</div>
        <div class="cutin-skill">${actor.hero.skill.name.toUpperCase()}!</div>
      </div>
    `;
    ov.appendChild(banner);
    setTimeout(() => banner.remove(), speed >= 2 ? 520 : 940);
  }

  // ================= 3. 44 TUYỆT KỸ BẰNG ĐỒ HỌA SPRITE CHIBI VẼ TAY NHƯ GAME THẬT =================
  async function playSkill(actor, targetUnits, speed = 2) {
    const stageEl = document.querySelector('.arena-stage');
    if (!stageEl) return;
    await waitSprites(SPRITE_NAMES, 380);

    return new Promise((resolve) => {
      const { ov, dim } = ensureOverlay(stageEl);
      const sr = stageEl.getBoundingClientRect();
      const W = sr.width || 350, H = sr.height || 460;

      const from = getCellCenter(stageEl, actor.side, actor.slot);
      const validTargets = targetUnits && targetUnits.length ? targetUnits : [actor];
      const pts = validTargets.map(u => Object.assign({ unit: u }, getCellCenter(stageEl, u.side, u.slot)));
      const mainTo = pts[0] || { x: W / 2, y: actor.side === 'ally' ? H * 0.28 : H * 0.74 };

      const avgX = pts.reduce((s, x) => s + x.x, 0) / pts.length;
      const avgY = pts.reduce((s, x) => s + x.y, 0) / pts.length;

      const isTargetEnemySide = (validTargets[0]?.side || 'enemy') === 'enemy';
      const zoneCX = W / 2;
      const zoneCY = pts.length >= 2 ? avgY : (isTargetEnemySide ? H * 0.30 : H * 0.74);
      const zoneH  = H * 0.48;

      const actorWrap = getWrap(actor.side, actor.slot);
      dim.classList.add('on');
      if (actorWrap) actorWrap.classList.add('casting-ult');
      showCutIn(ov, actor, speed);

      const { cvs, ctx } = makeCanvas(ov, W, H);
      const dur = speed >= 2 ? 740 : 1480;
      const vfx = actor.hero.skill.vfx || 'sky_sword';
      const heroId = actor.hero.id;
      const theme = HERO_THEME[heroId] || { c1: '#f59e0b', c2: '#fef08a', elem: 'holy' };
      const tStart = performance.now();
      let impactDone = false;

      const particles = Array.from({ length: 56 }, (_, i) => {
        const a = (i / 56) * Math.PI * 2 + Math.random() * 0.25;
        const spd = 50 + Math.random() * 135;
        return {
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          sz: 2.5 + Math.random() * 4.2,
          nx: Math.random(),
          seed: Math.random()
        };
      });

      const flashRGB = theme.elem === 'fire'      ? '249, 115, 22'
                     : theme.elem === 'ice'       ? '125, 211, 252'
                     : theme.elem === 'wind'      ? '52, 211, 153'
                     : theme.elem === 'lightning' ? '254, 240, 138'
                     : theme.elem === 'dark'      ? '225, 29, 72'
                     : theme.elem === 'poison'    ? '74, 222, 128'
                     : '253, 224, 71';

      const cardStatus = theme.elem === 'fire'      ? 'burning-fire'
                       : theme.elem === 'ice'       ? 'frozen-ice'
                       : theme.elem === 'wind'      ? 'tempest-wind'
                       : theme.elem === 'lightning' ? 'electro-shock'
                       : theme.elem === 'poison'    ? 'poison-cloud' : null;

      function cleanup() {
        dim.classList.remove('on');
        if (actorWrap) {
          actorWrap.classList.remove('casting-ult');
          actorWrap.style.transform = '';
          actorWrap.style.opacity = '';
        }
        validTargets.forEach(u => {
          const tw = getWrap(u.side, u.slot);
          if (tw) {
            tw.classList.remove('knocked-air');
            tw.style.transform = '';
          }
        });
        cvs.remove();
        resolve();
      }

      function frame(now) {
        const p = Math.min(1, (now - tStart) / dur);
        const time = (now - tStart) / 1000;
        ctx.clearRect(0, 0, W, H);

        if (p >= 0.45 && !impactDone) {
          impactDone = true;
          if (window.SFX && window.SFX.skillImpact) window.SFX.skillImpact(heroId, vfx);
          const isSupportSkill = vfx === 'starlight_wish' || vfx === 'crescendo_wave' || vfx === 'divine_judgment_wings' || vfx === 'glacial_fissure_shield';
          if (!isSupportSkill) {
            shakeStage(stageEl, true);
            validTargets.forEach(u => flashCard(u.side, u.slot, cardStatus, 980));
          }
        }

        if (p >= 0.44 && p <= 0.58) {
          const fp = 1 - Math.abs((p - 0.50) / 0.08);
          drawScreenFlash(ctx, W, H, flashRGB, Math.max(0, fp * 0.36));
        }

        switch (vfx) {
          // =========================================================================
          // 1. NHÓM ĐẠI KIẾM THÁNH, QUỶ KIẾM, GẬY NHƯ Ý & CHIẾN RÌU CHIBI VẼ TAY
          // =========================================================================

          // ĐẠI TƯỚNG CÔNG LÝ: Đại Kiếm Hoàng Kim Có Cánh (vfx_sky_sword) giáng từ trời cắm thẳng vào Hố Địa Chấn (vfx_earth_crater)!
          case 'sky_sword': {
            if (actorWrap) {
              const jump = Math.sin(Math.min(1, p * 1.8) * Math.PI);
              actorWrap.style.transform = `translateY(${-26 * jump}px) scale(${1 + 0.28 * jump})`;
            }
            const drop = Math.min(1, p / 0.44);
            const easeIn = drop * drop * drop;
            if (p >= 0.42) {
              const ep = (p - 0.42) / 0.58;
              drawSprite(ctx, 'vfx_earth_crater', mainTo.x, mainTo.y + 22, 235, 165, 0, Math.min(1, (1 - ep) * 1.4));
              drawShockwave(ctx, mainTo.x, mainTo.y + 16, 25 + ep * 195, 12 * (1 - ep), '#fef08a', 1 - ep, 0.52);
            }
            const swordY = -165 + (mainTo.y + 135) * easeIn;
            const fadeOut = 1 - Math.max(0, (p - 0.78) / 0.22);
            drawSprite(ctx, 'vfx_sky_sword', mainTo.x, swordY, 225, 255, 0, fadeOut);
            if (p >= 0.44 && p < 0.78) {
              const bp = (p - 0.44) / 0.34;
              drawSprite(ctx, 'vfx_explosion_burst', mainTo.x, mainTo.y + 18, 130 + bp * 65, 130 + bp * 65, 0, 1 - bp);
            }
            break;
          }

          // QUỶ KIẾM HẮC ÁM & CHIẾN THẦN VÔ SONG: Đại Quỷ Kiếm Cánh Dơi Dung Nham (vfx_demon_blade) & Chiến Rìu Đỏ (vfx_blood_axe) Nổ Toàn Sân!
          case 'world_ender':
          case 'halberd_conqueror': {
            if (actorWrap && p < 0.88) {
              const lp = Math.sin((p / 0.88) * Math.PI);
              actorWrap.style.transform = `translate(${(zoneCX - from.x) * 0.76 * lp}px, ${(zoneCY - from.y) * 0.76 * lp - 18 * lp}px) scale(${1 + 0.34 * lp})`;
            }
            const drop = Math.min(1, p / 0.44);
            if (p >= 0.40) {
              const ep = (p - 0.40) / 0.60;
              drawSprite(ctx, 'vfx_earth_crater', zoneCX, zoneCY + 16, W * 0.96, 210, 0, Math.min(1, (1 - ep) * 1.35));
              // Mây lửa nổ Chibi bùng lên trên TỪNG thẻ địch ở cả 2 hàng!
              pts.forEach((pt, idx) => {
                const lp = Math.min(1, Math.max(0, (ep * 1.35) - (idx % 3) * 0.1));
                if (lp > 0 && lp < 1) {
                  drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 92 + lp * 48, 92 + lp * 48, idx * 0.6, 1 - lp);
                }
              });
              drawShockwave(ctx, zoneCX, zoneCY, 30 + ep * W * 0.72, 14 * (1 - ep), '#ef4444', 1 - ep, 0.58);
            }
            const fade = 1 - Math.max(0, (p - 0.80) / 0.20);
            if (vfx === 'world_ender') {
              const sy = -150 + (zoneCY + 132) * (drop * drop);
              drawSprite(ctx, 'vfx_demon_blade', zoneCX, sy, 295, 295, 0, fade);
            } else {
              // CHIẾN THẦN LỮ BỐ: Phương Thiên Họa Kích Rồng Lửa (vfx_halberd_slash) Quét Càn Toàn Sân!
              drawWindCrescent(ctx, zoneCX, zoneCY, W * 0.46, p * Math.PI * 3.8, 36, '#dc2626', '#fde047', Math.sin(p * Math.PI));
              drawSprite(ctx, 'vfx_halberd_slash', zoneCX, zoneCY, 280, 280, p * Math.PI * 3.2, fade);
            }
            break;
          }

          // TỀ THIÊN ĐẠI THÁNH: Gậy Như Ý Đầu Rồng Vàng (vfx_ruyi_staff) Phóng Khổng Lồ Xoay 360° Cuốn Lốc Toàn Bộ Sân Địch!
          case 'monkey_cyclone': {
            if (actorWrap && p < 0.88) {
              const lp = Math.sin((p / 0.88) * Math.PI);
              actorWrap.style.transform = `translate(${(zoneCX - from.x) * 0.78 * lp}px, ${(zoneCY - from.y) * 0.78 * lp}px) scale(${1 + 0.26 * lp})`;
            }
            if (p > 0.25 && p < 0.88) {
              validTargets.forEach(u => { const tw = getWrap(u.side, u.slot); if (tw) tw.classList.add('knocked-air'); });
            }
            drawTempestGale(ctx, W, H, zoneCY, zoneH, p, '#facc15', '#fed7aa');
            for (let k = 0; k < 2; k++) {
              drawWindCrescent(ctx, zoneCX, zoneCY, W * 0.45, time * 16 + k * Math.PI, 32, '#f97316', '#fef08a', Math.sin(p * Math.PI));
            }
            const grow = Math.min(1, p * 2.5) * (1 - Math.max(0, (p - 0.82) / 0.18));
            const staffW = W * 0.94 * (0.55 + 0.45 * grow);
            drawSprite(ctx, 'vfx_ruyi_staff', zoneCX, zoneCY, staffW, staffW * 0.65, p * Math.PI * 7.5, Math.min(1, grow * 1.4));
            if (p >= 0.45) {
              const ep = (p - 0.45) / 0.55;
              pts.forEach((pt, i) => {
                if (i % 2 === 0) drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 88 + ep * 42, 88 + ep * 42, i, 1 - ep);
              });
            }
            break;
          }

          // ĐAO PHỦ HUYẾT PHỦ & CHIẾN VƯƠNG BẤT TỬ: Chiến Rìu Đỏ Khổng Lồ (vfx_blood_axe) Bổ Chéo Chẻ Đôi Bàn Cờ!
          case 'guillotine_axe':
          case 'rage_cleave': {
            const tx = vfx === 'rage_cleave' ? avgX : mainTo.x;
            const ty = vfx === 'rage_cleave' ? avgY : mainTo.y;
            if (actorWrap) {
              const jump = p < 0.45 ? Math.sin((p / 0.45) * Math.PI * 0.5) : Math.max(0, 1 - (p - 0.45) / 0.45);
              actorWrap.style.transform = `translate(${(tx - from.x) * 0.72 * jump}px, ${(ty - from.y) * 0.72 * jump - jump * 75}px) scale(${1 + 0.3 * jump})`;
            }
            if (p >= 0.42) {
              const ep = (p - 0.42) / 0.58;
              drawSprite(ctx, 'vfx_earth_crater', tx, ty + 20, 210, 145, 0, 1 - ep);
              pts.forEach(pt => drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 95 + ep * 50, 95 + ep * 50, 0, 1 - ep));
            }
            const swing = vfx === 'rage_cleave' ? Math.sin(p * Math.PI) * 0.18 : (-1.2 + Math.min(1, p / 0.45) * 1.5);
            const ay = vfx === 'rage_cleave' ? ty - 70 * (1 - Math.min(1, p / 0.42)) : ty - 90 * (1 - Math.min(1, p / 0.45));
            drawSprite(ctx, vfx === 'rage_cleave' ? 'vfx_rage_greatsword' : 'vfx_blood_axe', tx, ay, 235, 235, swing, 1 - Math.max(0, (p - 0.8) * 5));
            break;
          }

          // =========================================================================
          // 2. NHÓM RỒNG LỬA CHIBI, NỘ LONG CƯỚC, MẶT TRỜI THÁI DƯƠNG, TÊN LỬA CÁ MẬP & BÃO ĐẠN HẢI TẶC
          // =========================================================================

          // LONG NỮ HỎA DIỆM (vfx_fire_dragon) & THẦN QUYỀN HỘ PHÁP (vfx_dragon_kick):
          case 'flame_dragon_dive':
          case 'dragon_kick': {
            const targetX = vfx === 'flame_dragon_dive' ? zoneCX : avgX;
            const targetY = vfx === 'flame_dragon_dive' ? mainTo.y : avgY;
            const fly = Math.min(1, p / 0.56);
            const dx = from.x + (targetX - from.x) * fly;
            const dy = from.y + (targetY - from.y) * fly;

            if (actorWrap && vfx === 'dragon_kick' && p < 0.75) {
              const rush = Math.sin((p / 0.75) * Math.PI);
              actorWrap.style.transform = `translate(${(mainTo.x - from.x) * 0.78 * rush}px, ${(mainTo.y - from.y) * 0.78 * rush}px) scale(${1 + 0.3 * rush})`;
            }

            if (p >= 0.36) {
              const ep = (p - 0.36) / 0.64;
              drawSprite(ctx, 'vfx_earth_crater', targetX, targetY + 18, vfx === 'flame_dragon_dive' ? W * 0.94 : 195, 160, 0, Math.min(1, (1 - ep) * 1.3));
              pts.forEach((pt, i) => {
                const lp = Math.min(1, Math.max(0, ep * 1.4 - i * 0.08));
                if (lp > 0) drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 98 + lp * 46, 98 + lp * 46, i * 0.5, 1 - lp);
              });
            }
            const dragSz = vfx === 'flame_dragon_dive' ? 250 : 235;
            const fade = 1 - Math.max(0, (p - 0.78) / 0.22);
            if (vfx === 'dragon_kick') {
              const ang = Math.atan2(targetY - from.y, targetX - from.x);
              drawSprite(ctx, 'vfx_dragon_kick', dx, dy - 6, dragSz, dragSz, ang, fade);
            } else {
              drawSprite(ctx, 'vfx_fire_dragon', dx, dy - 10, dragSz, dragSz, 0, fade, dx > W * 0.52);
            }
            break;
          }

          // TIỂU YÊU HỎA NGỤC / LONG VƯƠNG (vfx_fire_golem) & NỮ THẦN THÁI DƯƠNG / CHIẾN BINH (vfx_solar_sun):
          case 'inferno_meteor':
          case 'solar_flare': {
            if (heroId === 'chien_than' && actorWrap && p < 0.78) {
              const up = p < 0.42 ? (p / 0.42) : (1 - (p - 0.42) / 0.36);
              actorWrap.style.transform = `translate(${(zoneCX - from.x) * 0.7 * up}px, ${-220 * up}px) scale(${1 + 0.3 * up})`;
            }
            const mainSpr = vfx === 'solar_flare' ? 'vfx_solar_sun' : (heroId === 'rong_than' ? 'vfx_star_heal' : 'vfx_fire_golem');
            if (p < 0.48) {
              const fp = p / 0.48;
              const mx = vfx === 'solar_flare' ? zoneCX : zoneCX + 120 * (1 - fp);
              const my = avgY - 220 * (1 - fp);
              drawSprite(ctx, mainSpr, mx, my, 200 + fp * 40, 200 + fp * 40, vfx === 'solar_flare' ? p * 3 : 0, 1);
            } else {
              const ep = (p - 0.48) / 0.52;
              drawSprite(ctx, 'vfx_earth_crater', zoneCX, avgY + 18, W * 0.94, 185, 0, Math.min(1, (1 - ep) * 1.4));
              pts.forEach((pt, idx) => {
                drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 110 + ep * 58, 110 + ep * 58, idx * 0.7, 1 - ep);
              });
              drawSprite(ctx, mainSpr, zoneCX, avgY - 6, 210 * (1 + (vfx === 'solar_flare' ? ep * 0.25 : -ep * 0.4)), 210 * (1 + (vfx === 'solar_flare' ? ep * 0.25 : -ep * 0.4)), vfx === 'solar_flare' ? p * 4 : 0, 1 - ep * 1.15);
              drawShockwave(ctx, zoneCX, avgY, 28 + ep * W * 0.7, 14 * (1 - ep), '#fde047', 1 - ep, 0.55);
            }
            break;
          }

          // PHÁO THỦ TÊN LỬA & NỮ HOÀNG HẢI TẶC: Đầu Đạn Cá Mập Cười Nhe Răng (vfx_shark_rocket) -> Đám Mây Lửa Nổ Chibi (vfx_explosion_burst) Toàn Sân!
          case 'mega_rocket':
          case 'bullet_time_cone': {
            if (vfx === 'mega_rocket') {
              if (p < 0.46) {
                const fp = p / 0.46;
                const rx = from.x + (zoneCX - from.x) * fp;
                const ry = from.y + (zoneCY - from.y) * fp;
                const ang = Math.atan2(zoneCY - from.y, zoneCX - from.x);
                drawSprite(ctx, 'vfx_shark_rocket', rx, ry, 185, 185, ang, 1);
              } else {
                const ep = (p - 0.46) / 0.54;
                drawSprite(ctx, 'vfx_earth_crater', zoneCX, zoneCY + 18, W * 0.94, 195, 0, 1 - ep);
                // Nấm lửa nổ Chibi trung tâm siêu to + 6 vụ nổ con trên từng thẻ địch!
                pts.forEach((pt, i) => {
                  drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 102 + ep * 45, 102 + ep * 45, i, 1 - ep);
                });
                drawSprite(ctx, 'vfx_explosion_burst', zoneCX, zoneCY - 8, 225 + ep * 85, 225 + ep * 85, 0, Math.min(1, (1 - ep) * 1.25));
                drawShockwave(ctx, zoneCX, zoneCY, 30 + ep * W * 0.72, 14 * (1 - ep), '#ec4899', 1 - ep, 0.62);
              }
            } else {
              // NỮ HOÀNG HẢI TẶC: Bão Đạn Đại Bác Hải Tặc (vfx_pirate_bullets) bay quạt nón rợp trời!
              const dir = actor.side === 'ally' ? -1 : 1;
              for (let wave = 0; wave < 4; wave++) {
                const wp = (p * 1.85 - wave * 0.16);
                if (wp > 0 && wp < 1) {
                  for (let b = -1; b <= 1; b++) {
                    const spread = b * 0.32;
                    const dist = 30 + wp * (H * 0.64);
                    const bx = from.x + Math.sin(spread) * dist;
                    const by = from.y + dir * Math.cos(spread) * dist;
                    const ang = Math.atan2(dir * Math.cos(spread), Math.sin(spread));
                    drawSprite(ctx, 'vfx_pirate_bullets', bx, by, 128, 128, ang, 1);
                  }
                }
              }
              if (p >= 0.38) {
                const ep = (p - 0.38) / 0.62;
                pts.forEach((pt, idx) => {
                  const lp = (ep * 1.4 - (idx % 3) * 0.14);
                  if (lp > 0 && lp < 1) {
                    drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 96 + lp * 44, 96 + lp * 44, idx, 1 - lp);
                  }
                });
              }
            }
            break;
          }

          // =========================================================================
          // 3. NHÓM BĂNG TUYẾT CHIBI: HOA SEN BĂNG 3D & ĐẠI TIỄN PHA LÊ VẼ TAY
          // =========================================================================

          // TUYỆT SẮC BĂNG VŨ, PHÙ THỦY BĂNG & HỘ VỆ KHIÊN BĂNG: Đóa Hoa Sen Băng & Núi Băng Pha Lê Chibi (vfx_ice_lotus)!
          case 'blizzard_lotus':
          case 'frozen_tomb_spikes':
          case 'glacial_fissure_shield': {
            drawFrostScreenRim(ctx, W, H, Math.sin(p * Math.PI) * 0.85);
            const grow = Math.sin(Math.min(1, p * 1.7) * Math.PI * 0.5) * (1 - Math.max(0, (p - 0.78) / 0.22));

            if (vfx === 'glacial_fissure_shield') {
              // HỘ VỆ KHIÊN BĂNG: Khiên Băng Khổng Lồ (vfx_ice_shield) đập chấn động bảo vệ toàn đội!
              const wallY = actor.side === 'ally' ? H * 0.54 : H * 0.46;
              [-W * 0.28, 0, W * 0.28].forEach(ox => {
                drawSprite(ctx, 'vfx_ice_shield', W / 2 + ox, wallY, 152 * grow, 152 * grow, 0, Math.min(1, grow * 1.35));
              });
              pts.forEach(pt => drawSprite(ctx, 'vfx_ice_shield', pt.x, pt.y, 98, 98, 0, Math.sin(p * Math.PI) * 0.9));
            } else {
              if (vfx === 'blizzard_lotus') {
                // Đại Liên Hoa Băng khổng lồ nở giữa sân!
                drawSprite(ctx, 'vfx_ice_lotus', zoneCX, zoneCY, 285 * (0.55 + 0.45 * grow), 285 * (0.55 + 0.45 * grow), 0, Math.min(1, grow * 1.25));
              } else {
                // PHÙ THỦY BĂNG: Tháp Gai Băng Hầm Mộ (vfx_ice_spikes) trồi lên giam cầm!
                drawSprite(ctx, 'vfx_ice_spikes', zoneCX, zoneCY, 240 * (0.55 + 0.45 * grow), 240 * (0.55 + 0.45 * grow), 0, Math.min(1, grow * 1.25));
              }
              pts.forEach((pt) => {
                const spr = vfx === 'frozen_tomb_spikes' ? 'vfx_ice_spikes' : 'vfx_ice_lotus';
                const sz = vfx === 'frozen_tomb_spikes' ? 142 : 104;
                drawSprite(ctx, spr, pt.x, pt.y + 8, sz * grow, sz * grow, 0, Math.min(1, grow * 1.35));
              });
              drawShockwave(ctx, zoneCX, zoneCY, p * W * 0.68, 10 * (1 - p), '#e0f2fe', 1 - p, 0.6);
            }

            // 36 bông tuyết pha lê xoay lấp lánh khắp sân
            particles.slice(0, 36).forEach((f, idx) => {
              const fp = (p * 1.5 + f.seed) % 1;
              const fx = ((f.nx * W + fp * 110) % (W + 30)) - 15;
              const fy = (zoneCY - zoneH * 0.7) + fp * (zoneH * 1.5);
              drawSnowflake(ctx, fx, fy, 4.5 + (idx % 3) * 2.5, time * 5 + idx, Math.sin(p * Math.PI));
            });
            break;
          }

          // NỮ CUNG BĂNG GIÁ & XẠ THỦ CHIM ƯNG: Đại Tiễn Pha Lê (vfx_ice_arrow) / Đại Bàng Sấm Sét (vfx_thunder_phoenix)!
          case 'ice_arrow': {
            if (heroId === 'ung_nhan') {
              const fly = Math.min(1, p / 0.56);
              const bx = from.x + (mainTo.x - from.x) * fly;
              const by = from.y - 60 * Math.sin(fly * Math.PI) + (mainTo.y - from.y) * fly;
              drawTempestGale(ctx, W, H, mainTo.y, 150, p, '#60a5fa', '#f8fafc');
              drawSprite(ctx, 'vfx_thunder_phoenix', bx, by, 215, 215, 0, 1 - Math.max(0, (p - 0.78) * 4.5));
              if (p >= 0.45) {
                const ep = (p - 0.45) / 0.55;
                drawShockwave(ctx, mainTo.x, mainTo.y, 20 + ep * 160, 10 * (1 - ep), '#93c5fd', 1 - ep, 0.68);
              }
            } else {
              drawFrostScreenRim(ctx, W, H, Math.sin(p * Math.PI) * 0.8);
              const ang = Math.atan2(avgY - from.y, avgX - from.x);
              if (p < 0.52) {
                const fly = Math.min(1, p / 0.46);
                const ax = from.x + (avgX - from.x) * fly;
                const ay = from.y + (avgY - from.y) * fly;
                // Đại Tiễn Băng Pha Lê Chibi khổng lồ 190px (thay sạch hoàn toàn thanh chữ nhật xanh cũ!)
                drawSprite(ctx, 'vfx_ice_arrow', ax, ay, 195, 195, ang, 1);
              }
              if (p >= 0.44) {
                const ep = (p - 0.44) / 0.56;
                const grow = Math.sin(Math.min(1, ep * 2.2) * Math.PI * 0.5) * (1 - Math.max(0, ep - 0.7) * 3);
                pts.forEach(pt => {
                  drawSprite(ctx, 'vfx_ice_lotus', pt.x, pt.y + 8, 140 * grow, 140 * grow, 0, 1);
                  drawShockwave(ctx, pt.x, pt.y, 20 + ep * 135, 8 * (1 - ep), '#bae6fd', 1 - ep, 0.7);
                });
              }
            }
            break;
          }

          // =========================================================================
          // 4. NHÓM VÒI RỒNG GIÓ ANIME, LÔI ĐIỂU PHƯỢNG HOÀNG & BÀN TAY HỎA TIỄN
          // =========================================================================

          // KIẾM KHÁCH PHONG BA, KIẾM THÁNH & HUYẾT VŨ ĐAO KHÁCH: Vòi Rồng Gió Anime Chibi (vfx_wind_tornado)!
          case 'tornado_slash':
          case 'alpha_strike':
          case 'death_lotus_daggers': {
            if (vfx === 'tornado_slash') {
              const flyP = Math.min(1, p / 0.38);
              const tx = from.x + (avgX - from.x) * flyP;
              const ty = from.y + (avgY - from.y) * flyP;
              drawTempestGale(ctx, W, H, avgY, zoneH, p, '#22d3ee', '#ecfeff');
              const sway = Math.sin(time * 18) * 10;
              drawSprite(ctx, 'vfx_wind_tornado', tx + sway, ty - 12, 225, 255, Math.sin(time * 12) * 0.08, 1 - Math.max(0, (p - 0.84) * 6));

              if (p > 0.30 && p < 0.90) {
                validTargets.forEach(u => { const tw = getWrap(u.side, u.slot); if (tw) tw.classList.add('knocked-air'); });
                if (actorWrap) {
                  const dx = (avgX - from.x) * 0.78 + Math.sin(p * 68) * 24;
                  const dy = (avgY - from.y) * 0.78 - 26 + Math.cos(p * 60) * 15;
                  actorWrap.style.transform = `translate(${dx}px, ${dy}px) scale(1.26) rotate(${Math.sin(p * 52) * 14}deg)`;
                }
                const sp = (p - 0.30) / 0.60;
                [-0.6, 0.65, -0.05, 1.35, -1.2, 0.4, 2.2].forEach((ang, idx) => {
                  const local = (sp - idx * 0.09) * 3.0;
                  if (local > 0 && local < 1.15) {
                    drawWindCrescent(ctx, avgX, avgY - 20, 118, ang, 28, '#22d3ee', '#ffffff', 1.15 - local);
                  }
                });
              }
            } else if (vfx === 'alpha_strike') {
              // KIẾM THÁNH VÔ ẢNH & NỮ KIẾM SƯ: Kiếm Ảnh Tuyệt Kỹ (vfx_alpha_blade) chớp nhoáng!
              if (actorWrap) actorWrap.style.opacity = p < 0.84 ? '0.06' : '1';
              drawTempestGale(ctx, W, H, zoneCY, zoneH, p, '#38bdf8', '#fdf2f8');
              pts.forEach((pt, idx) => {
                const lp = (p * 1.7 - idx * 0.22);
                if (lp > 0 && lp < 1) {
                  drawSprite(ctx, 'vfx_alpha_blade', pt.x, pt.y - 4, 165, 165, idx % 2 === 0 ? 0 : 0.6, Math.sin(lp * Math.PI), idx % 2 === 1);
                  drawWindCrescent(ctx, pt.x, pt.y, 92, idx % 2 === 0 ? -0.65 : 0.65, 26, '#f472b6', '#ffffff', 1 - lp);
                }
              });
            } else {
              // HUYẾT VŨ ĐAO KHÁCH: Bông Sen Phi Đao Đỏ (vfx_crimson_daggers) xoay 360 độ!
              if (actorWrap && p < 0.88) {
                actorWrap.style.transform = `translate(${zoneCX - from.x}px, ${zoneCY - from.y}px) rotate(${p * 1080}deg) scale(1.22)`;
              }
              drawSprite(ctx, 'vfx_crimson_daggers', zoneCX, zoneCY, 285, 285, p * Math.PI * 5, Math.sin(p * Math.PI));
              pts.forEach((pt, idx) => {
                drawSprite(ctx, 'vfx_crimson_daggers', pt.x, pt.y, 112, 112, -time * 12 + idx, Math.sin(p * Math.PI) * 0.88);
              });
            }
            break;
          }

          // LÔI THẦN GIÁNG THẾ (vfx_thunder_phoenix) & LONG KỴ TRIỆU VÂN (vfx_silver_dragon_spear):
          case 'thunder_bird':
          case 'dragon_spear': {
            const tx = vfx === 'dragon_spear' ? zoneCX : mainTo.x;
            const ty = mainTo.y;
            const fly = Math.min(1, p / 0.48);
            const bx = from.x + (tx - from.x) * fly;
            const by = from.y - (vfx === 'dragon_spear' ? 20 : 70) * Math.sin(fly * Math.PI) + (ty - from.y) * fly;

            if (vfx === 'dragon_spear') {
              const ang = Math.atan2(ty - from.y, tx - from.x);
              drawSprite(ctx, 'vfx_silver_dragon_spear', bx, by, 265, 265, ang, 1 - Math.max(0, (p - 0.80) * 5));
            } else {
              drawSprite(ctx, 'vfx_thunder_phoenix', bx, by - 10, 245, 245, 0, 1 - Math.max(0, (p - 0.80) * 5));
            }
            if (p >= 0.42) {
              const ep = (p - 0.42) / 0.58;
              pts.forEach((pt, idx) => {
                drawLightningBolt(ctx, pt.x, -10, pt.x, pt.y + 8, 22, vfx === 'dragon_spear' ? '#60a5fa' : '#facc15', 5.5, 1 - ep * 0.7);
                if (idx > 0) drawLightningBolt(ctx, pts[idx - 1].x, pts[idx - 1].y, pt.x, pt.y, 16, '#38bdf8', 4, 1 - ep * 0.7);
              });
              drawShockwave(ctx, tx, ty, 24 + ep * W * 0.68, 12 * (1 - ep), vfx === 'dragon_spear' ? '#bae6fd' : '#fef08a', 1 - ep, 0.6);
            }
            break;
          }

          // HỘ VỆ HỎA TIỄN (vfx_iron_fist) & CAI NGỤC XIỀNG XÍCH (vfx_soul_chain):
          case 'rocket_grab':
          case 'soul_prison_box': {
            if (vfx === 'rocket_grab') {
              const ext = p < 0.44 ? (p / 0.44) : Math.max(0, 1 - (p - 0.44) / 0.44);
              const gx = from.x + (mainTo.x - from.x) * ext;
              const gy = from.y + (mainTo.y - from.y) * ext;
              const ang = Math.atan2(mainTo.y - from.y, mainTo.x - from.x);
              drawLightningBolt(ctx, from.x, from.y, gx, gy, 12, '#38bdf8', 4.5, 1);
              drawSprite(ctx, heroId === 'khi_khong_lo' ? 'vfx_ice_shield' : 'vfx_iron_fist', gx, gy, 138, 138, heroId === 'khi_khong_lo' ? 0 : ang, 1);

              const tWrap = validTargets[0] ? getWrap(validTargets[0].side, validTargets[0].slot) : null;
              if (tWrap && p >= 0.44 && p < 0.90) {
                const pull = 1 - ext;
                tWrap.style.transform = `translate(${(from.x - mainTo.x) * 0.62 * pull}px, ${(from.y - mainTo.y) * 0.62 * pull}px)`;
              }
            } else {
              // Cai Ngục Xiềng Xích: Lồng Đèn & Móc Xích U Minh (vfx_soul_chain) vây kín 6 kẻ địch!
              pts.forEach((pt) => {
                drawLightningBolt(ctx, zoneCX, zoneCY, pt.x, pt.y, 16, '#38bdf8', 4, Math.sin(p * Math.PI));
              });
              drawSprite(ctx, 'vfx_soul_chain', zoneCX, zoneCY, 195, 195, 0, Math.sin(p * Math.PI));
              for (let k = 0; k < 5; k++) {
                const a = (k / 5) * Math.PI * 2 - Math.PI / 2 + p * 0.8;
                const px = zoneCX + Math.cos(a) * (W * 0.38);
                const py = zoneCY + Math.sin(a) * (zoneH * 0.40);
                drawSprite(ctx, 'vfx_soul_chain', px, py, 108, 108, 0, Math.sin(p * Math.PI) * 0.92);
              }
              drawShockwave(ctx, zoneCX, zoneCY, p * W * 0.66, 10 * (1 - p), '#a855f7', 1 - p, 0.58);
            }
            break;
          }

          // =========================================================================
          // 5. NHÓM PHÉP THUẬT LĂNG KÍNH, ĐỒNG HỒ THỜI GIAN, TRĂNG MÁU, NẤM ĐỘC & ĐÔI CÁNH THIÊN THẦN
          // =========================================================================

          // TIỂU THƯ ÁNH SÁNG, THẦN BÀI & HỒ LY: Lăng Kính Phép Thuật Chibi (vfx_magic_prism) & Suối Xoắn Ốc Cầu Vồng (KHÔNG THANH MÀU!)
          case 'rainbow_laser':
          case 'destiny_cards':
          case 'charm_foxfire': {
            if (vfx === 'rainbow_laser') {
              // Pháo Tinh Thể Lăng Kính Chibi xoay ở đầu trượng + Suối năng lượng xoắn ốc 4 dải + Chuỗi tinh thể nổ dọc cột!
              drawSprite(ctx, 'vfx_magic_prism', from.x, from.y - 18, 128, 128, p * Math.PI * 5, 1 - Math.max(0, (p - 0.85) * 6));
              if (p > 0.20) {
                const lp = (p - 0.20) / 0.80;
                drawArcaneSpiralStream(ctx, from.x, from.y - 18, avgX, avgY, time, lp, Math.sin(lp * Math.PI));
                const ang = Math.atan2(avgY - (from.y - 18), avgX - from.x);
                for (let k = 0; k < 5; k++) {
                  const prog = (lp * 1.8 - k * 0.16);
                  if (prog > 0 && prog < 1.15) {
                    const bx = from.x + (avgX - from.x) * prog * 1.15;
                    const by = (from.y - 18) + (avgY - (from.y - 18)) * prog * 1.15;
                    drawSprite(ctx, k % 2 === 0 ? 'vfx_magic_prism' : 'vfx_sun_bolt', bx, by, 86, 86, ang, Math.sin(Math.min(1, prog) * Math.PI));
                  }
                }
                pts.forEach((pt, i) => {
                  drawSprite(ctx, 'vfx_magic_prism', pt.x, pt.y, 115 * Math.sin(lp * Math.PI), 115 * Math.sin(lp * Math.PI), -time * 6 + i, Math.sin(lp * Math.PI));
                });
              }
            } else {
              // THẦN BÀI (vfx_destiny_cards) & HỒ LY LỬA THIÊNG (vfx_fox_heart)
              const projSpr = vfx === 'destiny_cards' ? 'vfx_destiny_cards' : 'vfx_fox_heart';
              pts.forEach((pt, idx) => {
                const t = Math.min(1, Math.max(0, (p * 1.5) - idx * 0.08));
                const wave = Math.sin(t * Math.PI * 2 + idx) * 28 * (1 - t);
                const ox = from.x + (pt.x - from.x) * t + wave;
                const oy = from.y + (pt.y - from.y) * t;
                const ang = vfx === 'destiny_cards' ? (t * Math.PI * 2 - Math.PI * 2) : Math.atan2(pt.y - from.y, pt.x - from.x);
                drawSprite(ctx, projSpr, ox, oy, 126, 126, ang, 1 - Math.max(0, (p - 0.82) * 5));
                if (t >= 0.95) {
                  const ep = Math.min(1, (p - 0.45) / 0.55);
                  drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 92 + ep * 38, 92 + ep * 38, idx, 1 - ep);
                }
              });
            }
            break;
          }

          // XẠ THỦ ÁNH SÁNG: THÁM HIỂM (vfx_sun_bolt), MẶT TRỜI / BỐN PHÁT (vfx_sun_arrow), TAY SÚNG (vfx_light_bullets), THỢ SĂN ĐÊM (vfx_silver_crossbow_bolt):
          case 'trueshot_barrage':
          case 'sun_arrow_rain':
          case 'culling_barrage':
          case 'silver_bolts': {
            if (vfx === 'trueshot_barrage') {
              const ty = from.y + (avgY - from.y) * Math.min(1.2, p * 1.4);
              const ang = avgY < from.y ? -Math.PI / 2 : Math.PI / 2;
              drawWindCrescent(ctx, W / 2, ty, W * 0.46, ang, 38, '#facc15', '#ffffff', 1 - p * 0.25);
              [-85, 0, 85].forEach(ox => {
                drawSprite(ctx, 'vfx_sun_bolt', W / 2 + ox, ty, 125, 125, ang, 1 - Math.max(0, (p - 0.82) * 5));
              });
            } else if (vfx === 'sun_arrow_rain') {
              for (let i = 0; i < 6; i++) {
                const prog = (p * 1.9 - (i % 3) * 0.18);
                if (prog > 0 && prog < 1) {
                  const rx = avgX - 82 + (i / 5) * 164;
                  const ry = avgY - 175 + prog * 215;
                  drawSprite(ctx, 'vfx_sun_arrow', rx, ry, 145, 145, 0, 1);
                }
              }
            } else {
              const strafe = vfx === 'culling_barrage' ? Math.sin(p * Math.PI * 2) * 30 : 0;
              if (actorWrap && strafe) actorWrap.style.transform = `translateX(${strafe}px)`;
              const ang = Math.atan2(avgY - from.y, avgX - (from.x + strafe));
              const boltSpr = vfx === 'silver_bolts' ? 'vfx_silver_crossbow_bolt' : 'vfx_light_bullets';
              const count = vfx === 'silver_bolts' ? 6 : 8;
              for (let i = 0; i < count; i++) {
                const bp = (p * 2.2 - i * 0.13);
                if (bp > 0 && bp < 1) {
                  const lane = ((i % 3) - 1) * 16;
                  const sx = from.x + strafe + lane;
                  const bx = sx + (avgX + lane - sx) * bp;
                  const by = from.y + (avgY - from.y) * bp;
                  drawSprite(ctx, boltSpr, bx, by, 122, 122, ang, 1);
                }
              }
            }
            if (p >= 0.45) {
              const ep = (p - 0.45) / 0.55;
              pts.forEach((pt, i) => drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 92 + ep * 42, 92 + ep * 42, i, 1 - ep));
            }
            break;
          }

          // TRINH SÁT NẤM ĐỘC (vfx_poison_shroom) & XẠ THỦ ĐỘC DƯỢC / BARON HƯ KHÔNG (vfx_venom_fangs):
          case 'mushroom_bomb':
          case 'venom_spray_bolts': {
            const spr = vfx === 'venom_spray_bolts' ? 'vfx_venom_fangs' : 'vfx_poison_shroom';
            const count = vfx === 'venom_spray_bolts' ? 5 : 3;
            if (p < 0.54) {
              const t = p / 0.54;
              for (let i = 0; i < count; i++) {
                const targetPt = pts[i % pts.length] || mainTo;
                const ox = count === 3 ? (i - 1) * 36 : 0;
                const lt = Math.min(1, Math.max(0, t * 1.18 - i * 0.06));
                const mx = from.x + (targetPt.x + ox - from.x) * lt;
                const bounce = Math.abs(Math.sin(lt * Math.PI * 2)) * -64 * (1 - lt * 0.25);
                const my = from.y + (targetPt.y - from.y) * lt + bounce;
                const squash = 1 + Math.sin(lt * Math.PI * 4) * 0.14;
                drawSprite(ctx, spr, mx, my, 108 * squash, 108 / squash, Math.sin(lt * 10) * 0.2, 1, mx > W * 0.52 && vfx === 'venom_spray_bolts');
              }
            } else {
              const ep = (p - 0.54) / 0.46;
              pts.forEach((pt) => {
                drawSprite(ctx, spr, pt.x, pt.y - ep * 18, (128 + ep * 48), (128 + ep * 48), 0, 1 - ep);
                drawShockwave(ctx, pt.x, pt.y, 20 + ep * 115, 9 * (1 - ep), vfx === 'venom_spray_bolts' ? '#c084fc' : '#4ade80', 1 - ep, 0.68);
              });
            }
            break;
          }

          // CẬU BÉ THỜI GIAN: Vòng Đồng Hồ Cơ Hextech Khổng Lồ (vfx_chrono_clock) Xoay Ngược Toàn Sân!
          case 'chrono_rewind': {
            if (actorWrap && p > 0.22 && p < 0.80) {
              const lp = Math.sin(((p - 0.22) / 0.58) * Math.PI);
              actorWrap.style.transform = `translate(${(zoneCX - from.x) * 0.78 * lp}px, ${(zoneCY - from.y) * 0.78 * lp}px) scale(${1 + 0.3 * lp})`;
            }
            const sc = 0.65 + Math.sin(p * Math.PI) * 0.42;
            drawSprite(ctx, 'vfx_chrono_clock', zoneCX, zoneCY, W * 0.88 * sc, W * 0.88 * sc, -p * Math.PI * 2.4, Math.sin(p * Math.PI) * 1.15);
            if (p >= 0.45) {
              const ep = (p - 0.45) / 0.55;
              drawShockwave(ctx, zoneCX, zoneCY, 28 + ep * W * 0.7, 12 * (1 - ep), '#2dd4bf', 1 - ep, 0.65);
            }
            break;
          }

          // DIANA (vfx_blood_moon), BÁ TƯỚC HUYẾT TỘC (vfx_crimson_bat_orb), PHÁP SƯ BÓNG TỐI (vfx_void_orb), SÁT THỦ ẢNH VŨ (vfx_shadow_shuriken), MÃNH THÚ (vfx_panther_claws):
          case 'blood_moon':
          case 'crimson_plague':
          case 'dark_spheres':
          case 'death_mark_x':
          case 'predator_leap': {
            if (vfx === 'blood_moon' || vfx === 'crimson_plague') {
              const mainSpr = vfx === 'crimson_plague' ? 'vfx_crimson_bat_orb' : 'vfx_blood_moon';
              if (actorWrap && p < 0.84 && vfx === 'blood_moon') {
                const lp = Math.sin((p / 0.84) * Math.PI);
                actorWrap.style.transform = `translate(${(zoneCX - from.x) * 0.75 * lp}px, ${(zoneCY - from.y) * 0.75 * lp}px) scale(${1 + 0.26 * lp})`;
              }
              drawSprite(ctx, mainSpr, zoneCX, zoneCY, 280, 280, vfx === 'crimson_plague' ? p * Math.PI * 1.2 : p * Math.PI * 3.6, Math.sin(p * Math.PI) * 1.15);
              pts.forEach((pt, i) => {
                drawSprite(ctx, mainSpr, pt.x, pt.y, 106, 106, vfx === 'crimson_plague' ? 0 : -time * 8 + i, Math.sin(p * Math.PI) * 0.9);
              });
            } else if (vfx === 'dark_spheres') {
              for (let i = 0; i < 5; i++) {
                const orbitA = (i / 5) * Math.PI * 2 + p * 7;
                const ox = from.x + Math.cos(orbitA) * 62;
                const oy = from.y + Math.sin(orbitA) * 36 - 12;
                const fireT = Math.min(1, Math.max(0, (p - 0.14 - i * 0.06) / 0.34));
                const sx = ox + (mainTo.x - ox) * fireT;
                const sy = oy + (mainTo.y - oy) * fireT;
                drawSprite(ctx, 'vfx_void_orb', sx, sy, 98, 98, time * 10 + i, 1 - Math.max(0, (p - 0.84) * 6));
              }
              if (p >= 0.45) {
                const ep = (p - 0.45) / 0.55;
                drawSprite(ctx, 'vfx_void_orb', mainTo.x, mainTo.y, 155 + ep * 45, 155 + ep * 45, ep * 3, 1 - ep);
              }
            } else if (vfx === 'death_mark_x') {
              if (actorWrap) actorWrap.style.opacity = p < 0.82 ? '0.14' : '1';
              const sc = 0.72 + Math.sin(p * Math.PI) * 0.52;
              drawSprite(ctx, 'vfx_shadow_shuriken', mainTo.x, mainTo.y, 205 * sc, 205 * sc, p * Math.PI * 4, Math.sin(p * Math.PI));
              if (p >= 0.45) {
                const ep = (p - 0.45) / 0.55;
                drawShockwave(ctx, mainTo.x, mainTo.y, 20 + ep * 165, 11 * (1 - ep), '#fb7185', 1 - ep, 0.72);
              }
            } else {
              // MÃNH THÚ RỪNG XANH: Vết Cào Móng Vuốt Bạc (vfx_panther_claws)!
              if (actorWrap && p > 0.20 && p < 0.86) {
                const lp = Math.sin(((p - 0.20) / 0.66) * Math.PI);
                actorWrap.style.transform = `translate(${(mainTo.x - from.x) * 0.84 * lp}px, ${(mainTo.y - from.y) * 0.84 * lp}px) scale(${1 + 0.34 * lp})`;
              }
              const sc = 0.75 + Math.sin(p * Math.PI) * 0.52;
              drawSprite(ctx, 'vfx_panther_claws', mainTo.x, mainTo.y, 195 * sc, 195 * sc, 0, Math.sin(p * Math.PI));
              if (p >= 0.45) {
                const ep = (p - 0.45) / 0.55;
                drawShockwave(ctx, mainTo.x, mainTo.y, 20 + ep * 165, 11 * (1 - ep), '#ef4444', 1 - ep, 0.72);
              }
            }
            break;
          }

          // HOÀNG TỬ LONG THƯƠNG & KHỔNG LỒ THẠCH SƠN (vfx_earth_crater) • HOÀNG ĐẾ HOÀNG SA & THẦN CÁ SẤU (vfx_sand_spear):
          case 'cataclysm_crater':
          case 'unstoppable_rock':
          case 'desert_storm': {
            const rush = Math.sin(Math.min(1, p * 1.2) * Math.PI);
            if (actorWrap) {
              if (vfx === 'desert_storm') {
                actorWrap.style.transform = `scale(${1 + 0.36 * rush})`;
              } else {
                actorWrap.style.transform = `translate(${(zoneCX - from.x) * 0.78 * rush}px, ${(avgY - from.y) * 0.78 * rush - 45 * Math.sin(p * Math.PI)}px) scale(${1 + 0.36 * rush})`;
              }
            }
            if (vfx === 'desert_storm') {
              const targetX = heroId === 'hoang_de_cat' ? zoneCX : mainTo.x;
              const targetY = heroId === 'hoang_de_cat' ? avgY : mainTo.y;
              drawSprite(ctx, 'vfx_sand_spear', targetX, targetY - 6, heroId === 'hoang_de_cat' ? 255 : 215, heroId === 'hoang_de_cat' ? 255 : 215, 0, Math.sin(p * Math.PI));
              pts.forEach((pt) => {
                drawSprite(ctx, 'vfx_sand_spear', pt.x, pt.y, 118, 118, 0, Math.sin(p * Math.PI) * 0.85);
              });
            } else if (p >= 0.32) {
              const ep = (p - 0.32) / 0.68;
              if (vfx === 'unstoppable_rock') {
                validTargets.forEach(u => { const tw = getWrap(u.side, u.slot); if (tw) tw.classList.add('knocked-air'); });
              }
              const grow = Math.sin(Math.min(1, ep * 2.1) * Math.PI * 0.5) * (1 - Math.max(0, ep - 0.74) * 3);
              drawSprite(ctx, 'vfx_earth_crater', zoneCX, avgY + 14, W * 0.96 * (0.65 + 0.35 * grow), 215 * grow, 0, 1);
              pts.forEach((pt, i) => {
                drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y, 92 + ep * 38, 92 + ep * 38, i, 1 - ep);
              });
            }
            break;
          }

          // TINH LINH TINH TÚ (vfx_star_heal), ĐẠI CẦM SƯ / NỮ THẦN GIÓ (vfx_music_harp_wave) & THIÊN THẦN PHÁN QUYẾT (vfx_holy_wings):
          case 'starlight_wish':
          case 'crescendo_wave':
          case 'divine_judgment_wings':
          default: {
            const alpha = Math.sin(p * Math.PI);
            const centerSpr = vfx === 'starlight_wish' ? 'vfx_star_heal' : vfx === 'crescendo_wave' ? 'vfx_music_harp_wave' : 'vfx_holy_wings';
            drawSprite(ctx, centerSpr, zoneCX, zoneCY - 12, W * 0.78, W * 0.68, 0, alpha * 0.94);

            if (vfx === 'crescendo_wave') {
              for (let w = 0; w < 4; w++) {
                const wp = (p * 1.45 - w * 0.13);
                if (wp > 0 && wp < 1) {
                  drawShockwave(ctx, zoneCX, zoneCY, 25 + wp * W * 0.62, 7 * (1 - wp), w % 2 === 0 ? '#fde047' : '#38bdf8', 1 - wp, 0.72);
                }
              }
            }

            pts.forEach((pt, idx) => {
              const bob = Math.sin(time * 8 + idx) * 6;
              drawSprite(ctx, centerSpr, pt.x, pt.y - 6 + bob, 112, 112, 0, alpha);
              if (vfx === 'divine_judgment_wings') {
                const drop = Math.min(1, p * 2.1);
                drawSprite(ctx, 'vfx_sky_sword', pt.x, pt.y - 85 * (1 - drop), 98, 112, 0, alpha * 0.9);
              }
              drawShockwave(ctx, pt.x, pt.y + 18, 44, 3.5, '#4ade80', alpha, 0.48);
            });
            break;
          }
        }

        if (p < 1) {
          requestAnimationFrame(frame);
        } else {
          cleanup();
        }
      }

      requestAnimationFrame(frame);
    });
  }

  // ================= 4. HIỆU ỨNG PHÉP BỔ TRỢ CHỦ ĐỘNG BẤM TAY GIỮA TRẬN =================
  async function playSummonerSpell(spellId, targetUnits) {
    const stageEl = document.querySelector('.arena-stage');
    if (!stageEl) return;
    await waitSprites(SPRITE_NAMES, 220);

    return new Promise((resolve) => {
      const { ov } = ensureOverlay(stageEl);
      const sr = stageEl.getBoundingClientRect();
      const W = sr.width || 350, H = sr.height || 460;
      const pts = (targetUnits || []).map(u => Object.assign({ unit: u }, getCellCenter(stageEl, u.side, u.slot)));
      const { cvs, ctx } = makeCanvas(ov, W, H);
      const dur = 680;
      const t0 = performance.now();

      if (spellId === 'ignite' || spellId === 'exhaust') shakeStage(stageEl, true);
      (targetUnits || []).forEach(u => {
        const cls = spellId === 'ignite' ? 'burning-fire' : spellId === 'exhaust' ? 'poison-cloud' : null;
        if (cls) flashCard(u.side, u.slot, cls, 800);
      });

      function step(now) {
        const p = Math.min(1, (now - t0) / dur);
        const alpha = Math.sin(p * Math.PI);
        ctx.clearRect(0, 0, W, H);

        if (spellId === 'ignite') {
          drawScreenFlash(ctx, W, H, '249, 115, 22', alpha * 0.25);
          pts.forEach((pt) => {
            drawSprite(ctx, 'vfx_fire_dragon', pt.x, pt.y - 12, 165, 165, 0, alpha);
            drawSprite(ctx, 'vfx_explosion_burst', pt.x, pt.y + 8, 125 + p * 45, 125 + p * 45, p * 2, 1 - p);
          });
        } else if (spellId === 'heal' || spellId === 'barrier') {
          const col = spellId === 'heal' ? '#4ade80' : '#facc15';
          drawScreenFlash(ctx, W, H, spellId === 'heal' ? '74, 222, 128' : '250, 204, 21', alpha * 0.22);
          drawSprite(ctx, 'vfx_holy_wings', W / 2, H * 0.72, W * 0.88, W * 0.62, 0, alpha * 0.9);
          pts.forEach((pt) => {
            drawSprite(ctx, 'vfx_holy_wings', pt.x, pt.y, 108, 108, 0, alpha);
            drawShockwave(ctx, pt.x, pt.y + 10, 18 + p * 46, 4 * (1 - p), col, 1 - p, 0.65);
          });
        } else if (spellId === 'clarity') {
          drawScreenFlash(ctx, W, H, '56, 189, 248', alpha * 0.22);
          pts.forEach((pt, idx) => {
            drawSprite(ctx, 'vfx_magic_prism', pt.x, pt.y, 104, 104, p * 4 + idx, alpha);
            drawLightningBolt(ctx, pt.x, pt.y - 75, pt.x, pt.y + 15, 14, '#38bdf8', 3.5, alpha);
          });
        } else {
          drawScreenFlash(ctx, W, H, '192, 132, 252', alpha * 0.22);
          pts.forEach((pt, idx) => {
            drawSprite(ctx, 'vfx_chrono_clock', pt.x, pt.y, 106, 106, -p * 3 + idx, alpha);
            drawShockwave(ctx, pt.x, pt.y, 58 * (1 - p * 0.35), 4, '#c084fc', alpha, 0.85);
          });
        }

        if (p < 1) requestAnimationFrame(step);
        else { cvs.remove(); resolve(); }
      }
      requestAnimationFrame(step);
    });
  }

  return { playBasicAttack, playSkill, playSummonerSpell, HERO_THEME };
})();
