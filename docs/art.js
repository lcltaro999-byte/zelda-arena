// Hệ Thống Đồ Họa: Sao Vàng Dập Nổi 3D Cỡ Lớn, 6 Bậc Khung Thẻ Chạm Khắc Hoa Văn Cổ Điển To Bản & Icon Kim Loại
window.ART = (() => {
  let svgSeq = 0;

  // Ngôi sao Vàng Dập Nổi 3D Sắc Nét (Không phụ thuộc phông chữ hệ thống!)
  function starSVG(size = 13) {
    const u = ++svgSeq;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="star-3d-svg">
      <defs>
        <linearGradient id="st_${u}" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="#fffbeb"/>
          <stop offset="38%" stop-color="#facc15"/>
          <stop offset="78%" stop-color="#d97706"/>
          <stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
      </defs>
      <polygon points="12,1.4 15.3,8.1 22.6,9.1 17.3,14.2 18.6,21.5 12,18 5.4,21.5 6.7,14.2 1.4,9.1 8.7,8.1"
               fill="url(#st_${u})" stroke="#090703" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,2.6 14.4,8.5 12,12.4 9.6,8.5" fill="#fef9c3" opacity="0.72"/>
      <line x1="12" y1="12.4" x2="21.2" y2="9.4" stroke="#fef08a" stroke-width="0.8" opacity="0.65"/>
      <line x1="12" y1="12.4" x2="2.8" y2="9.4" stroke="#fef08a" stroke-width="0.8" opacity="0.65"/>
    </svg>`;
  }

  function starRowHTML(count, size = 13) {
    let s = '';
    for (let i = 0; i < count; i++) s += starSVG(size);
    return s;
  }

  // Bộ Icon Đúc Kim Loại & Đá Quý (Thay thế 100% ký tự Unicode/Emoji dễ lỗi phông)
  function ico(name, size = 16) {
    const u = ++svgSeq;
    const map = {
      ruby: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <defs><radialGradient id="rb_${u}" cx="38%" cy="32%" r="65%"><stop offset="0%" stop-color="#fecdd3"/><stop offset="40%" stop-color="#e11d48"/><stop offset="100%" stop-color="#4c0519"/></radialGradient></defs>
        <path d="M12 2C7.5 6 5 9.8 5 13.5A7 7 0 0 0 19 13.5C19 9.8 16.5 6 12 2z" fill="url(#rb_${u})" stroke="#cbd5e1" stroke-width="1.6"/>
        <path d="M9.5 8.5L12 5l2.5 3.5-2.5 7z" fill="#fda4af" opacity="0.45"/>
      </svg>`,
      coin: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <defs><radialGradient id="cn_${u}" cx="35%" cy="30%" r="68%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></radialGradient></defs>
        <circle cx="12" cy="12" r="9.5" fill="url(#cn_${u})" stroke="#fef3c7" stroke-width="1.3"/>
        <circle cx="12" cy="12" r="6.5" fill="none" stroke="#78350f" stroke-width="1.2"/>
        <polygon points="12,7.5 15,12 12,16.5 9,12" fill="#fef08a" opacity="0.85"/>
      </svg>`,
      star_exp: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <polygon points="12,2 15,8.6 22,9.4 16.8,14.2 18.2,21.2 12,17.7 5.8,21.2 7.2,14.2 2,9.4 9,8.6" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.4"/>
        <circle cx="12" cy="12" r="3" fill="#e0f2fe"/>
      </svg>`,
      bolt_pve: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <polygon points="14,2 5,13 11.5,13 10,22 19,11 12.5,11" fill="#facc15" stroke="#713f12" stroke-width="1.3"/>
      </svg>`,
      bolt_pvp: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <polygon points="14,2 5,13 11.5,13 10,22 19,11 12.5,11" fill="#ea580c" stroke="#431407" stroke-width="1.3"/>
      </svg>`,
      trophy: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" fill="#eab308" stroke="#713f12" stroke-width="1.4"/>
        <path d="M7 6H4c0 3 1.5 4.5 3.5 4.8M17 6h3c0 3-1.5 4.5-3.5 4.8" fill="none" stroke="#facc15" stroke-width="1.6"/>
        <rect x="10.5" y="14" width="3" height="4" fill="#ca8a04"/>
        <rect x="7.5" y="18" width="9" height="2.8" rx="1" fill="#a16207" stroke="#fef08a" stroke-width="0.8"/>
      </svg>`,
      crown: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M3 18L5 7l4.8 4.5L12 5.5l2.2 6L19 7l2 11H3z" fill="#f59e0b" stroke="#78350f" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="12" cy="14" r="1.6" fill="#dc2626"/>
      </svg>`,
      fist: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M7 11l3-5 7 2 2 5-4 6H8l-3-4z" fill="#d97706" stroke="#451a03" stroke-width="1.5"/>
        <path d="M9 7l2 3M12 7.5l2 3M15 8.5l1.5 2.8" stroke="#fef3c7" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,
      hp: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M12 20.5s-8-4.8-8-10.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8 3.2c0 6-8 10.8-8 10.8z" fill="#e11d48" stroke="#4c0519" stroke-width="1.4"/>
        <circle cx="8.5" cy="9" r="1.5" fill="#fda4af" opacity="0.7"/>
      </svg>`,
      ad: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#9a3412" stroke="#fdba74" stroke-width="1.2"/>
        <path d="M17.5 5.5l-9 9-2 3.5 3.5-2 9-9z" fill="#fef3c7"/>
        <path d="M7 12.5l4.5 4.5" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      ap: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <circle cx="12" cy="12" r="10" fill="#86198f" stroke="#f0abfc" stroke-width="1.2"/>
        <line x1="7" y1="17" x2="14" y2="10" stroke="#fae8ff" stroke-width="2" stroke-linecap="round"/>
        <polygon points="15,6 16.2,8.5 19,9 16.8,10.8 17.3,13.5 15,12 12.7,13.5 13.2,10.8 11,9 13.8,8.5" fill="#fdf4ff"/>
      </svg>`,
      arm: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M12 2.5L4.5 6v5.5c0 5.2 3.2 9.2 7.5 10.5 4.3-1.3 7.5-5.3 7.5-10.5V6L12 2.5z" fill="#d97706" stroke="#fef08a" stroke-width="1.2"/>
        <line x1="12" y1="6.5" x2="12" y2="17.5" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="9" y1="10" x2="15" y2="10" stroke="#451a03" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      mr: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M12 2.5L4.5 6v5.5c0 5.2 3.2 9.2 7.5 10.5 4.3-1.3 7.5-5.3 7.5-10.5V6L12 2.5z" fill="#2563eb" stroke="#93c5fd" stroke-width="1.2"/>
        <circle cx="12" cy="10.5" r="2.8" fill="none" stroke="#0f172a" stroke-width="2"/>
        <line x1="12" y1="13.3" x2="12" y2="18" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      sound_on: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M4 9h4l5-4v14l-5-4H4V9z" fill="#d4b06a" stroke="#451a03" stroke-width="1.2"/>
        <path d="M16 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#f7d788" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
      sound_off: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M4 9h4l5-4v14l-5-4H4V9z" fill="#64748b"/>
        <path d="M16 9l5 6M21 9l-5 6" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`,
      gift: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <rect x="3.5" y="9.5" width="17" height="11" rx="2" fill="#b91c1c" stroke="#d4b06a" stroke-width="1.4"/>
        <rect x="2.5" y="6.5" width="19" height="3.5" rx="1" fill="#dc2626" stroke="#f7d788" stroke-width="1.2"/>
        <rect x="10.5" y="6.5" width="3" height="14" fill="#f59e0b"/>
      </svg>`,
      lock: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="#d4b06a" stroke-width="2.2"/>
        <rect x="5" y="10" width="14" height="11" rx="2.5" fill="#b45309" stroke="#fde68a" stroke-width="1.3"/>
      </svg>`,
      unlock: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M7.5 10V6.5a4.5 4.5 0 0 1 8.5-2" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="5" y="10" width="14" height="11" rx="2.5" fill="#334155" stroke="#cbd5e1" stroke-width="1.3"/>
      </svg>`,
      plus: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" fill="#ffffff" stroke="#052e16" stroke-width="1.4"/>
      </svg>`,
      close: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M6 6l12 12M18 6L6 18" stroke="#f1f5f9" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
      prev: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <polygon points="16,4 7,12 16,20" fill="#f1f5f9"/>
      </svg>`,
      next: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <polygon points="8,4 17,12 8,20" fill="#f1f5f9"/>
      </svg>`,
      download: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M12 3v11m0 0l-4.5-4.5M12 14l4.5-4.5" fill="none" stroke="#facc15" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M4 17.5v2a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-2" fill="none" stroke="#93c5fd" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`,
      hammer: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M14 4l6 6-3 3-6-6 3-3z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.3"/>
        <path d="M12.5 11.5L4.5 19.5a1.5 1.5 0 0 0 2.1 2.1l8-8" fill="#78350f" stroke="#d97706" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
      synergy: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#1e1b4b" stroke="#facc15" stroke-width="1.6"/>
        <polygon points="12,6 17,12 12,18 7,12" fill="#f59e0b"/>
      </svg>`,
      gear: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <defs><linearGradient id="gr_${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d4b06a"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs>
        <path d="M10.4 2.3h3.2l.5 2.4c.6.2 1.1.5 1.6.9l2.3-.8 1.6 2.8-1.8 1.6c.1.5.1 1.1 0 1.6l1.8 1.6-1.6 2.8-2.3-.8c-.5.4-1 .7-1.6.9l-.5 2.4h-3.2l-.5-2.4c-.6-.2-1.1-.5-1.6-.9l-2.3.8-1.6-2.8 1.8-1.6c-.1-.5-.1-1.1 0-1.6L4.4 7.6 6 4.8l2.3.8c.5-.4 1-.7 1.6-.9l.5-2.4z" fill="url(#gr_${u})" stroke="#1c1305" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="12" cy="12" r="3.4" fill="#0c1018" stroke="#fef3c7" stroke-width="1.3"/>
      </svg>`,
      cloud: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <path d="M6.8 18.5h10.7a4.2 4.2 0 0 0 .4-8.4A5.8 5.8 0 0 0 6.7 8.4a4.6 4.6 0 0 0 .1 10.1z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.4" stroke-linejoin="round"/>
      </svg>`,
      user: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="ui-svg">
        <circle cx="12" cy="8" r="4" fill="#e8c87d" stroke="#451a03" stroke-width="1.3"/>
        <path d="M4.5 19.5c0-3.5 3.3-6 7.5-6s7.5 2.5 7.5 6" fill="#d4b06a" stroke="#451a03" stroke-width="1.3" stroke-linecap="round"/>
      </svg>`
    };
    return map[name] || map.star_exp;
  }

  function roleBadgeSVG(role) {
    const map = {
      tank:    '<path d="M12 3L4 6.5v5.2c0 5 3.4 9.3 8 10.6 4.6-1.3 8-5.6 8-10.6V6.5L12 3z" fill="#cbd5e1" stroke="#090d14" stroke-width="1.6"/>',
      warrior: '<path d="M19.5 4.5l-2.8.5L6.8 14.9l-2.1-.7-1.4 1.4 2.8 2.8-1.8 1.8 1.4 1.4 1.8-1.8 2.8 2.8 1.4-1.4-.7-2.1 9.9-9.9.5-2.8z" fill="#e2e8f0" stroke="#090d14" stroke-width="1.3"/>',
      archer:  '<path d="M5 19L19 5M14 5h5v5M6 7c5-1 10 4 11 11" fill="none" stroke="#eab308" stroke-width="2.2" stroke-linecap="round"/>',
      mage:    '<path d="M6 19L15.5 9.5M16.5 4.5c2.2 0 3.8 1.6 3.8 3.6 0 2.1-1.9 3.6-4.1 2.9-.7-.2-1.2-.8-1.2-1.5 0-.9.8-1.6 1.7-1.5" fill="none" stroke="#d8b4fe" stroke-width="2.3" stroke-linecap="round"/>',
      support: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" fill="#4ade80" stroke="#052e16" stroke-width="1.4"/>'
    };
    return `<svg viewBox="0 0 24 24" class="role-svg">${map[role] || map.warrior}</svg>`;
  }

  function heroPortraitHTML(hero, rarity = hero.baseRarity, big = false, skinId = null) {
    const rar = window.GAME_DATA.RARITIES[rarity] || window.GAME_DATA.RARITIES[0];
    const artKey = skinId || (window.ACTIVE_SKINS && window.ACTIVE_SKINS[hero.id]) || hero.id;
    const elem = heroElem(hero);
    return `
      <div class="portrait-box rar-aura-${rar.code} ${big ? 'is-big' : ''}">
        <img src="ui/elem/${elem}.webp" alt="" class="portrait-elem-bg" loading="eager">
        <img src="heroes_cut/${artKey}.webp?v=36" onerror="this.style.display='none'" alt="" class="portrait-blur-fill" loading="eager">
        <div class="portrait-floor-glow"></div>
        <img src="heroes_cut/${artKey}.webp?v=36" onerror="this.onerror=null;this.src='heroes/${hero.id}.webp?v=36'" alt="${hero.name}" class="hero-img" loading="eager">
      </div>
    `;
  }

  function equipSVG(eq, lv = 0) {
    if (!eq) return '';
    const rar = window.GAME_DATA.RARITIES[eq.rarity] || window.GAME_DATA.RARITIES[0];
    const glowCls = lv >= 12 ? 'eq-plus-max' : lv >= 7 ? 'eq-plus-mid' : '';
    return `
      <div class="eq-icon-frame eq-rar-${rar.code} ${eq.isFragment ? 'is-frag' : ''} ${glowCls}" title="${eq.name}${lv > 0 ? ' +' + lv : ''}" style="position:relative">
        <img src="equips/${eq.id}.webp?v=37" alt="${eq.name}" class="eq-img">
        ${eq.isFragment && lv === 0 ? `<span class="eq-frag-tag">Mảnh</span>` : ''}
        ${lv > 0 ? `<span class="eq-lv-tag">+${lv}</span>` : ''}
      </div>
    `;
  }

  function matSVG(matIndex) {
    const m = window.GAME_DATA.EVO_MATS[matIndex];
    const c = m.color;
    const shapes = [
      `<ellipse cx="24" cy="23" rx="10.5" ry="14.5" fill="${c}" stroke="#e9d5ff" stroke-width="1.4"/>`,
      `<polygon points="24,9 37,34 11,34" fill="${c}" stroke="#e9d5ff" stroke-width="1.4"/>`,
      `<polygon points="24,8 36,16 36,31 24,39 12,31 12,16" fill="${c}" stroke="#e9d5ff" stroke-width="1.4"/>`,
      `<polygon points="24,7 38,23 24,39 10,23" fill="${c}" stroke="#fecdd3" stroke-width="1.4"/>`,
      `<polygon points="24,7 29.5,17.5 40,19.5 32.5,28 34.5,39 24,33.5 13.5,39 15.5,28 8,19.5 18.5,17.5" fill="${c}" stroke="#fde68a" stroke-width="1.4"/>`
    ];
    return `<svg viewBox="0 0 48 48" class="mat-svg">
      <defs>
        <radialGradient id="mg_${matIndex}" cx="50%" cy="48%" r="55%">
          <stop offset="0%" stop-color="#6b21a8" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#0d0714" stop-opacity="0.98"/>
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="5" fill="url(#mg_${matIndex})" stroke="#6b21a8" stroke-width="1.6"/>
      ${shapes[matIndex] || shapes[0]}
      <circle cx="20" cy="17" r="2.6" fill="#ffffff" opacity="0.55"/>
    </svg>`;
  }

  // Khung thẻ vẽ bằng Gemini (www/frames). Ô trống của mỗi khung tính theo % ảnh khung (tools/key-frames.mjs đo).
  const FRAME_HOLES = {
    white:  { l: 13.67, t: 14.29, w: 73.03, h: 75.14 },
    green:  { l: 14.55, t: 14.99, w: 70.15, h: 73.49 },
    blue:   { l: 13.28, t: 15.99, w: 73.44, h: 74.13 },
    purple: { l: 13.28, t: 17.29, w: 73.44, h: 72.86 },
    orange: { l: 12.25, t: 17.63, w: 75.50, h: 73.41 },
    red:    { l: 13.71, t: 19.44, w: 72.59, h: 69.72 }
  };
  // Đặt ảnh khung sao cho ô trống trùng khít vùng tranh tướng (.zcard-stage)
  function frameStyle(code) {
    const f = FRAME_HOLES[code] || FRAME_HOLES.white;
    const pct = (n) => n.toFixed(2) + '%';
    return `left:${pct(-f.l / f.w * 100)};top:${pct(-f.t / f.h * 100)};width:${pct(10000 / f.w)};height:${pct(10000 / f.h)}`;
  }

  const ROLE_ELEM = { tank: 'earth', warrior: 'wind', archer: 'holy', mage: 'dark', support: 'holy' };
  function heroElem(hero) {
    const t = window.VFX && window.VFX.HERO_THEME && window.VFX.HERO_THEME[hero.id];
    return (t && t.elem) || (hero.id.startsWith('boss_') ? 'dark' : ROLE_ELEM[hero.role] || 'holy');
  }

  function renderCardHTML(inst, opts = {}) {
    const hero = window.GAME_DATA.HEROES.find(h => h.id === inst.heroId) ||
                 (window.GAME_DATA.WORLD_BOSSES && window.GAME_DATA.WORLD_BOSSES.find(b => b.id === inst.heroId)) ||
                 window.GAME_DATA.HEROES[0];
    const rar = window.GAME_DATA.RARITIES[inst.rarity] || window.GAME_DATA.RARITIES[0];
    const activeSkin = opts.skinId || inst.skinId || (window.ACTIVE_SKINS && !inst.isEnemy && window.ACTIVE_SKINS[hero.id]) || null;
    const artKey = activeSkin || hero.id;

    const sideStars = opts.sideStars ? `<div class="zcard-side-stars ${opts.sideStars}">${starRowHTML(rar.stars, 17)}</div>` : '';
    const bottomStars = opts.sideStars ? '' : `<div class="zcard-stars">${starRowHTML(rar.stars, 14)}</div>`;

    return `
      <div class="zcard rar-${rar.code} tier-scale-${rar.id} ${opts.leader ? 'is-leader' : ''} ${opts.selected ? 'is-selected' : ''} ${activeSkin ? 'has-skin' : ''}"
           data-uid="${inst.uid || ''}">
        <div class="zcard-stage">
          <div class="zcard-window">
            <img src="ui/elem/${heroElem(hero)}.webp" alt="" class="zcard-bg-img">
          </div>
          <img src="frames/frame_${rar.code}.webp" alt="" class="zcard-frame-img" style="${frameStyle(rar.code)}">
          <div class="zcard-popout-layer">
            <img src="heroes_cut/${artKey}.webp?v=35" alt="" class="zcard-pop-img" onerror="this.style.display='none'">
          </div>

          ${opts.leader ? `<span class="leader-crown" title="Đội Trưởng">${ico('crown', 15)}</span>` : ''}
          ${inst.locked ? `<span class="card-lock">${ico('lock', 11)}</span>` : ''}
          ${sideStars}
          ${hero.role ? `<div class="zcard-role" title="${window.GAME_DATA.CLASSES[hero.role].name}">${roleBadgeSVG(hero.role)}</div>` : ''}
          ${opts.hideLv ? '' : `<div class="zcard-lv">LV:${inst.lv}</div>`}
        </div>
        ${bottomStars}
        ${opts.showName ? `<div class="zcard-name" style="color:${rar.color}">${hero.name}</div>` : ''}
      </div>`;
  }

  return { starSVG, starRowHTML, ico, roleBadgeSVG, heroPortraitSVG: heroPortraitHTML, heroPortraitHTML, equipSVG, matSVG, renderCardHTML, heroElem };
})();
