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

  // 6 KHUNG THẺ TO BẢN HƠN + CHẠM KHẮC ĐƯỜNG NÉT HOA VĂN CỔ ĐIỂN CHI TIẾT (Tông kim loại đúc trầm, không loang sáng neon!)
  function cardFrameSVG(rarCode) {
    const id = rarCode + '_' + (++svgSeq);
    // Hoa văn uốn lượn đối xứng dọc hai cột bên (Scrollwork Filigree)
    const sideFiligree = (strokeCol, op = '0.68') => `
      <g fill="none" stroke="${strokeCol}" stroke-width="1.15" stroke-linecap="round" opacity="${op}">
        <path d="M1.5,24 C4.5,28 4.5,34 1.5,38 C-1.5,42 -1.5,48 1.5,52 C4.5,56 4.5,62 1.5,66 C-1.5,70 -1.5,76 1.5,80"/>
        <path d="M98.5,24 C95.5,28 95.5,34 98.5,38 C101.5,42 101.5,48 98.5,52 C95.5,56 95.5,62 98.5,66 C101.5,70 101.5,76 98.5,80"/>
        <path d="M22,2.2 C28,4.8 36,4.8 42,2.2 M58,2.2 C64,4.8 72,4.8 78,2.2"/>
        <path d="M22,103.8 C28,101.2 36,101.2 42,103.8 M58,103.8 C64,101.2 72,101.2 78,103.8"/>
      </g>`;

    switch (rarCode) {
      // BẬC 0: KHUNG THIẾT GIÁP CHẠM VÂN XÍCH
      case 'white':
        return `<svg viewBox="-16 -16 132 138" class="frame-svg tier-0" preserveAspectRatio="none">
          <defs><linearGradient id="g_${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#94a3b8"/><stop offset="50%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
          <rect x="1.5" y="2.5" width="97" height="101" rx="5" fill="none" stroke="#06080d" stroke-width="8.5"/>
          <rect x="1.5" y="2.5" width="97" height="101" rx="5" fill="none" stroke="url(#g_${id})" stroke-width="5.6"/>
          <rect x="4.8" y="5.8" width="90.4" height="94.4" rx="3.5" fill="none" stroke="#cbd5e1" stroke-width="0.8" opacity="0.45"/>
          ${sideFiligree('#cbd5e1', '0.45')}
          <polygon points="1.5,2.5 11,2.5 2.5,11" fill="#94a3b8" stroke="#06080d" stroke-width="1"/>
          <polygon points="98.5,2.5 89,2.5 97.5,11" fill="#94a3b8" stroke="#06080d" stroke-width="1"/>
          <polygon points="1.5,103.5 11,103.5 2.5,95" fill="#64748b" stroke="#06080d" stroke-width="1"/>
          <polygon points="98.5,103.5 89,103.5 97.5,95" fill="#64748b" stroke="#06080d" stroke-width="1"/>
        </svg>`;

      // BẬC 1: KHUNG ĐẰNG VĂN LỤC BẢO (Hoa văn dây leo đồng-ngọc bích)
      case 'green':
        return `<svg viewBox="-16 -16 132 138" class="frame-svg tier-1" preserveAspectRatio="none">
          <defs><linearGradient id="g_${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22c55e"/><stop offset="50%" stop-color="#15803d"/><stop offset="100%" stop-color="#052e16"/></linearGradient></defs>
          <rect x="1" y="2" width="98" height="102" rx="6" fill="none" stroke="#06080d" stroke-width="9.8"/>
          <rect x="1" y="2" width="98" height="102" rx="6" fill="none" stroke="url(#g_${id})" stroke-width="6.8"/>
          <rect x="4.8" y="5.8" width="90.4" height="94.4" rx="3.5" fill="none" stroke="#86efac" stroke-width="0.9" opacity="0.5"/>
          ${sideFiligree('#bbf7d0', '0.6')}
          <path d="M-3,-2 L18,1 L12,7 L6,13 L1,19 Z" fill="#16a34a" stroke="#06080d" stroke-width="1.3"/>
          <path d="M103,-2 L82,1 L88,7 L94,13 L99,19 Z" fill="#16a34a" stroke="#06080d" stroke-width="1.3"/>
          <path d="M-3,108 L18,105 L12,99 L1,87 Z" fill="#14532d" stroke="#06080d" stroke-width="1.3"/>
          <path d="M103,108 L82,105 L88,99 L99,87 Z" fill="#14532d" stroke="#06080d" stroke-width="1.3"/>
          <polygon points="50,-3 55,2 50,7 45,2" fill="#22c55e" stroke="#06080d" stroke-width="1.1"/>
          <polygon points="50,109 55,104 50,99 45,104" fill="#15803d" stroke="#06080d" stroke-width="1.1"/>
        </svg>`;

      // BẬC 2: KHUNG BĂNG VĂN HIỆP SĨ LAM 4★ (Hoa văn bạc chạm khắc trên nền thép lam dày + ngọc bích 4 cạnh)
      case 'blue':
        return `<svg viewBox="-16 -16 132 138" class="frame-svg tier-2" preserveAspectRatio="none">
          <defs><linearGradient id="g_${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="48%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#172554"/></linearGradient></defs>
          <rect x="0" y="1" width="100" height="104" rx="6" fill="none" stroke="#06080d" stroke-width="11"/>
          <rect x="0" y="1" width="100" height="104" rx="6" fill="none" stroke="url(#g_${id})" stroke-width="7.8"/>
          <rect x="4.5" y="5.5" width="91" height="95" rx="3.5" fill="none" stroke="#93c5fd" stroke-width="1.1" opacity="0.62"/>
          ${sideFiligree('#bae6fd', '0.72')}
          <!-- Giáp góc chạm hoa văn bạc -->
          <path d="M-6,-4 L21,0 L14,7 L6,14 L0,23 L-4,9 Z" fill="#1e40af" stroke="#06080d" stroke-width="1.4"/>
          <path d="M-3,-1 L14,2 L6,10" fill="none" stroke="#93c5fd" stroke-width="1.1"/>
          <path d="M106,-4 L79,0 L86,7 L94,14 L100,23 L104,9 Z" fill="#1e40af" stroke="#06080d" stroke-width="1.4"/>
          <path d="M103,-1 L86,2 L94,10" fill="none" stroke="#93c5fd" stroke-width="1.1"/>
          <path d="M-6,110 L21,106 L13,98 L0,84 L-4,96 Z" fill="#172554" stroke="#06080d" stroke-width="1.4"/>
          <path d="M106,110 L79,106 L87,98 L100,84 L104,96 Z" fill="#172554" stroke="#06080d" stroke-width="1.4"/>
          <!-- Ngọc khảm giữa 4 cạnh -->
          <polygon points="50,-5 57,1.5 50,8 43,1.5" fill="#38bdf8" stroke="#06080d" stroke-width="1.3"/>
          <polygon points="50,111 56,105 50,99 44,105" fill="#2563eb" stroke="#06080d" stroke-width="1.3"/>
          <polygon points="-5,53 0,48 4,53 0,58" fill="#60a5fa" stroke="#06080d" stroke-width="1.1"/>
          <polygon points="105,53 100,48 96,53 100,58" fill="#60a5fa" stroke="#06080d" stroke-width="1.1"/>
        </svg>`;

      // BẬC 3: KHUNG MA VĂN HẮC ÁM TÍM 5★ (Hoa văn Gothic Baroque cuốn xoáy + vòm cánh dơi khắc gân bạc-vàng)
      case 'purple':
        return `<svg viewBox="-16 -16 132 138" class="frame-svg tier-3" preserveAspectRatio="none">
          <defs><linearGradient id="g_${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a855f7"/><stop offset="48%" stop-color="#6b21a8"/><stop offset="100%" stop-color="#2e1065"/></linearGradient></defs>
          <rect x="-1" y="0" width="102" height="106" rx="7" fill="none" stroke="#06080d" stroke-width="12.2"/>
          <rect x="-1" y="0" width="102" height="106" rx="7" fill="none" stroke="url(#g_${id})" stroke-width="8.8"/>
          <rect x="4" y="5" width="92" height="96" rx="3.5" fill="none" stroke="#d8b4fe" stroke-width="1.2" opacity="0.65"/>
          ${sideFiligree('#e9d5ff', '0.78')}
          <!-- Vòm cánh Gothic có gân hoa văn bên trong -->
          <path d="M-9,-7 C5,-8 16,-3 27,2 L16,9 L5,18 L0,30 C-4,17 -7,5 -9,-7 Z" fill="#6b21a8" stroke="#06080d" stroke-width="1.5"/>
          <path d="M-5,-3 C4,-3 12,0 20,3 M-3,4 L10,9" fill="none" stroke="#d8b4fe" stroke-width="1.1"/>
          <path d="M109,-7 C95,-8 84,-3 73,2 L84,9 L95,18 L100,30 C104,17 107,5 109,-7 Z" fill="#6b21a8" stroke="#06080d" stroke-width="1.5"/>
          <path d="M105,-3 C96,-3 88,0 80,3 M103,4 L90,9" fill="none" stroke="#d8b4fe" stroke-width="1.1"/>
          <path d="M-8,113 L24,107 L13,98 L0,83 L-6,98 Z" fill="#4c1d95" stroke="#06080d" stroke-width="1.5"/>
          <path d="M108,113 L76,107 L87,98 L100,83 L106,98 Z" fill="#4c1d95" stroke="#06080d" stroke-width="1.5"/>
          <!-- Hoa văn bệ đỡ cổ điển trên & dưới -->
          <path d="M33,-2 L42,-9 L50,-4 L58,-9 L67,-2 L59,5 L41,5 Z" fill="#581c87" stroke="#06080d" stroke-width="1.4"/>
          <polygon points="50,-7 55,0 50,5 45,0" fill="#c084fc"/>
          <polygon points="-7,53 -1,46 5,53 -1,60" fill="#9333ea" stroke="#06080d" stroke-width="1.2"/>
          <polygon points="107,53 101,46 95,53 101,60" fill="#9333ea" stroke="#06080d" stroke-width="1.2"/>
        </svg>`;

      // BẬC 4: KHUNG PHƯỢNG VĂN HOÀNG KIM CAM 6★ (Chạm khắc lông vũ đồng cổ, cánh phượng 3 tầng & bệ hoa văn hoàng gia!)
      case 'orange':
        return `<svg viewBox="-16 -16 132 138" class="frame-svg tier-4" preserveAspectRatio="none">
          <defs>
            <linearGradient id="g_${id}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e8c87d"/><stop offset="45%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/>
            </linearGradient>
          </defs>
          <rect x="-2.5" y="-1.5" width="105" height="109" rx="7" fill="none" stroke="#06080d" stroke-width="13.4"/>
          <rect x="-2.5" y="-1.5" width="105" height="109" rx="7" fill="none" stroke="url(#g_${id})" stroke-width="9.8"/>
          <rect x="3.5" y="4.5" width="93" height="97" rx="3.5" fill="none" stroke="#f7d788" stroke-width="1.3" opacity="0.75"/>
          ${sideFiligree('#fde68a', '0.85')}
          <!-- Cánh Phượng Hoàng 3 tầng khắc gân lông vũ -->
          <path d="M-14,10 L1,-3 L28,-2 L16,8 L4,21 L-2,54 L-11,42 L-8,28 L-14,22 Z" fill="url(#g_${id})" stroke="#06080d" stroke-width="1.5"/>
          <path d="M-9,14 L4,3 L19,2 M-8,26 L1,16 M-7,38 L-1,28" fill="none" stroke="#fef08a" stroke-width="1.15"/>
          <path d="M114,10 L99,-3 L72,-2 L84,8 L96,21 L102,54 L111,42 L108,28 L114,22 Z" fill="url(#g_${id})" stroke="#06080d" stroke-width="1.5"/>
          <path d="M109,14 L96,3 L81,2 M108,26 L99,16 M107,38 L101,28" fill="none" stroke="#fef08a" stroke-width="1.15"/>
          <!-- Giáp góc dưới & Bệ cuốn thư Hoàng Gia -->
          <path d="M-12,94 L2,109 L27,110 L14,99 L2,85 L-6,74 Z" fill="#92400e" stroke="#06080d" stroke-width="1.5"/>
          <path d="M112,94 L98,109 L73,110 L86,99 L98,85 L106,74 Z" fill="#92400e" stroke="#06080d" stroke-width="1.5"/>
          <path d="M28,108 C38,115 62,115 72,108 L64,102 L36,102 Z" fill="url(#g_${id})" stroke="#06080d" stroke-width="1.4"/>
          <path d="M30,-3 L40,-13 L50,-5 L60,-13 L70,-3 L60,6 L40,6 Z" fill="url(#g_${id})" stroke="#06080d" stroke-width="1.5"/>
          <circle cx="50" cy="-2" r="3.8" fill="#b91c1c" stroke="#fef08a" stroke-width="1"/>
        </svg>`;

      // BẬC 5: KHUNG LONG VĂN THẦN THOẠI ĐỎ 7★ (Đồ sộ nhất: Chạm vảy rồng + vân mây vàng dọc 2 cột + Sừng Rồng & Vuốt Rồng 4 góc!)
      case 'red':
      default:
        return `<svg viewBox="-16 -16 132 138" class="frame-svg tier-5" preserveAspectRatio="none">
          <defs>
            <linearGradient id="g_${id}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#b91c1c"/><stop offset="45%" stop-color="#7f1d1d"/><stop offset="85%" stop-color="#450a0a"/><stop offset="100%" stop-color="#92400e"/>
            </linearGradient>
            <linearGradient id="gold_${id}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#d4b06a"/><stop offset="100%" stop-color="#78350f"/>
            </linearGradient>
          </defs>
          <rect x="-3.5" y="-2.5" width="107" height="111" rx="8" fill="none" stroke="#06080d" stroke-width="14.8"/>
          <rect x="-3.5" y="-2.5" width="107" height="111" rx="8" fill="none" stroke="url(#g_${id})" stroke-width="11"/>
          <rect x="3" y="4" width="94" height="98" rx="3.5" fill="none" stroke="url(#gold_${id})" stroke-width="1.8"/>
          <!-- Hoa văn Vảy Rồng & Vân Mây Vàng Kim chạm suốt 4 cạnh -->
          ${sideFiligree('#f7d788', '0.92')}
          <g fill="none" stroke="#d4b06a" stroke-width="1" opacity="0.8">
            <path d="M-5,26 Q-1,22 2,26 Q-1,30 -5,34 Q-1,38 2,42 Q-1,46 -5,50 Q-1,54 2,58 Q-1,62 -5,66 Q-1,70 2,74"/>
            <path d="M105,26 Q101,22 98,26 Q101,30 105,34 Q101,38 98,42 Q101,46 105,50 Q101,54 98,58 Q101,62 105,66 Q101,70 98,74"/>
          </g>
          <!-- Sừng & Giáp Đầu Hỏa Long khổng lồ vươn cao 2 vai trên -->
          <path d="M-15,-11 C-3,-14 13,-8 30,-1 L17,9 L4,23 L-3,56 C-10,40 -13,15 -15,-11 Z" fill="url(#g_${id})" stroke="#06080d" stroke-width="1.6"/>
          <path d="M-12,-7 C-1,-9 12,-4 24,0 M-10,5 C-4,6 4,11 9,16 M-9,20 L0,28" fill="none" stroke="url(#gold_${id})" stroke-width="1.4"/>
          <path d="M115,-11 C103,-14 87,-8 70,-1 L83,9 L96,23 L103,56 C110,40 113,15 115,-11 Z" fill="url(#g_${id})" stroke="#06080d" stroke-width="1.6"/>
          <path d="M112,-7 C101,-9 88,-4 76,0 M110,5 C104,6 96,11 91,16 M109,20 L100,28" fill="none" stroke="url(#gold_${id})" stroke-width="1.4"/>
          <!-- Vuốt Rồng Vàng & Vây Đuôi Lửa quấn 2 góc dưới -->
          <path d="M-14,84 C-10,101 2,113 28,114 L17,101 L4,88 L-3,66 Z" fill="url(#g_${id})" stroke="#06080d" stroke-width="1.6"/>
          <path d="M-10,88 C-4,99 6,107 21,109 M-6,79 L4,91" fill="none" stroke="url(#gold_${id})" stroke-width="1.3"/>
          <path d="M114,84 C110,101 98,113 72,114 L83,101 L96,88 L103,66 Z" fill="url(#g_${id})" stroke="#06080d" stroke-width="1.6"/>
          <path d="M110,88 C104,99 94,107 79,109 M106,79 L96,91" fill="none" stroke="url(#gold_${id})" stroke-width="1.3"/>
          <!-- Bệ Long Ấn Đỉnh & Đáy -->
          <path d="M27,-2 L37,-14 L50,-5 L63,-14 L73,-2 L62,7 L38,7 Z" fill="#7f1d1d" stroke="#06080d" stroke-width="1.6"/>
          <path d="M30,-2 L38,-11 L50,-3 L62,-11 L70,-2" fill="none" stroke="url(#gold_${id})" stroke-width="1.5"/>
          <polygon points="50,-10 55,-1 50,5 45,-1" fill="url(#gold_${id})" stroke="#06080d" stroke-width="0.9"/>
          <path d="M26,109 C38,117 62,117 74,109 L64,101 L36,101 Z" fill="#7f1d1d" stroke="url(#gold_${id})" stroke-width="1.4"/>
        </svg>`;
    }
  }

  function heroPortraitHTML(hero, rarity = hero.baseRarity, big = false, skinId = null) {
    const rar = window.GAME_DATA.RARITIES[rarity] || window.GAME_DATA.RARITIES[0];
    const artKey = skinId || (window.ACTIVE_SKINS && window.ACTIVE_SKINS[hero.id]) || hero.id;
    return `
      <div class="portrait-box rar-aura-${rar.code} ${big ? 'is-big' : ''}">
        <img src="heroes/${artKey}.webp" onerror="this.src='heroes/${hero.id}.webp'" alt="${hero.name}" class="hero-img" loading="eager">
      </div>
    `;
  }

  function equipSVG(eq, lv = 0) {
    const rar = window.GAME_DATA.RARITIES[eq.rarity] || window.GAME_DATA.RARITIES[1];
    const glowCls = lv >= 12 ? 'eq-plus-max' : lv >= 7 ? 'eq-plus-mid' : '';
    return `
      <div class="eq-icon-frame eq-rar-${rar.code} ${glowCls}" title="${eq.name}${lv > 0 ? ' +' + lv : ''}" style="position:relative">
        <img src="equips/${eq.id}.webp" alt="${eq.name}" class="eq-img">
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

  function renderCardHTML(inst, opts = {}) {
    const hero = window.GAME_DATA.HEROES.find(h => h.id === inst.heroId) ||
                 (window.GAME_DATA.WORLD_BOSSES && window.GAME_DATA.WORLD_BOSSES.find(b => b.id === inst.heroId)) ||
                 window.GAME_DATA.HEROES[0];
    const rar = window.GAME_DATA.RARITIES[inst.rarity] || window.GAME_DATA.RARITIES[0];
    const activeSkin = opts.skinId || inst.skinId || (window.ACTIVE_SKINS && !inst.isEnemy && window.ACTIVE_SKINS[hero.id]) || null;
    const artKey = activeSkin || hero.id;

    let starsHTML = '';
    if (opts.sideStars) {
      starsHTML = `<div class="zcard-side-stars ${opts.sideStars}">${starRowHTML(rar.stars, 17)}</div>`;
    } else {
      const starSz = opts.leader ? 13 : 11;
      starsHTML = `<div class="zcard-stars">${starRowHTML(rar.stars, starSz)}</div>`;
    }

    return `
      <div class="zcard rar-${rar.code} tier-scale-${rar.id} ${opts.leader ? 'is-leader' : ''} ${opts.selected ? 'is-selected' : ''} ${activeSkin ? 'has-skin' : ''}"
           data-uid="${inst.uid || ''}">
        <div class="zcard-stage">
          <div class="zcard-window">
            <img src="heroes/${artKey}.webp" onerror="this.src='heroes/${hero.id}.webp'" alt="${hero.name}" class="zcard-bg-img">
          </div>
          <div class="zcard-frame-layer">
            ${cardFrameSVG(rar.code)}
          </div>
          <div class="zcard-popout-layer">
            <img src="heroes_cut/${artKey}.webp" alt="" class="zcard-pop-img" onerror="this.style.display='none'">
          </div>

          ${opts.leader ? `<span class="leader-crown" title="Đội Trưởng">${ico('crown', 15)}</span>` : ''}
          ${inst.locked ? `<span class="card-lock">${ico('lock', 11)}</span>` : ''}
          ${starsHTML}
          ${hero.role ? `<div class="zcard-role" title="${window.GAME_DATA.CLASSES[hero.role].name}">${roleBadgeSVG(hero.role)}</div>` : ''}
          ${opts.hideLv ? '' : `<div class="zcard-lv">LV:${inst.lv}</div>`}
        </div>
        ${opts.showName ? `<div class="zcard-name" style="color:${rar.color}">${hero.name}</div>` : ''}
      </div>`;
  }

  return { starSVG, starRowHTML, ico, roleBadgeSVG, heroPortraitSVG: heroPortraitHTML, heroPortraitHTML, equipSVG, matSVG, renderCardHTML };
})();
