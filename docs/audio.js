// ZELDA ARENA – Studio Audio Engine: Âm hiệu riêng 16 Tướng, Lò Rèn Cường Hóa, Đột Phá Tiến Hóa, Kèn Đồng Chiến Thắng/Thất Bại
window.SFX = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Nốt nhạc có ADSR mượt & bộ lọc ấm như nhạc cụ thật (kèn đồng, chuông, đàn hạc, trống trận)
  function voice(freq, dur, opts = {}) {
    const c = ensure();
    if (!c) return;
    const {
      type = 'sine',
      vol = 0.12,
      slideTo = null,
      delay = 0,
      attack = 0.012,
      cutoff = 4200,
      detune = 0
    } = opts;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const flt = c.createBiquadFilter();
    const g = c.createGain();

    osc.type = type;
    osc.detune.value = detune;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, t0);

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  // Giả lập tiếng Kèn Đồng (Brass Horn) dày & hào hùng bằng 2 oscillator lệch nhẹ + lowpass mở dần
  function brassNote(freq, dur, vol = 0.11, delay = 0) {
    voice(freq, dur, { type: 'sawtooth', vol, delay, attack: 0.035, cutoff: 1750, detune: -5 });
    voice(freq, dur, { type: 'triangle', vol: vol * 0.85, delay, attack: 0.025, cutoff: 2400, detune: 5 });
    voice(freq * 0.5, dur * 0.9, { type: 'sine', vol: vol * 0.5, delay, attack: 0.03, cutoff: 800 });
  }

  // Trống trận Timpani trầm hùng
  function warDrum(freq = 110, dur = 0.28, vol = 0.26, delay = 0) {
    voice(freq, dur, { type: 'sine', vol, slideTo: 32, delay, attack: 0.005, cutoff: 500 });
    filteredNoise(dur * 0.65, 520, 95, 'lowpass', 1.1, vol * 0.7, delay);
  }

  function filteredNoise(dur, fStart, fEnd, filterType = 'bandpass', Q = 2.0, vol = 0.18, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 0.55);
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const flt = c.createBiquadFilter();
    flt.type = filterType;
    flt.Q.value = Q;
    flt.frequency.setValueAtTime(Math.max(40, fStart), t0);
    if (fEnd && fEnd !== fStart) {
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), t0 + dur);
    }

    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(flt);
    flt.connect(g);
    g.connect(c.destination);
    src.start(t0);
  }

  // ================= ÂM THANH CHIẾN ĐẤU THEO VŨ KHÍ TƯỚNG =================
  function swordSlash(heavy = false) {
    filteredNoise(heavy ? 0.28 : 0.16, 3800, 780, 'bandpass', 2.5, heavy ? 0.24 : 0.17);
    voice(1760, 0.09, { type: 'triangle', vol: 0.08, slideTo: 640 });
    voice(2640, 0.07, { type: 'sine', vol: 0.06, slideTo: 1120, delay: 0.01 });
    warDrum(138, 0.14, heavy ? 0.24 : 0.16, 0.04);
  }

  function heavySlam(ult = false) {
    filteredNoise(0.14, 1400, 260, 'bandpass', 1.4, 0.16);
    const d = ult ? 0.18 : 0.05;
    warDrum(155, ult ? 0.44 : 0.24, ult ? 0.34 : 0.22, d);
    voice(580, 0.15, { type: 'triangle', vol: 0.095, slideTo: 410, delay: d });
    voice(890, 0.12, { type: 'sine', vol: 0.075, slideTo: 670, delay: d + 0.01 });
  }

  function arrowIce(isIce = true, ult = false) {
    voice(295, 0.07, { type: 'triangle', vol: 0.11, slideTo: 140 });
    filteredNoise(0.15, 2400, 4200, 'bandpass', 3.2, 0.14, 0.02);
    const hitT = ult ? 0.22 : 0.11;
    if (isIce) {
      filteredNoise(ult ? 0.32 : 0.18, 4800, 1800, 'highpass', 1.5, 0.16, hitT);
      [2450, 3120, 3860, 2780].forEach((f, i) => {
        if (!ult && i > 1) return;
        voice(f, 0.15, { type: 'sine', vol: 0.07, slideTo: f * 0.86, delay: hitT + i * 0.035 });
      });
    } else {
      filteredNoise(0.16, 1800, 450, 'bandpass', 1.8, 0.18, hitT);
      warDrum(150, 0.13, 0.18, hitT);
    }
  }

  function poisonDart(ult = false) {
    filteredNoise(0.08, 1600, 3200, 'bandpass', 4.0, 0.16);
    voice(420, 0.06, { type: 'sine', vol: 0.12, slideTo: 840 });
    if (ult) {
      voice(240, 0.09, { type: 'sine', vol: 0.11, slideTo: 470, delay: 0.10 });
      voice(285, 0.09, { type: 'sine', vol: 0.11, slideTo: 530, delay: 0.24 });
      warDrum(130, 0.36, 0.28, 0.40);
      filteredNoise(0.32, 950, 220, 'lowpass', 2.2, 0.24, 0.40);
      voice(640, 0.18, { type: 'triangle', vol: 0.08, slideTo: 210, delay: 0.44 });
    } else {
      warDrum(175, 0.11, 0.14, 0.11);
    }
  }

  function magicBlast(style = 'arcane', ult = false) {
    if (style === 'laser' && ult) {
      voice(320, 0.24, { type: 'sine', vol: 0.13, slideTo: 1720 });
      filteredNoise(0.48, 2200, 420, 'bandpass', 1.1, 0.28, 0.22);
      voice(145, 0.45, { type: 'sawtooth', vol: 0.16, slideTo: 48, delay: 0.22, cutoff: 1400 });
      voice(880, 0.36, { type: 'triangle', vol: 0.11, slideTo: 440, delay: 0.22 });
    } else if (style === 'clock' && ult) {
      [0, 0.065, 0.12, 0.165, 0.20].forEach(t => voice(2100, 0.025, { type: 'square', vol: 0.06, slideTo: 1250, delay: t, cutoff: 3000 }));
      voice(820, 0.26, { type: 'sine', vol: 0.12, slideTo: 170, delay: 0.22 });
      warDrum(128, 0.40, 0.30, 0.28);
    } else if (style === 'cards') {
      filteredNoise(0.07, 4500, 2200, 'highpass', 2.0, 0.14);
      const n = ult ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const d = 0.09 + i * 0.09;
        filteredNoise(0.12, 2000, 500, 'bandpass', 1.8, 0.16, d);
        voice(520 + i * 145, 0.14, { type: 'triangle', vol: 0.11, slideTo: 190, delay: d });
      }
    } else {
      filteredNoise(ult ? 0.34 : 0.16, 1800, 320, 'bandpass', 1.6, ult ? 0.24 : 0.15);
      voice(ult ? 560 : 440, ult ? 0.30 : 0.14, { type: 'triangle', vol: 0.13, slideTo: 125 });
      if (ult) warDrum(118, 0.35, 0.26, 0.12);
    }
  }

  // ================= ÂM HIỆU KHÍ THẾ ĐẶC TRƯNG RIÊNG CHO TỪNG VỊ TƯỚNG (KHI MỞ THẺ / CHỌN TƯỚNG / NÂNG CẤP) =================
  function heroSignature(heroId) {
    switch (heroId) {
      case 'phong_ba': // Tiếng rút kiếm Katana ngân lạnh + gió lốc cuốn
        voice(1320, 0.22, { type: 'sine', vol: 0.09, slideTo: 2680 });
        filteredNoise(0.32, 900, 2800, 'bandpass', 3.0, 0.13, 0.03);
        voice(587, 0.28, { type: 'triangle', vol: 0.08, delay: 0.08 });
        break;
      case 'cong_ly': // Tiếng Tù Và Đại Tướng + Kiếm Vàng ngân vang
        brassNote(293.66, 0.22, 0.10, 0);
        brassNote(440.00, 0.34, 0.12, 0.12);
        voice(1760, 0.18, { type: 'sine', vol: 0.05, delay: 0.14 });
        break;
      case 'thai_duong':
      case 'chien_than': // Tiếng gõ khiên đồng Sparta & trống trận
        warDrum(125, 0.22, 0.22, 0);
        voice(680, 0.18, { type: 'triangle', vol: 0.10, slideTo: 510, delay: 0.03 });
        brassNote(329.63, 0.28, 0.10, 0.10);
        break;
      case 'anh_vu': // Bóng tối tàng hình lướt gió + song đao bén nhọn
        filteredNoise(0.20, 2600, 480, 'bandpass', 2.2, 0.15);
        voice(2200, 0.07, { type: 'sine', vol: 0.08, slideTo: 950, delay: 0.06 });
        voice(2480, 0.08, { type: 'sine', vol: 0.08, slideTo: 1100, delay: 0.13 });
        break;
      case 'cung_bang': // Gió tuyết lạnh + chuông băng pha lê
        filteredNoise(0.28, 1800, 3600, 'bandpass', 3.6, 0.10);
        [2093, 2637, 3136].forEach((f, i) => voice(f, 0.22, { type: 'sine', vol: 0.065, delay: i * 0.06 }));
        break;
      case 'nam_doc': // Còi trinh sát tinh nghịch
        voice(587, 0.08, { type: 'sine', vol: 0.10, slideTo: 784, delay: 0 });
        voice(784, 0.08, { type: 'sine', vol: 0.10, slideTo: 987, delay: 0.09 });
        voice(1174, 0.14, { type: 'triangle', vol: 0.09, delay: 0.18 });
        break;
      case 'ung_nhan': // Tiếng chim ưng ngân cao vút + lên dây nỏ
        voice(1860, 0.22, { type: 'sine', vol: 0.085, slideTo: 1240 });
        voice(1560, 0.18, { type: 'triangle', vol: 0.07, slideTo: 980, delay: 0.08 });
        break;
      case 'thoi_gian': // Tiếng lên dây cót đồng hồ cơ nhanh + tiếng búng thời không
        [0, 0.045, 0.09, 0.135].forEach(t => voice(1850 + t * 1500, 0.025, { type: 'square', vol: 0.05, cutoff: 2800, delay: t }));
        voice(987.77, 0.24, { type: 'sine', vol: 0.10, slideTo: 1480, delay: 0.18 });
        break;
      case 'nguyet_anh': // Chuông đền Huyết Nguyệt trầm huyền bí + lưỡi liềm ngân
        voice(220, 0.42, { type: 'sine', vol: 0.14 });
        voice(659.25, 0.36, { type: 'triangle', vol: 0.09, delay: 0.04 });
        voice(987.77, 0.30, { type: 'sine', vol: 0.07, delay: 0.10 });
        break;
      case 'than_bai': // Tiếng xào bộ bài ma thuật xoẹt-tách
        [0, 0.03, 0.06, 0.09, 0.12].forEach(t => filteredNoise(0.035, 3800, 2000, 'highpass', 1.8, 0.11, t));
        voice(880, 0.18, { type: 'triangle', vol: 0.09, delay: 0.16 });
        break;
      case 'ho_ly': // Chuông mê hoặc ngân lung linh
        [784, 987.77, 1174.66, 1567.98].forEach((f, i) => voice(f, 0.22, { type: 'sine', vol: 0.075, delay: i * 0.055 }));
        break;
      case 'quang_cau': // Hợp âm lăng kính ánh sáng rực rỡ
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => voice(f, 0.24, { type: 'triangle', vol: 0.065, delay: i * 0.04 }));
        break;
      case 'tinh_tu': // Đàn hạc sao trời êm dịu
        [587.33, 739.99, 880, 1174.66].forEach((f, i) => voice(f, 0.28, { type: 'sine', vol: 0.08, delay: i * 0.065 }));
        break;
      case 'ngo_khong': // Tiếng múa Gậy Như Ý vù-vù xé gió + chuông kim cô vang dội
        filteredNoise(0.28, 700, 2400, 'bandpass', 2.4, 0.16);
        voice(320, 0.14, { type: 'triangle', vol: 0.12, slideTo: 640 });
        voice(1318.5, 0.25, { type: 'sine', vol: 0.085, delay: 0.12 });
        break;
      case 'kiem_thanh': // Tiếng lướt kiếm Alpha cực tốc 3 nhịp sắc lẹm
        [0, 0.06, 0.12].forEach((t, i) => {
          filteredNoise(0.06, 3600, 1400, 'bandpass', 3.0, 0.13, t);
          voice(1400 + i * 350, 0.07, { type: 'sine', vol: 0.08, slideTo: 800, delay: t });
        });
        break;
      case 'ba_vuong': // Tiếng gầm chiến vương trầm dữ dội & đại đao băng rít
        brassNote(146.83, 0.32, 0.14, 0);
        filteredNoise(0.24, 1600, 420, 'bandpass', 1.8, 0.15, 0.05);
        break;
      case 'may_cat': // Tiếng bổ rìu sắt nặng nề
        warDrum(115, 0.28, 0.26, 0);
        voice(480, 0.18, { type: 'sawtooth', vol: 0.10, slideTo: 180, cutoff: 1400, delay: 0.04 });
        break;
      case 'trieu_van': // Tiếng thương Bạch Ngân Long rền sấm
        filteredNoise(0.22, 1400, 3800, 'bandpass', 2.6, 0.15);
        brassNote(392.00, 0.26, 0.11, 0.06);
        voice(1568, 0.20, { type: 'triangle', vol: 0.08, delay: 0.10 });
        break;
      case 'quy_kiem': // Đôi cánh Quỷ Vương vỗ gió + hợp âm tận thế trầm hùng
        filteredNoise(0.32, 500, 140, 'lowpass', 1.2, 0.22);
        brassNote(110.00, 0.42, 0.14, 0.04);
        brassNote(164.81, 0.38, 0.11, 0.08);
        break;
      case 'hoang_tu':
      case 'than_ca_sau': // Địa chấn đá vỡ & quyền trượng sa mạc
        warDrum(105, 0.32, 0.26, 0);
        brassNote(220.00, 0.28, 0.11, 0.05);
        break;
      case 'tho_san_dem': // Tiếng lẫy nỏ bạc & dơi đêm vỗ cánh
        voice(2400, 0.06, { type: 'triangle', vol: 0.09, slideTo: 1200 });
        filteredNoise(0.18, 2800, 1200, 'bandpass', 2.8, 0.12, 0.04);
        break;
      case 'phao_thu': // Tiếng còi tên lửa rít vui nhộn
        voice(480, 0.22, { type: 'sine', vol: 0.10, slideTo: 1420 });
        warDrum(140, 0.18, 0.18, 0.18);
        break;
      case 'nha_tham_hiem':
      case 'tay_sung': // Tiếng nạp đạn súng ánh sáng đôi
        voice(980, 0.08, { type: 'triangle', vol: 0.09, slideTo: 1680 });
        voice(1180, 0.09, { type: 'triangle', vol: 0.09, slideTo: 1960, delay: 0.08 });
        break;
      case 'nu_hoang_gai': // 3 Quả cầu hư không ngân âm trầm
        [261.63, 311.13, 392.00].forEach((f, i) => voice(f, 0.28, { type: 'sawtooth', vol: 0.08, cutoff: 1200, delay: i * 0.05 }));
        break;
      case 'nguoi_may': // Tiếng dòng điện cao thế xẹt lửa
        [0, 0.05, 0.10].forEach(t => voice(340 + t * 2200, 0.045, { type: 'sawtooth', vol: 0.09, cutoff: 2600, delay: t }));
        break;
      case 'cam_ca': // Hợp âm Đại Cầm Sư du dương 5 nốt
        [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) => voice(f, 0.34, { type: 'sine', vol: 0.08, delay: i * 0.05 }));
        break;
      case 'hoa_vuong': // Tiếng lửa bùng cháy dữ dội
        filteredNoise(0.30, 950, 280, 'lowpass', 1.5, 0.22);
        voice(360, 0.22, { type: 'triangle', vol: 0.10, slideTo: 140 });
        break;
      default:
        voice(440, 0.12, { type: 'triangle', vol: 0.08, slideTo: 587 });
    }
  }

  return {
    toggle() { muted = !muted; return !muted; },
    isOn() { return !muted; },

    click() { voice(560, 0.045, { type: 'sine', vol: 0.065, slideTo: 760 }); },
    tab() { voice(420, 0.055, { type: 'triangle', vol: 0.07, slideTo: 620 }); },

    // Tiếng khóa giáp & gài vũ khí kim loại khi mặc/tháo Trang Bị MOBA
    equipWear() {
      filteredNoise(0.06, 2600, 900, 'bandpass', 2.4, 0.14);
      voice(320, 0.08, { type: 'triangle', vol: 0.12, slideTo: 180 });
      voice(1240, 0.12, { type: 'sine', vol: 0.08, slideTo: 1680, delay: 0.05 });
    },
    equipRemove() {
      voice(620, 0.08, { type: 'triangle', vol: 0.09, slideTo: 310 });
      filteredNoise(0.05, 1600, 700, 'bandpass', 2.0, 0.10, 0.02);
    },

    // Tiếng túi tiền vàng leng keng khi mua bán / nhận thưởng
    coinGain() {
      [1568, 2093, 2637].forEach((f, i) => voice(f, 0.13, { type: 'sine', vol: 0.075, delay: i * 0.045 }));
    },

    // Tiếng đổi đối thủ / chạm trán nảy lửa trên bàn cờ PvP
    roll() {
      filteredNoise(0.09, 2400, 850, 'bandpass', 2.0, 0.13);
      warDrum(130, 0.14, 0.16, 0.02);
      voice(520, 0.09, { type: 'triangle', vol: 0.08, slideTo: 740, delay: 0.04 });
    },

    // Phát âm hiệu riêng của từng vị tướng!
    heroSignature,

    heroAttack(heroId, isUlt = false) {
      switch (heroId) {
        case 'phong_ba':
        case 'anh_vu':
        case 'kiem_thanh':
        case 'ba_vuong':
          swordSlash(isUlt);
          if (isUlt && (heroId === 'phong_ba' || heroId === 'kiem_thanh')) {
            setTimeout(() => swordSlash(false), 140);
            setTimeout(() => swordSlash(true), 280);
          }
          break;
        case 'cong_ly':
        case 'thai_duong':
        case 'chien_than':
        case 'linh_khien':
        case 'ngo_khong':
        case 'may_cat':
        case 'trieu_van':
        case 'quy_kiem':
        case 'hoang_tu':
        case 'than_ca_sau':
        case 'nguoi_may':
          heavySlam(isUlt);
          break;
        case 'cung_bang':
          arrowIce(true, isUlt);
          break;
        case 'ung_nhan':
        case 'tho_san_dem':
          arrowIce(false, isUlt);
          break;
        case 'tay_sung':
        case 'nha_tham_hiem':
          magicBlast('cards', isUlt);
          break;
        case 'phao_thu':
        case 'hoa_vuong':
          poisonDart(isUlt);
          break;
        case 'nam_doc':
          poisonDart(isUlt);
          break;
        case 'quang_cau':
          magicBlast('laser', isUlt);
          break;
        case 'thoi_gian':
          magicBlast('clock', isUlt);
          break;
        case 'than_bai':
          magicBlast('cards', isUlt);
          break;
        case 'tinh_tu':
        case 'cam_ca':
          if (isUlt) this.heal();
          else magicBlast('arcane', false);
          break;
        default:
          magicBlast('arcane', isUlt);
      }
    },

    hit() { warDrum(135, 0.11, 0.18); },
    crit() {
      warDrum(165, 0.17, 0.26);
      filteredNoise(0.15, 2800, 350, 'bandpass', 1.3, 0.22);
      voice(960, 0.10, { type: 'triangle', vol: 0.10, slideTo: 380, delay: 0.01 });
    },
    skill() {
      filteredNoise(0.18, 800, 2600, 'bandpass', 2.2, 0.14);
      voice(360, 0.16, { type: 'sine', vol: 0.10, slideTo: 720 });
    },
    heal() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => voice(f, 0.26, { type: 'sine', vol: 0.095, delay: i * 0.065 }));
    },

    // ================= CƯỜNG HÓA LÒ RÈN: Hút hồn thẻ + Búa đập đe thép KENG + Hào quang tướng =================
    enhanceForge(heroId = null, skillUp = false) {
      // 3 nhịp hút năng lượng thẻ nguyên liệu tăng tốc
      [0, 0.09, 0.17].forEach((t, i) => {
        voice(240 + i * 110, 0.09, { type: 'sine', vol: 0.11, slideTo: 420 + i * 150, delay: t });
        filteredNoise(0.07, 900 + i * 400, 1800, 'bandpass', 2.5, 0.10, t);
      });
      // Nhát búa lò rèn đập đe thép KENG!
      warDrum(145, 0.24, 0.24, 0.26);
      voice(1180, 0.26, { type: 'triangle', vol: 0.12, slideTo: 1120, delay: 0.26 });
      voice(1770, 0.22, { type: 'sine', vol: 0.08, delay: 0.26 });
      // Hợp âm thăng cấp ấm
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        voice(f, 0.22, { type: 'triangle', vol: 0.09, delay: 0.30 + i * 0.055 });
      });
      if (skillUp) {
        // Nổ thêm hồi kèn vàng khi lên cấp Tuyệt Kỹ!
        brassNote(783.99, 0.20, 0.11, 0.52);
        brassNote(1046.5, 0.35, 0.13, 0.65);
      }
      if (heroId) setTimeout(() => heroSignature(heroId), 440);
    },

    levelUp(heroId = null) {
      this.enhanceForge(heroId, false);
    },

    // ================= TIẾN HÓA / TẾ ĐÀN: Tụ ấn sấm sét -> Phá phong ấn ẦM -> Kèn đồng Thăng Hoa + Khí thế Tướng =================
    evolveAscend(heroId = null, rarity = 3) {
      // Tụ năng lượng rung trầm vút lên
      voice(110, 0.36, { type: 'sawtooth', vol: 0.14, slideTo: 440, cutoff: 1200 });
      filteredNoise(0.36, 400, 3200, 'bandpass', 2.0, 0.18);
      // Nổ vỡ phong ấn!
      warDrum(160, 0.45, 0.32, 0.35);
      filteredNoise(0.38, 2800, 220, 'lowpass', 1.1, 0.24, 0.35);
      // Kèn đồng & chuông thánh thăng bậc (bậc Cam/Đỏ Rồng ngân cao hơn!)
      const notes = rarity >= 4
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : [440, 554.37, 659.25, 880];
      notes.forEach((f, i) => {
        brassNote(f, 0.32, 0.11, 0.38 + i * 0.08);
        voice(f * 2, 0.24, { type: 'sine', vol: 0.055, delay: 0.40 + i * 0.08 });
      });
      if (heroId) setTimeout(() => heroSignature(heroId), 680);
    },

    evolve(heroId = null) {
      this.evolveAscend(heroId, 4);
    },

    // ================= NHẠC HIỆU KẾT QUẢ TRẬN ĐẤU (DÀN KÈN ĐỒNG & TRỐNG TRẬN HOÀNH TRÁNG) =================
    win(mvpHeroId = null) {
      // Trống trận mở màn + Fanfare Kèn Đồng Khải Hoàn (C5 - G4 - C5 - E5 - G5 ===> Hợp âm C Major lớn!)
      warDrum(120, 0.22, 0.26, 0);
      warDrum(135, 0.22, 0.24, 0.13);
      const melody = [
        { f: 523.25, d: 0.13, t: 0.00 },
        { f: 392.00, d: 0.11, t: 0.13 },
        { f: 523.25, d: 0.13, t: 0.24 },
        { f: 659.25, d: 0.16, t: 0.37 },
        { f: 783.99, d: 0.20, t: 0.53 },
        { f: 1046.50, d: 0.58, t: 0.73 }
      ];
      melody.forEach(n => brassNote(n.f, n.d + 0.06, 0.12, n.t));
      // Bè hòa âm dày ở nốt kết Khải Hoàn (0.73s)
      warDrum(110, 0.48, 0.30, 0.73);
      brassNote(523.25, 0.58, 0.10, 0.73);
      brassNote(659.25, 0.58, 0.10, 0.73);
      // Tiếng vàng chiến lợi phẩm lấp lánh
      [1568, 2093, 2637].forEach((f, i) => voice(f, 0.20, { type: 'sine', vol: 0.06, delay: 0.82 + i * 0.06 }));
      if (mvpHeroId) setTimeout(() => heroSignature(mvpHeroId), 920);
    },

    lose() {
      // Hồi tù và trầm buồn bi tráng trên nền trống trầm (Dm -> Bb -> A -> Dm)
      warDrum(95, 0.42, 0.24, 0);
      filteredNoise(0.55, 700, 180, 'lowpass', 1.2, 0.14, 0.05);
      const dirge = [
        { f: 293.66, d: 0.26, t: 0.02 }, // D4
        { f: 261.63, d: 0.26, t: 0.28 }, // C4
        { f: 233.08, d: 0.28, t: 0.54 }, // Bb3
        { f: 220.00, d: 0.55, t: 0.82 }  // A3
      ];
      dirge.forEach(n => brassNote(n.f, n.d + 0.08, 0.105, n.t));
      voice(146.83, 0.65, { type: 'sine', vol: 0.15, delay: 0.82, cutoff: 400 });
    }
  };
})();
