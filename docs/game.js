// Zelda Arena – Core Game Engine
(() => {
  const SAVE_KEY = 'zelda_arena_save_v4';
  // Mùa chơi: tăng số này để đưa TẤT CẢ người chơi về đầu game (bản lưu cũ trên máy & trên mây bị bỏ qua, chỉ giữ tên)
  const SEASON = 2;
  const isOldSeason = o => !o || typeof o !== 'object' || (o.season || 1) < SEASON;
  const D = window.GAME_DATA;
  const ART = window.ART;
  const SFX = window.SFX;

  let state = null;
  let currentScreen = 'home';
  let ui = {
    detailUid: null,
    detailTab: 'equip', // equip | info | pk
    detailReturnTo: 'home',
    formCell: null,
    formPendingUid: null,
    formRoleFilter: 'all',
    formationReturnTo: 'home',
    enhanceTargetUid: null,
    enhanceFodders: [],
    evolveTargetUid: null,
    forgeCardUid: null,
    forgeSlotIdx: 0,
    forgeTab: 'craft', // craft | hammer
    craftTargetId: 'eq_cung_xanh',
    craftParentStack: [],
    craftTierFilter: 'all', // all | ready | mid | high
    enhFxMsg: '',
    enhFxAt: 0,
    forgeFxMsg: '',
    forgeFxOk: true,
    forgeFxAt: 0,
    bossIdx: 0,
    huntChapter: 0,
    selectedFriendId: 'f1',
    swapCellFrom: null,
    pvpEnemy: null,
    pvpTimer: 60,
    pvpBonusReward: false,
    altarSlots: [null, null, null, null, null],
    bagTab: 'cards', // cards | equips | mats
    plazaTab: 'shop', // shop | top | friends
    shopEqFilter: 'all', // all | high | mid
    battle: null
  };

  let tickTimer = null;

  // ================= KHỞI TẠO & LƯU TRỮ =================
  function uid() {
    return 'c_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function makeCard(heroId, lv = 1, rarity = null) {
    const h = D.HEROES.find(x => x.id === heroId) || D.HEROES[0];
    return {
      uid: uid(),
      heroId: h.id,
      lv,
      exp: 0,
      rarity: rarity !== null ? rarity : h.baseRarity,
      skillLv: 1,
      equips: [null, null, null, null, null, null], // 6 ô tự do chuẩn MOBA
      equipLvs: [0, 0, 0, 0, 0, 0], // Cấp rèn +0 -> +15 cho từng ô trang bị
      locked: false,
      wins: 0
    };
  }

  function makeDefaultSave() {
    const cLead  = makeCard('nam_doc', 26, 2);    // Đội trưởng Trinh Sát Nấm Độc 4★ LV 26
    const cTank  = makeCard('cong_ly', 20, 2);    // Đại Tướng Công Lý 4★ (Bổ Đại Kiếm Hoàng Kim)
    const cIce   = makeCard('cung_bang', 18, 2);  // Nữ Cung Băng Giá 4★ (Bắn Đại Tiễn Băng)
    const cHeal  = makeCard('tinh_tu', 16, 2);    // Tinh Linh Tinh Tú 4★ (Mưa Sao Hồi Máu)
    const cMin1  = makeCard('linh_khien', 5, 0);  // Lính Khiên Gỗ cổ điển

    cLead.equips[0] = 'eq_cung_xanh';
    cLead.equips[1] = 'eq_kiem_dai';
    cTank.equips[0] = 'eq_khien_bang';
    cTank.equips[1] = 'eq_giap_lua';
    cHeal.equips[0] = 'eq_truong_bang';

    // Tướng dự bị & thẻ lính trong túi đồ
    const extra1 = makeCard('quang_cau', 15, 3);  // Tiểu Thư Ánh Sáng 5★ (Bắn Cầu Vồng Tối Thượng)
    const extra2 = makeCard('than_bai', 15, 3);   // Thần Bài Ma Thuật 5★ (Phi 3 Lá Bài)
    const f1 = makeCard('linh_khien', 1, 0);
    const f2 = makeCard('linh_khien', 1, 0);
    const f3 = makeCard('linh_phep', 1, 1);
    const f4 = makeCard('linh_phep', 1, 1);
    const f5 = makeCard('linh_phep', 1, 1);

    return {
      season: SEASON,
      name: 'ZeldaMaster',
      lv: 16,
      exp: 45,
      pveEn: 112,
      pveMax: 120,
      pveNextAt: Date.now() + 240000,
      pvpEn: 520,
      pvpMax: 600,
      pvpNextAt: Date.now() + 90000,
      gems: 1200,
      gold: 120000,
      friendPts: 300,
      trophies: 165,
      cards: [cLead, cTank, cIce, cHeal, cMin1, extra1, extra2, f1, f2, f3, f4, f5],
      squad: [cLead.uid, cTank.uid, cIce.uid, cHeal.uid, cMin1.uid],
      formation: [cTank.uid, cMin1.uid, null, cLead.uid, cHeal.uid, cIce.uid],
      equipBag: [
        'eq_dao_gam', 'eq_hong_ngoc', 'eq_cuoc_chim', 'eq_sach_cu', 'eq_giap_vai', 'eq_ao_khang',
        'eq_gang_chi_mang', 'eq_gay_phep', 'eq_kiem_dai', 'eq_nhan_phep'
      ],
      starterFragsV1: true,
      mats: [5, 4, 3, 2, 0], // Đủ nguyên liệu thử Tiến Hóa Lam -> Tím ngay!
      clearedStage: 2,
      usedCodes: [],
      friendGiftedDay: '',
      quests: { hunt: 0, pvp: 0, enhance: 0, claimed: {} },
      hammers: 15,
      ownedSkins: [],
      activeSkins: {},
      spells: ['ignite', 'heal'],
      towerFloor: 1,
      afkLastAt: Date.now() - 2400000,
      afkFastDay: '',
      battleSpeed: 1,
      worldBoss: { day: '', triesLeft: 3, dmg: { boss_elder_dragon: 0, boss_void_baron: 0 }, claimed: {} },
      cup: { round: 0, pool: null, titles: 0 }
    };
  }

  function syncGlobalSkins() {
    if (!state.activeSkins) state.activeSkins = {};
    window.ACTIVE_SKINS = state.activeSkins;
  }

  function normalizeStateInPlace() {
    if (!state || typeof state !== 'object') state = makeDefaultSave();
    if (!state.name || typeof state.name !== 'string') state.name = 'ZeldaMaster';
    if (!Array.isArray(state.cards) || !state.cards.length) {
      const def = makeDefaultSave();
      state.cards = def.cards;
      state.squad = def.squad;
      state.formation = def.formation;
    }
    if (!Array.isArray(state.squad)) state.squad = [state.cards[0].uid, null, null, null, null];
    if (!Array.isArray(state.formation) || state.formation.length < 6) state.formation = [state.cards[0].uid, null, null, null, null, null];
    if (!Array.isArray(state.equipBag)) state.equipBag = [];
    if (!state.starterFragsV1) {
      // Tặng túi mảnh trang bị nhỏ khởi đầu cho cả tài khoản cũ để ghép lên đồ lớn ngay!
      state.equipBag.push('eq_dao_gam', 'eq_hong_ngoc', 'eq_cuoc_chim', 'eq_sach_cu', 'eq_giap_vai', 'eq_ao_khang');
      state.starterFragsV1 = true;
    }
    if (!Array.isArray(state.mats) || state.mats.length < 5) state.mats = [0, 0, 0, 0, 0];
    if (!Array.isArray(state.usedCodes)) state.usedCodes = [];
    if (!state.quests || typeof state.quests !== 'object') state.quests = { hunt: 0, pvp: 0, enhance: 0, claimed: {} };
    if (!state.quests.claimed) state.quests.claimed = {};
    if (!Array.isArray(state.spells) || state.spells.length < 2) state.spells = ['ignite', 'heal'];
    if (!Array.isArray(state.ownedSkins)) state.ownedSkins = [];
    if (!state.activeSkins) state.activeSkins = {};
    if (typeof state.hammers !== 'number') state.hammers = 15;
    if (typeof state.towerFloor !== 'number' || state.towerFloor < 1) state.towerFloor = 1;
    if (state.battleSpeed !== 1 && state.battleSpeed !== 2) state.battleSpeed = 1;
    if (!state.afkLastAt) state.afkLastAt = Date.now() - 1800000;
    if (!state.worldBoss) state.worldBoss = { day: '', triesLeft: 3, dmg: {}, claimed: {} };
    if (!state.worldBoss.dmg) state.worldBoss.dmg = {};
    if (!state.worldBoss.claimed) state.worldBoss.claimed = {};
    if (!state.cup) state.cup = { round: 0, pool: null, titles: 0 };
    const today = new Date().toISOString().slice(0, 10);
    if (state.worldBoss.day !== today) {
      state.worldBoss.day = today;
      state.worldBoss.triesLeft = 3;
    }
    (state.cards || []).forEach(c => {
      if (!Array.isArray(c.equips) || c.equips.length < 6) c.equips = [null, null, null, null, null, null];
      if (!Array.isArray(c.equipLvs) || c.equipLvs.length < 6) c.equipLvs = [0, 0, 0, 0, 0, 0];
    });
    ensureFeatureState();
    syncGlobalSkins();
    syncFormationWithSquad();
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      const old = raw ? JSON.parse(raw) : null;
      if (old && !isOldSeason(old)) {
        state = Object.assign(makeDefaultSave(), old);
      } else if (old) {
        state = makeDefaultSave();
        if (old.name) state.name = old.name;
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
      } else {
        state = makeDefaultSave();
      }
    } catch (e) {
      state = makeDefaultSave();
    }
    normalizeStateInPlace();
  }

  function applyCloudState(cloudObj) {
    if (!cloudObj || typeof cloudObj !== 'object') return;
    if (isOldSeason(cloudObj)) { // bản mây mùa cũ: giữ tiến trình mùa mới đang chơi, lần đồng bộ sau sẽ ghi đè lên mây
      if (cloudObj.name && state.name === 'ZeldaMaster') { state.name = cloudObj.name; saveGame(); }
      renderHUD(); renderScreen();
      return;
    }
    state = Object.assign(makeDefaultSave(), JSON.parse(JSON.stringify(cloudObj)));
    normalizeStateInPlace();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
    renderHUD();
    renderScreen();
  }

  function saveGame(skipCloud = false) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
    if (!skipCloud && window.ZeldaCloud) window.ZeldaCloud.scheduleSync();
  }

  // Đảm bảo bàn cờ 6 ô luôn chứa đúng các thẻ đang có trong squad (tối đa 5 thẻ + ít nhất 1 ô trống chiến thuật)
  function syncFormationWithSquad(replaceMap = null) {
    if (replaceMap && Array.isArray(state.formation)) {
      state.formation = state.formation.map(id => (id && replaceMap[id] ? replaceMap[id] : id));
    }
    let validSquad = (state.squad || []).filter(id => id && getCard(id));
    // Khử trùng lặp trong squad nếu có
    validSquad = Array.from(new Set(validSquad)).slice(0, 5);
    if (!validSquad.length && state.cards && state.cards[0]) {
      validSquad = [state.cards[0].uid];
    }
    const activeIds = validSquad.slice();
    while (validSquad.length < 5) validSquad.push(null);
    state.squad = validSquad;

    const baseForm = Array.isArray(state.formation) ? state.formation.slice(0, 6) : [null, null, null, null, null, null];
    while (baseForm.length < 6) baseForm.push(null);
    const newForm = baseForm.map(id => (id && activeIds.includes(id) ? id : null));

    const seen = new Set();
    for (let i = 0; i < 6; i++) {
      if (newForm[i]) {
        if (seen.has(newForm[i])) newForm[i] = null;
        else seen.add(newForm[i]);
      }
    }
    // Đặt các thẻ mới vào đúng hàng ưu tiên (Đỡ Đòn/Đấu Sĩ -> Hàng Trước 0..2, Xạ Thủ/Pháp Sư/Hỗ Trợ -> Hàng Sau 3..5)
    activeIds.forEach(id => {
      if (!seen.has(id)) {
        const c = getCard(id);
        const h = c ? getHero(c.heroId) : null;
        const preferOrder = (h && (h.role === 'tank' || h.role === 'warrior'))
          ? [0, 1, 2, 3, 4, 5]
          : [3, 4, 5, 0, 1, 2];
        const emptyIdx = preferOrder.find(idx => newForm[idx] === null);
        if (emptyIdx !== undefined) {
          newForm[emptyIdx] = id;
          seen.add(id);
        }
      }
    });
    state.formation = newForm;
  }

  // Đồng bộ ngược từ bàn cờ 6 ô (state.formation) sang 5 ô đội hình (state.squad), giữ nguyên Đội Trưởng
  function rebuildSquadFromFormation(preferredLeaderUid = null) {
    const onBoard = [];
    for (let i = 0; i < 6; i++) {
      const id = state.formation[i];
      if (id && getCard(id) && !onBoard.includes(id)) onBoard.push(id);
    }
    const trimmed = onBoard.slice(0, 5);
    const allowSet = new Set(trimmed);
    state.formation = state.formation.map(id => (id && allowSet.has(id) ? id : null));

    let leader = (preferredLeaderUid && allowSet.has(preferredLeaderUid))
      ? preferredLeaderUid
      : (state.squad[0] && allowSet.has(state.squad[0]) ? state.squad[0] : (trimmed[0] || null));

    const prevOrder = (state.squad || []).filter(id => id && allowSet.has(id) && id !== leader);
    const extras = trimmed.filter(id => id !== leader && !prevOrder.includes(id));
    const nextSquad = leader ? [leader, ...prevOrder, ...extras] : [];
    while (nextSquad.length < 5) nextSquad.push(null);
    state.squad = nextSquad.slice(0, 5);
  }

  function openFormationScreen(opts = {}) {
    ui.formationReturnTo = opts.returnTo || (currentScreen !== 'formation' ? currentScreen : (ui.formationReturnTo || 'home'));
    ui.formPendingUid = opts.pendingUid || null;
    if (opts.focusUid) {
      const cellIdx = state.formation.indexOf(opts.focusUid);
      ui.formCell = cellIdx !== -1 ? cellIdx : null;
    } else if (typeof opts.focusCell === 'number') {
      ui.formCell = opts.focusCell;
    } else if (opts.pickEmpty) {
      const activeCount = state.formation.filter(Boolean).length;
      if (activeCount < 5) {
        const emptyIdx = state.formation.findIndex(x => x === null);
        ui.formCell = emptyIdx !== -1 ? emptyIdx : null;
      } else {
        ui.formCell = null;
      }
    } else {
      ui.formCell = null;
    }
    navigate('formation');
  }

  // ================= CÔNG THỨC CHỈ SỐ & THỐNG LĨNH =================
  function getCard(cardUid) {
    return state.cards.find(c => c.uid === cardUid) || null;
  }
  function getHero(heroId) {
    return D.HEROES.find(h => h.id === heroId) || D.HEROES[0];
  }
  function getEquip(eqId) {
    return D.EQUIPS.find(e => e.id === eqId) || null;
  }
  function getMaxLeadership() {
    // LV 9 có 33 Vương miện (chuẩn ảnh gốc!), mỗi cấp +3 Vương miện, tối đa 140
    return Math.min(140, 20 + state.lv * 3);
  }
  function getCardCost(inst) {
    return (D.RARITIES[inst.rarity] || D.RARITIES[0]).cost;
  }
  function getSquadCost() {
    return state.squad.reduce((sum, id) => {
      const c = id ? getCard(id) : null;
      return sum + (c ? getCardCost(c) : 0);
    }, 0);
  }

  // Tính toán 5 chỉ số chuẩn MOBA: Gốc + Trang Phục + 6 Ô Trang Bị Rèn (+0 -> +15) + Nội Tại Rabadon
  function calcCardStats(inst) {
    const h = getHero(inst.heroId);
    const rar = D.RARITIES[inst.rarity] || D.RARITIES[0];
    const lvScale = 1 + (inst.lv - 1) * 0.085;
    let mult = rar.mult * lvScale;

    // Cộng chỉ số vĩnh viễn nếu tướng đang mặc hoặc sở hữu Trang Phục Thần Thoại!
    if (state && !inst.isEnemy && D.SKINS) {
      const activeSkId = state.activeSkins && state.activeSkins[h.id];
      const sk = activeSkId ? D.SKINS.find(s => s.id === activeSkId) : D.SKINS.find(s => s.heroId === h.id && state.ownedSkins.includes(s.id));
      if (sk) mult *= (1 + sk.bonusPct / 100);
    }

    const isMagicClass = h.role === 'mage' || h.role === 'support';

    const base = {
      hp: Math.round(h.hp * mult),
      ad: isMagicClass ? 0 : Math.round(h.ad * mult),
      ap: isMagicClass ? Math.round(h.ap * mult) : 0,
      arm: +(h.arm * (1 + (inst.lv - 1) * 0.04) * (0.85 + rar.id * 0.15)).toFixed(1),
      mr:  +(h.mr  * (1 + (inst.lv - 1) * 0.04) * (0.85 + rar.id * 0.15)).toFixed(1)
    };

    const bonus = { hp: 0, ad: 0, ap: 0, arm: 0, mr: 0 };
    const passives = {};
    const eqLvs = inst.equipLvs || [0, 0, 0, 0, 0, 0];
    (inst.equips || []).forEach((eqId, idx) => {
      const eq = eqId ? getEquip(eqId) : null;
      if (!eq) return;
      const lv = eqLvs[idx] || 0;
      const forgeMult = 1 + lv * 0.08; // +15 tăng +120% chỉ số trang bị!
      bonus.hp += Math.round(eq.hp * forgeMult);
      if (!isMagicClass) bonus.ad += Math.round(eq.ad * forgeMult);
      if (isMagicClass || eq.ap > 0) {
        const rawAp = isMagicClass ? (eq.ap || Math.round(eq.ad * 0.5)) : eq.ap;
        bonus.ap += Math.round(rawAp * forgeMult);
      }
      bonus.arm = +(bonus.arm + eq.arm * forgeMult).toFixed(2);
      bonus.mr  = +(bonus.mr  + eq.mr  * forgeMult).toFixed(2);
      if (eq.eff) passives[eq.eff] = (passives[eq.eff] || 0) + 1 + lv * 0.03;
    });

    // Nội tại Mũ Phù Thủy Rabadon: Khuếch đại +25% tổng Công Phép!
    if (passives.rabadon && (base.ap + bonus.ap) > 0) {
      bonus.ap += Math.round((base.ap + bonus.ap) * 0.25);
    }

    const total = {
      hp: base.hp + bonus.hp,
      ad: isMagicClass ? 0 : base.ad + bonus.ad,
      ap: base.ap + bonus.ap,
      arm: +(base.arm + bonus.arm).toFixed(2),
      mr:  +(base.mr  + bonus.mr).toFixed(2)
    };
    const forgeSum = eqLvs.reduce((a, b) => a + (b || 0), 0);
    total.power = Math.round(total.hp * 0.22 + (total.ad + total.ap) * 1.65 + (total.arm + total.mr) * 3.2 + inst.skillLv * 120 + forgeSum * 95);
    return { base, bonus, total, isMagicClass, passives };
  }

  // Tính toàn bộ Kích Hệ Vai Trò & Duyên Phận Anh Hùng đang bật của đội hình!
  function calcSquadSynergies(cardList = null) {
    const cards = cardList || state.squad.map(id => (id ? getCard(id) : null)).filter(Boolean);
    const heroIds = new Set();
    const roleCounts = { tank: 0, warrior: 0, archer: 0, mage: 0, support: 0 };
    cards.forEach(c => {
      const h = getHero(c.heroId);
      if (!h || h.fodder) return;
      if (!heroIds.has(h.id)) {
        heroIds.add(h.id);
        if (roleCounts[h.role] !== undefined) roleCounts[h.role]++;
      }
    });

    const active = [];
    const totals = { hpPct: 0, adPct: 0, apPct: 0, armPct: 0, critRate: 0, lifesteal: 0, shieldPct: 0, startMp: 0, regenPct: 0 };
    const addB = (b) => {
      if (!b) return;
      Object.keys(b).forEach(k => { totals[k] = (totals[k] || 0) + b[k]; });
    };

    const distinctRoles = Object.values(roleCounts).filter(n => n > 0).length;
    (D.CLASS_SYNERGIES || []).forEach(syn => {
      const ok = syn.role === 'all5' ? distinctRoles >= 5 : (roleCounts[syn.role] || 0) >= syn.min;
      if (ok) {
        active.push({ type: 'class', name: syn.name, desc: syn.desc, color: syn.color });
        addB(syn.bonus);
      }
    });

    (D.HERO_BONDS || []).forEach(bond => {
      if (bond.heroes.every(hid => heroIds.has(hid))) {
        active.push({ type: 'bond', name: bond.name, desc: bond.desc, color: '#fb7185' });
        addB(bond.bonus);
      }
    });

    return { active, totals, roleCounts };
  }

  function calcSquadPower() {
    const raw = state.squad.reduce((s, id) => {
      const c = id ? getCard(id) : null;
      return s + (c ? calcCardStats(c).total.power : 0);
    }, 0);
    const syn = calcSquadSynergies();
    const synBoost = 1 + syn.active.length * 0.045;
    return Math.round(raw * synBoost);
  }

  // Tính phần thưởng Rương Treo Máy AFK theo Tầng Tháp Chiến Thần hiện tại
  function getAfkPending() {
    const elapsedSec = Math.max(0, Math.min(86400, Math.floor((Date.now() - (state.afkLastAt || Date.now())) / 1000)));
    const fl = state.towerFloor || 1;
    const goldPerMin = 180 + fl * 95;
    const expPerMin  = 2 + Math.floor(fl * 0.6);
    const mins = elapsedSec / 60;
    const gold = Math.floor(mins * goldPerMin);
    const exp  = Math.floor(mins * expPerMin);
    const hammers = Math.floor(elapsedSec / 2700); // Mỗi 45 phút treo máy rơi 1 Búa Rèn
    return { elapsedSec, gold, exp, hammers, goldPerHour: goldPerMin * 60, expPerHour: expPerMin * 60 };
  }

  function addPlayerExp(amount) {
    state.exp += amount;
    let leveled = false;
    while (state.exp >= state.lv * 60 && state.lv < 100) {
      state.exp -= state.lv * 60;
      state.lv++;
      state.pveEn = Math.min(state.pveMax + 30, state.pveEn + 25);
      state.pvpEn = Math.min(state.pvpMax + 60, state.pvpEn + 60);
      leveled = true;
    }
    if (leveled) {
      SFX.levelUp();
      toast(`🎉 Thăng cấp Tài Khoản LV ${state.lv}! Trần Vương Miện tăng lên ${getMaxLeadership()}!`);
    }
  }

  // ================= ĐỒNG HỒ HỒI 2 THANH NĂNG LƯỢNG & HUD =================
  function fmtNum(n) {
    return Math.floor(n).toLocaleString('vi-VN');
  }
  function fmtTimer(ms) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' + s : s}`;
  }

  function updateEnergyTimers() {
    const now = Date.now();
    // Sét Vàng PvE: 4 phút / 1 điểm
    if (state.pveEn < state.pveMax) {
      while (now >= state.pveNextAt && state.pveEn < state.pveMax) {
        state.pveEn++;
        state.pveNextAt += 240000;
      }
    } else {
      state.pveNextAt = now + 240000;
    }
    // Sét Cam PvP: 1.5 phút / 1 điểm
    if (state.pvpEn < state.pvpMax) {
      while (now >= state.pvpNextAt && state.pvpEn < state.pvpMax) {
        state.pvpEn++;
        state.pvpNextAt += 90000;
      }
    } else {
      state.pvpNextAt = now + 90000;
    }

    // Đếm ngược 60s ở màn Chạm Trán PvP
    if (currentScreen === 'pvp' && !ui.battle && ui.pvpEnemy) {
      ui.pvpTimer--;
      if (ui.pvpTimer <= 0) {
        ui.pvpTimer = 60;
        rollPvpOpponent(false);
      }
      const el = document.getElementById('pvp-countdown');
      if (el) el.textContent = ui.pvpTimer;
    }

    renderHUD();
  }

  function renderHUD() {
    const expMax = state.lv * 60;
    document.getElementById('hud-lv').textContent = state.lv;
    refreshFrames();
    const hav = document.getElementById('hud-avatar'); if (hav) hav.innerHTML = avatarHTML(34);
    document.getElementById('hud-name').innerHTML = (state.title ? `<span class="hud-title">${escHtml(state.title)}</span>` : '') + escHtml(state.name);
    document.getElementById('bar-exp').style.width = Math.min(100, (state.exp / expMax) * 100) + '%';
    document.getElementById('txt-exp').textContent = `${state.exp}/${expMax}`;

    document.getElementById('bar-pve').style.width = Math.min(100, (state.pveEn / state.pveMax) * 100) + '%';
    document.getElementById('txt-pve').textContent = `${state.pveEn}/${state.pveMax}`;
    document.getElementById('txt-pve-timer').textContent = state.pveEn >= state.pveMax ? 'Đầy' : fmtTimer(state.pveNextAt - Date.now());

    document.getElementById('bar-pvp').style.width = Math.min(100, (state.pvpEn / state.pvpMax) * 100) + '%';
    document.getElementById('txt-pvp').textContent = `${state.pvpEn}/${state.pvpMax}`;
    document.getElementById('txt-pvp-timer').textContent = state.pvpEn >= state.pvpMax ? 'Đầy' : fmtTimer(state.pvpNextAt - Date.now());

    document.getElementById('hud-gems').textContent = fmtNum(state.gems);
    document.getElementById('hud-gold').textContent = fmtNum(state.gold);
    const cloudPill = document.getElementById('hud-cloud-pill');
    if (cloudPill) {
      const zc = window.ZeldaCloud;
      if (zc && zc.isLoggedIn()) {
        const a = zc.getAuth();
        cloudPill.textContent = a && a.localVault ? '⚡ Đã lưu' : '🟢 Cloud';
        cloudPill.classList.add('synced');
      } else {
        cloudPill.textContent = '☁ Đăng nhập';
        cloudPill.classList.remove('synced');
      }
    }
    const cqDot = document.getElementById('nav-conquest-dot');
    if (cqDot) cqDot.style.display = (state.worldBoss && state.worldBoss.triesLeft > 0) ? 'block' : 'none';
    const plDot = document.getElementById('nav-plaza-dot');
    if (plDot) {
      const today = new Date().toISOString().slice(0, 10);
      plDot.style.display = state.friendGiftedDay !== today ? 'block' : 'none';
    }
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    if (window.SFX && /^\s*(⚠️|❌)/.test(String(msg)) && SFX.error) SFX.error();
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2500);
  }

  let modalLocked = false;
  function openModal(html) {
    const bd = document.getElementById('modal-backdrop');
    document.getElementById('modal-content').innerHTML = html;
    bd.classList.add('open');
  }
  function closeModal() {
    modalLocked = false;
    document.getElementById('modal-backdrop').classList.remove('open');
  }

  // ================= ĐIỀU HƯỚNG MÀN HÌNH =================
  function navigate(scr) {
    if (ui.battle && ui.battle.timer) {
      clearTimeout(ui.battle.timer);
      ui.battle = null;
    }
    if (scr === 'shop' || scr === 'top' || scr === 'friends') {
      ui.plazaTab = scr;
      scr = 'plaza';
    }
    currentScreen = scr;
    const activeNav = (scr === 'boss' || scr === 'tower' || scr === 'cup' || scr === 'dungeon') ? 'conquest' : scr;
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === activeNav);
    });
    renderScreen();
  }

  function renderScreen() {
    renderHUD();
    const root = document.getElementById('main-view');
    if (window.BGM) window.BGM.play(ui.battle ? 'battle' : 'menu');
    const shell = document.getElementById('phone-shell');
    if (shell) shell.classList.toggle('in-battle', !!ui.battle);
    if (ui.battle) { renderBattleView(root); return; }

    switch (currentScreen) {
      case 'home':    renderHome(root); break;
      case 'bag':     renderBag(root); break;
      case 'enhance': renderEnhance(root); break;
      case 'evolve':  renderEvolve(root); break;
      case 'rewards': renderRewards(root); break;
      case 'explore': renderExplore(root); break;
      case 'detail':    renderCardDetail(root); break;
      case 'formation': renderFormation(root); break;
      case 'altar':     renderAltar(root); break;
      case 'conquest': renderConquest(root); break;
      case 'boss':     renderWorldBoss(root); break;
      case 'tower':   renderTower(root); break;
      case 'cup':     renderCup(root); break;
      case 'dungeon': renderDungeon(root); break;
      case 'forge':   renderForge(root); break;
      case 'skins':   renderSkins(root); break;
      case 'hunt':     renderHunt(root); break;
      case 'pvp':      renderPvpEncounter(root); break;
      case 'plaza':
      case 'top':
      case 'shop':
      case 'friends':  renderPlaza(root); break;
      default:         renderHome(root);
    }
  }

  // ================= 1. TRANG CHỦ HOME & HUB TÍNH NĂNG DARK-FANTASY MỚI =================
  function claimAfkChest() {
    const afk = getAfkPending();
    if (afk.gold < 20 && afk.exp < 1) {
      toast('⏳ Rương AFK đang tích lũy thêm, hãy leo Tháp 100 Tầng để tăng tốc nhả vàng nhé!');
      return;
    }
    state.gold += afk.gold;
    addPlayerExp(afk.exp);
    if (afk.hammers > 0) state.hammers = (state.hammers || 0) + afk.hammers;
    state.afkLastAt = Date.now();
    SFX.coinGain();
    saveGame();
    toast(`🎁 Nhận Rương AFK: +${fmtNum(afk.gold)} Vàng, +${afk.exp} EXP${afk.hammers ? ` & +${afk.hammers} Búa Rèn` : ''}!`);
    renderScreen();
  }

  function openSynergyModal() {
    const syn = calcSquadSynergies();
    const activeIds = new Set(state.squad.map(id => id && getCard(id)?.heroId).filter(Boolean));
    openModal(`
      <div class="sec-head">
        <span class="sec-title">✦ KÍCH HỆ & DUYÊN PHẬN ĐỘI HÌNH</span>
        <button class="back-btn" id="m-syn-close">Đóng</button>
      </div>
      <div style="font-size:11px;color:#cbd5e1;margin-bottom:8px">
        Đang kích hoạt <b style="color:#fde047">${syn.active.length}</b> hiệu ứng cộng thẳng vào toàn đội khi vào trận:
      </div>
      <div style="font-size:11px;font-weight:800;color:#60a5fa;margin-bottom:5px">1. Kích Hệ Vai Trò (Xếp cùng hệ vào 5 ô đội hình):</div>
      ${(D.CLASS_SYNERGIES || []).map(cs => {
        const distinct = Object.values(syn.roleCounts).filter(n => n > 0).length;
        const cur = cs.role === 'all5' ? distinct : (syn.roleCounts[cs.role] || 0);
        const on = cur >= cs.min;
        return `<div class="list-card-row" style="${on ? 'border-color:#d4b06a;background:#1c170d' : 'opacity:0.65'}">
          <div style="flex:1">
            <div style="font-weight:800;font-size:11.5px;color:${cs.color}">${on ? '✓ ' : ''}${cs.name} (${cur}/${cs.min})</div>
            <div style="font-size:10px;color:#cbd5e1">${cs.desc}</div>
          </div>
          <span style="font-size:10px;font-weight:800;color:${on ? '#4ade80' : '#64748b'}">${on ? 'ĐANG BẬT' : 'Chưa đủ'}</span>
        </div>`;
      }).join('')}
      <div style="font-size:11px;font-weight:800;color:#fb7185;margin:9px 0 5px">2. Duyên Phận Anh Hùng (Ra trận cùng nhau):</div>
      ${(D.HERO_BONDS || []).map(bd => {
        const have = bd.heroes.filter(hid => activeIds.has(hid)).length;
        const on = have === bd.heroes.length;
        return `<div class="list-card-row" style="${on ? 'border-color:#fb7185;background:#221018' : 'opacity:0.68'}">
          <div style="flex:1">
            <div style="font-weight:800;font-size:11.5px;color:#fda4af">${on ? '💞 ' : ''}${bd.name} (${have}/${bd.heroes.length})</div>
            <div style="font-size:10px;color:#cbd5e1">${bd.desc}</div>
          </div>
          <span style="font-size:10px;font-weight:800;color:${on ? '#4ade80' : '#64748b'}">${on ? 'ĐANG BẬT' : 'Thiếu tướng'}</span>
        </div>`;
      }).join('')}
    `);
    document.getElementById('m-syn-close').onclick = closeModal;
  }

  function openSpellPickerModal() {
    const draw = () => {
      openModal(`
        <div class="sec-head">
          <span class="sec-title">⚡ CHỌN 2 PHÉP BỔ TRỢ MANG VÀO TRẬN</span>
          <button class="back-btn" id="m-sp-close">Xong</button>
        </div>
        <div style="font-size:11px;color:#cbd5e1;margin-bottom:8px">
          Bấm chủ động ngay giữa trận đấu để lật kèo, hồi máu hoặc kết liễu Boss:
        </div>
        ${(D.SUMMONER_SPELLS || []).map(sp => {
          const idx = state.spells.indexOf(sp.id);
          const picked = idx !== -1;
          return `<div class="list-card-row" style="${picked ? 'border-color:#d4b06a;background:#1e180c' : ''}">
            <div style="width:36px;height:36px;border-radius:8px;background:#0b0f17;border:1.5px solid ${sp.color};display:grid;place-items:center;font-size:18px;flex-shrink:0">${bIcon(sp.id, sp.color)}</div>
            <div style="flex:1">
              <div style="font-weight:800;font-size:12px;color:${sp.color}">${sp.name} <span style="color:#94a3b8;font-size:10px">(Hồi: ${sp.cd} lượt)</span></div>
              <div style="font-size:10px;color:#cbd5e1">${sp.desc}</div>
            </div>
            <button class="mini-act-btn" data-pick-sp="${sp.id}" style="${picked ? 'background:#d4b06a;color:#000' : ''}">
              ${picked ? `Ô ${idx + 1} ✓` : 'Chọn'}
            </button>
          </div>`;
        }).join('')}
      `);
      document.getElementById('m-sp-close').onclick = () => { closeModal(); renderScreen(); };
      document.querySelectorAll('[data-pick-sp]').forEach(btn => {
        btn.onclick = () => {
          const sid = btn.dataset.pickSp;
          if (!state.spells.includes(sid)) {
            state.spells = [state.spells[1] || 'ignite', sid];
            SFX.equipWear();
            saveGame();
            draw();
          }
        };
      });
    };
    draw();
  }

  function renderHome(root) {
    const leaderCard = state.squad[0] ? getCard(state.squad[0]) : null;
    const leaderHero = leaderCard ? getHero(leaderCard.heroId) : null;
    const hasUnclaimed = hasQuestReward() || state.usedCodes.length < Object.keys(D.GIFTCODES).length;
    const syn = calcSquadSynergies();
    const afk = getAfkPending();
    const sp1 = (D.SUMMONER_SPELLS || []).find(s => s.id === state.spells[0]) || D.SUMMONER_SPELLS[0];
    const sp2 = (D.SUMMONER_SPELLS || []).find(s => s.id === state.spells[1]) || D.SUMMONER_SPELLS[1];

    const slotsHTML = state.squad.map((id, idx) => {
      const c = id ? getCard(id) : null;
      const cap = idx === 0 ? `${ART.ico('crown', 11)} Đội trưởng` : `Ô ${idx + 1}`;
      if (!c) return `<div class="squad-slot ${idx === 0 ? 'lead' : ''}"><div class="empty-slot" data-pick-slot="${idx}" title="Chọn tướng ra trận">+</div><div class="slot-cap">${cap}</div></div>`;
      return `<div class="squad-slot ${idx === 0 ? 'lead' : ''}" data-open-slot="${idx}">${ART.renderCardHTML(c)}<div class="slot-cap">${cap}</div></div>`;
    }).join('');

    const synHTML = syn.active.length
      ? syn.active.map(s => `<span class="syn-chip ${s.type === 'bond' ? 'bond' : ''}">${s.type === 'bond' ? '💞' : '✦'} ${s.name}</span>`).join('')
      : `<span style="font-size:10px;color:#94a3b8">✦ Chạm xem 16 Kích Hệ Vai Trò & Duyên Phận Anh Hùng &raquo;</span>`;

    const cupLabel = state.cup.round === 0 ? 'Vòng 1/8' : state.cup.round === 1 ? 'Tứ Kết' : state.cup.round === 2 ? 'Bán Kết' : 'Chung Kết';

    root.innerHTML = `
      <div class="home-layout" style="gap:7px">
        <section class="squad-panel" style="padding:8px 9px 7px">
          <div class="squad-head" style="margin-bottom:8px">
            <div class="squad-tab-lbl">ĐỘI HÌNH</div>
            <div class="squad-actions">
              <button class="mini-act-btn" id="btn-pick-spells" title="Chọn 2 Phép Bổ Trợ">${sp1.icon}${sp2.icon} Phép</button>
              <button class="mini-act-btn" id="btn-edit-squad">Đổi tướng</button>
              <button class="mini-act-btn" id="btn-edit-grid">Xếp 6 ô</button>
            </div>
          </div>

          <div class="squad-slots" style="margin-bottom:7px">${slotsHTML}</div>

          <div class="synergy-strip" id="btn-open-syn" title="Xem Kích Hệ & Duyên Phận">${synHTML}</div>

          <div class="leader-aura-line" style="margin-bottom:6px;padding:3px 7px">
            ${ART.ico('crown', 14)}<span><b>Đội trưởng:</b> ${leaderHero ? leaderHero.leader.desc : 'Chưa chọn'}</span>
          </div>

          <div class="squad-metrics">
            <div class="metric-box" title="Cúp danh vọng PvP"><span>${ART.ico('trophy', 14)}</span><b>${fmtNum(state.trophies)}</b></div>
            <div class="metric-box" title="Điểm Thống Lĩnh (Vương miện)"><span>${ART.ico('crown', 14)}</span><b>${getSquadCost()}/${getMaxLeadership()}</b></div>
            <div class="metric-box power" title="Tổng Lực Chiến"><span>${ART.ico('fist', 15)}</span><b>${fmtNum(calcSquadPower())}</b></div>
          </div>
        </section>

        <!-- RƯƠNG TREO MÁY AFK TỰ TÍCH LŨY VÀNG & EXP THEO TẦNG THÁP -->
        <div class="afk-chest-bar">
          <div class="afk-left" id="go-afk-tower">
            <img src="ui/hub_explore.webp?v=40" class="afk-ico" alt="">
            <div style="min-width:0">
              <div class="afk-title">RƯƠNG TREO MÁY AFK • TẦNG ${state.towerFloor}/100</div>
              <div class="afk-sub">Đang có: <b style="color:#fde047">+${fmtNum(afk.gold)} Vàng</b> • <b style="color:#38bdf8">+${afk.exp} EXP</b> (${fmtNum(afk.goldPerHour)}/h)</div>
            </div>
          </div>
          <button class="afk-claim-btn" id="btn-claim-afk">NHẬN</button>
        </div>

        <!-- 8 Ô HUB TÍNH NĂNG DARK-FANTASY VẼ TAY ĐỒNG BỘ GAME -->
        <div class="hub-plaque-grid">
          <button class="hub-plaque-btn" data-go="altar">
            <img src="ui/hub_altar.webp?v=40" class="hub-plaque-ico" alt="">
            <span class="hub-plaque-lbl">TẾ ĐÀN</span>
            <span class="hub-plaque-hint">Ghép chữ X 7★</span>
          </button>
          <button class="hub-plaque-btn" data-go="enhance">
            <img src="ui/hub_enhance.webp?v=40" class="hub-plaque-ico" alt="">
            <span class="hub-plaque-lbl">CƯỜNG HÓA</span>
            <span class="hub-plaque-hint">Lên Lv.140</span>
          </button>
          <button class="hub-plaque-btn" data-go="evolve">
            <img src="ui/hub_evolve.webp?v=40" class="hub-plaque-ico" alt="">
            <span class="hub-plaque-lbl">TIẾN HÓA</span>
            <span class="hub-plaque-hint">Đột phá Sao</span>
          </button>
          <button class="hub-plaque-btn" data-go="forge">
            <img src="ui/hub_forge.webp?v=40" class="hub-plaque-ico" alt="">
            <span class="hub-plaque-lbl">GHÉP &amp; RÈN ĐỒ</span>
            <span class="hub-plaque-hint">Ghép mảnh • 🔨${state.hammers}</span>
          </button>
          <button class="hub-plaque-btn" data-go="skins">
            <img src="ui/hub_skin.webp?v=40" class="hub-plaque-ico" alt="">
            <span class="hub-plaque-lbl">TRANG PHỤC</span>
            <span class="hub-plaque-hint">${state.ownedSkins.length}/${(D.SKINS || []).length} Skin</span>
          </button>
          <button class="hub-plaque-btn" data-go="bag">
            <img src="ui/hub_bag.webp?v=40" class="hub-plaque-ico" alt="">
            <span class="hub-plaque-lbl">TÚI & KHO</span>
            <span class="hub-plaque-hint">${D.HEROES.length} Tướng</span>
          </button>
          <button class="hub-plaque-btn" data-go="explore">
            <img src="ui/hub_explore.webp?v=40" class="hub-plaque-ico" alt="">
            <span class="hub-plaque-lbl">THÁM HIỂM</span>
            <span class="hub-plaque-hint">Săn Rương</span>
          </button>
          <button class="hub-plaque-btn" data-go="rewards">
            ${hasQuestReward() ? '<span class="badge-new">New</span>' : ''}
            <img src="ui/hub_gift.webp?v=40" class="hub-plaque-ico" alt="">
            <span class="hub-plaque-lbl">NHIỆM VỤ</span>
            <span class="hub-plaque-hint">Điểm danh • Thành tựu</span>
          </button>
        </div>

        <!-- MỤC ĐI ĐÁNH CHINH PHỤC TÍCH HỢP GỌN PHÍA DƯỚI (& ĐỒNG BỘ TAB CHINH PHỤC DƯỚI ĐÁY) -->
        <div class="home-conquest-bar" data-go="conquest">
          <img src="ui/hub_boss.webp?v=40" class="afk-ico" alt="">
          <div style="flex:1;min-width:0">
            <div style="font-size:11.5px;font-weight:900;color:var(--gold-bright)">⚔️ ĐẤU TRƯỜNG CHINH PHỤC</div>
            <div style="font-size:9.8px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
              Boss (${state.worldBoss.triesLeft} lượt) • Tháp Tầng ${state.towerFloor}/100 • Cúp ${cupLabel}
            </div>
          </div>
          <span class="afk-claim-btn">VÀO ĐÁNH &raquo;</span>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-open-slot]').forEach(el => {
      el.onclick = () => {
        const idx = +el.dataset.openSlot;
        SFX.click();
        ui.detailUid = state.squad[idx];
        ui.detailTab = 'equip';
        ui.detailReturnTo = 'home';
        navigate('detail');
      };
    });
    root.querySelectorAll('[data-pick-slot]').forEach(el => {
      el.onclick = () => { SFX.click(); openFormationScreen({ returnTo: 'home', pickEmpty: true }); };
    });
    document.getElementById('btn-edit-squad').onclick = () => {
      SFX.click();
      // Mở thẳng màn Xếp đội & Đổi tướng trực quan, chọn sẵn ô yếu nhất (hoặc ô đầu) để đổi nhanh 1 chạm
      let weakestCell = null;
      let weakestPow = Infinity;
      state.formation.forEach((id, cIdx) => {
        const c = id ? getCard(id) : null;
        if (c) {
          const p = calcCardStats(c).total.power;
          if (p < weakestPow) { weakestPow = p; weakestCell = cIdx; }
        }
      });
      openFormationScreen({ returnTo: 'home', focusCell: weakestCell });
    };
    document.getElementById('btn-edit-grid').onclick = () => {
      SFX.click();
      openFormationScreen({ returnTo: 'home' });
    };
    document.getElementById('btn-pick-spells').onclick = () => { SFX.click(); openSpellPickerModal(); };
    document.getElementById('btn-open-syn').onclick = () => { SFX.click(); openSynergyModal(); };
    document.getElementById('btn-claim-afk').onclick = () => { claimAfkChest(); };
    document.getElementById('go-afk-tower').onclick = () => { SFX.click(); navigate('tower'); };
    const qc = document.getElementById('btn-quick-codex');
    if (qc) qc.onclick = () => { SFX.click(); ui.bagTab = 'codex'; navigate('bag'); };

    root.querySelectorAll('[data-go]').forEach(btn => {
      btn.onclick = () => {
        SFX.click();
        const target = btn.dataset.go;
        if (target === 'detail') {
          ui.detailUid = state.squad[0] || state.cards[0]?.uid;
          ui.detailTab = 'equip';
        } else if (target === 'forge') {
          ui.forgeCardUid = state.squad[0] || state.cards[0]?.uid;
          ui.forgeTab = 'craft';
        }
        navigate(target);
      };
    });
  }

  // ================= 1B. MÀN HÌNH XẾP ĐỘI HÌNH 6 Ô & ĐỔI TƯỚNG HỢP NHẤT TRỰC QUAN =================
  function autoDeployBestSquad() {
    const maxCost = getMaxLeadership();
    const sorted = state.cards
      .slice()
      .sort((a, b) => calcCardStats(b).total.power - calcCardStats(a).total.power || b.rarity - a.rarity || b.lv - a.lv);

    const chosen = [];
    const usedHeroIds = new Set();
    let totalCost = 0;

    // Ưu tiên 5 tướng khác nhau mạnh nhất vừa trần Thống Lĩnh để tối ưu Kích Hệ & Duyên Phận
    for (const c of sorted) {
      if (chosen.length >= 5) break;
      if (usedHeroIds.has(c.heroId)) continue;
      const cost = getCardCost(c);
      if (totalCost + cost <= maxCost || chosen.length === 0) {
        chosen.push(c);
        usedHeroIds.add(c.heroId);
        totalCost += cost;
      }
    }
    // Nếu chưa đủ 5 thẻ và còn dư Thống Lĩnh thì lấp thêm thẻ trùng (nếu có)
    for (const c of sorted) {
      if (chosen.length >= 5) break;
      if (chosen.some(x => x.uid === c.uid)) continue;
      const cost = getCardCost(c);
      if (totalCost + cost <= maxCost) {
        chosen.push(c);
        totalCost += cost;
      }
    }

    if (!chosen.length) return;

    const frontList = [];
    const backList = [];
    chosen.forEach(c => {
      const h = getHero(c.heroId);
      if (h.role === 'tank' || h.role === 'warrior') frontList.push(c);
      else backList.push(c);
    });

    const newForm = [null, null, null, null, null, null];
    const frontSlots = [1, 0, 2]; // Ưu tiên chính giữa Hàng Trước chắn trực diện
    const backSlots  = [4, 3, 5]; // Ưu tiên chính giữa Hàng Sau

    const overflow = [];
    frontList.forEach((c, idx) => {
      if (idx < 3) newForm[frontSlots[idx]] = c.uid;
      else overflow.push(c);
    });
    backList.forEach((c, idx) => {
      if (idx < 3) newForm[backSlots[idx]] = c.uid;
      else overflow.push(c);
    });
    overflow.forEach(c => {
      const openIdx = newForm.findIndex(x => x === null);
      if (openIdx !== -1) newForm[openIdx] = c.uid;
    });

    // Chọn tướng phẩm & lực chiến cao nhất làm Đội Trưởng
    const bestLeader = chosen[0].uid;
    state.formation = newForm;
    rebuildSquadFromFormation(bestLeader);
    ui.formCell = null;
    ui.formPendingUid = null;
    saveGame();
    toast(`⚡ Đã tự động xếp ${chosen.length} tướng mạnh nhất (👑 ${getSquadCost()}/${maxCost})!`);
    renderScreen();
  }

  function renderFormation(root) {
    const maxCost = getMaxLeadership();
    const curCost = getSquadCost();
    const activeUids = state.formation.filter(Boolean);
    const activeCount = activeUids.length;
    const leaderUid = state.squad[0] || null;
    const leaderCard = leaderUid ? getCard(leaderUid) : null;
    const leaderHero = leaderCard ? getHero(leaderCard.heroId) : null;
    const syn = calcSquadSynergies();

    if (ui.formPendingUid && (!getCard(ui.formPendingUid) || state.formation.includes(ui.formPendingUid))) {
      ui.formPendingUid = null;
    }
    if (typeof ui.formCell === 'number' && (ui.formCell < 0 || ui.formCell > 5)) {
      ui.formCell = null;
    }

    const posLabel = (idx) => (idx < 3 ? `Trước ${idx + 1}` : `Sau ${idx - 2}`);
    const selCell = typeof ui.formCell === 'number' ? ui.formCell : null;
    const selCard = selCell !== null && state.formation[selCell] ? getCard(state.formation[selCell]) : null;
    const selHero = selCard ? getHero(selCard.heroId) : null;
    const pendingCard = ui.formPendingUid ? getCard(ui.formPendingUid) : null;
    const pendingHero = pendingCard ? getHero(pendingCard.heroId) : null;

    let guideText = '👆 <b>Chạm 2 ô</b> trên bàn cờ để đổi chỗ, hoặc <b>chạm 1 ô rồi chọn tướng bên dưới</b> để thay vào!';
    let guideActive = false;
    if (pendingCard && pendingHero) {
      guideActive = true;
      guideText = `✦ Đang cầm <b style="color:#38bdf8">${pendingHero.name}</b> (👑${getCardCost(pendingCard)}) — Chạm vào <b>1 tướng trên bàn cờ 6 ô</b> để thay thế!`;
    } else if (selCell !== null && selCard && selHero) {
      guideActive = true;
      guideText = `✦ Đang chọn <b>[${posLabel(selCell)}: ${selHero.name}]</b> — Chạm <b>ô khác</b> để đổi chỗ, hoặc chọn <b>tướng bên dưới</b> để thay!`;
    } else if (selCell !== null && !selCard) {
      guideActive = true;
      guideText = activeCount < 5
        ? `✦ Đang chọn <b>[${posLabel(selCell)} (Trống)]</b> — Chạm tướng bên dưới để đưa vào ô này, hoặc chạm tướng trên bàn cờ để dời sang!`
        : `✦ <b>[${posLabel(selCell)}]</b> là Ô Trống Chiến Thuật (đội tối đa 5/5 tướng) — Chạm 1 tướng trên bàn cờ để dời sang ô này!`;
    }

    const renderCellHTML = (idx) => {
      const uidInCell = state.formation[idx];
      const c = uidInCell ? getCard(uidInCell) : null;
      const h = c ? getHero(c.heroId) : null;
      const rar = c ? D.RARITIES[c.rarity] : null;
      const isLead = c && c.uid === leaderUid;
      const isSel = selCell === idx;
      const isPendingTarget = !!(pendingCard && c);
      return `
        <div class="form-cell ${c ? 'has-hero' : ''} ${isSel ? 'is-selected' : ''} ${isPendingTarget ? 'is-pending-target' : ''}" data-form-cell="${idx}">
          ${isSel ? `<span class="form-cell-sel-pill">${c ? '⇄ ĐANG CHỌN' : '✦ Ô ĐANG CHỌN'}</span>` : ''}
          <span class="form-cell-pos">${posLabel(idx)}</span>
          ${isLead ? `<span class="form-cell-lead-tag">👑 Đ.Trưởng</span>` : ''}
          ${c ? `
            ${ART.renderCardHTML(c, { leader: isLead })}
            <div class="form-cell-name" style="color:${rar.color}">${h.name}</div>
          ` : `
            <div class="form-empty-inner">
              <div class="form-empty-plus">${activeCount < 5 ? '+' : '⇄'}</div>
              <div class="form-empty-txt">${activeCount < 5 ? 'Ô trống<br>Thêm tướng' : 'Ô trống<br>chiến thuật'}</div>
            </div>
          `}
        </div>
      `;
    };

    const frontRowHTML = [0, 1, 2].map(renderCellHTML).join('');
    const backRowHTML  = [3, 4, 5].map(renderCellHTML).join('');

    const synHTML = syn.active.length
      ? syn.active.map(s => `<span class="syn-chip ${s.type === 'bond' ? 'bond' : ''}">${s.type === 'bond' ? '💞' : '✦'} ${s.name}</span>`).join('')
      : `<span style="font-size:10px;color:#94a3b8">✦ Hào quang Đội trưởng: <b style="color:#fde68a">${leaderHero ? leaderHero.leader.desc : 'Chưa có'}</b> (Chạm xem Kích Hệ &raquo;)</span>`;

    const selectedBarHTML = (selCard && selHero) ? `
      <div class="form-selected-bar">
        <div class="form-sel-info">
          <span><b style="color:${D.RARITIES[selCard.rarity].color}">${selHero.name}</b> • ${D.CLASSES[selHero.role].name} • LV.${selCard.lv}</span>
          <span style="color:#fde047;font-weight:800">👑 ${getCardCost(selCard)} • 👊 ${fmtNum(calcCardStats(selCard).total.power)}</span>
        </div>
        <div class="form-sel-aura">${ART.ico('crown', 12)} <b>Đội trưởng:</b> ${selHero.leader.desc}</div>
        <div class="form-sel-actions">
          <button class="form-act-btn lead-btn ${selCard.uid === leaderUid ? 'is-current' : ''}" id="form-btn-lead">
            ${selCard.uid === leaderUid ? '👑 Đang là Đ.Trưởng' : '👑 Đặt Đội Trưởng'}
          </button>
          <button class="form-act-btn" id="form-btn-detail">🔍 Xem &amp; Lắp Đồ</button>
          <button class="form-act-btn danger-btn" id="form-btn-remove">✖ Tháo Ra</button>
        </div>
      </div>
    ` : '';

    const roleTabs = [
      { id: 'all',     lbl: `Tất cả (${state.cards.length})` },
      { id: 'tank',    lbl: '🛡️ Đỡ Đòn' },
      { id: 'warrior', lbl: '⚔️ Đấu Sĩ' },
      { id: 'archer',  lbl: '🏹 Xạ Thủ' },
      { id: 'mage',    lbl: '🪄 Pháp Sư' },
      { id: 'support', lbl: '➕ Hỗ Trợ' }
    ];

    const filteredCards = state.cards
      .filter(c => ui.formRoleFilter === 'all' || getHero(c.heroId).role === ui.formRoleFilter)
      .slice()
      .sort((a, b) => {
        const aIn = state.formation.indexOf(a.uid) !== -1 ? 1 : 0;
        const bIn = state.formation.indexOf(b.uid) !== -1 ? 1 : 0;
        if (aIn !== bIn) return bIn - aIn;
        return calcCardStats(b).total.power - calcCardStats(a).total.power || b.rarity - a.rarity || b.lv - a.lv;
      });

    // Tính chi phí Thống Lĩnh của ô đang nhắm thay thế để báo màu đỏ nếu vượt trần
    const replacedCost = selCard ? getCardCost(selCard) : 0;

    const rosterHTML = filteredCards.map(c => {
      const bCell = state.formation.indexOf(c.uid);
      const inBoard = bCell !== -1;
      const isLead = c.uid === leaderUid;
      const isPicked = ui.formPendingUid === c.uid || (selCard && selCard.uid === c.uid);
      const cost = getCardCost(c);
      const projectedCost = inBoard ? curCost : (curCost - replacedCost + cost);
      const overCap = !inBoard && (selCard || activeCount < 5) && projectedCost > maxCost;

      return `
        <div class="form-roster-item ${inBoard ? 'in-board' : ''} ${isPicked ? 'is-picked' : ''}" data-form-pick="${c.uid}">
          ${inBoard ? `<span class="form-deployed-ribbon ${isLead ? 'is-lead' : ''}">${isLead ? '👑 Đ.Trưởng' : posLabel(bCell)}</span>` : ''}
          ${ART.renderCardHTML(c, { showName: true, leader: isLead, selected: isPicked })}
          <div class="form-roster-meta ${overCap ? 'over-cap' : ''}">
            <span>👑 ${cost}</span>
            <span>•</span>
            <span>👊 ${fmtNum(calcCardStats(c).total.power)}</span>
          </div>
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="form-screen">
        <div class="sec-head" style="margin-bottom:0">
          <span class="sec-title">♟️ ĐỘI HÌNH &amp; BÀN CỜ 6 Ô</span>
          <button class="back-btn" id="form-done-btn" style="background:linear-gradient(180deg,#d4b06a,#9a7332);color:#0b0b0d;border-color:#fef08a;font-weight:900">✓ Xong</button>
        </div>

        <div class="form-metrics-bar">
          <div class="form-metrics-left">
            <span>Ra trận: <b>${activeCount}/5</b></span>
            <span>${ART.ico('crown', 13)} <b>${curCost}/${maxCost}</b></span>
            <span>${ART.ico('fist', 13)} <b>${fmtNum(calcSquadPower())}</b></span>
          </div>
          <button class="form-auto-btn" id="btn-form-auto">⚡ Xếp Nhanh</button>
        </div>

        <div class="form-guide-banner ${guideActive ? 'is-active' : ''}">
          <span style="flex:1">${guideText}</span>
          ${(selCell !== null || pendingCard) ? `<button class="mini-act-btn" id="form-cancel-sel" style="padding:2px 7px;font-size:9.5px">Bỏ chọn</button>` : ''}
        </div>

        <div class="form-stage-box">
          <div class="form-enemy-dir">▲ HƯỚNG ĐỐI DIỆN ĐỘI ĐỊCH ▲</div>
          <div class="form-row-head">
            <span>🛡️ HÀNG TRƯỚC (Chắn đòn trực diện)</span>
            <span class="sub">Đỡ Đòn • Đấu Sĩ</span>
          </div>
          <div class="form-grid3">${frontRowHTML}</div>

          <div class="form-row-head">
            <span>🏹 HÀNG SAU (Xả sát thương &amp; Hồi máu)</span>
            <span class="sub">Xạ Thủ • Pháp Sư • Hỗ Trợ</span>
          </div>
          <div class="form-grid3">${backRowHTML}</div>
        </div>

        ${selectedBarHTML}

        <div class="synergy-strip" id="form-open-syn" style="margin:0">${synHTML}</div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
          <span style="font-size:11px;font-weight:900;color:var(--gold-bright)">🎒 KHO TƯỚNG ĐỂ ĐỔI VÀO TRẬN</span>
          <span style="font-size:9.5px;color:#94a3b8">Chạm thẻ để đưa vào / đổi chỗ</span>
        </div>

        <div class="form-filter-row">
          ${roleTabs.map(rt => `<button class="form-role-pill ${ui.formRoleFilter === rt.id ? 'active' : ''}" data-form-role="${rt.id}">${rt.lbl}</button>`).join('')}
        </div>

        <div class="form-roster-grid">
          ${rosterHTML || '<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:11px;padding:18px 0">Chưa có tướng thuộc hệ này trong túi đồ.</div>'}
        </div>
      </div>
    `;

    document.getElementById('form-done-btn').onclick = () => {
      ui.formCell = null;
      ui.formPendingUid = null;
      navigate(ui.formationReturnTo || 'home');
    };
    document.getElementById('btn-form-auto').onclick = () => autoDeployBestSquad();
    document.getElementById('form-open-syn').onclick = () => openSynergyModal();

    const cancelBtn = document.getElementById('form-cancel-sel');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        ui.formCell = null;
        ui.formPendingUid = null;
        renderScreen();
      };
    }

    root.querySelectorAll('[data-form-role]').forEach(btn => {
      btn.onclick = () => {
        ui.formRoleFilter = btn.dataset.formRole;
        renderScreen();
      };
    });

    const leadBtn = document.getElementById('form-btn-lead');
    if (leadBtn && selCard) {
      leadBtn.onclick = () => {
        if (selCard.uid === leaderUid) {
          toast(`👑 ${selHero.name} đang là Đội Trưởng rồi!`);
          return;
        }
        rebuildSquadFromFormation(selCard.uid);
        saveGame();
        toast(`👑 Đã đặt ${selHero.name} làm Đội Trưởng (${selHero.leader.name})!`);
        renderScreen();
      };
    }

    const detBtn = document.getElementById('form-btn-detail');
    if (detBtn && selCard) {
      detBtn.onclick = () => {
        ui.detailUid = selCard.uid;
        ui.detailTab = 'equip';
        ui.detailReturnTo = 'formation';
        navigate('detail');
      };
    }

    const rmBtn = document.getElementById('form-btn-remove');
    if (rmBtn && selCard && selCell !== null) {
      rmBtn.onclick = () => {
        if (activeCount <= 1) {
          toast('⚠️ Đội hình cần giữ ít nhất 1 tướng ra trận!');
          return;
        }
        state.formation[selCell] = null;
        rebuildSquadFromFormation();
        ui.formCell = null;
        saveGame();
        toast(`Đã tháo ${selHero.name} về kho dự bị.`);
        renderScreen();
      };
    }

    // Tương tác 6 ô trên bàn cờ 2x3
    root.querySelectorAll('[data-form-cell]').forEach(cellEl => {
      cellEl.onclick = () => {
        const idx = +cellEl.dataset.formCell;
        const targetUid = state.formation[idx];
        const targetCard = targetUid ? getCard(targetUid) : null;

        // Trường hợp 1: Đang cầm 1 tướng từ kho dưới chờ chọn ô trên bàn cờ để thay thế
        if (pendingCard) {
          if (!targetCard && activeCount >= 5) {
            toast('⚠️ Đội tối đa 5 tướng trên 6 ô! Hãy chạm vào 1 trong 5 tướng đang có mặt trên bàn cờ để thay thế!');
            return;
          }
          const newCost = curCost - (targetCard ? getCardCost(targetCard) : 0) + getCardCost(pendingCard);
          if (newCost > maxCost) {
            toast(`⚠️ Vượt trần Thống Lĩnh (👑 ${newCost}/${maxCost})! Hãy tháo bớt tướng hoặc cày cấp tài khoản!`);
            return;
          }
          const wasLead = targetCard && targetCard.uid === leaderUid;
          state.formation[idx] = pendingCard.uid;
          rebuildSquadFromFormation(wasLead ? pendingCard.uid : leaderUid);
          ui.formPendingUid = null;
          ui.formCell = idx;
          saveGame();
          toast(`✅ Đã đưa ${pendingHero.name} vào ô ${posLabel(idx)}!`);
          renderScreen();
          return;
        }

        // Trường hợp 2: Chưa chọn ô nào -> Chọn ô này
        if (selCell === null) {
          ui.formCell = idx;
          renderScreen();
          return;
        }

        // Chạm lại chính ô đang chọn -> Bỏ chọn
        if (selCell === idx) {
          ui.formCell = null;
          renderScreen();
          return;
        }

        // Trường hợp 3: Đã chọn 1 ô trên bàn cờ -> Đổi chỗ 2 ô ngay lập tức!
        if (!state.formation[selCell] && !state.formation[idx]) {
          ui.formCell = idx;
          renderScreen();
          return;
        }
        const tmp = state.formation[selCell];
        state.formation[selCell] = state.formation[idx];
        state.formation[idx] = tmp;
        ui.formCell = null;
        saveGame();
        renderScreen();
      };
    });

    // Tương tác chạm vào thẻ tướng trong Kho Tướng bên dưới
    root.querySelectorAll('[data-form-pick]').forEach(itemEl => {
      itemEl.onclick = () => {
        const pickUid = itemEl.dataset.formPick;
        const pickCard = getCard(pickUid);
        if (!pickCard) return;
        const pickHero = getHero(pickCard.heroId);
        const existingBoardIdx = state.formation.indexOf(pickUid);

        // Nếu thẻ này đã nằm trên bàn cờ 6 ô
        if (existingBoardIdx !== -1) {
          ui.formPendingUid = null;
          if (selCell !== null && selCell !== existingBoardIdx) {
            const tmp = state.formation[selCell];
            state.formation[selCell] = state.formation[existingBoardIdx];
            state.formation[existingBoardIdx] = tmp;
            ui.formCell = null;
            saveGame();
            toast(`⇄ Đã đổi vị trí ${pickHero.name} sang ô ${posLabel(selCell)}!`);
          } else {
            ui.formCell = selCell === existingBoardIdx ? null : existingBoardIdx;
          }
          renderScreen();
          return;
        }

        // Thẻ dự bị chưa nằm trên bàn cờ:
        // Nhánh A: Đang chọn sẵn 1 ô trên bàn cờ (có tướng hoặc ô trống khi đội < 5 tướng)
        if (selCell !== null && (selCard || activeCount < 5)) {
          const oldCard = selCard;
          const newCost = curCost - (oldCard ? getCardCost(oldCard) : 0) + getCardCost(pickCard);
          if (newCost > maxCost) {
            toast(`⚠️ Vượt trần Thống Lĩnh (👑 ${newCost}/${maxCost})! Hãy chọn tướng ít Vương Miện hơn hoặc tăng cấp!`);
            return;
          }
          const wasLead = oldCard && oldCard.uid === leaderUid;
          state.formation[selCell] = pickCard.uid;
          rebuildSquadFromFormation(wasLead ? pickCard.uid : leaderUid);
          ui.formPendingUid = null;
          saveGame();
          toast(oldCard
            ? `✅ Đã thay ${getHero(oldCard.heroId).name} bằng ${pickHero.name} tại ô ${posLabel(selCell)}!`
            : `✅ Đã đặt ${pickHero.name} vào ô ${posLabel(selCell)}!`);
          renderScreen();
          return;
        }

        // Nhánh B: Chưa chọn ô nào và đội chưa đủ 5 tướng -> Tự đặt vào hàng chuẩn theo vai trò!
        if (activeCount < 5) {
          const newCost = curCost + getCardCost(pickCard);
          if (newCost > maxCost) {
            toast(`⚠️ Vượt trần Thống Lĩnh (👑 ${newCost}/${maxCost})! Hãy cày cấp tài khoản!`);
            return;
          }
          const preferOrder = (pickHero.role === 'tank' || pickHero.role === 'warrior')
            ? [1, 0, 2, 4, 3, 5]
            : [4, 3, 5, 1, 0, 2];
          const openIdx = preferOrder.find(i => state.formation[i] === null);
          if (openIdx !== undefined) {
            state.formation[openIdx] = pickCard.uid;
            rebuildSquadFromFormation();
            ui.formCell = openIdx;
            ui.formPendingUid = null;
            saveGame();
            toast(`✅ Đã đưa ${pickHero.name} ra trận tại ô ${posLabel(openIdx)}!`);
            renderScreen();
            return;
          }
        }

        // Nhánh C: Đội đã đủ 5/5 tướng và người chơi chạm thẳng vào tướng dự bị (hoặc đang chọn nhầm ô trống thứ 6)
        if (ui.formPendingUid === pickCard.uid) {
          ui.formPendingUid = null;
        } else {
          ui.formCell = null;
          ui.formPendingUid = pickCard.uid;
          toast(`👆 Hãy chạm vào 1 tướng trên bàn cờ 6 ô phía trên để thay bằng ${pickHero.name}!`);
        }
        renderScreen();
      };
    });
  }

  // Giữ tương thích nếu nơi nào gọi hàm cũ
  function openSquadPickerModal(slotIndex = 0) {
    const uidAtSlot = state.squad[slotIndex];
    openFormationScreen({ focusUid: uidAtSlot || null, pickEmpty: !uidAtSlot });
  }
  function openGrid6Modal() {
    openFormationScreen({});
  }

  // ================= 2. CHI TIẾT THẺ TƯỚNG & 6 Ô TRANG BỊ MOBA =================
  function renderCardDetail(root) {
    let card = ui.detailUid ? getCard(ui.detailUid) : null;
    if (!card) { card = state.cards[0]; ui.detailUid = card?.uid; }
    if (!card) { navigate('home'); return; }

    const hero = getHero(card.heroId);
    const rar = D.RARITIES[card.rarity];
    const st = calcCardStats(card);
    const stars = ART.starRowHTML(rar.stars, 19);
    const cls = D.CLASSES[hero.role];

    let tabBody = '';
    if (ui.detailTab === 'equip') {
      const eqSlots = [0,1,2,3,4,5].map(slotIdx => {
        const eqId = card.equips[slotIdx];
        const eq = eqId ? getEquip(eqId) : null;
        const eqLv = (card.equipLvs && card.equipLvs[slotIdx]) || 0;
        return `<div class="eq-slot" data-eq-slot="${slotIdx}" title="${eq ? eq.name + (eqLv ? ' +' + eqLv : '') : 'Lắp trang bị'}">
          ${eq ? ART.equipSVG(eq, eqLv) : '<span class="eq-plus-hint">+</span>'}
        </div>`;
      }).join('');

      tabBody = `
        <div class="lv-cost-row">
          <span>LV: <b>${card.lv}/${rar.maxLv}</b></span>
          <span style="color:#e8c87d;display:inline-flex;align-items:center;gap:6px">${ART.ico('crown', 15)} ${rar.cost} &nbsp;|&nbsp; ${ART.ico('fist', 15)} ${fmtNum(st.total.power)}</span>
        </div>
        <div class="stat-eq-split">
          <div class="stats-list5">
            <div class="st-line"><span class="st-ico">${ART.ico('hp', 16)}</span><span>${fmtNum(st.base.hp)}</span>${st.bonus.hp ? `<span class="st-bonus">+${fmtNum(st.bonus.hp)}</span>` : ''}</div>
            <div class="st-line" title="Công Vật Lý (Tướng thuần Phép luôn = 0)"><span class="st-ico">${ART.ico('ad', 16)}</span><span>${st.isMagicClass ? '0' : fmtNum(st.base.ad)}</span>${!st.isMagicClass && st.bonus.ad ? `<span class="st-bonus">+${fmtNum(st.bonus.ad)}</span>` : ''}</div>
            <div class="st-line" title="Công Phép"><span class="st-ico">${ART.ico('ap', 16)}</span><span>${fmtNum(st.base.ap)}</span>${st.bonus.ap ? `<span class="st-bonus">+${fmtNum(st.bonus.ap)}</span>` : ''}</div>
            <div class="st-line" title="Giáp Vật Lý"><span class="st-ico">${ART.ico('arm', 16)}</span><span>${st.base.arm}</span>${st.bonus.arm ? `<span class="st-bonus">+${st.bonus.arm}</span>` : ''}</div>
            <div class="st-line" title="Kháng Phép"><span class="st-ico">${ART.ico('mr', 16)}</span><span>${st.base.mr}</span>${st.bonus.mr ? `<span class="st-bonus">+${st.bonus.mr}</span>` : ''}</div>
          </div>
          <div>
            <div class="eq-grid6">${eqSlots}</div>
            <div style="font-size:9.5px;color:#94a3b8;text-align:center;margin-top:5px">6 ô tự do chuẩn MOBA (mặc trùng món được)</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:5px;margin-top:10px">
          <button class="primary-btn" id="btn-demo-skill" style="padding:9px 4px;font-size:11px">Xem Chiêu</button>
          <button class="primary-btn" id="go-forge-this" style="padding:9px 4px;font-size:11px">Rèn +15</button>
          <button class="primary-btn" id="go-enh-this" style="padding:9px 4px;font-size:11px">Cường Hóa</button>
          <button class="primary-btn gold-btn" id="go-evo-this" style="padding:9px 4px;font-size:11px">Tiến Hóa</button>
        </div>
      `;
    } else if (ui.detailTab === 'info') {
      tabBody = `
        <div style="font-size:12px;line-height:1.55">
          <div style="color:${rar.color};font-weight:800;margin-bottom:4px;display:flex;align-items:center;gap:6px">
            <span>${hero.title} • Hệ ${cls.name}</span>
          </div>
          <div style="background:#090c12;padding:8px;border-radius:7px;border:1px solid #1e293b;margin-bottom:7px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div style="color:#60a5fa;font-weight:800">Tuyệt kỹ: ${hero.skill.name} (LV.${card.skillLv} • Hồi: ${hero.skill.cd} lượt)</div>
              <button class="mini-act-btn" id="btn-demo-skill">Xem chiêu</button>
            </div>
            <div style="color:#cbd5e1;font-size:11px;margin-top:4px">${hero.skill.desc}</div>
          </div>
          <div style="background:#090c12;padding:8px;border-radius:7px;border:1px solid rgba(212,176,106,0.35);margin-bottom:9px">
            <div style="color:#e8c87d;font-weight:800;display:flex;align-items:center;gap:5px">${ART.ico('crown', 14)} Hào quang Đội Trưởng: ${hero.leader.name}</div>
            <div style="color:#cbd5e1;font-size:11px;margin-top:3px">${hero.leader.desc} (Kích hoạt khi đặt ở Ô 1 Đội Trưởng)</div>
          </div>
          <button class="primary-btn gold-btn" id="btn-set-leader">Đặt làm Đội Trưởng</button>
        </div>
      `;
    } else {
      tabBody = `
        <div style="font-size:11.5px;line-height:1.6;color:#cbd5e1">
          <div style="display:flex;align-items:center;gap:5px">${ART.ico('trophy', 15)} <b>Số trận thắng cùng đội:</b> <b style="color:#e8c87d">${card.wins || 0} trận</b></div>
          <div style="margin-top:3px"><b>Vai trò bàn cờ 2×3:</b> ${cls.desc}</div>
          <div style="margin-top:6px;background:#090c12;padding:8px;border-radius:7px;border:1px solid #334155">
            <b>Mẹo Phối 6 Món Trang Bị MOBA:</b><br>
            ${st.isMagicClass
              ? '• Tướng hệ Phép có <b>Công VL = 0</b>, hãy lắp các món tăng <b>Công Phép</b> (Trượng Pha Lê Rylai, Trượng Trường Sinh, Song Kiếm Tai Ương, Mũ Phù Thủy Rabadon) kèm 1 Giáp Thiên Thần!'
              : hero.role === 'tank'
              ? '• Tướng Đỡ Đòn đứng Hàng Trước hứng đòn: có thể đắp chồng <b>Giáp Gai Phản Đòn, Khiên Hiệp Sĩ Randuin, Giáp Thiên Thần</b> để Giáp & Máu tăng gấp đôi!'
              : '• Tướng Sát thương Vật Lý: lắp chồng <b>Đại Kiếm B.F, Cung Xanh Vĩnh Cửu, Vô Cực Đại Kiếm, Huyết Kiếm</b> để đòn chí mạng xuyên thủng hàng chắn địch!'}
          </div>
        </div>
      `;
    }

    const inFormIdx = state.formation.indexOf(card.uid);
    const isLeader = state.squad[0] === card.uid;
    const deployLabel = isLeader
      ? `👑 Đội Trưởng (${inFormIdx < 3 ? 'Trước ' + (inFormIdx + 1) : 'Sau ' + (inFormIdx - 2)}) • Đổi`
      : inFormIdx !== -1
      ? `♟️ Đang ở ${inFormIdx < 3 ? 'Trước ' + (inFormIdx + 1) : 'Sau ' + (inFormIdx - 2)} • Đổi vị trí`
      : '♟️ Đưa tướng này ra trận';

    root.innerHTML = `
      <div class="detail-layout">
        <div class="sec-head">
          <button class="icon-btn" id="btn-toggle-lock">${card.locked ? ART.ico('lock', 14) + ' Đã khóa' : ART.ico('unlock', 14) + ' Khóa thẻ'}</button>
          <span class="sec-title" style="color:${rar.color}">${hero.name}</span>
          <button class="back-btn" id="btn-back-home">Đóng</button>
        </div>

        <div class="detail-card-hero rar-border-${rar.code}">
          ${ART.heroPortraitSVG(hero, card.rarity, true)}
          <div class="detail-top-overlay">
            <span style="font-size:10px;font-weight:800;color:#cbd5e1;background:rgba(8,10,16,0.78);border:1px solid #334155;padding:2px 8px;border-radius:999px">${cls.name}</span>
            <div class="detail-stars">${stars}</div>
          </div>
          <button class="detail-nav-arrow prev" id="prev-card" title="Tướng trước">${ART.ico('prev', 15)}</button>
          <button class="detail-nav-arrow next" id="next-card" title="Tướng tiếp">${ART.ico('next', 15)}</button>
          <button class="detail-deploy-chip ${inFormIdx !== -1 ? 'in-squad' : ''}" id="btn-detail-formation">${deployLabel}</button>
          <div class="detail-role-big" title="${cls.name}">${ART.roleBadgeSVG(hero.role)}</div>
        </div>

        <div class="sub-tabs">
          <div class="sub-tab ${ui.detailTab==='equip'?'active':''}" data-dtab="equip">TRANG BỊ</div>
          <div class="sub-tab ${ui.detailTab==='info'?'active':''}" data-dtab="info">THÔNG TIN</div>
          <div class="sub-tab ${ui.detailTab==='pk'?'active':''}" data-dtab="pk">PK</div>
        </div>

        <div class="equip-stat-wrap">${tabBody}</div>
      </div>
    `;

    document.getElementById('btn-back-home').onclick = () => {
      SFX.click();
      navigate(ui.detailReturnTo || 'home');
    };
    document.getElementById('btn-detail-formation').onclick = () => {
      const returnDest = ui.detailReturnTo === 'bag' ? 'bag' : 'home';
      if (inFormIdx !== -1) {
        openFormationScreen({ returnTo: returnDest, focusCell: inFormIdx });
      } else {
        openFormationScreen({ returnTo: returnDest, pendingUid: card.uid });
      }
    };
    document.getElementById('btn-toggle-lock').onclick = () => {
      card.locked = !card.locked;
      SFX.click();
      saveGame();
      renderScreen();
    };

    const squadActive = state.squad.filter(Boolean);
    const allSortedUids = state.cards
      .slice()
      .sort((a, b) => b.rarity - a.rarity || b.lv - a.lv)
      .map(c => c.uid);
    const navList = (squadActive.includes(card.uid) && ui.detailReturnTo !== 'bag') ? squadActive : allSortedUids;
    const curIdx = Math.max(0, navList.indexOf(card.uid));
    document.getElementById('prev-card').onclick = () => {
      ui.detailUid = navList[(curIdx - 1 + navList.length) % navList.length];
      SFX.click();
      renderScreen();
    };
    document.getElementById('next-card').onclick = () => {
      ui.detailUid = navList[(curIdx + 1) % navList.length];
      SFX.click();
      renderScreen();
    };

    root.querySelectorAll('[data-dtab]').forEach(t => {
      t.onclick = () => { SFX.click(); ui.detailTab = t.dataset.dtab; renderScreen(); };
    });

    root.querySelectorAll('[data-eq-slot]').forEach(slotEl => {
      slotEl.onclick = () => { SFX.click(); openEquipSlotModal(card, +slotEl.dataset.eqSlot); };
    });

    const btnEnh = document.getElementById('go-enh-this');
    if (btnEnh) btnEnh.onclick = () => { SFX.click(); ui.enhanceTargetUid = card.uid; ui.enhanceFodders = []; navigate('enhance'); };
    const btnFrg = document.getElementById('go-forge-this');
    if (btnFrg) btnFrg.onclick = () => { SFX.click(); ui.forgeCardUid = card.uid; ui.forgeSlotIdx = 0; ui.forgeTab = 'hammer'; navigate('forge'); };
    const btnEvo = document.getElementById('go-evo-this');
    if (btnEvo) btnEvo.onclick = () => { SFX.click(); ui.evolveTargetUid = card.uid; navigate('evolve'); };
    const btnLead = document.getElementById('btn-set-leader');
    const btnDemo = document.getElementById('btn-demo-skill');
    if (btnDemo) {
      btnDemo.onclick = () => {
        SFX.click();
        openSkillDemoModal(card, hero);
      };
    }
    if (btnLead) {
      btnLead.onclick = () => {
        const idx = state.squad.indexOf(card.uid);
        let replaceMap = null;
        if (idx === -1) {
          const oldLead = state.squad[0];
          const newSquad = state.squad.slice();
          newSquad[0] = card.uid;
          const cost = newSquad.reduce((s, id) => s + (id && getCard(id) ? getCardCost(getCard(id)) : 0), 0);
          if (cost > getMaxLeadership()) { toast('⚠️ Vượt trần Vương Miện Thống Lĩnh!'); return; }
          if (oldLead) replaceMap = { [oldLead]: card.uid };
          state.squad = newSquad;
        } else {
          const tmp = state.squad[0];
          state.squad[0] = card.uid;
          state.squad[idx] = tmp;
        }
        syncFormationWithSquad(replaceMap);
        SFX.click();
        saveGame();
        toast(`👑 Đã đặt ${hero.name} làm Đội Trưởng!`);
        renderScreen();
      };
    }
  }

  // Modal Biểu diễn Xuất Chiêu riêng của từng tướng trên bàn cờ 2x3 đầy đủ 2 hàng (Hàng Trước & Hàng Sau)
  function openSkillDemoModal(card, hero) {
    const dummyFront = makeCard('linh_khien', 15, 0);
    const dummyBack  = makeCard('linh_phep', 15, 1);
    const allySide   = makeCard('tinh_tu', 20, 2);
    openModal(`
      <div class="sec-head">
        <span class="sec-title">Xuất Chiêu: ${hero.skill.name}</span>
        <button class="back-btn" id="m-demo-close">Đóng</button>
      </div>
      <div class="arena-stage dark-theme" id="demo-arena" style="padding:8px 6px">
        <div class="board-grid6" style="gap:7px">
          <div class="board-cell" id="bcell-e-3"><div class="bunit-wrap" id="bunit-e-3">${ART.renderCardHTML(dummyBack, { hideLv: true })}</div></div>
          <div class="board-cell" id="bcell-e-4"><div class="bunit-wrap" id="bunit-e-4">${ART.renderCardHTML(dummyBack, { hideLv: true })}</div></div>
          <div class="board-cell" id="bcell-e-5"><div class="bunit-wrap" id="bunit-e-5">${ART.renderCardHTML(dummyBack, { hideLv: true })}</div></div>
          <div class="board-cell" id="bcell-e-0"><div class="bunit-wrap" id="bunit-e-0">${ART.renderCardHTML(dummyFront, { hideLv: true })}</div></div>
          <div class="board-cell" id="bcell-e-1"><div class="bunit-wrap" id="bunit-e-1">${ART.renderCardHTML(dummyFront, { hideLv: true })}</div></div>
          <div class="board-cell" id="bcell-e-2"><div class="bunit-wrap" id="bunit-e-2">${ART.renderCardHTML(dummyFront, { hideLv: true })}</div></div>
        </div>
        <div style="height:22px"></div>
        <div class="board-grid6" style="gap:7px">
          <div class="board-cell" id="bcell-a-0"><div class="bunit-wrap" id="bunit-a-0">${ART.renderCardHTML(allySide, { hideLv: true })}</div></div>
          <div class="board-cell" id="bcell-a-1"><div class="bunit-wrap" id="bunit-a-1">${ART.renderCardHTML(card, { leader: true })}</div></div>
          <div class="board-cell" id="bcell-a-2"><div class="bunit-wrap" id="bunit-a-2">${ART.renderCardHTML(allySide, { hideLv: true })}</div></div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1.25fr;gap:8px;margin-top:9px">
        <button class="primary-btn" id="btn-replay-basic">Đánh Thường</button>
        <button class="primary-btn gold-btn" id="btn-replay-demo">Tung Tuyệt Kỹ</button>
      </div>
    `);
    const fakeActor = { side: 'ally', slot: 1, hero };
    const getDemoTargets = () => {
      const tp = hero.skill.type;
      if (tp.startsWith('heal_') || tp === 'self_shield') {
        return tp === 'self_shield' || tp === 'heal_one'
          ? [{ side: 'ally', slot: 1 }]
          : [{ side: 'ally', slot: 0 }, { side: 'ally', slot: 1 }, { side: 'ally', slot: 2 }];
      }
      if (tp === 'col_pierce' || tp === 'col_pierce_crit') {
        return [{ side: 'enemy', slot: 1 }, { side: 'enemy', slot: 4 }];
      }
      if (tp === 'row_front_stun') {
        return [{ side: 'enemy', slot: 0 }, { side: 'enemy', slot: 1 }, { side: 'enemy', slot: 2 }];
      }
      if (tp === 'row_back') {
        return [{ side: 'enemy', slot: 3 }, { side: 'enemy', slot: 4 }, { side: 'enemy', slot: 5 }];
      }
      if (tp === 'back_snipe') {
        return [{ side: 'enemy', slot: 4 }];
      }
      if (tp === 'aoe_3') {
        return [{ side: 'enemy', slot: 0 }, { side: 'enemy', slot: 2 }, { side: 'enemy', slot: 4 }];
      }
      if (tp === 'aoe_all' || tp === 'aoe_all_heal' || tp === 'aoe_front_splash') {
        return [
          { side: 'enemy', slot: 0 }, { side: 'enemy', slot: 1 }, { side: 'enemy', slot: 2 },
          { side: 'enemy', slot: 3 }, { side: 'enemy', slot: 4 }, { side: 'enemy', slot: 5 }
        ];
      }
      return [{ side: 'enemy', slot: 1 }];
    };
    const fireUlt = () => {
      SFX.heroAttack(hero.id, true);
      if (window.VFX) window.VFX.playSkill(fakeActor, getDemoTargets(), 1);
    };
    const fireBasic = () => {
      SFX.heroAttack(hero.id, false);
      if (window.VFX) window.VFX.playBasicAttack(fakeActor, { side: 'enemy', slot: 1 }, 1);
    };
    document.getElementById('m-demo-close').onclick = closeModal;
    document.getElementById('btn-replay-demo').onclick = fireUlt;
    document.getElementById('btn-replay-basic').onclick = fireBasic;
    setTimeout(fireUlt, 140);
  }

  function openEquipSlotModal(card, slotIdx) {
    const currentEqId = card.equips[slotIdx];
    const currentEq = currentEqId ? getEquip(currentEqId) : null;
    // Đếm các trang bị đang có sẵn trong túi đồ
    const counts = {};
    state.equipBag.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    const uniqueIds = Object.keys(counts);

    const eqDesc = (eq) => {
      const parts = [];
      if (eq.hp) parts.push(`+${eq.hp} Máu`);
      if (eq.ad) parts.push(`+${eq.ad} Công VL`);
      if (eq.ap) parts.push(`+${eq.ap} Công Phép`);
      if (eq.arm) parts.push(`+${eq.arm} Giáp`);
      if (eq.mr) parts.push(`+${eq.mr} K.Phép`);
      return parts.join(' • ');
    };

    // Sắp xếp đồ hoàn chỉnh lên trước, mảnh nhỏ sơ cấp ở dưới (cả hai đều mặc được hoặc đem ghép lên đồ lớn!)
    const sortedUniqueIds = uniqueIds.slice().sort((a, b) => {
      const ea = getEquip(a), eb = getEquip(b);
      return ((eb ? eb.rarity : 0) - (ea ? ea.rarity : 0));
    });
    const upgradeTargets = currentEq
      ? D.EQUIPS.filter(e => Array.isArray(e.recipe) && e.recipe.includes(currentEq.id))
      : [];

    openModal(`
      <div class="sec-head">
        <span class="sec-title">Ô Trang Bị #${slotIdx + 1}</span>
        <button class="back-btn" id="mdl-eq-close">Đóng</button>
      </div>
      ${currentEq ? `
        <div class="list-card-row" style="border-color:#9e7f43">
          <div style="width:46px;height:46px;flex-shrink:0">${ART.equipSVG(currentEq, (card.equipLvs && card.equipLvs[slotIdx]) || 0)}</div>
          <div style="flex:1">
            <div style="font-weight:800;font-size:12px;color:${D.RARITIES[currentEq.rarity].color}">${currentEq.name}${card.equipLvs && card.equipLvs[slotIdx] ? ` <span style="color:#fde047">+${card.equipLvs[slotIdx]}</span>` : ''}</div>
            <div style="font-size:10.5px;color:#4ade80">${eqDesc(currentEq)}</div>
            ${currentEq.passive ? `<div style="font-size:9.5px;color:#94a3b8;margin-top:1px">${currentEq.passive}</div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;gap:4px">
            <button class="mini-act-btn" id="btn-forge-this" style="background:var(--gold);color:#000">🔨 Rèn +15</button>
            <button class="back-btn" id="btn-unequip" style="border-color:#b91c1c;color:#fca5a5;padding:3px 7px;font-size:10px">Tháo</button>
          </div>
        </div>
        ${upgradeTargets.length ? `
          <div style="background:#17130a;border:1px solid #b45309;border-radius:7px;padding:6px 8px;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;gap:6px">
            <span style="font-size:10px;color:#fde68a">⚒️ Món này có thể ghép lên <b>${upgradeTargets[0].name}</b>!</span>
            <button class="mini-act-btn" id="btn-eq-jump-craft" style="background:#f59e0b;color:#000;border-color:#fef08a">Ghép Lên &raquo;</button>
          </div>
        ` : ''}
      ` : ''}
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0 6px">
        <span style="font-size:11px;font-weight:800;color:#94a3b8">Kho Trang Bị &amp; Mảnh Nhỏ (${state.equipBag.length} món):</span>
        <button class="mini-act-btn" id="btn-open-craft-from-slot" style="padding:3px 8px;font-size:10px">⚒️ Xưởng Ghép Đồ</button>
      </div>
      ${sortedUniqueIds.length === 0 ? `<div style="font-size:11.5px;color:#94a3b8;text-align:center;padding:16px">Túi chưa có trang bị rời. Hãy vượt ải <b>ĐI SĂN</b> nhặt mảnh nhỏ hoặc vào <b>XƯỞNG GHÉP ĐỒ</b>!</div>` :
        sortedUniqueIds.map(id => {
          const eq = getEquip(id);
          if (!eq) return '';
          return `<div class="list-card-row">
            <div style="width:44px;height:44px;flex-shrink:0">${ART.equipSVG(eq)}</div>
            <div style="flex:1">
              <div style="font-weight:800;font-size:12px;color:${D.RARITIES[eq.rarity].color}">${eq.name} <span style="color:#e8c87d">x${counts[id]}</span></div>
              <div style="font-size:10px;color:#4ade80">${eqDesc(eq)}</div>
              ${eq.passive ? `<div style="font-size:9.5px;color:#94a3b8;margin-top:1px">${eq.passive}</div>` : ''}
            </div>
            <button class="mini-act-btn" data-wear-eq="${id}">Mặc vào</button>
          </div>`;
        }).join('')}
    `);

    document.getElementById('mdl-eq-close').onclick = closeModal;
    const goCraftSlot = document.getElementById('btn-open-craft-from-slot');
    if (goCraftSlot) {
      goCraftSlot.onclick = () => {
        ui.forgeCardUid = card.uid;
        ui.forgeSlotIdx = slotIdx;
        ui.forgeTab = 'craft';
        closeModal();
        navigate('forge');
      };
    }
    const jmpUp = document.getElementById('btn-eq-jump-craft');
    if (jmpUp && upgradeTargets[0]) {
      jmpUp.onclick = () => {
        ui.forgeCardUid = card.uid;
        ui.forgeSlotIdx = slotIdx;
        ui.forgeTab = 'hammer';
        closeModal();
        navigate('forge');
      };
    }
    const fgThisBtn = document.getElementById('btn-forge-this');
    if (fgThisBtn) {
      fgThisBtn.onclick = () => {
        SFX.click();
        ui.forgeCardUid = card.uid;
        ui.forgeSlotIdx = slotIdx;
        ui.forgeTab = 'hammer';
        closeModal();
        navigate('forge');
      };
    }
    const unBtn = document.getElementById('btn-unequip');
    if (unBtn) {
      unBtn.onclick = () => {
        state.equipBag.push(currentEqId);
        card.equips[slotIdx] = null;
        SFX.equipRemove();
        saveGame();
        closeModal();
        renderScreen();
      };
    }
    document.querySelectorAll('[data-wear-eq]').forEach(btn => {
      btn.onclick = () => {
        const wearId = btn.dataset.wearEq;
        const bagIdx = state.equipBag.indexOf(wearId);
        if (bagIdx === -1) return;
        state.equipBag.splice(bagIdx, 1);
        if (currentEqId) state.equipBag.push(currentEqId);
        card.equips[slotIdx] = wearId;
        SFX.equipWear();
        saveGame();
        closeModal();
        renderScreen();
      };
    });
  }

  // ================= 3. CƯỜNG HÓA THẺ BÀI (BÀN CƯỜNG HÓA TRÊN ĐẦU — KHÔNG CẦN VUỐT ĐỂ BẤM!) =================
  function renderEnhance(root) {
    let target = ui.enhanceTargetUid ? getCard(ui.enhanceTargetUid) : null;
    if (!target) { target = getCard(state.squad[0]) || state.cards[0]; ui.enhanceTargetUid = target?.uid; }
    const tHero = getHero(target.heroId);
    const tRar = D.RARITIES[target.rarity];

    const candidates = state.cards.filter(c =>
      c.uid !== target.uid && !c.locked && !state.squad.includes(c.uid)
    ).sort((a, b) => a.rarity - b.rarity || a.lv - b.lv);
    ui.enhanceFodders = ui.enhanceFodders.filter(fid => candidates.some(c => c.uid === fid));

    let gainLv = 0, skillChance = 0, goldCost = 0;
    ui.enhanceFodders.forEach(fid => {
      const fc = getCard(fid);
      if (!fc) return;
      const fh = getHero(fc.heroId);
      gainLv += Math.max(1, (fc.rarity + 1) * 2 + Math.floor(fc.lv * 0.5));
      goldCost += 1200 * (fc.rarity + 1);
      if (fh.role === tHero.role) skillChance += 35;
    });
    skillChance = Math.min(100, skillChance);

    const nextLv = Math.min(tRar.maxLv, target.lv + gainLv);
    const curPct = Math.min(100, Math.round((target.lv / tRar.maxLv) * 100));
    const gainPct = Math.max(0, Math.min(100 - curPct, Math.round(((nextLv - target.lv) / tRar.maxLv) * 100)));
    const showBurst = (Date.now() - (ui.enhFxAt || 0)) < 900;

    const fodderSlotsHTML = [0, 1, 2, 3, 4, 5].map(i => {
      const fid = ui.enhanceFodders[i];
      const fc = fid ? getCard(fid) : null;
      const fh = fc ? getHero(fc.heroId) : null;
      const artKey = fh ? ((state.activeSkins && state.activeSkins[fh.id]) || fh.id) : '';
      return `
        <div class="enh-fodder-slot ${fc ? 'filled' : ''}" data-enh-slot="${i}" title="${fh ? 'Bấm để gỡ ' + fh.name : 'Chọn thẻ phôi bên dưới'}">
          ${fc ? `
            <img src="heroes_cut/${artKey}.webp?v=37" alt="${fh.name}">
            <span class="enh-fodder-rm">×</span>
          ` : `<span style="color:#475569;font-weight:900;font-size:14px">+</span>`}
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">⚡ CƯỜNG HÓA THẺ BÀI</span>
        <button class="back-btn" id="enh-back">Về Home</button>
      </div>

      <!-- BÀN CƯỜNG HÓA ĐẶT NGAY ĐẦU MÀN HÌNH (NÚT CƯỜNG HÓA LUÔN HIỆN SẴN KHÔNG CẦN VUỐT!) -->
      <div class="enh-altar-panel">
        <div class="enh-top-row">
          <div class="enh-target-box ${showBurst ? 'fx-enh-burst' : ''}" id="enh-target-wrap">
            ${showBurst ? `<span class="fx-spark-ring"></span><span class="fx-floating-pop">${ui.enhFxMsg || '⚡ THĂNG CẤP!'}</span>` : ''}
            ${ART.renderCardHTML(target, { leader: state.squad[0] === target.uid })}
          </div>
          <div style="flex:1;min-width:0">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <div style="font-weight:900;font-size:13px;color:${tRar.color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${tHero.name}</div>
              <button class="mini-act-btn" id="btn-change-enh-target" style="padding:3px 8px;font-size:10px;flex-shrink:0">Đổi tướng</button>
            </div>
            <div style="font-size:11px;margin-top:3px;color:#e2e8f0">
              Cấp độ: <b>LV ${target.lv}/${tRar.maxLv}</b>
              ${gainLv > 0 ? `<span style="color:#4ade80;font-weight:900"> ➜ LV ${nextLv} (+${nextLv - target.lv})</span>` : (target.lv >= tRar.maxLv ? '<span style="color:#fde047;font-weight:800"> (Đạt tối đa — Hãy Tiến Hóa!)</span>' : '')}
            </div>
            <div class="enh-exp-bar">
              <div class="enh-exp-cur" style="width:${curPct}%"></div>
              ${gainPct > 0 ? `<div class="enh-exp-gain" style="left:${curPct}%;width:${gainPct}%"></div>` : ''}
            </div>
            <div style="font-size:10.5px;color:#cbd5e1">
              Tuyệt kỹ: <b>LV.${target.skillLv}/10</b>
              ${skillChance > 0 ? `<span style="color:#fde047;font-weight:800"> (+${skillChance}% lên cấp Skill!)</span>` : `<span style="color:#94a3b8"> (Ăn thẻ cùng hệ ${D.CLASSES[tHero.role].name} +Skill)</span>`}
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#94a3b8;margin-bottom:4px">
          <span>6 Ô Phôi Cường Hóa (<b style="color:#38bdf8">${ui.enhanceFodders.length}/6</b>):</span>
          <span>${ui.enhanceFodders.length ? 'Chạm ô phôi để gỡ bớt' : 'Bấm Chọn nhanh Bot hoặc chọn thẻ dưới'}</span>
        </div>
        <div class="enh-slots6">${fodderSlotsHTML}</div>

        <div class="enh-action-row">
          <button class="primary-btn" id="btn-auto-fodder">
            ${ui.enhanceFodders.length > 0 ? '↺ Chọn lại Bot' : '⚡ Chọn nhanh Bot'}
          </button>
          <button class="primary-btn gold-btn" id="btn-do-enhance" ${ui.enhanceFodders.length === 0 || target.lv >= tRar.maxLv ? 'disabled' : ''}>
            ⚡ CƯỜNG HÓA NGAY ${goldCost > 0 ? `(🪙 ${fmtNum(goldCost)})` : ''}
          </button>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin:2px 0 6px">
        <span style="font-size:11px;font-weight:800;color:var(--gold-bright)">🎒 Kho thẻ lẻ làm phôi (${candidates.length} thẻ)</span>
        <span style="font-size:9.5px;color:#94a3b8">Chạm thẻ để đưa lên 6 ô phôi</span>
      </div>

      ${candidates.length === 0 ? `<div style="background:#101520;border:1px dashed #334155;border-radius:8px;padding:14px;text-align:center;font-size:11.5px;color:#94a3b8">Không còn thẻ lẻ ngoài Đội Hình. Hãy vào <b>ĐI SĂN</b> hoặc <b>CỬA HÀNG</b> để thu thập thêm thẻ Bot nguyên liệu!</div>` : `
        <div class="card-roster-grid" style="margin-bottom:8px">
          ${candidates.map(c => {
            const h = getHero(c.heroId);
            const sel = ui.enhanceFodders.includes(c.uid);
            return `<div data-fodder="${c.uid}">
              ${ART.renderCardHTML(c, { selected: sel, showName: true })}
              <div style="font-size:9px;text-align:center;color:${h.role===tHero.role?'#4ade80':'#94a3b8'}">${h.role===tHero.role?'★ Cùng hệ (+Skill)':'+EXP'}</div>
            </div>`;
          }).join('')}
        </div>
      `}
    `;

    document.getElementById('enh-back').onclick = () => { SFX.click(); navigate('home'); };
    document.getElementById('btn-change-enh-target').onclick = () => {
      SFX.click();
      openTargetCardModal('Chọn Thẻ Cần Cường Hóa', (pickId) => {
        ui.enhanceTargetUid = pickId;
        ui.enhanceFodders = [];
        renderScreen();
      });
    };
    root.querySelectorAll('[data-enh-slot]').forEach(slotEl => {
      slotEl.onclick = () => {
        const idx = +slotEl.dataset.enhSlot;
        if (ui.enhanceFodders[idx]) {
          ui.enhanceFodders.splice(idx, 1);
          renderScreen();
        }
      };
    });
    document.getElementById('btn-auto-fodder').onclick = () => {
      SFX.click();
      const bots = candidates.filter(c => c.rarity <= 1).slice(0, 6).map(c => c.uid);
      if (bots.length === 0) {
        toast('Không có thẻ Trắng/Lục dư để chọn nhanh! Bạn có thể chọn tay thẻ bên dưới.');
        return;
      }
      ui.enhanceFodders = bots;
      renderScreen();
    };
    root.querySelectorAll('[data-fodder]').forEach(el => {
      el.onclick = () => {
        SFX.click();
        const fid = el.dataset.fodder;
        const idx = ui.enhanceFodders.indexOf(fid);
        if (idx !== -1) ui.enhanceFodders.splice(idx, 1);
        else if (ui.enhanceFodders.length < 6) ui.enhanceFodders.push(fid);
        else toast('Đã đủ 6/6 ô phôi! Hãy bấm ⚡ CƯỜNG HÓA NGAY!');
        renderScreen();
      };
    });
    document.getElementById('btn-do-enhance').onclick = () => {
      if (state.gold < goldCost) { toast('⚠️ Không đủ Vàng!'); return; }
      const oldLv = target.lv;
      state.gold -= goldCost;
      target.lv = Math.min(tRar.maxLv, target.lv + gainLv);
      let skillUp = false;
      if (target.skillLv < 10 && Math.random() * 100 < skillChance) {
        target.skillLv++;
        skillUp = true;
      }
      state.cards = state.cards.filter(c => !ui.enhanceFodders.includes(c.uid));
      ui.enhanceFodders = [];
      state.quests.enhance++;
      ui.enhFxAt = Date.now();
      ui.enhFxMsg = skillUp ? `⚡ +${target.lv - oldLv} CẤP & +1 SKILL!` : `⚡ +${target.lv - oldLv} CẤP (LV.${target.lv})!`;
      SFX.enhanceForge(target.heroId, skillUp);
      saveGame();
      toast(`⚡ Cường hóa thành công lên LV ${target.lv}!${skillUp ? ' 🌟 Tuyệt kỹ thăng lên LV.' + target.skillLv + '!' : ''}`);
      renderScreen();
    };
  }

  function openTargetCardModal(title, onPick) {
    openModal(`
      <div class="sec-head">
        <span class="sec-title">${title}</span>
        <button class="back-btn" id="mdl-t-close">Đóng</button>
      </div>
      <div class="card-roster-grid">
        ${state.cards.slice().sort((a,b) => b.rarity - a.rarity || b.lv - a.lv).map(c =>
          `<div data-tpick="${c.uid}">${ART.renderCardHTML(c, { showName: true, leader: state.squad[0]===c.uid })}</div>`
        ).join('')}
      </div>
    `);
    document.getElementById('mdl-t-close').onclick = closeModal;
    document.querySelectorAll('[data-tpick]').forEach(el => {
      el.onclick = () => { closeModal(); onPick(el.dataset.tpick); };
    });
  }

  // ================= 4. TIẾN HÓA THẺ BÀI (CHUẨN GIAO DIỆN 5 Ô ĐÁ + NÚT NHẢY PHỤ BẢN) =================
  function renderEvolve(root) {
    let target = ui.evolveTargetUid ? getCard(ui.evolveTargetUid) : null;
    if (!target) { target = getCard(state.squad[0]) || state.cards[0]; ui.evolveTargetUid = target?.uid; }
    const hero = getHero(target.heroId);
    const curRar = D.RARITIES[target.rarity];
    const nextRar = D.RARITIES[target.rarity + 1] || null;

    let matsOK = true;
    let matsHTML = '';
    if (nextRar) {
      matsHTML = nextRar.mats.map((need, idx) => {
        const have = state.mats[idx] || 0;
        if (have < need) matsOK = false;
        return `
          <div class="evo-mat-cell">
            <div class="evo-mat-box" title="${D.EVO_MATS[idx].name}">
              ${ART.matSVG(idx)}
              <div class="evo-mat-cnt ${have >= need ? 'ok' : 'lack'}">${have}/${need}</div>
            </div>
            <button class="mat-jump-btn" data-jump-mat="${idx}" title="Đến ${D.EVO_MATS[idx].stageHint}">${ART.ico('plus', 14)}</button>
          </div>`;
      }).join('');
    }

    const previewNextCard = nextRar ? Object.assign({}, target, { rarity: target.rarity + 1 }) : target;

    root.innerHTML = `
      <div class="evolve-screen-wrap">
        <div class="classic-folder-tabs">
          <div class="folder-tab-group">
            <button class="folder-tab active">TIẾN HÓA</button>
            <button class="folder-tab" id="btn-evo-pick">ĐỔI THẺ</button>
            <button class="folder-tab" id="btn-evo-mats-info">NGUYÊN LIỆU</button>
          </div>
          <button class="close-x-btn" id="evo-back">${ART.ico('close', 15)}</button>
        </div>

        <div class="evolve-body-frame">
          ${!nextRar ? `
            <div style="margin:auto;text-align:center;padding:24px 12px">
              <div style="width:135px;margin:0 auto 14px">${ART.renderCardHTML(target, { showName: true, sideStars: 'left', hideLv: true })}</div>
              <div style="color:#fde047;font-weight:900;font-size:13.5px">🔥 ĐÃ ĐẠT ĐỈNH CAO HỎA LONG 7 SAO (MAX LV 140)!</div>
            </div>
          ` : `
            <div class="evo-cards-showcase">
              <div class="evo-card-col">
                ${ART.renderCardHTML(target, { sideStars: 'left', hideLv: true })}
                <div style="text-align:center;font-size:10.5px;font-weight:800;color:${curRar.color};margin-top:9px">Khung ${curRar.name}<br><span style="color:#94a3b8;font-size:9.5px">Max LV ${curRar.maxLv}</span><br><span class="evo-aura" style="--ac:${curRar.color}">🌀 ${AURA_NAMES[curRar.id]}</span></div>
              </div>

              <div class="evo-card-col next-tier">
                ${ART.renderCardHTML(previewNextCard, { sideStars: 'right', hideLv: true })}
                <div style="text-align:center;font-size:10.5px;font-weight:900;color:${nextRar.color};margin-top:9px">Khung ${nextRar.name}<br><span style="color:#fde047;font-size:9.5px">Max LV ${nextRar.maxLv}</span><br><span class="evo-aura up" style="--ac:${nextRar.color}">🌀 ${AURA_NAMES[nextRar.id]}</span><br><span style="color:#94a3b8;font-size:8.8px;font-weight:700">${AURA_DESC[nextRar.id]}</span></div>
              </div>
            </div>

            <div class="evo-banner-red">TIẾN HÓA THẺ BÀI</div>

            <div class="evo-mats-row">${matsHTML}</div>

            <button class="primary-btn gold-btn" id="btn-do-evolve" ${!matsOK ? 'disabled' : ''}>
              💎 ĐỘT PHÁ KHUNG ${nextRar.name.toUpperCase()} (🪙 ${fmtNum(nextRar.goldCost)})
            </button>
          `}
        </div>
      </div>
    `;

    const matsInfoBtn = document.getElementById('btn-evo-mats-info');
    if (matsInfoBtn) matsInfoBtn.onclick = () => { SFX.click(); ui.bagTab = 'mats'; navigate('bag'); };

    document.getElementById('evo-back').onclick = () => { SFX.click(); navigate('home'); };
    document.getElementById('btn-evo-pick').onclick = () => {
      SFX.click();
      openTargetCardModal('Chọn Thẻ Muốn Tiến Hóa', (pickId) => {
        ui.evolveTargetUid = pickId;
        renderScreen();
      });
    };
    root.querySelectorAll('[data-jump-mat]').forEach(btn => {
      btn.onclick = () => {
        SFX.click();
        const mIdx = +btn.dataset.jumpMat;
        ui.huntChapter = D.EVO_MATS[mIdx].dropChapter;
        toast(`📍 Đã mở ${D.EVO_MATS[mIdx].stageHint} rơi ${D.EVO_MATS[mIdx].name}!`);
        navigate('hunt');
      };
    });
    const doBtn = document.getElementById('btn-do-evolve');
    if (doBtn) {
      doBtn.onclick = () => {
        if (state.gold < nextRar.goldCost) { toast('⚠️ Không đủ Vàng để tiến hóa!'); return; }
        // Kiểm tra nếu thẻ đang trong Đội hình mà vượt Vương miện
        if (state.squad.includes(target.uid)) {
          const addedCost = nextRar.cost - curRar.cost;
          if (getSquadCost() + addedCost > getMaxLeadership()) {
            toast(`⚠️ Đội hình sẽ vượt trần Vương miện (${getSquadCost()+addedCost}/${getMaxLeadership()}). Hãy tăng cấp tài khoản hoặc tháo bớt 1 thẻ phụ!`);
            return;
          }
        }
        state.gold -= nextRar.goldCost;
        nextRar.mats.forEach((need, idx) => { state.mats[idx] -= need; });
        target.rarity++;
        SFX.evolveAscend(target.heroId, target.rarity);
        saveGame();
        toast(`Đột phá thành công! ${hero.name} lên Khung ${nextRar.name} (${nextRar.stars} sao)!`);
        renderScreen();
      };
    }
  }

  // ================= 5. TẾ ĐÀN LÕI RỒNG (TRẬN PHÁP CHỮ X 5 BỆ ĐÁ) =================
  function renderAltar(root) {
    ui.altarSlots = ui.altarSlots.map(id => (id && getCard(id) && !state.squad.includes(id) && !getCard(id).locked ? id : null));
    const filledCount = ui.altarSlots.filter(Boolean).length;
    const avgRarity = filledCount
      ? ui.altarSlots.reduce((s, id) => s + (id ? getCard(id).rarity : 0), 0) / filledCount
      : 0;
    const outRarity = avgRarity >= 3 ? 5 : avgRarity >= 2 ? 4 : 3;
    const altarCost = outRarity === 5 ? 1000000 : outRarity === 4 ? 250000 : 60000;

    const posClasses = ['p0', 'p1', 'p2', 'p3', 'center'];
    const pedestalsHTML = posClasses.map((cls, idx) => {
      const c = ui.altarSlots[idx] ? getCard(ui.altarSlots[idx]) : null;
      return `<div class="altar-pedestal ${cls}" data-altar-slot="${idx}">
        ${c ? ART.renderCardHTML(c, { hideLv: false }) : `<span style="color:#38bdf8;font-size:22px;font-weight:900">+</span>`}
      </div>`;
    }).join('');

    const pool = state.cards.filter(c => !state.squad.includes(c.uid) && !c.locked && !ui.altarSlots.includes(c.uid));

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">🔮 TẾ ĐÀN LÕI RỒNG</span>
        <button class="back-btn" id="altar-back">Đóng</button>
      </div>

      <div style="font-size:11px;color:#cbd5e1;text-align:center;margin-bottom:8px">
        Đặt <b>5 thẻ ngoài Đội hình</b> vào trận pháp chữ X để hợp thành <b>Siêu Chiến Binh ${D.RARITIES[outRarity].name} (${D.RARITIES[outRarity].stars}★)</b>!
      </div>

      <div class="altar-x-stage">
        <svg class="altar-x-lines" viewBox="0 0 300 270">
          <circle cx="150" cy="135" r="95" fill="none" stroke="rgba(56,189,248,0.28)" stroke-width="2" stroke-dasharray="6 4"/>
          <circle cx="150" cy="135" r="62" fill="none" stroke="rgba(212,176,106,0.35)" stroke-width="1.5"/>
          <line x1="66" y1="62" x2="234" y2="208" stroke="#38bdf8" stroke-width="5" stroke-opacity="0.55"/>
          <line x1="234" y1="62" x2="66" y2="208" stroke="#38bdf8" stroke-width="5" stroke-opacity="0.55"/>
        </svg>
        ${pedestalsHTML}
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:11.5px;font-weight:800">🪙 Chi phí: <b style="color:#fde047">${fmtNum(altarCost)}</b></span>
        <button class="mini-act-btn" id="btn-altar-autofill">⚡ Xếp nhanh 5 thẻ lẻ</button>
      </div>

      <button class="primary-btn gold-btn" id="btn-do-altar" ${filledCount < 5 ? 'disabled' : ''}>
        🔮 KHỞI ĐỘNG TẾ ĐÀN (${filledCount}/5 THẺ)
      </button>

      <div style="font-size:11px;color:#94a3b8;margin:10px 0 6px">Kho thẻ lẻ có thể đưa lên Tế Đàn (${pool.length}):</div>
      <div class="card-roster-grid">
        ${pool.map(c => `<div data-altar-add="${c.uid}">${ART.renderCardHTML(c, { showName: true })}</div>`).join('')}
      </div>
    `;

    // Tế Đàn 3D: tướng đặt lên bệ hiện hình 3D trên trận pháp
    if (window.HERO3D) window.HERO3D.altar(root.querySelector('.altar-x-stage'), ui.altarSlots.map(id => (id && getCard(id) ? getCard(id).heroId : null)));
    document.getElementById('altar-back').onclick = () => { SFX.click(); navigate('home'); };
    root.querySelectorAll('[data-altar-slot]').forEach(el => {
      el.onclick = () => {
        const idx = +el.dataset.altarSlot;
        if (ui.altarSlots[idx]) {
          SFX.click();
          ui.altarSlots[idx] = null;
          renderScreen();
        }
      };
    });
    root.querySelectorAll('[data-altar-add]').forEach(el => {
      el.onclick = () => {
        const emptyIdx = ui.altarSlots.findIndex(x => x === null);
        if (emptyIdx === -1) { toast('5 bệ Tế Đàn đã đầy! Chạm vào bệ để gỡ bớt.'); return; }
        SFX.click();
        ui.altarSlots[emptyIdx] = el.dataset.altarAdd;
        renderScreen();
      };
    });
    document.getElementById('btn-altar-autofill').onclick = () => {
      const avail = state.cards.filter(c => !state.squad.includes(c.uid) && !c.locked);
      if (avail.length < 5) { toast('Cần ít nhất 5 thẻ lẻ ngoài Đội Hình để xếp nhanh!'); return; }
      SFX.click();
      ui.altarSlots = avail.slice(0, 5).map(c => c.uid);
      renderScreen();
    };
    document.getElementById('btn-do-altar').onclick = async () => {
      if (ui.altarBusy || ui.altarSlots.filter(Boolean).length < 5) return;
      if (state.gold < altarCost) { toast('⚠️ Không đủ Vàng để kích hoạt Tế Đàn!'); return; }
      ui.altarBusy = true;
      state.gold -= altarCost;
      state.cards = state.cards.filter(c => !ui.altarSlots.includes(c.uid));
      ui.altarSlots = [null, null, null, null, null];

      // Triệu hồi 1 Siêu Chiến Binh bậc cao!
      const elites = D.HEROES.filter(h => !h.fodder && h.baseRarity >= Math.min(4, outRarity - 1));
      const pickHero = elites[Math.floor(Math.random() * elites.length)];
      const newCard = makeCard(pickHero.id, 1, outRarity);
      state.cards.push(newCard);
      SFX.summon(pickHero.id);
      saveGame();
      // Hoạt cảnh hợp thể 3D (nếu bật), xong mới hiện bảng nhận thưởng
      const altBtn = document.getElementById('btn-do-altar'); if (altBtn) altBtn.disabled = true;
      if (window.HERO3D && document.querySelector('.altar-x-stage.has-3d')) { try { await window.HERO3D.altarFuse(pickHero.id); } catch (e) {} }
      ui.altarBusy = false;

      openModal(`
        <div style="text-align:center;padding:10px">
          <div style="font-size:15px;font-weight:900;color:#fde047;margin-bottom:8px">🌟 TẾ ĐÀN TRIỆU HỒI THÀNH CÔNG! 🌟</div>
          <div style="width:125px;margin:0 auto 10px">${ART.renderCardHTML(newCard, { showName: true })}</div>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:12px">
            Nhận được <b style="color:${D.RARITIES[outRarity].color}">${pickHero.name} (${D.RARITIES[outRarity].name} ${D.RARITIES[outRarity].stars}★)</b>!
          </div>
          <button class="primary-btn gold-btn" id="mdl-altar-ok">Tuyệt vời!</button>
        </div>
      `);
      document.getElementById('mdl-altar-ok').onclick = () => { closeModal(); renderScreen(); };
    };
  }

  // ================= 6. TÚI ĐỒ, PHẦN THƯỞNG (GIFTCODE) & THÁM HIỂM =================
  function renderBag(root) {
    let content = '';
    if (ui.bagTab === 'cards') {
      content = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-size:11px;color:#cbd5e1">Tổng số thẻ: <b>${state.cards.length}</b> (Chạm để xem & mặc đồ)</span>
          <button class="mini-act-btn" id="btn-sell-bots">🪙 Bán thẻ Trắng lẻ</button>
        </div>
        <div class="card-roster-grid">
          ${state.cards.slice().sort((a,b) => b.rarity - a.rarity || b.lv - a.lv).map(c =>
            `<div data-bag-card="${c.uid}">${ART.renderCardHTML(c, { showName: true, leader: state.squad[0]===c.uid })}</div>`
          ).join('')}
        </div>`;
    } else if (ui.bagTab === 'equips') {
      const counts = {};
      state.equipBag.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
      const keys = Object.keys(counts).sort((a, b) => {
        const ea = getEquip(a), eb = getEquip(b);
        return ((eb ? eb.rarity : 0) - (ea ? ea.rarity : 0));
      });
      content = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-size:11px;color:#cbd5e1">Ghép các <b>Mảnh trang bị nhỏ</b> thành <b>Thần Khí MOBA 3★–7★</b>!</span>
          <button class="mini-act-btn" id="bag-go-craft" style="background:var(--gold);color:#000">⚒️ Ghép Đồ &raquo;</button>
        </div>
      ` + (keys.length === 0
        ? `<div style="text-align:center;color:#94a3b8;padding:24px;font-size:12px">Kho trang bị rời đang trống (đồ đã mặc trên người tướng).</div>`
        : keys.map(id => {
            const eq = getEquip(id);
            if (!eq) return '';
            const upTo = D.EQUIPS.find(e => Array.isArray(e.recipe) && e.recipe.includes(eq.id));
            return `<div class="list-card-row">
              <div style="width:44px;height:44px;flex-shrink:0">${ART.equipSVG(eq)}</div>
              <div style="flex:1">
                <div style="font-weight:800;font-size:12px;color:${D.RARITIES[eq.rarity].color}">${eq.name} <span style="color:#fde047">x${counts[id]}</span></div>
                <div style="font-size:10px;color:#cbd5e1">${[eq.hp?`+${eq.hp} Máu`:'', eq.ad?`+${eq.ad} Công VL`:'', eq.ap?`+${eq.ap} Phép`:'', eq.arm?`+${eq.arm} Giáp`:'', eq.mr?`+${eq.mr} KP`:''].filter(Boolean).join(' • ')}</div>
                ${upTo ? `<div style="font-size:9.5px;color:#fbbf24;margin-top:1px">⚒️ Nguyên liệu ghép: <b>${upTo.name}</b></div>` : ''}
              </div>
              ${upTo ? `<button class="mini-act-btn" data-bag-craft="${upTo.id}" style="font-size:10px">Ghép</button>` : ''}
            </div>`;
          }).join(''));
    } else if (ui.bagTab === 'codex') {
      const ownedSet = new Set(state.cards.map(c => c.heroId));
      const sortedHeroes = D.HEROES.slice().sort((a, b) => b.baseRarity - a.baseRarity);
      content = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:11px;color:#cbd5e1">
          <span>Đã sưu tầm: <b style="color:#4ade80">${ownedSet.size}/${D.HEROES.length}</b> tướng</span>
          <span style="color:#e8c87d">Chạm vào thẻ bất kỳ để Xem Chiêu!</span>
        </div>
        <div class="card-roster-grid">
          ${sortedHeroes.map(h => {
            const owned = ownedSet.has(h.id);
            const previewCard = { uid: 'codex_' + h.id, heroId: h.id, rarity: h.baseRarity, lv: D.RARITIES[h.baseRarity].maxLv, skillLv: 5, equips: [] };
            return `<div data-codex-hero="${h.id}" style="position:relative;cursor:pointer">
              ${ART.renderCardHTML(previewCard, { showName: true, hideLv: true })}
              <div style="font-size:9px;text-align:center;font-weight:800;color:${owned ? '#4ade80' : '#94a3b8'};margin-top:1px">${owned ? 'Đã sở hữu' : D.CLASSES[h.role].name}</div>
            </div>`;
          }).join('')}
        </div>`;
    } else {
      content = D.EVO_MATS.map((m, idx) => `
        <div class="list-card-row">
          <div style="width:42px;height:42px">${ART.matSVG(idx)}</div>
          <div style="flex:1">
            <div style="font-weight:800;font-size:12px;color:${m.color}">${m.name}</div>
            <div style="font-size:10.5px;color:#94a3b8">Rơi tại: ${m.stageHint}</div>
          </div>
          <b style="color:#fde047;font-size:14px">x${state.mats[idx] || 0}</b>
        </div>
      `).join('');
    }

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">TÚI ĐỒ & THƯ VIỆN TƯỚNG</span>
        <button class="back-btn" id="bag-back">Về Home</button>
      </div>
      <div class="sub-tabs">
        <div class="sub-tab ${ui.bagTab==='cards'?'active':''}" data-btab="cards">THẺ (${state.cards.length})</div>
        <div class="sub-tab ${ui.bagTab==='codex'?'active':''}" data-btab="codex">THƯ VIỆN (${D.HEROES.length})</div>
        <div class="sub-tab ${ui.bagTab==='equips'?'active':''}" data-btab="equips">ĐỒ (${state.equipBag.length})</div>
        <div class="sub-tab ${ui.bagTab==='mats'?'active':''}" data-btab="mats">ĐÁ LÕI</div>
      </div>
      <div>${content}</div>
    `;

    document.getElementById('bag-back').onclick = () => { SFX.click(); navigate('home'); };
    const bagGoCraft = document.getElementById('bag-go-craft');
    if (bagGoCraft) bagGoCraft.onclick = () => { ui.forgeTab = 'craft'; navigate('forge'); };
    root.querySelectorAll('[data-bag-craft]').forEach(btn => {
      btn.onclick = () => {
        ui.forgeTab = 'craft';
        ui.craftTargetId = btn.dataset.bagCraft;
        ui.craftParentStack = [];
        navigate('forge');
      };
    });
    root.querySelectorAll('[data-btab]').forEach(t => {
      t.onclick = () => { SFX.click(); ui.bagTab = t.dataset.btab; renderScreen(); };
    });
    root.querySelectorAll('[data-codex-hero]').forEach(el => {
      el.onclick = () => {
        const h = getHero(el.dataset.codexHero);
        SFX.click();
        openCodexHeroModal(h);
      };
    });
    root.querySelectorAll('[data-bag-card]').forEach(el => {
      el.onclick = () => {
        SFX.click();
        ui.detailUid = el.dataset.bagCard;
        ui.detailTab = 'equip';
        ui.detailReturnTo = 'bag';
        navigate('detail');
      };
    });
      const sellBtn = document.getElementById('btn-sell-bots');
    if (sellBtn) {
      sellBtn.onclick = () => {
        const whites = state.cards.filter(c => c.rarity === 0 && !c.locked && !state.squad.includes(c.uid));
        if (!whites.length) { toast('Không có thẻ Trắng lẻ nào để bán!'); return; }
        const gain = whites.length * 2500;
        state.gold += gain;
        const rm = new Set(whites.map(c => c.uid));
        state.cards = state.cards.filter(c => !rm.has(c.uid));
        SFX.coinGain();
        saveGame();
        toast(`Đã bán ${whites.length} thẻ Trắng thu về ${fmtNum(gain)} Vàng!`);
        renderScreen();
      };
    }
  }

  function openCodexHeroModal(hero) {
    const rar = D.RARITIES[hero.baseRarity];
    const cls = D.CLASSES[hero.role];
    const demoCard = makeCard(hero.id, rar.maxLv, hero.baseRarity);
    const ownedCard = state.cards.find(c => c.heroId === hero.id);
    openModal(`
      <div class="sec-head">
        <span class="sec-title" style="color:${rar.color}">${hero.name} (${rar.stars}★)</span>
        <button class="back-btn" id="m-cdx-close">Đóng</button>
      </div>
      <div class="detail-card-hero rar-border-${rar.code}" style="height:224px;margin-bottom:9px">
        ${ART.heroPortraitSVG(hero, hero.baseRarity, true)}
        <div class="detail-top-overlay">
          <span style="font-size:10px;font-weight:800;color:#cbd5e1;background:rgba(8,10,16,0.78);border:1px solid #334155;padding:2px 8px;border-radius:999px">${cls.name}</span>
          <div class="detail-stars">${ART.starRowHTML(rar.stars, 16)}</div>
        </div>
        <div class="detail-role-big" title="${cls.name}">${ART.roleBadgeSVG(hero.role)}</div>
      </div>
      <div style="font-size:11.5px;line-height:1.5;margin-bottom:8px">
        <div style="font-weight:900;color:#e8c87d">${hero.title} • Phẩm gốc: <span style="color:${rar.color}">${rar.name}</span></div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font-size:10.5px;color:#e2e8f0;margin-top:5px;background:#090c12;border:1px solid #1e293b;border-radius:6px;padding:6px 7px">
          <span>${ART.ico('hp', 12)} <b>${hero.hp}</b></span>
          <span>${hero.ad ? `${ART.ico('ad', 12)} <b>${hero.ad}</b>` : `${ART.ico('ap', 12)} <b>${hero.ap}</b>`}</span>
          <span>${ART.ico('arm', 12)} <b>${hero.arm}</b></span>
          <span>${ART.ico('mr', 12)} <b>${hero.mr}</b></span>
        </div>
      </div>
      <div style="background:#090c12;border:1px solid #1e293b;border-radius:7px;padding:8px;margin-bottom:7px;font-size:11px">
        <div style="color:#60a5fa;font-weight:800">Tuyệt Kỹ: ${hero.skill.name} (Hồi ${hero.skill.cd} lượt)</div>
        <div style="color:#cbd5e1;margin-top:3px">${hero.skill.desc}</div>
      </div>
      <div style="background:#090c12;border:1px solid rgba(212,176,106,0.35);border-radius:7px;padding:8px;margin-bottom:10px;font-size:11px">
        <div style="color:#e8c87d;font-weight:800">${ART.ico('crown', 13)} Đội Trưởng: ${hero.leader.name}</div>
        <div style="color:#cbd5e1;margin-top:2px">${hero.leader.desc}</div>
      </div>
      <div style="display:grid;grid-template-columns:${ownedCard ? '1fr 1fr' : '1fr'};gap:8px">
        <button class="primary-btn gold-btn" id="m-cdx-demo">Xem Chiêu &amp; Âm Thanh</button>
        ${ownedCard ? '<button class="primary-btn" id="m-cdx-open">Mở Thẻ Đang Có</button>' : ''}
      </div>
    `);
    document.getElementById('m-cdx-close').onclick = closeModal;
    document.getElementById('m-cdx-demo').onclick = () => {
      openSkillDemoModal(demoCard, hero);
    };
    const openBtn = document.getElementById('m-cdx-open');
    if (openBtn && ownedCard) {
      openBtn.onclick = () => {
        closeModal();
        ui.detailUid = ownedCard.uid;
        ui.detailTab = 'equip';
        ui.detailReturnTo = 'bag';
        navigate('detail');
      };
    }
  }

  function hasQuestReward() {
    if (canClaimLogin() || countAchClaimable() > 0) return true;
    return (state.quests.hunt >= 1 && !state.quests.claimed.q1) ||
           (state.quests.pvp >= 1 && !state.quests.claimed.q2) ||
           (state.quests.enhance >= 1 && !state.quests.claimed.q3);
  }

  function getAllAvailableGiftcodes() {
    const codes = Object.keys(D.GIFTCODES);
    const remoteGifts = window.UPDATER ? window.UPDATER.getRemoteGifts() : [];
    remoteGifts.forEach(x => {
      const c = String(x.code || '').trim().toUpperCase();
      if (c && !codes.includes(c)) codes.push(c);
    });
    return codes;
  }

  function redeemGiftcode(raw) {
    const code = (raw || '').trim().toUpperCase();
    const remoteGifts = window.UPDATER ? window.UPDATER.getRemoteGifts() : [];
    const remoteMatch = remoteGifts.find(x => String(x.code || '').toUpperCase() === code);
    const g = D.GIFTCODES[code] || remoteMatch;
    if (!code || !g) { toast('⚠️ Mã Giftcode không hợp lệ!'); return false; }
    if (g.until && new Date(g.until + 'T23:59:59') < new Date()) { toast('⚠️ Mã Giftcode này đã hết hạn!'); return false; }
    if (state.usedCodes.includes(code)) { toast('⚠️ Bạn đã nhận mã này rồi!'); return false; }
    state.usedCodes.push(code);
    if (g.gems) state.gems += g.gems;
    if (g.gold) state.gold += g.gold;
    if (g.heroId) state.cards.push(makeCard(g.heroId, 20, g.rarity));
    if (g.heroes) g.heroes.forEach(x => state.cards.push(makeCard(x.id, 25, x.rar)));
    if (g.equipId) state.equipBag.push(g.equipId);
    if (g.hammers) state.hammers = (state.hammers || 0) + g.hammers;
    if (g.skinId && !state.ownedSkins.includes(g.skinId)) {
      state.ownedSkins.push(g.skinId);
      const skObj = (D.SKINS || []).find(s => s.id === g.skinId);
      if (skObj) { state.activeSkins[skObj.heroId] = skObj.id; syncGlobalSkins(); }
    }
    if (g.mats) g.mats.forEach((n, i) => { state.mats[i] = (state.mats[i] || 0) + n; });
    const fanfareHero = g.heroes ? g.heroes[0].id : (g.heroId || 'phong_ba');
    SFX.evolveAscend(fanfareHero, 5);
    saveGame();
    renderHUD();
    toast('🎁 ' + (g.msg || 'Đã nhận quà Giftcode thành công!'));
    return true;
  }

  function renderRewards(root) {
    const qList = [
      { id: 'q1', title: 'Vượt 1 màn Đi Săn bất kỳ', prog: state.quests.hunt, max: 1, gems: 150, gold: 25000 },
      { id: 'q2', title: 'Bấm "QUẤT ĐÊ" chiến 1 trận PvP', prog: state.quests.pvp, max: 1, gems: 200, gold: 35000 },
      { id: 'q3', title: 'Cường hóa thẻ bài 1 lần', prog: state.quests.enhance, max: 1, gems: 150, gold: 25000 }
    ];

    const tab = ui.rewTab || 'login';
    const achN = countAchClaimable();
    const tabsHTML = `
      <div class="rew-tabs">
        <button class="rew-tab ${tab === 'login' ? 'on' : ''}" data-rew-tab="login">📅 Điểm danh${canClaimLogin() ? '<i class="rew-dot"></i>' : ''}</button>
        <button class="rew-tab ${tab === 'quest' ? 'on' : ''}" data-rew-tab="quest">🎯 Nhiệm vụ</button>
        <button class="rew-tab ${tab === 'ach' ? 'on' : ''}" data-rew-tab="ach">🏆 Thành tựu${achN ? `<i class="rew-dot">${achN}</i>` : ''}</button>
      </div>`;
    const bindTabs = () => {
      root.querySelectorAll('[data-rew-tab]').forEach(b => { b.onclick = () => { SFX.click(); ui.rewTab = b.dataset.rewTab; renderScreen(); }; });
      document.getElementById('rew-back').onclick = () => { navigate('home'); };
    };
    if (tab !== 'quest') {
      root.innerHTML = `
        <div class="sec-head">
          <span class="sec-title">${tab === 'login' ? 'ĐIỂM DANH 7 NGÀY' : '🏆 THÀNH TỰU & DANH HIỆU'}</span>
          <button class="back-btn" id="rew-back">Về Home</button>
        </div>
        ${tabsHTML}
        ${tab === 'login' ? loginGridHTML() : achievementsHTML()}
      `;
      bindTabs();
      if (tab === 'login') bindLoginClaim(root, () => renderScreen());
      else bindAchievements(root);
      return;
    }

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">🎯 NHIỆM VỤ HẰNG NGÀY</span>
        <button class="back-btn" id="rew-back">Về Home</button>
      </div>
      ${tabsHTML}

      <div class="list-card-row" style="border-color:var(--gold);background:#17130b;margin-bottom:10px">
        <div style="flex:1">
          <div style="font-weight:900;font-size:12px;color:var(--gold-bright)">⚙️ Nhập Giftcode, Tài khoản &amp; Cập nhật</div>
          <div style="font-size:10px;color:#cbd5e1;margin-top:2px">Đã chuyển lên nút <b>Cài đặt</b> ở góc trên bên phải màn hình!</div>
        </div>
        <button class="mini-act-btn" id="rew-open-settings" style="background:var(--gold);color:#000">Mở Cài đặt</button>
      </div>

      <div style="font-weight:800;font-size:12px;color:#38bdf8;margin-bottom:6px">🎯 Nhiệm Vụ Chiến Binh Hằng Ngày</div>
      ${qList.map(q => {
        const done = q.prog >= q.max;
        const claimed = !!state.quests.claimed[q.id];
        return `<div class="list-card-row">
          <div style="flex:1">
            <div style="font-weight:800;font-size:12px">${q.title} (${Math.min(q.prog, q.max)}/${q.max})</div>
            <div style="font-size:10.5px;color:#fde047">Thưởng: 💎 ${q.gems} + 🪙 ${fmtNum(q.gold)}</div>
          </div>
          <button class="mini-act-btn" data-claim-q="${q.id}" ${!done || claimed ? 'disabled style="opacity:0.45"' : ''}>
            ${claimed ? 'Đã nhận' : done ? 'NHẬN QUÀ' : 'Chưa xong'}
          </button>
        </div>`;
      }).join('')}
    `;

    bindTabs();
    const openSetBtn = document.getElementById('rew-open-settings');
    if (openSetBtn) openSetBtn.onclick = () => openSettingsModal('login');
    root.querySelectorAll('[data-claim-q]').forEach(b => {
      b.onclick = () => {
        const q = qList.find(x => x.id === b.dataset.claimQ);
        if (!q || state.quests.claimed[q.id]) return;
        state.quests.claimed[q.id] = true;
        state.gems += q.gems;
        state.gold += q.gold;
        SFX.levelUp();
        saveGame();
        toast(`🎉 Đã nhận 💎 ${q.gems} và 🪙 ${fmtNum(q.gold)}!`);
        renderScreen();
      };
    });
  }

  // ================= ĐIỂM DANH 7 NGÀY • THÀNH TỰU & DANH HIỆU • HẦM NGỤC NGUYÊN TỐ =================
  function localDay(offset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  const ELEM_INFO = {
    fire:      { name: 'Lửa',         icon: '🔥', color: '#f97316' },
    ice:       { name: 'Băng',        icon: '❄️', color: '#38bdf8' },
    wind:      { name: 'Gió',         icon: '🌪️', color: '#34d399' },
    earth:     { name: 'Đất',         icon: '⛰️', color: '#a16207' },
    lightning: { name: 'Sấm Sét',     icon: '⚡', color: '#facc15' },
    poison:    { name: 'Độc',         icon: '☠️', color: '#84cc16' },
    holy:      { name: 'Thánh Quang', icon: '✨', color: '#fde68a' },
    dark:      { name: 'Bóng Tối',    icon: '🌑', color: '#a855f7' }
  };
  // getDay(): 0 = Chủ Nhật. Chủ Nhật mở cả Thánh Quang và Bóng Tối.
  const DUNGEON_WEEK = [['holy', 'dark'], ['fire'], ['ice'], ['wind'], ['earth'], ['lightning'], ['poison']];
  const DUNGEON_DAY_LBL = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const DUNGEON_TRIES = 3;
  const DUNGEON_LEVELS = [
    { name: 'Dễ',         lv: 10,  rar: 1, gold: 15000,  gems: 0 },
    { name: 'Thường',     lv: 30,  rar: 2, gold: 35000,  gems: 20 },
    { name: 'Khó',        lv: 55,  rar: 3, gold: 70000,  gems: 40 },
    { name: 'Ác Mộng',    lv: 80,  rar: 3, gold: 130000, gems: 60 },
    { name: 'Địa Ngục',   lv: 105, rar: 4, gold: 220000, gems: 90 },
    { name: 'Thần Thoại', lv: 130, rar: 5, gold: 350000, gems: 120 }
  ];

  const LOGIN_REWARDS = [
    { art: 'coin',   label: '30.000 Vàng',  gold: 30000 },
    { art: 'ruby',   label: '100 Ngọc',     gems: 100 },
    { art: 'hammer', label: '5 Búa Rèn',    hammers: 5 },
    { art: 'mat',    label: 'Đá Tiến Hóa',  mats: [3, 2, 1, 0, 0] },
    { art: 'ruby2',  label: '200 Ngọc',     gems: 200 },
    { art: 'equip',  label: 'Trang bị Tím', equipRarity: 3 },
    { art: 'hero',   label: 'Tướng 5★ + 300 Ngọc', gems: 300, hero: true }
  ];

  function ensureFeatureState() {
    if (!state.login || typeof state.login !== 'object') state.login = { last: '', step: 0, total: 0 };
    if (!state.stats || typeof state.stats !== 'object') state.stats = {};
    const st = state.stats;
    ['wins', 'pvpWins', 'dungeon'].forEach(k => { if (typeof st[k] !== 'number') st[k] = 0; });
    if (typeof st.towerBest !== 'number') st.towerBest = Math.max(0, (state.towerFloor || 1) - 1);
    if (!state.achClaimed || typeof state.achClaimed !== 'object') state.achClaimed = {};
    if (typeof state.title !== 'string') state.title = '';
    if (!state.dungeon || typeof state.dungeon !== 'object') state.dungeon = { day: '', tries: DUNGEON_TRIES, best: {} };
    if (!state.dungeon.best) state.dungeon.best = {};
    const today = localDay();
    if (state.dungeon.day !== today) { state.dungeon.day = today; state.dungeon.tries = DUNGEON_TRIES; }
  }

  // ---------- 1) ĐIỂM DANH ----------
  function canClaimLogin() { return state.login.last !== localDay(); }

  function grantReward(r) {
    const got = [];
    if (r.gold) { state.gold += r.gold; got.push(`🪙 +${fmtNum(r.gold)}`); }
    if (r.gems) { state.gems += r.gems; got.push(`💎 +${r.gems}`); }
    if (r.hammers) { state.hammers = (state.hammers || 0) + r.hammers; got.push(`🔨 +${r.hammers}`); }
    if (r.mats) {
      r.mats.forEach((n, i) => { if (n) { state.mats[i] = (state.mats[i] || 0) + n; got.push(`${n}x ${D.EVO_MATS[i].name}`); } });
    }
    if (r.equipRarity) {
      const pool = D.EQUIPS.filter(e => !e.isFragment && e.rarity === r.equipRarity);
      const eq = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
      if (eq) { state.equipBag.push(eq.id); got.push(`🗡️ ${eq.name}`); }
    }
    if (r.hero) {
      const pool = D.HEROES.filter(h => !h.fodder && !h.id.startsWith('boss_') && h.baseRarity <= 3);
      const h = pool[Math.floor(Math.random() * pool.length)];
      state.cards.push(makeCard(h.id, 20, 3));
      got.push(`🌟 ${h.name} 5★`);
    }
    return got;
  }

  // Hình phần thưởng điểm danh: dùng chính biểu tượng/ảnh trong game (không dùng emoji)
  function loginArtHTML(r) {
    switch (r.art) {
      case 'coin': return ART.ico('coin', 30);
      case 'ruby': return ART.ico('ruby', 28);
      case 'ruby2': return `<span class="login-stack">${ART.ico('ruby', 24)}${ART.ico('ruby', 24)}</span>`;
      case 'hammer': return ART.ico('hammer', 28);
      case 'mat': return `<span style="width:32px;height:32px;display:block">${ART.matSVG(3)}</span>`;
      case 'equip': return '<img src="equips/eq_kiem_bf.webp" alt="">';
      case 'hero': return '<img src="heroes_cut/thien_than.webp" alt="">';
      default: return '';
    }
  }
  function loginGridHTML() {
    const step = state.login.step || 0;
    const ready = canClaimLogin();
    return `<div class="login-grid">
      ${LOGIN_REWARDS.map((r, i) => {
        const cls = i < step ? 'done' : (i === step && ready) ? 'ready' : i === step ? 'next' : '';
        return `<div class="login-cell ${cls} ${i === 6 ? 'big' : ''}">
          <div class="login-day">NGÀY ${i + 1}</div>
          <div class="login-ico">${loginArtHTML(r)}</div>
          <div class="login-lbl">${r.label}</div>
          ${i < step ? '<div class="login-stamp">ĐÃ NHẬN</div>' : ''}
          ${cls === 'ready' ? '<div class="login-tag">NHẬN</div>' : ''}
        </div>`;
      }).join('')}
    </div>
    <div class="login-track">${LOGIN_REWARDS.map((_, i) => `<i class="${i < step ? 'on' : ''}"></i>`).join('')}</div>
    <div class="login-note">Đã điểm danh tổng cộng <b>${state.login.total || 0}</b> ngày · Lỡ 1 ngày không mất chuỗi</div>
    <button class="primary-btn gold-btn" data-login-claim ${ready ? '' : 'disabled style="opacity:0.5"'}>
      ${ready ? `ĐIỂM DANH NGÀY ${step + 1}` : 'Hôm nay đã điểm danh · quay lại ngày mai nhé!'}
    </button>`;
  }

  function claimDailyLogin() {
    if (!canClaimLogin()) return;
    const step = state.login.step || 0;
    const got = grantReward(LOGIN_REWARDS[step]);
    state.login.last = localDay();
    state.login.total = (state.login.total || 0) + 1;
    state.login.step = step + 1 >= LOGIN_REWARDS.length ? 0 : step + 1;
    SFX.coinGain();
    saveGame();
    renderHUD();
    toast(`🎁 Điểm danh ngày ${step + 1}: ${got.join(' • ')}`);
  }

  function bindLoginClaim(scope, after) {
    const btn = scope.querySelector('[data-login-claim]');
    if (btn) btn.onclick = () => { claimDailyLogin(); after(); };
  }

  function openDailyLoginModal() {
    openModal(`
      <div style="text-align:center;padding:4px">
        <div class="login-title"><span>ĐIỂM DANH 7 NGÀY</span></div>
        <div id="login-modal-body">${loginGridHTML()}</div>
        <button class="back-btn login-close" id="login-modal-close">Đóng</button>
      </div>
    `);
    const body = document.getElementById('login-modal-body');
    const rebind = () => {
      body.innerHTML = loginGridHTML();
      bindLoginClaim(body, () => { rebind(); renderScreen(); });
    };
    bindLoginClaim(body, () => { rebind(); renderScreen(); });
    document.getElementById('login-modal-close').onclick = () => closeModal();
  }

  // ---------- HỒ SƠ: ẢNH ĐẠI DIỆN & KHUNG (mở khóa theo sự kiện / thành tích) ----------
  const AVATAR_FRAMES = [
    { id: 'dong',      name: 'Khung Đồng',        desc: 'Mặc định',                              check: () => true },
    { id: 'bac',       name: 'Khung Bạc',         desc: 'Điểm danh đủ 7 ngày',                   check: () => (state.login.total || 0) >= 7, prog: () => [state.login.total || 0, 7] },
    { id: 'mua2',      name: 'Khai Mở Mùa 2',     desc: 'Sự kiện: vào game trước 31/01/2027',    check: () => Date.now() < new Date('2027-02-01T00:00:00+07:00').getTime(), event: true },
    { id: 'thap',      name: 'Thiên Tháp',        desc: 'Vượt Tháp tầng 30',                     check: () => (state.stats.towerBest || 0) >= 30, prog: () => [state.stats.towerBest || 0, 30] },
    { id: 'dautruong', name: 'Đấu Trường',        desc: 'Đạt 1.000 Cúp danh vọng',               check: () => (state.trophies || 0) >= 1000, prog: () => [state.trophies || 0, 1000] },
    { id: 'cup',       name: 'Chiến Thần',        desc: 'Vô địch Cúp 16 Đội 1 lần',              check: () => (state.cup && state.cup.titles || 0) >= 1, prog: () => [state.cup && state.cup.titles || 0, 1] },
    { id: 'dietlong',  name: 'Diệt Long',         desc: 'Gây 1 triệu sát thương lên Boss Thế Giới', check: () => wbTotalDmg() >= 1000000, prog: () => [wbTotalDmg(), 1000000] },
    { id: 'longhoa',   name: 'Long Hỏa',          desc: 'Sở hữu 1 thẻ Đỏ Rồng 7★',               check: () => maxCardRarity() >= 5, prog: () => [maxCardRarity() >= 5 ? 1 : 0, 1] }
  ];
  function wbTotalDmg() { const d = (state.worldBoss && state.worldBoss.dmg) || {}; return Object.values(d).reduce((a, b) => a + (b || 0), 0); }
  // Mở khóa khung mới (gọi mỗi lần vẽ HUD). Khung sự kiện đã nhận thì giữ mãi.
  function refreshFrames(silent) {
    if (!Array.isArray(state.framesOwned)) state.framesOwned = ['dong'];
    const fresh = AVATAR_FRAMES.filter(f => !state.framesOwned.includes(f.id) && f.check());
    if (!fresh.length) return;
    fresh.forEach(f => state.framesOwned.push(f.id));
    saveGame(true);
    if (!silent) setTimeout(() => toast(`🖼 Mở khóa khung ảnh mới: ${fresh.map(f => f.name).join(', ')}!`), 400);
  }
  function avatarSrc(id) { return id && getHero(id) ? `heroes_cut/${id}.webp?v=36` : 'ui/logo_crest.webp?v=37'; }
  function avatarHTML(size, avatarId = state.avatar, frameId = state.frame || 'dong') {
    return `<span class="pav f-${frameId}" style="--s:${size}px"><i class="pav-ring"></i><span class="pav-in"><img src="${avatarSrc(avatarId)}" alt="" class="${avatarId ? '' : 'logo'}"></span></span>`;
  }
  function openProfileModal(tab = ui.profTab || 'avatar') {
    ui.profTab = tab;
    refreshFrames(true);
    const owned = ownedHeroIds();
    const zc = window.ZeldaCloud;
    const avatars = ['', ...owned];
    openModal(`
      <div class="prof-wrap">
        <div class="login-title"><span>HỒ SƠ CHIẾN BINH</span></div>
        <div class="prof-head">
          ${avatarHTML(84)}
          <div class="prof-info">
            <div class="prof-name">${escHtml(state.name)}</div>
            <div class="prof-sub">LV.${state.lv} · 🏆 ${fmtNum(state.trophies)}${state.title ? ` · ${escHtml(state.title)}` : ''}</div>
            <div class="prof-sub">Khung: <b>${escHtml((AVATAR_FRAMES.find(f => f.id === (state.frame || 'dong')) || AVATAR_FRAMES[0]).name)}</b></div>
          </div>
        </div>
        <div class="prof-name-row">
          <input id="prof-name-inp" class="zc-input" maxlength="20" value="${escHtml(state.name)}" placeholder="Tên nhân vật (2–20 ký tự)">
          <button class="mini-act-btn" id="prof-save-name">Đổi tên</button>
        </div>
        <div class="prof-tabs">
          <button class="${tab === 'avatar' ? 'on' : ''}" data-prof-tab="avatar">Ảnh đại diện</button>
          <button class="${tab === 'frame' ? 'on' : ''}" data-prof-tab="frame">Khung ảnh ${state.framesOwned.length}/${AVATAR_FRAMES.length}</button>
        </div>
        ${tab === 'avatar' ? `
          <div class="prof-grid">
            ${avatars.map(id => `<button class="prof-pick ${(state.avatar || '') === id ? 'sel' : ''}" data-pick-av="${id}">${avatarHTML(56, id, state.frame || 'dong')}</button>`).join('')}
          </div>
          <div class="prof-hint">Chọn tướng bạn đang sở hữu làm ảnh đại diện. Có thêm tướng mới thì có thêm ảnh.</div>
        ` : `
          <div class="prof-grid frames">
            ${AVATAR_FRAMES.map(f => {
              const has = state.framesOwned.includes(f.id);
              const p = !has && f.prog ? f.prog() : null;
              return `<button class="prof-pick ${(state.frame || 'dong') === f.id ? 'sel' : ''} ${has ? '' : 'locked'}" data-pick-fr="${f.id}">
                ${avatarHTML(56, state.avatar, f.id)}
                <b>${f.name}</b>
                <small>${has ? ((state.frame || 'dong') === f.id ? 'Đang dùng' : 'Đã mở') : f.desc}${p ? `<br>${fmtNum(Math.min(p[0], p[1]))}/${fmtNum(p[1])}` : ''}</small>
                ${f.event ? '<em>SỰ KIỆN</em>' : ''}
                ${has ? '' : '<i class="prof-lock">🔒</i>'}
              </button>`;
            }).join('')}
          </div>
        `}
        <button class="back-btn login-close" id="prof-close">Đóng</button>
      </div>
    `);
    document.getElementById('prof-close').onclick = () => closeModal();
    document.querySelectorAll('[data-prof-tab]').forEach(b => { b.onclick = () => { SFX.tab(); openProfileModal(b.dataset.profTab); }; });
    document.querySelectorAll('[data-pick-av]').forEach(b => { b.onclick = () => { state.avatar = b.dataset.pickAv; saveGame(); renderHUD(); openProfileModal('avatar'); }; });
    document.querySelectorAll('[data-pick-fr]').forEach(b => {
      b.onclick = () => {
        const f = AVATAR_FRAMES.find(x => x.id === b.dataset.pickFr);
        if (!state.framesOwned.includes(f.id)) { toast(`🔒 ${f.name}: ${f.desc}`); return; }
        state.frame = f.id; saveGame(); renderHUD(); openProfileModal('frame');
      };
    });
    const saveName = async () => {
      const btn = document.getElementById('prof-save-name');
      const val = (document.getElementById('prof-name-inp').value || '').trim();
      if (val.length < 2) { toast('⚠️ Tên nhân vật cần từ 2 đến 20 ký tự!'); return; }
      if (val === state.name) { toast('Tên này đang dùng rồi!'); return; }
      btn.disabled = true; btn.textContent = 'Đang lưu...';
      if (zc) {
        const r = await zc.setPlayerName(val);
        if (!r.ok) { toast('⚠️ ' + r.error); btn.disabled = false; btn.textContent = 'Đổi tên'; return; }
      } else { state.name = val.slice(0, 20); saveGame(); }
      renderHUD();
      toast(`✨ Đã đổi tên: ${state.name}!`);
      openProfileModal(ui.profTab);
    };
    document.getElementById('prof-save-name').onclick = saveName;
    document.getElementById('prof-name-inp').onkeydown = e => { if (e.key === 'Enter') saveName(); };
  }

  // ---------- 2) THÀNH TỰU & DANH HIỆU ----------
  function ownedHeroIds() {
    return [...new Set(state.cards.map(c => c.heroId))].filter(id => { const h = getHero(id); return h && !h.fodder; });
  }
  function ownedElemCount() {
    return new Set(ownedHeroIds().map(id => ART.heroElem(getHero(id)))).size;
  }
  function maxCardRarity() { return state.cards.reduce((m, c) => Math.max(m, c.rarity || 0), 0); }
  function bestDungeonLevel() { return Object.values(state.dungeon.best).reduce((m, v) => Math.max(m, v), 0); }

  const ACHIEVEMENTS = [
    { id: 'lv20',    name: 'Tân Binh Trưởng Thành', desc: 'Đạt cấp 20',                  get: () => state.lv, max: 20, gems: 100 },
    { id: 'lv40',    name: 'Lão Làng',              desc: 'Đạt cấp 40',                  get: () => state.lv, max: 40, gems: 250, title: 'Lão Làng' },
    { id: 'lv70',    name: 'Đại Tông Sư',           desc: 'Đạt cấp 70',                  get: () => state.lv, max: 70, gems: 500, title: 'Đại Tông Sư' },
    { id: 'win10',   name: 'Khởi Đầu Thuận Lợi',    desc: 'Thắng 10 trận bất kỳ',        get: () => state.stats.wins, max: 10, gold: 30000 },
    { id: 'win100',  name: 'Bách Chiến',            desc: 'Thắng 100 trận bất kỳ',       get: () => state.stats.wins, max: 100, gems: 200, title: 'Bách Chiến' },
    { id: 'win500',  name: 'Bất Bại',               desc: 'Thắng 500 trận bất kỳ',       get: () => state.stats.wins, max: 500, gems: 600, title: 'Bất Bại' },
    { id: 'pvp20',   name: 'Đấu Sĩ Đường Phố',      desc: 'Thắng 20 trận PvP',           get: () => state.stats.pvpWins, max: 20, gems: 150 },
    { id: 'pvp200',  name: 'Vua Đấu Trường',        desc: 'Thắng 200 trận PvP',          get: () => state.stats.pvpWins, max: 200, gems: 500, title: 'Vua Đấu Trường' },
    { id: 'tro1000', name: 'Danh Tiếng Vang Xa',    desc: 'Đạt 1.000 Cúp danh vọng',     get: () => state.trophies, max: 1000, gems: 200 },
    { id: 'tro3000', name: 'Huyền Thoại',           desc: 'Đạt 3.000 Cúp danh vọng',     get: () => state.trophies, max: 3000, gems: 500, title: 'Huyền Thoại' },
    { id: 'tw10',    name: 'Leo Tháp',              desc: 'Vượt Tháp tầng 10',           get: () => state.stats.towerBest, max: 10, hammers: 5 },
    { id: 'tw50',    name: 'Giữa Tầng Mây',         desc: 'Vượt Tháp tầng 50',           get: () => state.stats.towerBest, max: 50, gems: 300, hammers: 10 },
    { id: 'tw100',   name: 'Đỉnh Tháp',             desc: 'Vượt Tháp tầng 100',          get: () => state.stats.towerBest, max: 100, gems: 800, title: 'Chinh Phục Tháp' },
    { id: 'cup1',    name: 'Cúp Đầu Tiên',          desc: 'Vô địch Cúp 16 Đội 1 lần',    get: () => state.cup.titles || 0, max: 1, gems: 200 },
    { id: 'cup10',   name: 'Chiến Thần',            desc: 'Vô địch Cúp 16 Đội 10 lần',   get: () => state.cup.titles || 0, max: 10, gems: 600, title: 'Chiến Thần' },
    { id: 'col15',   name: 'Bộ Sưu Tập Nhỏ',        desc: 'Sở hữu 15 tướng khác nhau',   get: () => ownedHeroIds().length, max: 15, gems: 150 },
    { id: 'col40',   name: 'Nhà Sưu Tầm',           desc: 'Sở hữu 40 tướng khác nhau',   get: () => ownedHeroIds().length, max: 40, gems: 400, title: 'Nhà Sưu Tầm' },
    { id: 'elem8',   name: 'Bậc Thầy Nguyên Tố',    desc: 'Có tướng thuộc đủ 8 hệ',      get: ownedElemCount, max: 8, gems: 300, title: 'Bậc Thầy Nguyên Tố' },
    { id: 'rar4',    name: 'Ánh Cam Rực Rỡ',        desc: 'Sở hữu 1 thẻ Cam 6★',         get: () => maxCardRarity() >= 4 ? 1 : 0, max: 1, gems: 200 },
    { id: 'rar5',    name: 'Chúa Tể Rồng',          desc: 'Sở hữu 1 thẻ Đỏ Rồng 7★',     get: () => maxCardRarity() >= 5 ? 1 : 0, max: 1, gems: 500, title: 'Chúa Tể Rồng' },
    { id: 'skin3',   name: 'Tín Đồ Thời Trang',     desc: 'Sở hữu 3 trang phục',         get: () => state.ownedSkins.length, max: 3, gems: 200 },
    { id: 'dg10',    name: 'Thám Hiểm Hầm Ngục',    desc: 'Vượt Hầm Ngục 10 lần',        get: () => state.stats.dungeon, max: 10, mats: [2, 2, 2, 1, 0] },
    { id: 'dg100',   name: 'Thợ Săn Hầm Ngục',      desc: 'Vượt Hầm Ngục 100 lần',       get: () => state.stats.dungeon, max: 100, gems: 400, title: 'Thợ Săn Hầm Ngục' },
    { id: 'dg6',     name: 'Thần Thoại Nguyên Tố',  desc: 'Vượt cấp Thần Thoại ở 1 hầm', get: bestDungeonLevel, max: 6, gems: 300 },
    { id: 'login7',  name: 'Chăm Chỉ',              desc: 'Điểm danh đủ 7 ngày',         get: () => state.login.total || 0, max: 7, gems: 150 },
    { id: 'login30', name: 'Trung Thành',           desc: 'Điểm danh đủ 30 ngày',        get: () => state.login.total || 0, max: 30, gems: 500, title: 'Trung Thành' }
  ];

  function achRewardText(a) {
    const p = [];
    if (a.gems) p.push(`💎 ${a.gems}`);
    if (a.gold) p.push(`🪙 ${fmtNum(a.gold)}`);
    if (a.hammers) p.push(`🔨 ${a.hammers}`);
    if (a.mats) p.push('🔮 Đá Tiến Hóa');
    if (a.title) p.push(`🏷️ Danh hiệu "${a.title}"`);
    return p.join(' • ');
  }
  function achCanClaim(a) { return !state.achClaimed[a.id] && a.get() >= a.max; }
  function countAchClaimable() { return ACHIEVEMENTS.filter(achCanClaim).length; }
  function unlockedTitles() { return ACHIEVEMENTS.filter(a => a.title && state.achClaimed[a.id]).map(a => a.title); }

  function achievementsHTML() {
    const done = ACHIEVEMENTS.filter(a => state.achClaimed[a.id]).length;
    const order = a => achCanClaim(a) ? 0 : state.achClaimed[a.id] ? 2 : 1;
    const list = ACHIEVEMENTS.slice().sort((x, y) => order(x) - order(y));
    const titles = unlockedTitles();
    return `
      <div class="list-card-row" style="flex-direction:column;align-items:stretch;gap:6px;border-color:#d4b06a">
        <div style="font-size:11.5px;font-weight:900;color:var(--gold-bright)">🏷️ Danh hiệu hiện trên tên (${titles.length} đã mở)</div>
        <div style="display:flex;flex-wrap:wrap;gap:5px">
          <button class="title-chip ${!state.title ? 'on' : ''}" data-set-title="">Không đeo</button>
          ${titles.map(t => `<button class="title-chip ${state.title === t ? 'on' : ''}" data-set-title="${t}">${t}</button>`).join('')}
        </div>
      </div>
      <div style="font-size:11px;color:#cbd5e1;margin:6px 0">Hoàn thành <b style="color:#fde047">${done}/${ACHIEVEMENTS.length}</b> thành tựu</div>
      ${list.map(a => {
        const v = Math.min(a.max, a.get());
        const claimed = !!state.achClaimed[a.id];
        const can = achCanClaim(a);
        return `<div class="list-card-row ach-row ${claimed ? 'claimed' : ''}">
          <div style="flex:1;min-width:0">
            <div style="font-weight:800;font-size:12px">${claimed ? '✅ ' : ''}${a.name}</div>
            <div style="font-size:10px;color:#94a3b8">${a.desc}</div>
            <div class="ach-bar"><i style="width:${(v / a.max) * 100}%"></i><span>${fmtNum(v)}/${fmtNum(a.max)}</span></div>
            <div style="font-size:10px;color:#fde047">${achRewardText(a)}</div>
          </div>
          <button class="mini-act-btn" data-claim-ach="${a.id}" ${can ? 'style="background:var(--gold);color:#000"' : 'disabled style="opacity:0.45"'}>
            ${claimed ? 'Đã nhận' : can ? 'NHẬN' : 'Chưa đạt'}
          </button>
        </div>`;
      }).join('')}
    `;
  }

  function bindAchievements(root) {
    root.querySelectorAll('[data-claim-ach]').forEach(b => {
      b.onclick = () => {
        const a = ACHIEVEMENTS.find(x => x.id === b.dataset.claimAch);
        if (!a || !achCanClaim(a)) return;
        state.achClaimed[a.id] = true;
        const got = grantReward(a);
        if (a.title && !state.title) state.title = a.title;
        SFX.levelUp();
        saveGame();
        toast(`🏆 ${a.name}: ${got.join(' • ')}${a.title ? ` • Mở danh hiệu "${a.title}"` : ''}`);
        renderScreen();
      };
    });
    root.querySelectorAll('[data-set-title]').forEach(b => {
      b.onclick = () => {
        state.title = b.dataset.setTitle;
        SFX.click();
        saveGame();
        renderScreen();
      };
    });
  }

  // ---------- 3) HẦM NGỤC NGUYÊN TỐ ----------
  function dungeonOpenElems() { return DUNGEON_WEEK[new Date().getDay()]; }

  function dungeonReward(L) {
    const lvl = DUNGEON_LEVELS[L - 1];
    const mats = [0, 0, 0, 0, 0];
    mats[Math.min(4, L - 1)] += L >= 4 ? 3 : 2;
    if (L >= 2) mats[Math.min(4, L - 2)] += 1;
    return { gold: lvl.gold, gems: lvl.gems, mats, hammers: L >= 3 ? Math.floor(L / 2) : 0 };
  }

  function dungeonRewardText(L) {
    const r = dungeonReward(L);
    const p = [`🪙 ${fmtNum(r.gold)}`];
    if (r.gems) p.push(`💎 ${r.gems}`);
    if (r.hammers) p.push(`🔨 ${r.hammers}`);
    r.mats.forEach((n, i) => { if (n) p.push(`${n}x ${D.EVO_MATS[i].name}`); });
    return p.join(' • ');
  }

  function dungeonEnemies(elem, L) {
    const lvl = DUNGEON_LEVELS[L - 1];
    let pool = D.HEROES.filter(h => !h.fodder && !h.id.startsWith('boss_') && ART.heroElem(h) === elem);
    if (!pool.length) pool = D.HEROES.filter(h => !h.fodder && !h.id.startsWith('boss_'));
    const picks = [];
    const count = L <= 2 ? 4 : 5;
    for (let i = 0; i < count; i++) {
      const h = pool[(L * 3 + i) % pool.length];
      const c = makeCard(h.id, lvl.lv, lvl.rar);
      c.isEnemy = true;
      picks.push(c);
    }
    return picks;
  }

  function renderDungeon(root) {
    ensureFeatureState();
    const open = dungeonOpenElems();
    if (!ui.dungeonElem || !open.includes(ui.dungeonElem)) ui.dungeonElem = open[0];
    const elem = ui.dungeonElem;
    const info = ELEM_INFO[elem];
    const best = state.dungeon.best[elem] || 0;
    const tries = state.dungeon.tries;
    const todayIdx = new Date().getDay();
    const weekOrder = [1, 2, 3, 4, 5, 6, 0];

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">🏯 HẦM NGỤC NGUYÊN TỐ</span>
        <button class="back-btn" id="dg-back">← Chinh Phục</button>
      </div>

      <div class="dg-week">
        ${weekOrder.map(d => `<div class="dg-day ${d === todayIdx ? 'today' : ''}">
          <b>${DUNGEON_DAY_LBL[d]}</b><span>${DUNGEON_WEEK[d].map(e => ELEM_INFO[e].icon).join('')}</span>
        </div>`).join('')}
      </div>

      ${open.length > 1 ? `<div style="display:flex;gap:6px;margin-bottom:7px">
        ${open.map(e => `<button class="mini-act-btn ${e === elem ? 'dg-tab-on' : ''}" data-dg-elem="${e}" style="flex:1">${ELEM_INFO[e].icon} Hầm ${ELEM_INFO[e].name}</button>`).join('')}
      </div>` : ''}

      <div class="dg-banner" style="--dg-c:${info.color};background-image:linear-gradient(90deg,rgba(8,8,10,0.92) 0%,rgba(8,8,10,0.45) 55%,rgba(8,8,10,0.1) 100%),url('ui/elem/${elem}.webp?v=39')">
        <div style="font-size:18px;font-weight:900;color:#fff;text-shadow:0 2px 4px #000">${info.icon} HẦM ${info.name.toUpperCase()}</div>
        <div style="font-size:10.5px;color:#e2e8f0;margin-top:3px;text-shadow:0 1px 2px #000">Kẻ địch toàn tướng hệ ${info.name} • Rơi Đá Tiến Hóa, Vàng, Búa Rèn</div>
        <div style="font-size:11px;font-weight:900;color:${tries > 0 ? '#4ade80' : '#f87171'};margin-top:6px;text-shadow:0 1px 2px #000">Lượt hôm nay: ${tries}/${DUNGEON_TRIES} (thua không mất lượt)</div>
      </div>

      ${DUNGEON_LEVELS.map((lvl, i) => {
        const L = i + 1;
        const locked = L > best + 1;
        const cleared = L <= best;
        return `<div class="list-card-row dg-row ${locked ? 'locked' : ''}">
          <div style="flex:1;min-width:0">
            <div style="font-weight:900;font-size:12px">${cleared ? '✅' : locked ? '🔒' : '⚔️'} Cấp ${L}: ${lvl.name} <span style="color:#94a3b8;font-weight:700;font-size:10px">• Địch LV.${lvl.lv}</span></div>
            <div style="font-size:10px;color:#fde047;margin-top:2px">${dungeonRewardText(L)}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px">
            <button class="mini-act-btn" data-dg-fight="${L}" ${locked ? 'disabled style="opacity:0.4"' : ''}>Đánh</button>
            ${cleared ? `<button class="mini-act-btn" data-dg-sweep="${L}" style="border-color:#38bdf8;color:#bae6fd">Quét nhanh</button>` : ''}
          </div>
        </div>`;
      }).join('')}
    `;

    document.getElementById('dg-back').onclick = () => { SFX.click(); navigate('conquest'); };
    root.querySelectorAll('[data-dg-elem]').forEach(b => {
      b.onclick = () => { SFX.click(); ui.dungeonElem = b.dataset.dgElem; renderScreen(); };
    });
    root.querySelectorAll('[data-dg-fight]').forEach(b => {
      b.onclick = () => {
        if (state.dungeon.tries <= 0) { toast('⚠️ Hết lượt Hầm Ngục hôm nay! Ngày mai mở hầm hệ mới.'); return; }
        startDungeonBattle(elem, +b.dataset.dgFight);
      };
    });
    root.querySelectorAll('[data-dg-sweep]').forEach(b => {
      b.onclick = () => {
        if (state.dungeon.tries <= 0) { toast('⚠️ Hết lượt Hầm Ngục hôm nay!'); return; }
        const L = +b.dataset.dgSweep;
        state.dungeon.tries--;
        state.stats.dungeon++;
        const got = grantReward(dungeonReward(L));
        addPlayerExp(30 + L * 10);
        SFX.coinGain();
        saveGame();
        toast(`⚡ Quét nhanh Hầm ${info.name} cấp ${L}: ${got.join(' • ')}`);
        renderScreen();
      };
    });
  }

  function startDungeonBattle(elem, L) {
    const leaderCard = state.squad[0] ? getCard(state.squad[0]) : null;
    const leaderHero = leaderCard ? getHero(leaderCard.heroId) : null;
    const synTotals = calcSquadSynergies().totals;
    const allies = state.formation.map((id, idx) => (id && getCard(id) ? buildBattleUnit(getCard(id), 'ally', idx, leaderHero, synTotals) : null));
    const enemies = [null, null, null, null, null, null];
    const slots = [0, 1, 2, 3, 5];
    dungeonEnemies(elem, L).forEach((ec, i) => { enemies[slots[i]] = buildBattleUnit(ec, 'enemy', slots[i], null); });
    launchBattle({
      mode: 'dungeon',
      title: `HẦM ${ELEM_INFO[elem].name.toUpperCase()} • CẤP ${L}`,
      theme: `dark-theme dg-arena-${elem}`,
      allies,
      enemies,
      meta: { elem, L }
    });
  }

  function renderExplore(root) {
    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">🧭 THÁM HIỂM VÙNG ĐẤT DỮ LIỆU</span>
        <button class="back-btn" id="exp-back">Về Home</button>
      </div>
      <div style="background:radial-gradient(circle,#132c44,#090d16);border:1.5px solid #38bdf8;border-radius:11px;padding:18px 14px;text-align:center;margin-bottom:10px">
        <div style="font-size:44px;margin-bottom:6px">📡</div>
        <div style="font-weight:800;font-size:14px;color:var(--gold-bright);margin-bottom:5px">Radar Dò Kho Báu & Săn Kẻ Địch Ẩn</div>
        <div style="font-size:11.5px;color:#cbd5e1;line-height:1.5;margin-bottom:14px">
          Mỗi bước dò tiêu hao <b style="color:#fb923c">🔥 5 Chiến lực Cam</b>.<br>
          Có thể nhặt ngay <b>Vàng, Ngọc Đỏ, Lõi Tiến Hóa, Trang Bị</b> hoặc bất ngờ chạm trán <b>Kẻ Địch Hoang Dã (Thưởng x2!)</b>
        </div>
        <button class="primary-btn gold-btn" id="btn-step-explore">🧭 DÒ RADAR THÁM HIỂM (-🔥 5)</button>
      </div>
      <div id="explore-log" style="font-size:11.5px;color:#cbd5e1"></div>
    `;
    document.getElementById('exp-back').onclick = () => { SFX.click(); navigate('home'); };
    document.getElementById('btn-step-explore').onclick = () => {
      if (state.pvpEn < 5) { toast('⚠️ Không đủ Chiến lực Cam 🔥! Bấm nút + cạnh Ngọc Đỏ để hồi!'); return; }
      state.pvpEn -= 5;
      addPlayerExp(18);
      const r = Math.random();
      const log = document.getElementById('explore-log');
      if (r < 0.30) {
        const g = 2500 + state.lv * 180;
        state.gold += g;
        log.innerHTML = `<div class="list-card-row" style="border-color:#fde047">🪙 Phát hiện Kho Mạch Cổ: Nhận <b style="color:#fde047">+${fmtNum(g)} Vàng</b> & +18 EXP!</div>`;
      } else if (r < 0.52) {
        const mIdx = Math.min(4, Math.floor(Math.random() * 4));
        state.mats[mIdx]++;
        log.innerHTML = `<div class="list-card-row" style="border-color:#c084fc"><div style="width:36px;height:36px">${ART.matSVG(mIdx)}</div><span>🔮 Đào trúng <b>1x ${D.EVO_MATS[mIdx].name}</b>!</span></div>`;
      } else if (r < 0.68) {
        const gems = 8 + Math.floor(Math.random() * 10);
        state.gems += gems;
        log.innerHTML = `<div class="list-card-row" style="border-color:#fb7185">💎 Bắt được Tín Hiệu Hiếm: Nhận <b style="color:#fda4af">+${gems} Ngọc Đỏ</b>!</div>`;
      } else if (r < 0.80) {
        const frags = D.EQUIPS.filter(e => e.isFragment);
        const eq = frags[Math.floor(Math.random() * frags.length)];
        state.equipBag.push(eq.id);
        log.innerHTML = `<div class="list-card-row" style="border-color:#38bdf8"><div style="width:38px;height:38px">${ART.equipSVG(eq)}</div><span>🧩 Nhặt được mảnh trang bị <b>${eq.name}</b> (Dùng ghép đồ lớn tại Lò Rèn)!</span></div>`;
      } else {
        // Đụng độ đối thủ hoang dã -> Chuyển sang màn 3 nút BỎ CHẠY / QUẤT ĐÊ / THẰNG KHÁC!
        ui.pvpBonusReward = true;
        rollPvpOpponent(false);
        saveGame();
        toast('🚨 ĐỤNG ĐỘ ĐỐI THỦ TRONG LÚC THÁM HIỂM! (Thưởng x2)');
        navigate('pvp');
        return;
      }
      saveGame();
      renderHUD();
    };
  }

  // ================= 7. ĐI SĂN PvE (TIÊU SÉT VÀNG + MƯỢN TƯỚNG BẠN BÈ Ô THỨ 6) =================
  function renderHunt(root) {
    const ch = D.CHAPTERS[ui.huntChapter] || D.CHAPTERS[0];
    const friend = D.FRIENDS.find(f => f.id === ui.selectedFriendId) || D.FRIENDS[0];
    const fHero = getHero(friend.heroId);

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">💀 ĐI SĂN PHỤ BẢN</span>
        <div style="display:flex;gap:5px;align-items:center">
          <button class="mini-act-btn" id="btn-hunt-form">♟️ Xếp đội</button>
          <button class="spd-btn ${state.battleSpeed === 2 ? 'is-x2' : ''}" id="btn-hunt-spd" title="Bật/Tắt tốc độ đánh x2 cho Đi Ải & PvP">
            ⏩ x${state.battleSpeed || 1}
          </button>
        </div>
      </div>

      <!-- Chọn Khu vực 1..5 -->
      <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px">
        ${D.CHAPTERS.map((c, idx) => `
          <button class="mini-act-btn" data-chap="${idx}" style="white-space:nowrap;${idx===ui.huntChapter?'background:#d4b06a;color:#000':''}">
            Khu ${idx + 1}
          </button>`).join('')}
      </div>

      <!-- Chọn Bạn Bè Trợ Chiến vào Ô Trống Thứ 6! -->
      <div class="list-card-row" style="border-color:#38bdf8;background:#0f1928">
        <div style="width:48px">${ART.renderCardHTML({ heroId: friend.heroId, rarity: friend.rarity, lv: friend.heroLv })}</div>
        <div style="flex:1">
          <div style="font-size:11px;color:#38bdf8;font-weight:800">🤝 Trợ chiến Ô thứ 6: ${friend.name}</div>
          <div style="font-size:11.5px;font-weight:800;color:${D.RARITIES[friend.rarity].color}">${fHero.name} (${D.RARITIES[friend.rarity].stars}★ LV.${friend.heroLv})</div>
        </div>
        <button class="mini-act-btn" id="btn-pick-ally">Đổi bạn</button>
      </div>

      <div style="font-size:11.5px;font-weight:800;color:var(--gold-bright);margin:8px 0 6px;display:flex;justify-content:space-between">
        <span>${ch.name}</span>
        <span>Rơi: ${D.EVO_MATS[ch.matDrop].name}</span>
      </div>

      ${ch.stages.map((st, sIdx) => {
        const globalIdx = ui.huntChapter * 4 + sIdx;
        const locked = globalIdx > state.clearedStage + 1;
        return `
          <div class="list-card-row" style="${st.boss ? 'border-color:#ef4444;background:#1c1116' : ''};${locked ? 'opacity:0.48' : ''}">
            <div style="flex:1">
              <div style="font-weight:800;font-size:12.5px;color:${st.boss ? '#fca5a5' : 'var(--ivory)'}">${st.boss ? '👑 ' : ''}${st.name}</div>
              <div style="font-size:10.5px;color:#94a3b8;margin-top:2px">
                🪙 ${fmtNum(st.gold)} • ⭐ +${st.exp} EXP • Rơi Thẻ Bot, Đá & Đồ
              </div>
            </div>
            <button class="mini-act-btn" data-fight-stage="${sIdx}" ${locked ? 'disabled' : ''} style="padding:7px 10px;${st.boss?'background:#dc2626;color:#fff;border-color:#fca5a5':''}">
              ${locked ? '🔒 Khóa' : `ĐÁNH (-⚡${ch.energy})`}
            </button>
          </div>`;
      }).join('')}
    `;

    root.querySelectorAll('[data-chap]').forEach(b => {
      b.onclick = () => { SFX.click(); ui.huntChapter = +b.dataset.chap; renderScreen(); };
    });
    const huntFormBtn = document.getElementById('btn-hunt-form');
    if (huntFormBtn) huntFormBtn.onclick = () => openFormationScreen({ returnTo: 'hunt' });
    const huntSpdBtn = document.getElementById('btn-hunt-spd');
    if (huntSpdBtn) {
      huntSpdBtn.onclick = () => {
        state.battleSpeed = state.battleSpeed === 2 ? 1 : 2;
        saveGame();
        toast(`⚡ Đã chuyển tốc độ chiến đấu sang x${state.battleSpeed}!`);
        renderScreen();
      };
    }
    document.getElementById('btn-pick-ally').onclick = () => {
      SFX.click();
      openModal(`
        <div class="sec-head"><span class="sec-title">🤝 Chọn Chiến Hữu Trợ Chiến Ô Thứ 6</span><button class="back-btn" id="m-ally-c">Đóng</button></div>
        ${D.FRIENDS.map(f => {
          const fh = getHero(f.heroId);
          return `<div class="list-card-row">
            <div style="width:52px">${ART.renderCardHTML({ heroId: f.heroId, rarity: f.rarity, lv: f.heroLv })}</div>
            <div style="flex:1">
              <div style="font-weight:800;font-size:12px;color:#fde047">${f.name}</div>
              <div style="font-size:11px;color:${D.RARITIES[f.rarity].color}">${fh.name} • LV.${f.heroLv}</div>
              <div style="font-size:10px;color:#94a3b8">"${f.quote}"</div>
            </div>
            <button class="mini-act-btn" data-sel-fr="${f.id}">Mượn</button>
          </div>`;
        }).join('')}
      `);
      document.getElementById('m-ally-c').onclick = closeModal;
      document.querySelectorAll('[data-sel-fr]').forEach(b => {
        b.onclick = () => { ui.selectedFriendId = b.dataset.selFr; SFX.click(); closeModal(); renderScreen(); };
      });
    };

    root.querySelectorAll('[data-fight-stage]').forEach(btn => {
      btn.onclick = () => {
        const sIdx = +btn.dataset.fightStage;
        const st = ch.stages[sIdx];
        if (state.pveEn < ch.energy) {
          toast('⚠️ Hết Thể lực Vàng ⚡! Có thể chuyển sang đánh PvP bằng Sét Cam hoặc bấm + để hồi!');
          return;
        }
        state.pveEn -= ch.energy;
        state.friendPts += 20;
        saveGame();
        startPvEBattle(ui.huntChapter, sIdx, st, ch);
      };
    });
  }

  // ================= 8. MÀN CHẠM TRÁN PvP: BỎ CHẠY (-2) | QUẤT ĐÊ (-8) | THẰNG KHÁC (-1) =================
  function generatePvpOpponent() {
    const activeCards = state.squad.map(id => id && getCard(id)).filter(Boolean);
    const avgLv = activeCards.length
      ? Math.round(activeCards.reduce((s, c) => s + c.lv, 0) / activeCards.length)
      : state.lv;
    const avgRar = activeCards.length
      ? Math.round(activeCards.reduce((s, c) => s + c.rarity, 0) / activeCards.length)
      : 1;
    const baseLv = Math.max(2, Math.min(135, avgLv + Math.floor((Math.random() * 9) - 4)));
    const rar = Math.max(0, Math.min(5, avgRar + (Math.random() < 0.25 ? 1 : Math.random() < 0.35 ? -1 : 0)));
    const heroPool = D.HEROES.filter(h => (rar <= 1 ? h.baseRarity <= 2 : h.baseRarity <= rar + 1));
    const names = ['Sát Thủ Quận 1', 'Thánh Ép Thẻ', 'Trùm Phố Điện', 'Cáo Ngân Hà', 'Kiếm Khách 99', 'Đại Gia Xào Mì', 'Hắc Long Cyber', 'Vua Đấu Trường'];
    const enemyCells = [null, null, null, null, null, null];
    const emptySlot = Math.floor(Math.random() * 6);
    for (let i = 0; i < 6; i++) {
      if (i === emptySlot) continue;
      const pick = heroPool[Math.floor(Math.random() * heroPool.length)] || D.HEROES[0];
      const c = makeCard(pick.id, Math.max(1, baseLv + Math.floor(Math.random() * 5 - 2)), Math.min(5, Math.max(0, rar)));
      enemyCells[i] = c;
    }
    const power = enemyCells.reduce((s, c) => s + (c ? calcCardStats(c).total.power : 0), 0);
    return {
      name: names[Math.floor(Math.random() * names.length)],
      cells: enemyCells,
      power,
      goldReward: Math.round(Math.min(60000, 5000 + power * 0.15) * (ui.pvpBonusReward ? 2 : 1)),
      trophyReward: ui.pvpBonusReward ? 28 : 18
    };
  }

  function rollPvpOpponent(costEnergy = true) {
    if (costEnergy) {
      if (state.pvpEn < 1) { toast('⚠️ Không đủ Sét Cam 🔥!'); return; }
      state.pvpEn -= 1;
      SFX.roll();
    }
    ui.pvpEnemy = generatePvpOpponent();
    ui.pvpTimer = 60;
    saveGame();
    if (currentScreen === 'pvp') renderScreen();
  }

  function renderPvpEncounter(root) {
    if (!ui.pvpEnemy) rollPvpOpponent(false);
    const en = ui.pvpEnemy;

    const enemyGrid = [3, 4, 5, 0, 1, 2].map((idx) => {
      const c = en.cells[idx];
      return `
        <div class="board-cell">
          ${c ? ART.renderCardHTML(c) : ''}
        </div>
      `;
    }).join('');

    const playerGrid = state.formation.map((id, idx) => {
      const c = id ? getCard(id) : null;
      return `
        <div class="board-cell swap-hint ${ui.swapCellFrom === idx ? 'swap-selected' : ''}" data-pvp-swap="${idx}">
          ${c ? ART.renderCardHTML(c, { leader: state.squad[0] === c.uid }) : '<div style="text-align:center;font-size:9px;color:rgba(255,255,255,0.45)">Đổi chỗ</div>'}
        </div>`;
    }).join('');

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:11.5px">
        <span>⚔️ Đối thủ: <b style="color:#fde047">${en.name}</b> ${ui.pvpBonusReward ? '<b style="color:#4ade80">(Thưởng x2!)</b>' : ''}</span>
        <span>👊 <b>${fmtNum(en.power)}</b></span>
      </div>

      <div class="arena-stage water-theme">
        <!-- 6 Ô ĐỐI PHƯƠNG -->
        <div class="board-grid6">${enemyGrid}</div>

        <!-- ĐỒNG HỒ 60s & BỘ 3 NÚT HUYỀN THOẠI: BỎ CHẠY / QUẤT ĐÊ / THẰNG KHÁC -->
        <div class="encounter-mid">
          <div class="countdown-num" id="pvp-countdown">${ui.pvpTimer}</div>
          <div class="quatde-row">
            <button class="enc-btn flee" id="btn-pvp-flee">
              <span class="t1">🏃 BỎ CHẠY</span>
              <span class="t2">-⚡ 2</span>
            </button>
            <button class="enc-btn fight" id="btn-pvp-fight">
              <span class="t1">⚔️ QUẤT ĐÊ</span>
              <span class="t2">-⚡ 8</span>
            </button>
            <button class="enc-btn next" id="btn-pvp-next">
              <span class="t1">🔍 THẰNG KHÁC</span>
              <span class="t2">-⚡ 1</span>
            </button>
          </div>
        </div>

        <!-- 6 Ô NGƯỜI CHƠI (CHẠM ĐỂ ĐỔI VỊ TRÍ KHẮC CHẾ NGAY TẠI CHỖ!) -->
        <div class="board-grid6">${playerGrid}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;margin-top:4px">
          <div style="display:flex;gap:5px;align-items:center">
            <button class="spd-btn ${state.battleSpeed === 2 ? 'is-x2' : ''}" id="btn-pvp-spd" title="Bật/Tắt tốc độ đánh x2">
              ⏩ x${state.battleSpeed || 1}
            </button>
            <button class="mini-act-btn" id="btn-pvp-form" style="padding:4px 8px">♟️ Đổi tướng</button>
          </div>
          <div style="font-size:9.3px;color:#e0f2fe;text-align:right;flex:1">
            ${ui.swapCellFrom !== null ? '<b style="color:#fde047">👆 Chạm ô thứ 2 để đổi chỗ!</b>' : `Chạm 2 ô đổi chỗ • 👊 <b>${fmtNum(calcSquadPower())}</b>`}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-pvp-form').onclick = () => {
      ui.swapCellFrom = null;
      openFormationScreen({ returnTo: 'pvp' });
    };
    document.getElementById('btn-pvp-spd').onclick = () => {
      state.battleSpeed = state.battleSpeed === 2 ? 1 : 2;
      saveGame();
      toast(`⚡ Đã chuyển tốc độ đánh PvP & Đi Ải sang x${state.battleSpeed}!`);
      renderScreen();
    };

    root.querySelectorAll('[data-pvp-swap]').forEach(el => {
      el.onclick = () => {
        const idx = +el.dataset.pvpSwap;
        SFX.click();
        if (ui.swapCellFrom === null) {
          ui.swapCellFrom = idx;
          renderScreen();
        } else if (ui.swapCellFrom === idx) {
          ui.swapCellFrom = null;
          renderScreen();
        } else {
          const tmp = state.formation[ui.swapCellFrom];
          state.formation[ui.swapCellFrom] = state.formation[idx];
          state.formation[idx] = tmp;
          ui.swapCellFrom = null;
          saveGame();
          renderScreen();
        }
      };
    });

    document.getElementById('btn-pvp-next').onclick = () => rollPvpOpponent(true);
    document.getElementById('btn-pvp-flee').onclick = () => {
      if (state.pvpEn >= 2) state.pvpEn -= 2;
      ui.pvpBonusReward = false;
      ui.pvpEnemy = null;
      SFX.click();
      saveGame();
      toast('🏃 Đã rút lui an toàn bảo toàn đội hình!');
      navigate('home');
    };
    document.getElementById('btn-pvp-fight').onclick = () => {
      if (state.pvpEn < 8) { toast('⚠️ Không đủ 8 Sét Cam 🔥! Bấm nút + cạnh Ngọc Đỏ để hồi ngay!'); return; }
      state.pvpEn -= 8;
      state.quests.pvp++;
      saveGame();
      startPvpBattle(en);
    };
  }

  // ================= 8B. TÍNH NĂNG RIÊNG "CHINH PHỤC" (TÍCH HỢP BOSS THẾ GIỚI • THÁP 100 TẦNG • CÚP 16 ĐỘI) =================
  function renderConquest(root) {
    const cupLabel = state.cup.round === 0 ? 'Vòng 1/8 (16 Đội)' : state.cup.round === 1 ? 'Tứ Kết (8 Đội)' : state.cup.round === 2 ? 'Bán Kết (4 Đội)' : 'Chung Kết Đỉnh Cao';
    const afk = getAfkPending();

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">⚔️ ĐẤU TRƯỜNG CHINH PHỤC</span>
        <div style="display:flex;gap:5px;align-items:center">
          <button class="mini-act-btn" id="btn-cq-form">♟️ Xếp đội</button>
          <button class="spd-btn ${state.battleSpeed === 2 ? 'is-x2' : ''}" id="btn-cq-spd" title="Tốc độ chiến đấu x1 / x2">
            ⏩ x${state.battleSpeed || 1}
          </button>
        </div>
      </div>

      <div style="font-size:11px;color:#cbd5e1;margin-bottom:9px">
        Chinh phục 4 chiến trường đặc biệt hàng ngày để săn <b>Thần Khí Đỏ 7★</b>, <b>Búa Rèn +15</b>, <b>Ngọc Đỏ</b> và tăng sản lượng <b>Rương AFK (${fmtNum(afk.goldPerHour)} Vàng/giờ)</b>!
      </div>

      <div class="hub-arena-trio">
        <div class="hub-portal-card boss" data-cq-go="boss">
          ${state.worldBoss.triesLeft > 0 ? `<span class="hub-pill-tag">${state.worldBoss.triesLeft} lượt miễn phí</span>` : ''}
          <img src="ui/banner_boss.webp?v=39" class="hub-banner-art" alt="" onerror="this.src='ui/hub_boss.webp?v=40';this.classList.add('fallback')">
          <div class="hub-banner-txt">
            <div class="hub-portal-name">BOSS THẾ GIỚI</div>
            <div class="hub-portal-sub">Rồng Ngàn Tuổi &amp; Baron Hư Không</div>
            <div style="font-size:9.8px;color:#cbd5e1;margin-top:4px;text-shadow:0 1px 2px #000">🎁 Tích lũy sát thương mở 4 Rương Thần Khí</div>
          </div>
        </div>

        <div class="hub-portal-card tower" data-cq-go="tower">
          <span class="hub-pill-tag" style="background:linear-gradient(180deg,#7e22ce,#4c1d95)">Tầng ${state.towerFloor}/100</span>
          <img src="ui/banner_tower.webp?v=39" class="hub-banner-art" alt="" onerror="this.src='ui/hub_tower.webp?v=40';this.classList.add('fallback')">
          <div class="hub-banner-txt">
            <div class="hub-portal-name">THÁP 100 TẦNG</div>
            <div class="hub-portal-sub">Leo Tháp Miễn Phí Năng Lượng</div>
            <div style="font-size:9.8px;color:#cbd5e1;margin-top:4px;text-shadow:0 1px 2px #000">⏳ Rương AFK: +${fmtNum(afk.goldPerHour)} Vàng/h • Càn quét 2h</div>
          </div>
        </div>

        <div class="hub-portal-card cup" data-cq-go="cup">
          <span class="hub-pill-tag" style="background:linear-gradient(180deg,#b45309,#78350f)">🏆 ${state.cup.titles || 0} Cúp</span>
          <img src="ui/banner_cup.webp?v=39" class="hub-banner-art" alt="" onerror="this.src='ui/hub_cup.webp?v=40';this.classList.add('fallback')">
          <div class="hub-banner-txt">
            <div class="hub-portal-name">CÚP 16 ĐỘI</div>
            <div class="hub-portal-sub">Đang ở: ${cupLabel}</div>
            <div style="font-size:9.8px;color:#cbd5e1;margin-top:4px;text-shadow:0 1px 2px #000">👑 Loại trực tiếp 4 vòng • Vô địch nhận 600 Ngọc</div>
          </div>
        </div>
        <div class="hub-portal-card dungeon" data-cq-go="dungeon">
          <span class="hub-pill-tag" style="background:linear-gradient(180deg,#0f766e,#134e4a)">${state.dungeon.tries}/${DUNGEON_TRIES} lượt</span>
          <img src="ui/elem/${dungeonOpenElems()[0]}.webp?v=39" class="hub-banner-art" alt="" style="object-position:50% 40%">
          <div class="hub-banner-txt">
            <div class="hub-portal-name">HẦM NGỤC NGUYÊN TỐ</div>
            <div class="hub-portal-sub">Hôm nay: ${dungeonOpenElems().map(e => ELEM_INFO[e].icon + ' ' + ELEM_INFO[e].name).join(' & ')}</div>
            <div style="font-size:9.8px;color:#cbd5e1;margin-top:4px;text-shadow:0 1px 2px #000">🔮 Săn Đá Tiến Hóa • Mỗi ngày một hệ</div>
          </div>
        </div>
      </div>
    `;

    const cqFormBtn = document.getElementById('btn-cq-form');
    if (cqFormBtn) cqFormBtn.onclick = () => openFormationScreen({ returnTo: 'conquest' });
    document.getElementById('btn-cq-spd').onclick = () => {
      state.battleSpeed = state.battleSpeed === 2 ? 1 : 2;
      saveGame();
      toast(`⚡ Đã chuyển tốc độ chiến đấu sang x${state.battleSpeed}!`);
      renderScreen();
    };
    root.querySelectorAll('[data-cq-go]').forEach(card => {
      card.onclick = () => navigate(card.dataset.cqGo);
    });
  }

  // --- 1) SĂN ĐẠI BOSS THẾ GIỚI (RỒNG NGÀN TUỔI & BARON HƯ KHÔNG) ---
  function renderWorldBoss(root) {
    const bosses = D.WORLD_BOSSES || [];
    const bIdx = Math.max(0, Math.min(bosses.length - 1, ui.bossIdx || 0));
    const boss = bosses[bIdx];
    const totalDmg = (state.worldBoss.dmg && state.worldBoss.dmg[boss.id]) || 0;
    const tries = state.worldBoss.triesLeft || 0;

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">🐉 SĂN ĐẠI BOSS THẾ GIỚI</span>
        <button class="back-btn" id="wb-back">← Chinh Phục</button>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px">
        ${bosses.map((b, i) => `
          <button class="mini-act-btn" data-wb-tab="${i}" style="padding:7px 6px;border-color:${i === bIdx ? b.color : '#334155'};background:${i === bIdx ? 'rgba(212,176,106,0.18)' : '#0d1320'};color:${i === bIdx ? '#fef08a' : '#cbd5e1'}">
            ${i === 0 ? '🔥 Rồng Ngàn Tuổi' : '☠️ Baron Hư Không'}
          </button>
        `).join('')}
      </div>

      <div class="arena-stage dark-theme" style="padding:10px;border:1.5px solid ${boss.color};margin-bottom:9px">
        <div style="display:flex;gap:11px;align-items:center">
          <div style="width:104px;flex-shrink:0">
            ${ART.renderCardHTML({ heroId: boss.id, rarity: 5, lv: 150, isEnemy: true }, { hideLv: true })}
          </div>
          <div style="flex:1;min-width:0">
            <div style="font-size:10px;font-weight:900;color:${boss.color};letter-spacing:0.4px">${boss.title.toUpperCase()}</div>
            <div style="font-size:14.5px;font-weight:900;color:#fef08a;margin:2px 0">${boss.name}</div>
            <div style="font-size:10.5px;color:#fda4af;font-weight:800;margin-bottom:4px">⚡ Tuyệt kỹ: ${boss.skillName.trim()}</div>
            <div style="font-size:10px;color:#cbd5e1;line-height:1.42">${boss.desc}</div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;background:#070a11;border:1px solid #2b3648;border-radius:7px;padding:7px 10px;margin-top:9px">
          <div>
            <div style="font-size:9.5px;color:#94a3b8;font-weight:700">SÁT THƯƠNG TÍCH LŨY</div>
            <div style="font-size:14px;font-weight:900;color:#fde047">💥 ${fmtNum(totalDmg)}</div>
          </div>
          <button class="primary-btn gold-btn" id="btn-wb-fight" style="width:auto;padding:8px 14px;font-size:12px">
            ⚔️ Vào Săn Boss ${tries > 0 ? `(${tries} lượt)` : '(💎 40)'}
          </button>
        </div>
      </div>

      <div style="font-size:11.5px;font-weight:900;color:var(--gold-bright);margin-bottom:6px">🎁 MỐC RƯƠNG SÁT THƯƠNG ĐẠI BOSS</div>
      ${boss.milestones.map((m, idx) => {
        const key = `${boss.id}_${idx}`;
        const claimed = !!(state.worldBoss.claimed && state.worldBoss.claimed[key]);
        const ready = totalDmg >= m.dmg && !claimed;
        const pct = Math.min(100, Math.round((totalDmg / m.dmg) * 100));
        const eq = m.equipId ? getEquip(m.equipId) : null;
        return `
          <div class="list-card-row" style="border-color:${ready ? '#facc15' : claimed ? '#1e293b' : '#2b3648'};opacity:${claimed ? '0.68' : '1'}">
            ${eq ? `<div style="width:38px;height:38px;flex-shrink:0">${ART.equipSVG(eq)}</div>` : ''}
            <div style="flex:1;min-width:0">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:900">
                <span style="color:#fef08a">${m.label} • ${fmtNum(m.dmg)} ST</span>
                <span style="font-size:10px;color:#94a3b8">${pct}%</span>
              </div>
              <div style="font-size:10px;color:#4ade80;margin:2px 0 4px">
                🪙 +${fmtNum(m.gold)} • 💎 +${m.gems} • 🔨 +${m.hammers} Búa${eq ? ` • <b style="color:#fde047">${eq.name}</b>` : ''}
              </div>
              <div style="height:5px;background:#111827;border-radius:99px;overflow:hidden">
                <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#dc2626,#facc15)"></div>
              </div>
            </div>
            <button class="mini-act-btn" data-wb-claim="${idx}" ${!ready ? 'disabled style="opacity:0.45"' : 'style="background:var(--gold);color:#000"'}>
              ${claimed ? '✓ Đã nhận' : ready ? 'NHẬN' : 'Chưa đạt'}
            </button>
          </div>
        `;
      }).join('')}
    `;

    document.getElementById('wb-back').onclick = () => { SFX.click(); navigate('conquest'); };
    root.querySelectorAll('[data-wb-tab]').forEach(btn => {
      btn.onclick = () => { SFX.click(); ui.bossIdx = +btn.dataset.wbTab; renderScreen(); };
    });
    root.querySelectorAll('[data-wb-claim]').forEach(btn => {
      btn.onclick = () => {
        const idx = +btn.dataset.wbClaim;
        const m = boss.milestones[idx];
        const key = `${boss.id}_${idx}`;
        if (!m || totalDmg < m.dmg || state.worldBoss.claimed[key]) return;
        state.worldBoss.claimed[key] = true;
        state.gold += m.gold;
        state.gems += m.gems;
        state.hammers = (state.hammers || 0) + m.hammers;
        if (m.equipId) state.equipBag.push(m.equipId);
        SFX.evolveAscend(boss.id, 5);
        saveGame();
        toast(`🎁 Đã mở ${m.label}: +${fmtNum(m.gold)} Vàng, +${m.gems} Ngọc & +${m.hammers} Búa Rèn!`);
        renderScreen();
      };
    });
    document.getElementById('btn-wb-fight').onclick = () => {
      if (state.worldBoss.triesLeft > 0) {
        state.worldBoss.triesLeft--;
      } else {
        if (state.gems < 40) { toast('⚠️ Hết lượt miễn phí hôm nay! Cần 40 Ngọc Đỏ để mua thêm lượt săn Boss!'); return; }
        state.gems -= 40;
      }
      saveGame();
      startWorldBossBattle(boss);
    };
  }

  function startWorldBossBattle(boss) {
    const leaderCard = state.squad[0] ? getCard(state.squad[0]) : null;
    const leaderHero = leaderCard ? getHero(leaderCard.heroId) : null;
    const synTotals = calcSquadSynergies().totals;
    const friend = D.FRIENDS.find(f => f.id === ui.selectedFriendId) || D.FRIENDS[0];

    const allies = state.formation.map((id, idx) => {
      if (id && getCard(id)) return buildBattleUnit(getCard(id), 'ally', idx, leaderHero, synTotals);
      const guest = makeCard(friend.heroId, friend.heroLv, friend.rarity);
      return buildBattleUnit(guest, 'ally', idx, leaderHero, synTotals);
    });

    const bossHero = {
      id: boss.id,
      name: boss.name,
      role: 'mage',
      baseRarity: 5,
      skill: { name: boss.skillName.trim(), cd: 3, mult: 1.35, type: 'aoe_all' }
    };
    const bossCard = {
      uid: 'wb_' + boss.id,
      heroId: boss.id,
      lv: 150,
      rarity: 5,
      skillLv: 5,
      equips: [null, null, null, null, null, null],
      equipLvs: [0, 0, 0, 0, 0, 0],
      isEnemy: true
    };
    const bossUnit = {
      uid: bossCard.uid,
      card: bossCard,
      hero: bossHero,
      side: 'enemy',
      slot: 1,
      maxHp: boss.hp,
      hp: boss.hp,
      ad: boss.ad,
      ap: boss.ap,
      arm: boss.arm,
      mr: boss.mr,
      mp: 1,
      cd: 3,
      shield: 0,
      blind: false,
      passives: {},
      synCrit: 0.1,
      synLifesteal: 0,
      synRegen: 0,
      isWorldBoss: true
    };
    const enemies = [null, bossUnit, null, null, null, null];

    launchBattle({
      mode: 'worldboss',
      title: 'ĐẠI BOSS • ' + boss.name,
      theme: 'zelda-theme',
      maxRounds: 12,
      allies,
      enemies,
      meta: { boss }
    });
  }

  // --- 2) THÁP THỬ THÁCH 100 TẦNG & RƯƠNG TREO MÁY AFK ---
  function getTowerFloorSpec(floor) {
    const fl = Math.max(1, Math.min(100, floor));
    const isBoss = fl % 5 === 0;
    const elites = D.HEROES.filter(h => !h.fodder);
    const lv = Math.min(140, 8 + Math.round(fl * 1.35));
    const rar = fl >= 80 ? 5 : fl >= 55 ? 4 : fl >= 30 ? 3 : fl >= 12 ? 2 : 1;
    const count = fl < 6 ? 4 : 5;
    const picks = [];
    for (let i = 0; i < count; i++) {
      const h = elites[(fl * 7 + i * 11) % elites.length];
      const cRar = (isBoss && i === 1) ? Math.min(5, rar + 1) : Math.max(h.baseRarity, rar);
      picks.push(makeCard(h.id, isBoss && i === 1 ? Math.min(140, lv + 6) : lv, cRar));
      picks[picks.length - 1].isEnemy = true;
    }
    const gold = Math.round((4500 + fl * 2600) * (isBoss ? 1.8 : 1));
    const gems = isBoss ? 80 + Math.floor(fl / 5) * 15 : 20;
    const hammers = isBoss ? 3 : 1;
    const highEquips = D.EQUIPS.filter(e => e.rarity >= (fl >= 50 ? 4 : 3));
    const equipDrop = isBoss ? highEquips[(fl / 5) % highEquips.length] : null;
    return { floor: fl, isBoss, lv, enemies: picks, gold, gems, hammers, equipDrop };
  }

  function renderTower(root) {
    const fl = Math.min(100, state.towerFloor || 1);
    const spec = getTowerFloorSpec(fl);
    const afk = getAfkPending();
    const today = new Date().toISOString().slice(0, 10);
    const freeFast = state.afkFastDay !== today;

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">🗼 THÁP THỬ THÁCH 100 TẦNG</span>
        <button class="back-btn" id="tw-back">← Chinh Phục</button>
      </div>

      <!-- RƯƠNG TREO MÁY AFK TĂNG SẢN LƯỢNG THEO TẦNG THÁP -->
      <div class="list-card-row" style="border-color:#d4b06a;background:linear-gradient(90deg,#1a140b,#111726);flex-direction:column;align-items:stretch;gap:7px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div style="font-size:12px;font-weight:900;color:var(--gold-bright)">⏳ RƯƠNG TREO MÁY AFK (Tầng ${fl})</div>
            <div style="font-size:10px;color:#93c5fd">Sản lượng: <b>🪙 ${fmtNum(afk.goldPerHour)}/giờ</b> • <b>⭐ ${fmtNum(afk.expPerHour)} EXP/giờ</b> • <b>🔨 1 Búa/45p</b></div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;background:#070a11;border:1px solid #2b3648;border-radius:7px;padding:6px 9px">
          <div style="font-size:11px;color:#fde68a;font-weight:800">
            Đang chứa: 🪙 +${fmtNum(afk.gold)} • ⭐ +${afk.exp}${afk.hammers ? ` • 🔨 +${afk.hammers}` : ''}
          </div>
          <div style="display:flex;gap:5px">
            <button class="mini-act-btn" id="tw-fast-afk" style="border-color:#38bdf8;color:#bae6fd">
              ⚡ Càn quét 2h ${freeFast ? '(Miễn phí)' : '(💎 50)'}
            </button>
            <button class="mini-act-btn" id="tw-claim-afk" style="background:var(--gold);color:#000">NHẬN</button>
          </div>
        </div>
      </div>

      <!-- THÔNG TIN TẦNG HIỆN TẠI -->
      <div class="arena-stage dark-theme" style="padding:10px;margin:8px 0;border:1.5px solid ${spec.isBoss ? '#dc2626' : '#6b21a8'}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px">
          <span style="font-size:13.5px;font-weight:900;color:${spec.isBoss ? '#fca5a5' : '#e9d5ff'}">
            ${spec.isBoss ? `👑 ĐẠI TẦNG BOSS #${fl}` : `⚔️ TẦNG THỬ THÁCH #${fl} / 100`}
          </span>
          <span style="font-size:10.5px;color:#94a3b8;font-weight:800">Cấp địch LV.${spec.lv} • Miễn phí năng lượng</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:9px">
          ${spec.enemies.map((c, idx) => `<div>${ART.renderCardHTML(c, { leader: idx === 1 && spec.isBoss, showName: true })}</div>`).join('')}
        </div>

        <div style="background:#070a11;border:1px solid #2b3648;border-radius:7px;padding:7px 9px;margin-bottom:8px;font-size:10.5px;color:#4ade80">
          🎁 Thưởng vượt tầng: <b>🪙 +${fmtNum(spec.gold)} Vàng</b> • <b>💎 +${spec.gems} Ngọc</b> • <b>🔨 +${spec.hammers} Búa Rèn</b>
          ${spec.equipDrop ? `<br>🌟 Rương Tầng Boss tặng kèm: <b style="color:#fde047">${spec.equipDrop.name}</b> + <b>x2 Đá Tiến Hóa</b>!` : ''}
        </div>

        <button class="primary-btn gold-btn" id="btn-tw-fight">⚔️ KHIÊU CHIẾN TẦNG ${fl} NGAY</button>
      </div>
    `;

    document.getElementById('tw-back').onclick = () => { SFX.click(); navigate('conquest'); };
    document.getElementById('tw-claim-afk').onclick = () => claimAfkChest();
    document.getElementById('tw-fast-afk').onclick = () => {
      if (!freeFast) {
        if (!state.afkPaid || state.afkPaid.day !== today) state.afkPaid = { day: today, n: 0 };
        if (state.afkPaid.n >= 3) { toast('⚠️ Hôm nay đã càn quét đủ lượt, mai quay lại nhé!'); return; }
        const fastCost = 50 * (state.afkPaid.n + 1);
        if (state.gems < fastCost) { toast(`⚠️ Cần ${fastCost} Ngọc Đỏ để thu nhanh 2 giờ tài nguyên AFK!`); return; }
        state.gems -= fastCost;
        state.afkPaid.n++;
      } else {
        state.afkFastDay = today;
      }
      const g2h = afk.goldPerHour * 2;
      const e2h = afk.expPerHour * 2;
      state.gold += g2h;
      addPlayerExp(e2h);
      state.hammers = (state.hammers || 0) + 3;
      SFX.coinGain();
      saveGame();
      toast(`⚡ Càn quét 2 Giờ AFK: +${fmtNum(g2h)} Vàng, +${e2h} EXP & +3 Búa Rèn!`);
      renderScreen();
    };
    document.getElementById('btn-tw-fight').onclick = () => startTowerBattle(fl);
  }

  function startTowerBattle(floor) {
    const spec = getTowerFloorSpec(floor);
    const leaderCard = state.squad[0] ? getCard(state.squad[0]) : null;
    const leaderHero = leaderCard ? getHero(leaderCard.heroId) : null;
    const synTotals = calcSquadSynergies().totals;

    const allies = state.formation.map((id, idx) => (id && getCard(id) ? buildBattleUnit(getCard(id), 'ally', idx, leaderHero, synTotals) : null));
    const enemies = [null, null, null, null, null, null];
    const slots = [0, 1, 2, 3, 5];
    spec.enemies.forEach((ec, i) => {
      enemies[slots[i]] = buildBattleUnit(ec, 'enemy', slots[i], null);
    });

    launchBattle({
      mode: 'tower',
      title: `THÁP TẦNG ${spec.floor}/100`,
      theme: spec.isBoss ? 'zelda-theme' : 'dark-theme',
      allies,
      enemies,
      meta: spec
    });
  }

  // --- 3) GIẢI ĐẤU CÚP CHIẾN THẦN 16 ĐỘI (LOẠI TRỰC TIẾP 4 VÒNG) ---
  function ensureCupBracket() {
    if (Array.isArray(state.cup.pool) && state.cup.pool.length === 4) return;
    const teams = (D.CUP_TEAMS || []).slice();
    // Chọn 4 hạt giống tăng dần độ khó theo số Cúp Vô Địch người chơi đã đạt
    const shift = Math.min(8, (state.cup.titles || 0) * 2);
    const idxs = [
      Math.min(teams.length - 4, 0 + shift),
      Math.min(teams.length - 3, 3 + shift),
      Math.min(teams.length - 2, 7 + Math.floor(shift * 0.8)),
      Math.min(teams.length - 1, 11 + Math.floor(shift * 0.5))
    ];
    state.cup.pool = idxs.map(i => teams[i]);
    state.cup.round = 0;
    saveGame();
  }

  function renderCup(root) {
    ensureCupBracket();
    const roundNames = ['Vòng 1/8 (16 Đội)', 'Tứ Kết (8 Đội)', 'Bán Kết (4 Đội)', 'CHUNG KẾT ĐỈNH CAO'];
    const rIdx = Math.max(0, Math.min(3, state.cup.round || 0));
    const opp = state.cup.pool[rIdx];
    const oppRarity = rIdx >= 3 ? 5 : rIdx >= 2 ? 4 : 3;
    const oppCards = opp.lineup.map(hid => {
      const c = makeCard(hid, opp.lv, Math.max(getHero(hid).baseRarity, oppRarity));
      c.isEnemy = true;
      return c;
    });
    const roundGold = [25000, 48000, 85000, 250000][rIdx];
    const roundGems = [60, 120, 220, 600][rIdx];
    const roundHammers = [2, 4, 6, 12][rIdx];

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">🏆 CÚP CHIẾN THẦN 16 ĐỘI</span>
        <button class="back-btn" id="cup-back">← Chinh Phục</button>
      </div>

      <div class="list-card-row" style="border-color:var(--gold);background:#1b150c;justify-content:space-between">
        <div>
          <div style="font-size:12px;font-weight:900;color:var(--gold-bright)">👑 Danh Hiệu Vô Địch: ${state.cup.titles || 0} Cúp Vàng</div>
          <div style="font-size:10px;color:#cbd5e1">Thắng liền 4 vòng loại trực tiếp để nâng Cúp Vô Địch & nhận 600 Ngọc Đỏ!</div>
        </div>
        <button class="back-btn" id="cup-reset" style="font-size:10px;padding:4px 8px">Đổi mùa</button>
      </div>

      <!-- SƠ ĐỒ 4 VÒNG ĐẤU LOẠI TRỰC TIẾP -->
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:8px 0">
        ${['1/8', 'Tứ Kết', 'Bán Kết', 'Chung Kết'].map((lbl, i) => {
          const done = i < rIdx;
          const cur = i === rIdx;
          return `<div style="text-align:center;padding:6px 4px;border-radius:7px;border:1.5px solid ${cur ? '#facc15' : done ? '#22c55e' : '#2b3648'};background:${cur ? '#261d0a' : done ? '#0c2416' : '#0b101b'}">
            <div style="font-size:10px;font-weight:900;color:${cur ? '#fef08a' : done ? '#4ade80' : '#94a3b8'}">${done ? '✓ ' : cur ? '⚔️ ' : ''}${lbl}</div>
            <div style="font-size:8.5px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px">${state.cup.pool[i]?.name || ''}</div>
          </div>`;
        }).join('')}
      </div>

      <!-- ĐỐI THỦ VÒNG HIỆN TẠI -->
      <div class="arena-stage dark-theme" style="padding:10px;border:1.5px solid #d4b06a">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span style="font-size:12.5px;font-weight:900;color:#fde047">${roundNames[rIdx]}</span>
          <span style="font-size:11px;font-weight:800;color:#fca5a5">👊 ${fmtNum(opp.power)}</span>
        </div>
        <div style="font-size:13px;font-weight:900;color:#f8fafc;margin-bottom:7px">Đối thủ: ${opp.name} <span style="font-size:10.5px;color:#94a3b8">(LV.${opp.lv})</span></div>

        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:9px">
          ${oppCards.map((c, idx) => `<div>${ART.renderCardHTML(c, { leader: idx === 0, showName: true })}</div>`).join('')}
        </div>

        <div style="background:#070a11;border:1px solid #2b3648;border-radius:7px;padding:7px 9px;margin-bottom:8px;font-size:10.5px;color:#4ade80">
          🎁 Thưởng thắng vòng này: <b>🪙 +${fmtNum(roundGold)} Vàng</b> • <b>💎 +${roundGems} Ngọc Đỏ</b> • <b>🔨 +${roundHammers} Búa Rèn</b>
          ${rIdx === 3 ? '<br>🏆 <b style="color:#fde047">VÔ ĐỊCH CHUNG KẾT: +1 Cúp Chiến Thần & +80 Điểm Xếp Hạng!</b>' : ''}
        </div>

        <button class="primary-btn gold-btn" id="btn-cup-fight">⚔️ ĐẤU ${roundNames[rIdx].toUpperCase()} (-10 🔥 Sét Cam)</button>
      </div>
    `;

    document.getElementById('cup-back').onclick = () => { SFX.click(); navigate('conquest'); };
    document.getElementById('cup-reset').onclick = () => {
      SFX.click();
      state.cup.pool = null;
      state.cup.round = 0;
      ensureCupBracket();
      toast('🔄 Đã bốc thăm bảng đấu Cúp 16 Đội mới!');
      renderScreen();
    };
    document.getElementById('btn-cup-fight').onclick = () => {
      if (state.pvpEn < 10) { toast('⚠️ Cần 10 Sét Cam 🔥 để thi đấu Cúp Chiến Thần!'); return; }
      state.pvpEn -= 10;
      saveGame();
      startCupBattle(opp, oppCards, rIdx, roundGold, roundGems, roundHammers);
    };
  }

  function startCupBattle(opp, oppCards, rIdx, roundGold, roundGems, roundHammers) {
    const leaderCard = state.squad[0] ? getCard(state.squad[0]) : null;
    const leaderHero = leaderCard ? getHero(leaderCard.heroId) : null;
    const synTotals = calcSquadSynergies().totals;
    const allies = state.formation.map((id, idx) => (id && getCard(id) ? buildBattleUnit(getCard(id), 'ally', idx, leaderHero, synTotals) : null));

    const enemies = [null, null, null, null, null, null];
    const slots = [0, 1, 2, 3, 5];
    const oppLeaderHero = getHero(oppCards[0].heroId);
    oppCards.forEach((ec, i) => {
      enemies[slots[i]] = buildBattleUnit(ec, 'enemy', slots[i], oppLeaderHero);
    });

    launchBattle({
      mode: 'cup',
      title: `CÚP 16 ĐỘI • vs ${opp.name}`,
      theme: rIdx === 3 ? 'zelda-theme' : 'dark-theme',
      allies,
      enemies,
      meta: { opp, rIdx, roundGold, roundGems, roundHammers }
    });
  }

  // --- 4) XƯỞNG GHÉP TRANG BỊ NHỎ -> TRANG BỊ LỚN (MOBA) & LÒ RÈN THẦN KHÍ +15 ---
  function getEquipBagCounts() {
    const map = {};
    (state.equipBag || []).forEach(id => { map[id] = (map[id] || 0) + 1; });
    return map;
  }

  // Kiểm tra đủ mảnh trực tiếp trong túi để ghép ngay
  function canDirectCraftEquip(eq, bagCounts) {
    if (!eq || !Array.isArray(eq.recipe) || !eq.recipe.length) return false;
    const need = {};
    eq.recipe.forEach(cid => { need[cid] = (need[cid] || 0) + 1; });
    return Object.keys(need).every(cid => (bagCounts[cid] || 0) >= need[cid]);
  }

  // Tính chi phí ghép thông minh kiểu shop MOBA: tự động trừ mọi mảnh nhỏ & trang bị con đã có sẵn trong túi!
  function calcSmartCraftPlan(targetId, extraOwnedId = null) {
    const targetEq = getEquip(targetId);
    if (!targetEq || !Array.isArray(targetEq.recipe)) return { totalGold: 0, toConsume: [], missingFrags: [] };
    const pool = getEquipBagCounts();
    if (extraOwnedId) pool[extraOwnedId] = (pool[extraOwnedId] || 0) + 1;

    const toConsume = [];
    const missingFrags = [];
    let subGold = 0;

    function resolveChild(cid) {
      if ((pool[cid] || 0) > 0) {
        pool[cid]--;
        toConsume.push(cid);
        return;
      }
      const item = getEquip(cid);
      if (!item) return;
      if (Array.isArray(item.recipe) && item.recipe.length) {
        subGold += (item.craftGold || 0);
        item.recipe.forEach(subId => resolveChild(subId));
      } else {
        subGold += (item.price || 1500);
        missingFrags.push(cid);
      }
    }

    targetEq.recipe.forEach(cid => resolveChild(cid));
    return {
      totalGold: (targetEq.craftGold || 0) + subGold,
      toConsume,
      missingFrags
    };
  }

  function removeOneFromEquipBag(eqId) {
    const idx = state.equipBag.indexOf(eqId);
    if (idx !== -1) state.equipBag.splice(idx, 1);
  }

  function renderForge(root) {
    const tab = ui.forgeTab || 'craft';
    const showFx = (Date.now() - (ui.forgeFxAt || 0)) < 900;
    const bagCounts = getEquipBagCounts();
    const fragItems = D.EQUIPS.filter(e => e.isFragment);
    const craftableItems = D.EQUIPS.filter(e => Array.isArray(e.recipe) && e.recipe.length);
    const totalFragsOwned = fragItems.reduce((s, f) => s + (bagCounts[f.id] || 0), 0);
    const readyCount = craftableItems.filter(e => canDirectCraftEquip(e, bagCounts)).length;

    const fmtEqStat = (item, lv = 0) => {
      const m = 1 + lv * 0.08;
      const arr = [];
      if (item.hp)  arr.push(`+${Math.round(item.hp * m)} Máu`);
      if (item.ad)  arr.push(`+${Math.round(item.ad * m)} Công VL`);
      if (item.ap)  arr.push(`+${Math.round(item.ap * m)} Công Phép`);
      if (item.arm) arr.push(`+${+(item.arm * m).toFixed(1)} Giáp`);
      if (item.mr)  arr.push(`+${+(item.mr * m).toFixed(1)} K.Phép`);
      return arr.join(' • ');
    };

    let tabBodyHTML = '';

    if (tab === 'craft') {
      let targetEq = ui.craftTargetId ? getEquip(ui.craftTargetId) : null;
      if (!targetEq || !Array.isArray(targetEq.recipe)) {
        const firstReady = craftableItems.find(e => canDirectCraftEquip(e, bagCounts));
        targetEq = firstReady || craftableItems[0];
        ui.craftTargetId = targetEq.id;
      }

      const directReady = canDirectCraftEquip(targetEq, bagCounts);
      const smartPlan = calcSmartCraftPlan(targetEq.id);
      const parentId = (ui.craftParentStack && ui.craftParentStack.length)
        ? ui.craftParentStack[ui.craftParentStack.length - 1]
        : null;
      const parentEq = parentId ? getEquip(parentId) : null;

      // Đếm số lượng từng mảnh trong công thức trực tiếp (tránh lệch khi 1 công thức cần 2 mảnh trùng)
      const tempAvail = Object.assign({}, bagCounts);
      const compNodesHTML = targetEq.recipe.map(cid => {
        const comp = getEquip(cid);
        const haveTotal = bagCounts[cid] || 0;
        const hasThisSlot = (tempAvail[cid] || 0) > 0;
        if (hasThisSlot) tempAvail[cid]--;
        const canDrill = Array.isArray(comp.recipe) && comp.recipe.length > 0;
        return `
          <div class="craft-comp-node ${hasThisSlot ? 'has-ok' : 'is-lack'}" data-craft-node="${comp.id}">
            <div style="width:42px;height:42px">${ART.equipSVG(comp)}</div>
            <div style="font-size:9.8px;font-weight:800;color:${D.RARITIES[comp.rarity].color};margin-top:3px;line-height:1.2">${comp.name}</div>
            <span class="craft-comp-cnt ${hasThisSlot ? 'ok' : 'lack'}">
              ${hasThisSlot ? `✓ Có (${haveTotal})` : canDrill ? '⚒️ Bấm xem ghép' : `+ Mua 🪙${fmtNum(comp.price)}`}
            </span>
          </div>
        `;
      }).join('');

      const branchCount = targetEq.recipe.length;
      const branchCenters = branchCount === 2 ? [95, 225] : [58, 160, 262];
      const branchSVG = `
        <svg class="craft-branch-svg" viewBox="0 0 320 24" preserveAspectRatio="none">
          <line x1="160" y1="0" x2="160" y2="11" stroke="#d4b06a" stroke-width="2.2"/>
          <line x1="${branchCenters[0]}" y1="11" x2="${branchCenters[branchCenters.length - 1]}" y2="11" stroke="#d4b06a" stroke-width="2.2"/>
          ${branchCenters.map(cx => `<line x1="${cx}" y1="11" x2="${cx}" y2="24" stroke="#d4b06a" stroke-width="2.2"/>`).join('')}
        </svg>
      `;

      const tFilter = ui.craftTierFilter || 'all';
      const filteredRecipes = craftableItems.filter(e => {
        if (tFilter === 'ready') return canDirectCraftEquip(e, bagCounts);
        if (tFilter === 'low')   return e.rarity <= 2;
        if (tFilter === 'mid')   return e.rarity === 3;
        if (tFilter === 'high')  return e.rarity >= 4;
        return true;
      });

      tabBodyHTML = `
        <div class="craft-tree-panel">
          ${parentEq ? `
            <div style="margin-bottom:6px">
              <button class="mini-act-btn" id="btn-craft-back-parent" style="padding:3px 8px;font-size:10px;border-color:#fde047;color:#fef08a">
                ← Quay lại công thức ${parentEq.name}
              </button>
            </div>
          ` : ''}

          <div class="craft-target-head">
            <div style="width:54px;height:54px;flex-shrink:0;position:relative" class="${showFx ? 'fx-anvil-hit' : ''}">
              ${showFx ? `<span class="fx-spark-ring"></span><span class="fx-floating-pop">${ui.forgeFxMsg || '⚒️ ĐÚC XONG!'}</span>` : ''}
              ${ART.equipSVG(targetEq)}
            </div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
                <span style="font-size:13px;font-weight:900;color:${D.RARITIES[targetEq.rarity].color}">${targetEq.name}</span>
                <span style="font-size:9.5px;font-weight:800;color:#cbd5e1;background:#131b2b;padding:1px 6px;border-radius:999px;flex-shrink:0">Túi: x${bagCounts[targetEq.id] || 0}</span>
              </div>
              <div style="font-size:10.5px;color:#4ade80;font-weight:800;margin-top:2px">${fmtEqStat(targetEq, 0)}</div>
              ${targetEq.passive ? `<div style="font-size:9.5px;color:#fda4af;margin-top:1px">⚡ ${targetEq.passive}</div>` : ''}
            </div>
          </div>

          ${branchSVG}
          <div class="craft-recipe-nodes">${compNodesHTML}</div>

          ${directReady ? `
            <button class="primary-btn gold-btn" id="btn-do-craft-eq">
              ⚒️ GHÉP THÀNH PHẨM NGAY (🪙 ${fmtNum(targetEq.craftGold)})
            </button>
          ` : `
            <div style="display:grid;grid-template-columns:1fr;gap:6px">
              <button class="primary-btn gold-btn" id="btn-fast-craft-eq">
                ⚡ MUA BÙ MẢNH THIẾU &amp; GHÉP NGAY (🪙 ${fmtNum(smartPlan.totalGold)})
              </button>
              <div style="font-size:9.5px;color:#94a3b8;text-align:center">
                💡 Tự động trừ ${smartPlan.toConsume.length} mảnh bạn đã có sẵn trong túi • Hoặc chạm mảnh thiếu ở trên để mua/ghép lẻ!
              </div>
            </div>
          `}
        </div>

        <!-- KHO 8 MẢNH TRANG BỊ NHỎ ĐANG CÓ TRONG TÚI (CHẠM ĐỂ MUA NHANH MẢNH CƠ BẢN) -->
        <div style="background:#0a0e17;border:1px solid #263246;border-radius:8px;padding:7px 8px;margin-bottom:8px">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;margin-bottom:5px">
            <span style="font-weight:900;color:#fde68a">🧩 Mảnh Trang Bị Nhỏ Sơ Cấp (${totalFragsOwned} mảnh)</span>
            <span style="font-size:9.2px;color:#94a3b8">Chạm mảnh để mua thêm (1.500–2.200 🪙)</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:4px">
            ${fragItems.map(f => {
              const cnt = bagCounts[f.id] || 0;
              return `
                <div data-quick-buy-frag="${f.id}" title="${f.name} (🪙 ${fmtNum(f.price)}) — Đang có x${cnt}" style="cursor:pointer;text-align:center">
                  <div style="aspect-ratio:1/1;opacity:${cnt > 0 ? '1' : '0.48'}">${ART.equipSVG(f)}</div>
                  <div style="font-size:8.5px;font-weight:900;color:${cnt > 0 ? '#4ade80' : '#94a3b8'};margin-top:1px">x${cnt}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- BỘ LỌC & DANH SÁCH 16 CÔNG THỨC TRANG BỊ MOBA -->
        <div class="form-filter-row" style="margin-bottom:7px">
          ${[
            { id: 'all',   lbl: `Tất cả (${craftableItems.length})` },
            { id: 'ready', lbl: `✓ Đủ mảnh (${readyCount})` },
            { id: 'low',   lbl: '3★–4★ Sơ/Trung' },
            { id: 'mid',   lbl: '5★ Tím' },
            { id: 'high',  lbl: '6★–7★ Thần Khí' }
          ].map(p => `<button class="form-role-pill ${tFilter === p.id ? 'active' : ''}" data-craft-filter="${p.id}">${p.lbl}</button>`).join('')}
        </div>

        <div class="craft-recipe-grid">
          ${filteredRecipes.map(item => {
            const ready = canDirectCraftEquip(item, bagCounts);
            const active = item.id === targetEq.id;
            return `
              <div class="craft-recipe-card ${active ? 'active' : ''} ${ready ? 'can-craft' : ''}" data-select-recipe="${item.id}">
                <div style="display:flex;gap:7px;align-items:center">
                  <div style="width:38px;height:38px;flex-shrink:0">${ART.equipSVG(item)}</div>
                  <div style="min-width:0;flex:1">
                    <div style="font-size:10.5px;font-weight:900;color:${D.RARITIES[item.rarity].color};line-height:1.2">${item.name}</div>
                    <div style="font-size:8.8px;color:${ready ? '#4ade80' : '#94a3b8'};font-weight:800;margin-top:2px">
                      ${ready ? '✓ Đủ mảnh ghép ngay!' : `Phí ghép: 🪙 ${fmtNum(item.craftGold)}`}
                    </div>
                  </div>
                </div>
                <div class="craft-mini-formula">
                  ${item.recipe.map((cid, idx) => {
                    const ce = getEquip(cid);
                    return `${idx > 0 ? '<span style="color:#64748b;font-size:9px;font-weight:900">+</span>' : ''}<div style="width:22px;height:22px;opacity:${(bagCounts[cid]||0)>0?'1':'0.45'}">${ART.equipSVG(ce)}</div>`;
                  }).join('')}
                  <span style="color:#d4b06a;font-size:10px;font-weight:900;margin-left:auto">➜ ${D.RARITIES[item.rarity].stars}★</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      // TAB 2: ĐẬP BÚA RÈN CẤP +1 -> +15 & GHÉP NÂNG CẤP ĐỒ ĐANG MẶC TRÊN NGƯỜI TƯỚNG
      const candidates = state.cards.slice().sort((a, b) => {
        const aIn = state.squad.includes(a.uid) ? 1 : 0;
        const bIn = state.squad.includes(b.uid) ? 1 : 0;
        return bIn - aIn || b.rarity - a.rarity || b.lv - a.lv;
      });
      let card = ui.forgeCardUid ? getCard(ui.forgeCardUid) : null;
      if (!card) { card = candidates[0]; ui.forgeCardUid = card?.uid; }
      if (!Array.isArray(card.equipLvs)) card.equipLvs = [0, 0, 0, 0, 0, 0];

      let sIdx = ui.forgeSlotIdx || 0;
      if (!card.equips[sIdx]) {
        const firstEq = card.equips.findIndex(Boolean);
        if (firstEq !== -1) { sIdx = firstEq; ui.forgeSlotIdx = sIdx; }
      }
      const eqId = card.equips[sIdx];
      const eq = eqId ? getEquip(eqId) : null;
      const curLv = card.equipLvs[sIdx] || 0;
      const nextLv = Math.min(15, curLv + 1);
      const needHammers = Math.max(1, Math.ceil((curLv + 1) / 3));
      const needGold = 7500 * (curLv + 1);
      const rate = curLv < 6 ? 100 : curLv < 10 ? 85 : 70;
      const wornUpgrades = eq ? craftableItems.filter(u => u.recipe.includes(eq.id)) : [];

      tabBodyHTML = `
        <!-- CHỌN TƯỚNG ĐANG MẶC TRANG BỊ -->
        <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:7px">
          ${candidates.slice(0, 12).map(c => `
            <div data-fg-card="${c.uid}" style="width:56px;flex-shrink:0;cursor:pointer">
              ${ART.renderCardHTML(c, { selected: c.uid === card.uid, leader: state.squad[0] === c.uid })}
            </div>
          `).join('')}
        </div>

        <div class="arena-stage dark-theme" style="padding:10px;border:1.5px solid #9e7f43">
          <div style="font-size:11px;font-weight:900;color:var(--gold-bright);margin-bottom:7px">
            6 Ô Đồ của ${getHero(card.heroId).name} (Mỗi cấp rèn +8% chỉ số, +15 tăng +120%!):
          </div>
          <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:10px">
            ${[0,1,2,3,4,5].map(i => {
              const e = card.equips[i] ? getEquip(card.equips[i]) : null;
              const l = card.equipLvs[i] || 0;
              return `<div data-fg-slot="${i}" style="aspect-ratio:1/1;border-radius:8px;border:2px solid ${i === sIdx ? '#facc15' : '#334155'};background:#0b101b;display:grid;place-items:center;cursor:pointer;padding:2px">
                ${e ? ART.equipSVG(e, l) : '<span style="color:#475569;font-weight:900">+</span>'}
              </div>`;
            }).join('')}
          </div>

          ${!eq ? `
            <div style="text-align:center;padding:14px 8px;color:#cbd5e1;font-size:11.5px">
              Ô #${sIdx + 1} đang trống. Hãy lắp mảnh nhỏ hoặc trang bị MOBA vào để rèn!
              <div style="margin-top:8px"><button class="primary-btn gold-btn" id="fg-go-equip">Lắp Trang Bị Cho Ô Này</button></div>
            </div>
          ` : `
            <div style="background:#070a11;border:1px solid #2b3648;border-radius:8px;padding:9px;margin-bottom:9px;position:relative">
              <div style="display:flex;gap:10px;align-items:center;margin-bottom:7px">
                <div style="width:54px;height:54px;flex-shrink:0;position:relative" class="${showFx ? 'fx-anvil-hit' : ''}">
                  ${showFx ? `<span class="fx-spark-ring"></span><span class="fx-floating-pop ${ui.forgeFxOk ? '' : 'fail'}">${ui.forgeFxMsg}</span>` : ''}
                  ${ART.equipSVG(eq, curLv)}
                </div>
                <div style="flex:1">
                  <div style="font-size:13px;font-weight:900;color:${D.RARITIES[eq.rarity].color}">
                    ${eq.name} <span style="color:#fde047">+${curLv}</span> ${curLv < 15 ? `➜ <span style="color:#4ade80">+${nextLv}</span>` : '<span style="color:#f87171">(TỐI ĐA)</span>'}
                  </div>
                  ${eq.passive ? `<div style="font-size:10px;color:#fda4af;font-weight:700;margin-top:2px">⚡ ${eq.passive}</div>` : ''}
                </div>
              </div>
              <div style="font-size:10.5px;color:#cbd5e1;line-height:1.55">
                Hiện tại (+${curLv}): <b style="color:#e2e8f0">${fmtEqStat(eq, curLv)}</b><br>
                ${curLv < 15 ? `Sau khi rèn (+${nextLv}): <b style="color:#4ade80">${fmtEqStat(eq, nextLv)}</b>` : '<b style="color:#fde047">✨ Thần khí đã đạt cảnh giới Cường Hóa +15 Tối Thượng!</b>'}
              </div>
            </div>

            ${wornUpgrades.length ? `
              <div style="background:#191308;border:1px solid #d97706;border-radius:8px;padding:7px 8px;margin-bottom:9px">
                <div style="font-size:10px;font-weight:900;color:#fde047;margin-bottom:5px">
                  ⬆️ GHÉP NÂNG CẤP TRỰC TIẾP TRÊN NGƯỜI TƯỚNG (GIỮ NGUYÊN CẤP +${curLv}!):
                </div>
                ${wornUpgrades.slice(0, 2).map(up => {
                  const plan = calcSmartCraftPlan(up.id, eq.id);
                  return `
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px">
                      <div style="display:flex;align-items:center;gap:6px;min-width:0">
                        <div style="width:30px;height:30px;flex-shrink:0">${ART.equipSVG(up, curLv)}</div>
                        <div style="min-width:0">
                          <div style="font-size:10.8px;font-weight:900;color:${D.RARITIES[up.rarity].color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${up.name} ${curLv ? `+${curLv}` : ''}</div>
                          <div style="font-size:9px;color:#4ade80">${fmtEqStat(up, curLv)}</div>
                        </div>
                      </div>
                      <button class="mini-act-btn" data-upgrade-worn-eq="${up.id}" style="background:linear-gradient(180deg,#f59e0b,#b45309);color:#000;border-color:#fef08a;flex-shrink:0">
                        ⚒️ Ghép (🪙${fmtNum(plan.totalGold)})
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}

            ${curLv < 15 ? `
              <div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1;margin-bottom:8px">
                <span>Chi phí: <b style="color:#fde047">🔨 ${needHammers} Búa</b> + <b style="color:#fde047">🪙 ${fmtNum(needGold)}</b></span>
                <span>Tỉ lệ: <b style="color:#4ade80">${rate}%</b> (Không tụt cấp!)</span>
              </div>
              <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:7px">
                <button class="primary-btn gold-btn" id="btn-do-forge">🔨 ĐẬP RÈN LÊN +${nextLv}</button>
                ${rate < 100 ? `<button class="primary-btn" id="btn-safe-forge" style="border-color:#38bdf8;color:#bae6fd">🛡️ Bảo Hiểm 100% (+💎25)</button>` : `<button class="primary-btn" id="btn-change-eq">Đổi Món Khác</button>`}
              </div>
            ` : ''}
          `}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">🔨 XƯỞNG GHÉP &amp; RÈN THẦN KHÍ</span>
        <div style="display:flex;gap:5px;align-items:center">
          <span style="font-size:11px;font-weight:900;color:#fde047">🔨 ${state.hammers}</span>
          <button class="mini-act-btn" id="btn-buy-hammers" title="Mua 5 Búa Rèn">+5 🔨 (💎60)</button>
          <button class="back-btn" id="fg-back">← Home</button>
        </div>
      </div>

      <div class="sub-tabs" style="margin-bottom:8px">
        <div class="sub-tab ${tab === 'craft' ? 'active' : ''}" data-forge-tab="craft">⚒️ GHÉP TRANG BỊ ${readyCount ? `(${readyCount})` : ''}</div>
        <div class="sub-tab ${tab === 'hammer' ? 'active' : ''}" data-forge-tab="hammer">🔨 ĐẬP BÚA RÈN (+15)</div>
      </div>

      ${tabBodyHTML}
    `;

    document.getElementById('fg-back').onclick = () => { SFX.click(); navigate('home'); };
    root.querySelectorAll('[data-forge-tab]').forEach(t => {
      t.onclick = () => { ui.forgeTab = t.dataset.forgeTab; renderScreen(); };
    });
    document.getElementById('btn-buy-hammers').onclick = () => {
      if (state.gems < 60) { toast('⚠️ Cần 60 Ngọc Đỏ để mua gói 5 Búa Rèn!'); return; }
      state.gems -= 60;
      state.hammers = (state.hammers || 0) + 5;
      SFX.coinGain();
      saveGame();
      toast('🔨 Đã mua +5 Búa Rèn Thần Khí!');
      renderScreen();
    };

    if (tab === 'craft') {
      const targetEq = getEquip(ui.craftTargetId) || craftableItems[0];
      const backParentBtn = document.getElementById('btn-craft-back-parent');
      if (backParentBtn) {
        backParentBtn.onclick = () => {
          const prev = ui.craftParentStack.pop();
          if (prev) ui.craftTargetId = prev;
          renderScreen();
        };
      }

      root.querySelectorAll('[data-select-recipe]').forEach(el => {
        el.onclick = () => {
          ui.craftParentStack = [];
          ui.craftTargetId = el.dataset.selectRecipe;
          renderScreen();
        };
      });

      root.querySelectorAll('[data-craft-filter]').forEach(btn => {
        btn.onclick = () => {
          ui.craftTierFilter = btn.dataset.craftFilter;
          renderScreen();
        };
      });

      root.querySelectorAll('[data-quick-buy-frag]').forEach(el => {
        el.onclick = () => {
          const f = getEquip(el.dataset.quickBuyFrag);
          if (!f) return;
          if (state.gold < f.price) { toast(`⚠️ Cần ${fmtNum(f.price)} Vàng để mua mảnh ${f.name}!`); return; }
          state.gold -= f.price;
          state.equipBag.push(f.id);
          saveGame();
          toast(`🧩 Đã mua +1 mảnh ${f.name} (-🪙 ${fmtNum(f.price)})!`);
          renderScreen();
        };
      });

      root.querySelectorAll('[data-craft-node]').forEach(nodeEl => {
        nodeEl.onclick = () => {
          const comp = getEquip(nodeEl.dataset.craftNode);
          if (!comp) return;
          if (Array.isArray(comp.recipe) && comp.recipe.length) {
            ui.craftParentStack = ui.craftParentStack || [];
            ui.craftParentStack.push(targetEq.id);
            ui.craftTargetId = comp.id;
            renderScreen();
          } else {
            // Mảnh nhỏ sơ cấp: chạm để mua thêm 1 mảnh ngay tại chỗ!
            if (state.gold < comp.price) { toast(`⚠️ Cần ${fmtNum(comp.price)} Vàng để mua mảnh ${comp.name}!`); return; }
            state.gold -= comp.price;
            state.equipBag.push(comp.id);
            saveGame();
            toast(`🧩 Đã mua mảnh ${comp.name} (-🪙 ${fmtNum(comp.price)})!`);
            renderScreen();
          }
        };
      });

      const doCraftBtn = document.getElementById('btn-do-craft-eq');
      if (doCraftBtn) {
        doCraftBtn.onclick = () => {
          if (!canDirectCraftEquip(targetEq, getEquipBagCounts())) return;
          if (state.gold < targetEq.craftGold) { toast('⚠️ Không đủ Vàng phí đúc trang bị!'); return; }
          state.gold -= targetEq.craftGold;
          targetEq.recipe.forEach(cid => removeOneFromEquipBag(cid));
          state.equipBag.push(targetEq.id);
          ui.forgeFxAt = Date.now();
          ui.forgeFxOk = true;
          ui.forgeFxMsg = `⚒️ +1 ${targetEq.name}!`;
          SFX.craftEquip(targetEq.rarity);
          saveGame();
          toast(`⚒️ Ghép thành công ${targetEq.name} vào Túi Đồ!`);
          renderScreen();
        };
      }

      const fastCraftBtn = document.getElementById('btn-fast-craft-eq');
      if (fastCraftBtn) {
        fastCraftBtn.onclick = () => {
          const plan = calcSmartCraftPlan(targetEq.id);
          if (state.gold < plan.totalGold) {
            toast(`⚠️ Cần ${fmtNum(plan.totalGold)} Vàng để mua bù mảnh thiếu & đúc ${targetEq.name}!`);
            return;
          }
          state.gold -= plan.totalGold;
          plan.toConsume.forEach(cid => removeOneFromEquipBag(cid));
          state.equipBag.push(targetEq.id);
          ui.forgeFxAt = Date.now();
          ui.forgeFxOk = true;
          ui.forgeFxMsg = `⚒️ +1 ${targetEq.name}!`;
          SFX.craftEquip(targetEq.rarity);
          saveGame();
          toast(`⚒️ Đã bù mảnh thiếu & đúc thành công ${targetEq.name}!`);
          renderScreen();
        };
      }
    } else {
      const card = getCard(ui.forgeCardUid) || state.cards[0];
      const sIdx = ui.forgeSlotIdx || 0;
      const eq = card && card.equips[sIdx] ? getEquip(card.equips[sIdx]) : null;
      const curLv = (card && card.equipLvs && card.equipLvs[sIdx]) || 0;
      const nextLv = Math.min(15, curLv + 1);
      const needHammers = Math.max(1, Math.ceil((curLv + 1) / 3));
      const needGold = 7500 * (curLv + 1);
      const rate = curLv < 6 ? 100 : curLv < 10 ? 85 : 70;

      root.querySelectorAll('[data-fg-card]').forEach(el => {
        el.onclick = () => { SFX.click(); ui.forgeCardUid = el.dataset.fgCard; renderScreen(); };
      });
      root.querySelectorAll('[data-fg-slot]').forEach(el => {
        el.onclick = () => { SFX.click(); ui.forgeSlotIdx = +el.dataset.fgSlot; renderScreen(); };
      });
      const goEq = document.getElementById('fg-go-equip');
      if (goEq && card) goEq.onclick = () => openEquipSlotModal(card, sIdx);
      const chgEq = document.getElementById('btn-change-eq');
      if (chgEq && card) chgEq.onclick = () => openEquipSlotModal(card, sIdx);

      root.querySelectorAll('[data-upgrade-worn-eq]').forEach(btn => {
        btn.onclick = () => {
          if (!card || !eq) return;
          const upEq = getEquip(btn.dataset.upgradeWornEq);
          if (!upEq) return;
          const plan = calcSmartCraftPlan(upEq.id, eq.id);
          if (state.gold < plan.totalGold) {
            toast(`⚠️ Cần ${fmtNum(plan.totalGold)} Vàng để ghép nâng cấp lên ${upEq.name}!`);
            return;
          }
          state.gold -= plan.totalGold;
          // Tiêu thụ các mảnh phụ trong túi (trừ chính món đang mặc trên ô này)
          let skippedWorn = false;
          plan.toConsume.forEach(cid => {
            if (!skippedWorn && cid === eq.id) { skippedWorn = true; return; }
            removeOneFromEquipBag(cid);
          });
          card.equips[sIdx] = upEq.id;
          ui.forgeFxAt = Date.now();
          ui.forgeFxOk = true;
          ui.forgeFxMsg = `⬆️ LÊN ${upEq.name}!`;
          SFX.craftEquip(upEq.rarity);
          saveGame();
          toast(`⚒️ Đã ghép nâng cấp lên ${upEq.name}${curLv ? ' +' + curLv : ''} ngay trên người tướng!`);
          renderScreen();
        };
      });

      const runForge = (guaranteed) => {
        if (!card || !eq) return;
        if (state.hammers < needHammers) { toast(`⚠️ Cần ${needHammers} Búa Rèn! Hãy nhận Rương AFK, leo Tháp hoặc bấm +5 🔨!`); return; }
        if (state.gold < needGold) { toast('⚠️ Không đủ Vàng để rèn cấp này!'); return; }
        if (guaranteed && state.gems < 25) { toast('⚠️ Cần 25 Ngọc Đỏ để bật Bùa Bảo Hiểm 100%!'); return; }
        state.hammers -= needHammers;
        state.gold -= needGold;
        if (guaranteed) state.gems -= 25;
        const ok = guaranteed || (Math.random() * 100 < rate);
        ui.forgeFxAt = Date.now();
        ui.forgeFxOk = ok;
        SFX.forgeHammer(ok, nextLv);
        if (ok) {
          card.equipLvs[sIdx] = nextLv;
          ui.forgeFxMsg = `🔨 LÊN +${nextLv}!`;
          toast(`🔥 RÈN THÀNH CÔNG! ${eq.name} đã lên cấp +${nextLv}!`);
        } else {
          ui.forgeFxMsg = `🛡️ GIỮ +${curLv}`;
          toast('💨 Lửa lò chưa đủ nhiệt! Trang bị được bảo toàn nguyên cấp +' + curLv + '!');
        }
        saveGame();
        renderScreen();
      };
      const btnDo = document.getElementById('btn-do-forge');
      if (btnDo) btnDo.onclick = () => runForge(false);
      const btnSafe = document.getElementById('btn-safe-forge');
      if (btnSafe) btnSafe.onclick = () => runForge(true);
    }
  }

  // --- 5) KHO TRANG PHỤC THẦN THOẠI 3D (ĐỔI NGOẠI HÌNH THẺ & CUT-IN + CỘNG CHỈ SỐ) ---
  function renderSkins(root) {
    const skins = D.SKINS || [];
    root.innerHTML = `
      <div class="sec-head">
        <span class="sec-title">✨ TRANG PHỤC THẦN THOẠI (${state.ownedSkins.length}/${skins.length})</span>
        <button class="back-btn" id="sk-back">← Home</button>
      </div>
      <div style="font-size:11px;color:#cbd5e1;margin-bottom:8px">
        Mở khóa <b>Trang Phục Thần Thoại</b> đổi ngay diện mạo thẻ bài 3D tràn khung, ảnh đại diện xuất chiêu Cut-In và tăng vĩnh viễn <b>+12% → +15% sức mạnh</b>!.
      </div>

      ${skins.map(sk => {
        const hero = getHero(sk.heroId);
        const owned = state.ownedSkins.includes(sk.id);
        const active = state.activeSkins && state.activeSkins[sk.heroId] === sk.id;
        return `
          <div class="list-card-row" style="border-color:${active ? '#facc15' : owned ? '#4ade80' : sk.color};padding:9px;gap:11px">
            <div style="width:78px;flex-shrink:0">
              ${ART.renderCardHTML({ heroId: sk.heroId, rarity: 5, lv: 100 }, { skinId: sk.id, hideLv: true })}
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:10px;font-weight:900;color:${sk.color}">TRANG PHỤC THẦN THOẠI • +${sk.bonusPct}% CHỈ SỐ</div>
              <div style="font-size:13px;font-weight:900;color:#fef08a;margin:2px 0">${sk.name}</div>
              <div style="font-size:10px;color:#cbd5e1;line-height:1.42;margin-bottom:6px">${sk.desc}</div>
              <div style="display:flex;gap:6px;align-items:center">
                ${!owned ? `
                  <button class="mini-act-btn" data-buy-skin="${sk.id}" style="background:var(--gold);color:#000">
                    💎 Mở Khóa (${fmtNum(sk.priceGems)})
                  </button>
                ` : `
                  <button class="mini-act-btn" data-toggle-skin="${sk.id}" style="background:${active ? '#166534' : 'var(--gold)'};color:${active ? '#bbf7d0' : '#000'}">
                    ${active ? '✓ Đang Mặc (Bấm tháo)' : '✨ Mặc Trang Phục'}
                  </button>
                `}
                <span style="font-size:9.5px;color:#94a3b8">Tướng: <b>${hero.name}</b></span>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    `;

    document.getElementById('sk-back').onclick = () => { SFX.click(); navigate('home'); };
    root.querySelectorAll('[data-buy-skin]').forEach(btn => {
      btn.onclick = () => {
        const sk = skins.find(s => s.id === btn.dataset.buySkin);
        if (!sk) return;
        if (state.gems < sk.priceGems) { toast(`⚠️ Cần ${fmtNum(sk.priceGems)} Ngọc Đỏ! Kiếm thêm ở Nhiệm Vụ & Thành Tựu!`); return; }
        state.gems -= sk.priceGems;
        if (!state.ownedSkins.includes(sk.id)) state.ownedSkins.push(sk.id);
        state.activeSkins[sk.heroId] = sk.id;
        syncGlobalSkins();
        // Nếu người chơi chưa sở hữu thẻ tướng này, tặng kèm luôn thẻ tướng đó để mặc ngay!
        const hasHero = state.cards.some(c => c.heroId === sk.heroId);
        if (!hasHero) {
          const h = getHero(sk.heroId);
          state.cards.push(makeCard(sk.heroId, 20, Math.max(3, h.baseRarity)));
        }
        SFX.evolveAscend(sk.heroId, 5);
        saveGame();
        toast(`✨ Đã mở khóa & mặc ${sk.name}${!hasHero ? ' (Tặng kèm thẻ tướng!)' : ''}!`);
        renderScreen();
      };
    });
    root.querySelectorAll('[data-toggle-skin]').forEach(btn => {
      btn.onclick = () => {
        const sk = skins.find(s => s.id === btn.dataset.toggleSkin);
        if (!sk) return;
        if (state.activeSkins[sk.heroId] === sk.id) {
          delete state.activeSkins[sk.heroId];
          SFX.click();
          toast('Đã chuyển về ngoại hình mặc định (Vẫn giữ +' + sk.bonusPct + '% chỉ số sở hữu)!');
        } else {
          state.activeSkins[sk.heroId] = sk.id;
          SFX.click();
          toast(`✨ Đã khoác ${sk.name}!`);
        }
        syncGlobalSkins();
        saveGame();
        renderScreen();
      };
    });
  }

  // ================= 9. ENGINE CHIẾN ĐẤU TURN-BASED BÀN CỜ 2x3 (CÓ KÍCH HỆ, NỘI TẠI MOBA & PHÉP BỔ TRỢ) =================
  // Vòng hào quang dưới chân trong trận, đẹp dần theo cấp bậc thẻ (hero3d.js makeAura)
  const AURA_NAMES = ['Vòng Đá', 'Vòng Ngọc Bích', 'Vòng Cổ Ngữ', 'Vòng Tinh Cầu', 'Vòng Lục Tinh', 'Vòng Long Hỏa'];
  const AURA_DESC = ['', 'Thêm vòng khắc vạch xoay ngược', 'Thêm vòng chữ cổ phát sáng xoay', 'Thêm 2 tinh cầu bay quanh', 'Lục giác tinh + 3 tinh cầu + đốm sáng bốc lên', 'Cột sáng xoay, vòng gai lửa, 5 tinh cầu'];

  function buildBattleUnit(cardInst, side, slot, auraHero, synTotals = null) {
    if (!cardInst) return null;
    const h = getHero(cardInst.heroId);
    const calc = calcCardStats(cardInst);
    const st = calc.total;
    const passives = calc.passives || {};
    let hp = st.hp, ad = st.ad, ap = st.ap, arm = st.arm, mr = st.mr;

    // Áp dụng Kỹ năng Đội Trưởng (Leader Aura)
    if (auraHero && auraHero.leader) {
      const p = auraHero.leader.pct / 100;
      const s = auraHero.leader.stat;
      if (s === 'hp' || s === 'all') hp = Math.round(hp * (1 + p));
      if ((s === 'ad' || s === 'all_atk' || s === 'all') && ad > 0) ad = Math.round(ad * (1 + p));
      if ((s === 'ap' || s === 'all_atk' || s === 'all') && ap > 0) ap = Math.round(ap * (1 + p));
      if (s === 'arm') { arm = +(arm * (1 + p)).toFixed(1); mr = +(mr * (1 + p)).toFixed(1); }
    }

    // Áp dụng Kích Hệ Vai Trò & Duyên Phận Anh Hùng
    if (synTotals) {
      if (synTotals.hpPct) hp = Math.round(hp * (1 + synTotals.hpPct / 100));
      if (synTotals.adPct && ad > 0) ad = Math.round(ad * (1 + synTotals.adPct / 100));
      if (synTotals.apPct && ap > 0) ap = Math.round(ap * (1 + synTotals.apPct / 100));
      if (synTotals.armPct) {
        arm = +(arm * (1 + synTotals.armPct / 100)).toFixed(1);
        mr  = +(mr  * (1 + synTotals.armPct / 100)).toFixed(1);
      }
    }

    const isLeader = (side === 'ally' && state.squad[0] === cardInst.uid) || (side === 'enemy' && slot === 1 && !h.fodder);
    let startMp = isLeader ? h.skill.cd : (h.fodder ? 1 : Math.max(1, h.skill.cd - 1));
    if (synTotals && synTotals.startMp) startMp = Math.min(h.skill.cd, startMp + synTotals.startMp);
    if (passives.mana_spark) startMp = Math.min(h.skill.cd, startMp + 1);

    const shieldRatio = ((synTotals && synTotals.shieldPct ? synTotals.shieldPct : 0) / 100) + (passives.start_shield ? 0.14 : 0);
    const startShield = shieldRatio > 0 ? Math.round(hp * shieldRatio) : 0;

    return {
      uid: cardInst.uid,
      card: cardInst,
      hero: h,
      side, // 'ally' | 'enemy'
      slot, // 0..5
      maxHp: hp,
      hp,
      ad,
      ap,
      arm,
      mr,
      mp: startMp,
      cd: h.skill.cd,
      shield: startShield,
      blind: false,
      chilled: false,
      exhausted: false,
      revived: false,
      passives,
      synCrit: (synTotals && synTotals.critRate) || 0,
      synLifesteal: (synTotals && synTotals.lifesteal) || 0,
      synRegen: (synTotals && synTotals.regenPct) || 0
    };
  }

  function startPvEBattle(chapIdx, stageIdx, stageData, chapData) {
    const leaderCard = state.squad[0] ? getCard(state.squad[0]) : null;
    const leaderHero = leaderCard ? getHero(leaderCard.heroId) : null;
    const synTotals = calcSquadSynergies().totals;
    const friend = D.FRIENDS.find(f => f.id === ui.selectedFriendId) || D.FRIENDS[0];

    const allies = state.formation.map((id, idx) => {
      if (id && getCard(id)) return buildBattleUnit(getCard(id), 'ally', idx, leaderHero, synTotals);
      // Lấp ô trống thứ 6 bằng tướng Đội trưởng mượn từ Bạn Bè!
      const allyGuest = makeCard(friend.heroId, friend.heroLv, friend.rarity);
      return buildBattleUnit(allyGuest, 'ally', idx, leaderHero, synTotals);
    });

    const enemies = [null, null, null, null, null, null];
    stageData.enemies.forEach((hid, i) => {
      if (i >= 6) return;
      const rar = Math.min(5, chapIdx + (stageData.boss && i === 1 ? 2 : 1));
      const ec = makeCard(hid, stageData.lv, Math.max(getHero(hid).baseRarity, rar));
      ec.isEnemy = true;
      enemies[i] = buildBattleUnit(ec, 'enemy', i, null);
    });

    launchBattle({
      mode: 'pve',
      title: stageData.name,
      theme: chapIdx >= 4 ? 'zelda-theme' : 'dark-theme',
      allies,
      enemies,
      meta: { chapIdx, stageIdx, stageData, chapData }
    });
  }

  function startPvpBattle(en) {
    const leaderCard = state.squad[0] ? getCard(state.squad[0]) : null;
    const leaderHero = leaderCard ? getHero(leaderCard.heroId) : null;
    const synTotals = calcSquadSynergies().totals;
    const allies = state.formation.map((id, idx) => (id && getCard(id) ? buildBattleUnit(getCard(id), 'ally', idx, leaderHero, synTotals) : null));
    const enemies = en.cells.map((c, idx) => {
      if (!c) return null;
      c.isEnemy = true;
      return buildBattleUnit(c, 'enemy', idx, null);
    });

    launchBattle({
      mode: 'pvp',
      title: 'PvP • vs ' + en.name,
      theme: 'dark-theme',
      allies,
      enemies,
      meta: en
    });
  }

  function launchBattle(cfg) {
    ui.battle = {
      mode: cfg.mode,
      title: cfg.title,
      theme: cfg.theme,
      maxRounds: cfg.maxRounds || 20,
      allies: cfg.allies,
      enemies: cfg.enemies,
      meta: cfg.meta,
      round: 1,
      turnCursor: 0, // 0..11 xen kẽ ally slot 0, enemy slot 0, ally slot 1...
      speed: state.battleSpeed === 2 ? 2 : 1,
      spellCds: [0, 0],
      bossDamageDealt: 0,
      synergies: calcSquadSynergies().active,
      finished: false,
      timer: null
    };
    renderScreen();
    ui.battle.timer = setTimeout(stepBattleTurn, 550);
  }

  // Biểu tượng vẽ tay (SVG) cho nút trong trận & phép bổ trợ: huy hiệu tròn viền vàng, hình màu theo phép
  const B_ICON_PATH = {
    ignite:  '<path d="M12 2.2c1.2 4.1 5.6 5.6 5.6 10.9a5.6 5.6 0 0 1-11.2 0c0-2.4 1.3-4 2.6-5.1-.1 1.9.7 3.3 2 3.9-.3-3.3-.3-6.6 1-9.7z"/><path d="M12 13.2c.6 1.6 2.4 2.2 2.4 4.1a2.4 2.4 0 0 1-4.8 0c0-1.4.9-2.6 2.4-4.1z" fill="#fff8e0" opacity=".85"/>',
    heal:    '<path d="M9.4 3.6h5.2v5.8h5.8v5.2h-5.8v5.8H9.4v-5.8H3.6V9.4h5.8z"/><path d="M10.6 4.8h2v5.8" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>',
    barrier: '<path d="M12 2.4l8.2 3v6.2c0 5.1-3.5 8.8-8.2 10.1-4.7-1.3-8.2-5-8.2-10.1V5.4z"/><path d="M12 5.2v14.1c3.1-1.2 5.4-3.9 5.4-7.6V7.2z" fill="#000" opacity=".22"/><path d="M12 8l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="#fff8e0"/>',
    clarity: '<path d="M12 2.4c3.8 4.6 6.4 8.2 6.4 11.6a6.4 6.4 0 0 1-12.8 0c0-3.4 2.6-7 6.4-11.6z"/><path d="M12.9 8.2l-3.4 5h2.3l-.9 4.4 3.6-5.5h-2.4z" fill="#fff"/>',
    exhaust: '<rect x="2.6" y="8" width="10.4" height="6.4" rx="3.2" fill="none" stroke="currentColor" stroke-width="2.4" transform="rotate(-35 7.8 11.2)"/><rect x="11" y="9.6" width="10.4" height="6.4" rx="3.2" fill="none" stroke="currentColor" stroke-width="2.4" transform="rotate(-35 16.2 12.8)"/>',
    speed:   '<path d="M4 5.5l6.5 6.5L4 18.5z"/><path d="M12 5.5l6.5 6.5L12 18.5z"/>',
    skip:    '<path d="M3.5 5.5l7 6.5-7 6.5z"/><path d="M10.5 5.5l7 6.5-7 6.5z"/><rect x="18.2" y="5.5" width="2.6" height="13" rx="1"/>',
  };
  function bIcon(key, color) {
    return `<span class="bico" style="--c:${color}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${B_ICON_PATH[key] || ''}</svg></span>`;
  }

  function refreshSpellButtonsDOM() {
    const b = ui.battle;
    if (!b) return;
    [0, 1].forEach(i => {
      const btn = document.getElementById(`btn-spell-${i}`);
      if (!btn) return;
      const sp = (D.SUMMONER_SPELLS || []).find(s => s.id === state.spells[i]) || D.SUMMONER_SPELLS[i];
      if (!sp) return;
      const cd = b.spellCds[i] || 0;
      btn.classList.toggle('on-cd', cd > 0);
      btn.innerHTML = `${bIcon(sp.id, sp.color)}<span>${sp.name}</span>${cd > 0 ? `<em class="bico-cd">${cd}</em>` : ''}`;
    });
  }

  function castSummonerSpell(idx) {
    const b = ui.battle;
    if (!b || b.finished) return;
    if ((b.spellCds[idx] || 0) > 0) {
      toast(`⏳ Phép Bổ Trợ đang hồi (${b.spellCds[idx]} lượt nữa)!`);
      return;
    }
    const sp = (D.SUMMONER_SPELLS || []).find(s => s.id === state.spells[idx]) || D.SUMMONER_SPELLS[idx];
    if (!sp) return;
    b.spellCds[idx] = sp.cd;
    refreshSpellButtonsDOM();
    SFX.summonerSpell(sp.id);

    const aliveAllies = b.allies.filter(u => u && u.hp > 0);
    const aliveEnemies = b.enemies.filter(u => u && u.hp > 0);
    if (!aliveAllies.length || !aliveEnemies.length) return;

    if (sp.id === 'ignite') {
      const target = aliveEnemies.slice().sort((a, z) => z.hp - a.hp)[0];
      if (window.VFX) window.VFX.playSummonerSpell('ignite', [target]);
      const burn = Math.min(180000, Math.max(250, Math.round(target.hp * 0.28)));
      target.hp = Math.max(0, target.hp - burn);
      target.blind = true;
      if (b.mode === 'worldboss') {
        b.bossDamageDealt += burn;
        updateWorldBossBarDOM();
      }
      spawnFloatText('enemy', target.slot, `🔥 -${fmtNum(burn)}`, 'crit');
      updateUnitDOM(target);
      if (b.enemies.every(u => !u || u.hp <= 0)) setTimeout(() => finishBattle(true), 320);
    } else if (sp.id === 'heal') {
      if (window.VFX) window.VFX.playSummonerSpell('heal', aliveAllies);
      aliveAllies.forEach(u => applyHeal(u, u.maxHp * 0.28, false));
    } else if (sp.id === 'barrier') {
      if (window.VFX) window.VFX.playSummonerSpell('barrier', aliveAllies);
      aliveAllies.forEach(u => {
        const sh = Math.round(u.maxHp * 0.32);
        u.shield += sh;
        spawnFloatText('ally', u.slot, `🛡️ +${fmtNum(sh)}`, 'heal');
      });
    } else if (sp.id === 'clarity') {
      if (window.VFX) window.VFX.playSummonerSpell('clarity', aliveAllies);
      aliveAllies.forEach(u => {
        u.mp = Math.min(u.cd, u.mp + 2);
        spawnFloatText('ally', u.slot, '⚡ +2 Nộ', 'heal');
        updateUnitDOM(u);
      });
    } else if (sp.id === 'exhaust') {
      if (window.VFX) window.VFX.playSummonerSpell('exhaust', aliveEnemies);
      aliveEnemies.forEach(u => {
        u.exhausted = true;
        u.mp = Math.max(0, u.mp - 1);
        spawnFloatText('enemy', u.slot, '⛓️ Kiệt sức', 'crit');
        updateUnitDOM(u);
      });
    }
  }

  function updateWorldBossBarDOM() {
    const b = ui.battle;
    if (!b || b.mode !== 'worldboss') return;
    const bossU = b.enemies[1];
    if (!bossU) return;
    const pct = Math.max(0, Math.min(100, (bossU.hp / bossU.maxHp) * 100));
    const fill = document.getElementById('wb-hp-fill');
    const txt = document.getElementById('wb-hp-txt');
    const dmgEl = document.getElementById('wb-dmg-live');
    if (fill) fill.style.width = pct + '%';
    if (txt) txt.textContent = `${fmtNum(bossU.hp)} / ${fmtNum(bossU.maxHp)} HP`;
    if (dmgEl) dmgEl.textContent = fmtNum(b.bossDamageDealt);
  }

  function renderBattleView(root) {
    const b = ui.battle;
    const drawSide = (units, isEnemy) => {
      const order = isEnemy ? [3, 4, 5, 0, 1, 2] : [0, 1, 2, 3, 4, 5];
      return order.map((idx) => {
        const u = units[idx];
        if (!u) return `<div class="board-cell" id="bcell-${isEnemy ? 'e' : 'a'}-${idx}"></div>`;
        const hpPct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100));
        const mpPct = Math.max(0, Math.min(100, (u.mp / u.cd) * 100));
        return `
          <div class="board-cell" id="bcell-${isEnemy ? 'e' : 'a'}-${idx}">
            <div class="bunit-wrap ${u.hp <= 0 ? 'dead' : ''}" id="bunit-${isEnemy ? 'e' : 'a'}-${idx}">
              ${ART.renderCardHTML(u.card, { hideLv: false })}
              <div class="bunit-lv" style="--rc:${D.RARITIES[u.card.rarity].color}">Lv.${u.card.lv}<i>${'★'.repeat(D.RARITIES[u.card.rarity].stars)}</i></div>
              <div class="bunit-bars">
                <div class="hp-mini ${isEnemy ? 'enemy' : ''}"><i style="width:${hpPct}%"></i></div>
                <div class="mp-mini"><i style="width:${mpPct}%"></i></div>
              </div>
            </div>
          </div>`;
      }).join('');
    };

    let topEnemyHTML = `<div class="board-grid6 side-e">${drawSide(b.enemies, true)}</div>`;
    if (b.mode === 'worldboss' && b.enemies[1]) {
      const bossU = b.enemies[1];
      const hpPct = Math.max(0, Math.min(100, (bossU.hp / bossU.maxHp) * 100));
      const mpPct = Math.max(0, Math.min(100, (bossU.mp / bossU.cd) * 100));
      topEnemyHTML = `
        <div class="world-boss-arena-top">
          <div style="font-size:10.5px;font-weight:900;color:#fde047;margin-bottom:4px">
            💥 Sát thương gây ra: <b id="wb-dmg-live">${fmtNum(b.bossDamageDealt)}</b>
          </div>
          <div class="wb-giant-wrap" id="bcell-e-1">
            <div class="bunit-wrap ${bossU.hp <= 0 ? 'dead' : ''}" id="bunit-e-1">
              ${ART.renderCardHTML(bossU.card, { hideLv: true })}
              <div class="bunit-bars">
                <div class="mp-mini"><i style="width:${mpPct}%"></i></div>
              </div>
            </div>
          </div>
          <div class="wb-hp-track">
            <div class="wb-hp-fill" id="wb-hp-fill" style="width:${hpPct}%"></div>
            <div class="wb-hp-txt" id="wb-hp-txt">${fmtNum(bossU.hp)} / ${fmtNum(bossU.maxHp)} HP</div>
          </div>
        </div>
      `;
    }

    const sp0 = (D.SUMMONER_SPELLS || []).find(s => s.id === state.spells[0]) || D.SUMMONER_SPELLS[0];
    const sp1 = (D.SUMMONER_SPELLS || []).find(s => s.id === state.spells[1]) || D.SUMMONER_SPELLS[1];

    root.innerHTML = `
      <div class="arena-stage ${b.theme} ${b.mode !== 'worldboss' ? 'diag' : ''}">
        ${b.synergies && b.synergies.length ? `
          <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin-bottom:3px">
            ${b.synergies.slice(0, 4).map(s => `<span class="syn-chip ${s.type === 'bond' ? 'bond' : ''}" style="font-size:8.5px;padding:1px 6px">${s.name}</span>`).join('')}
          </div>
        ` : ''}
        ${topEnemyHTML}
        <div class="battle-banner-mid"><span class="bt-vs a">PHE TA <b id="bt-alive-a">${b.allies.filter(u => u && u.hp > 0).length}</b></span><span class="bt-round">${b.title}<small>LƯỢT <span id="b-round">${b.round}</span>/${b.maxRounds}</small></span><span class="bt-vs e"><b id="bt-alive-e">${b.enemies.filter(u => u && u.hp > 0).length}</b> PHE ĐỊCH</span></div>
        <div class="board-grid6 side-a">${drawSide(b.allies, false)}</div>

        <div class="battle-ctrl-bar" style="gap:5px;flex-wrap:wrap">
          <button class="spd-btn ${b.speed === 2 ? 'is-x2' : ''}" id="btn-b-spd" title="Chuyển đổi tốc độ đánh x1 / x2">${bIcon('speed', b.speed === 2 ? '#1c1206' : '#fde68a')}<span>x${b.speed}</span></button>
          <button class="spell-battle-btn" id="btn-spell-0" title="${sp0.desc}">${bIcon(sp0.id, sp0.color)}<span>${sp0.name}</span></button>
          <button class="spell-battle-btn" id="btn-spell-1" title="${sp1.desc}">${bIcon(sp1.id, sp1.color)}<span>${sp1.name}</span></button>
          <button class="mini-act-btn" id="btn-b-skip">${bIcon('skip', '#7dd3fc')}<span>Bỏ qua</span></button>
        </div>
      </div>
    `;

    refreshSpellButtonsDOM();
    // Sàn đấu + tướng 3D (three.js) — tắt được trong Cài đặt
    if (window.HERO3D) window.HERO3D.attach(root.querySelector('.arena-stage'), b, { heroes: true, floor: true });
    document.getElementById('btn-spell-0').onclick = () => castSummonerSpell(0);
    document.getElementById('btn-spell-1').onclick = () => castSummonerSpell(1);
    document.getElementById('btn-b-spd').onclick = () => {
      b.speed = b.speed === 2 ? 1 : 2;
      state.battleSpeed = b.speed;
      saveGame();
      const spdBtn = document.getElementById('btn-b-spd');
      if (spdBtn) {
        spdBtn.innerHTML = bIcon('speed', b.speed === 2 ? '#1c1206' : '#fde68a') + '<span>x' + b.speed + '</span>';
        spdBtn.classList.toggle('is-x2', b.speed === 2);
      }
      toast(`⚡ Tốc độ chiến đấu: x${b.speed}`);
    };
    document.getElementById('btn-b-skip').onclick = () => {
      if (b.timer) clearTimeout(b.timer);
      while (!b.finished && b.round <= b.maxRounds) {
        executeSingleTurn(true);
      }
    };
  }

  function spawnFloatText(side, slot, text, cls) {
    const cell = document.getElementById(`bcell-${side === 'enemy' ? 'e' : 'a'}-${slot}`);
    if (!cell) return;
    const div = document.createElement('div');
    div.className = `float-pop ${cls}`;
    div.textContent = text;
    const stage3d = cell.closest('.arena-stage.has-3d');
    if (stage3d) {
      // Có lớp tướng 3D phủ trên thẻ: đặt số sát thương lên trên cùng
      const sr = stage3d.getBoundingClientRect(), cr = cell.getBoundingClientRect();
      div.style.left = (cr.left - sr.left + cr.width / 2) + 'px';
      div.style.top = (cr.top - sr.top + cr.height * 0.25) + 'px';
      stage3d.appendChild(div);
    } else cell.appendChild(div);
    setTimeout(() => div.remove(), 800);
  }

  function updateUnitDOM(u) {
    const prefix = u.side === 'enemy' ? 'e' : 'a';
    const wrap = document.getElementById(`bunit-${prefix}-${u.slot}`);
    if (!wrap) return;
    if (u.hp <= 0) wrap.classList.add('dead');
    const bb = ui.battle;
    if (bb) {
      const ea = document.getElementById('bt-alive-a'), ee = document.getElementById('bt-alive-e');
      if (ea) ea.textContent = bb.allies.filter(x => x && x.hp > 0).length;
      if (ee) ee.textContent = bb.enemies.filter(x => x && x.hp > 0).length;
    }
    const hpFill = wrap.querySelector('.hp-mini > i');
    const mpFill = wrap.querySelector('.mp-mini > i');
    if (hpFill) hpFill.style.width = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100)) + '%';
    if (mpFill) mpFill.style.width = Math.max(0, Math.min(100, (u.mp / u.cd) * 100)) + '%';
  }

  // Tìm mục tiêu mặc định đúng chuẩn bàn cờ 2x3: ưu tiên cùng cột hàng trước -> cùng cột hàng sau -> cột kế bên
  function pickColumnTarget(attackerSlot, oppUnits) {
    const col = attackerSlot % 3;
    const colOrder = col === 0 ? [0, 1, 2] : col === 1 ? [1, 0, 2] : [2, 1, 0];
    for (const c of colOrder) {
      if (oppUnits[c] && oppUnits[c].hp > 0) return oppUnits[c];
      if (oppUnits[c + 3] && oppUnits[c + 3].hp > 0) return oppUnits[c + 3];
    }
    return null;
  }

  function applyDamage(attacker, defender, rawPower, isMagic, ignoreArmor = 0, silent = false) {
    const attP = attacker.passives || {};
    const defP = defender.passives || {};
    const penArm = Math.max(ignoreArmor, (!isMagic && attP.armor_pen) ? 0.30 : 0);
    const penMr  = (isMagic && attP.magic_pen) ? 0.35 : 0;
    const resist = isMagic ? defender.mr * (1 - penMr) : defender.arm * (1 - penArm);
    const mitigation = 100 / (100 + Math.max(0, resist) * 0.55);

    let power = rawPower;
    if (attP.spellblade) power *= 1.20; // Song Kiếm Tai Ương +20% sát thương phép cộng hưởng
    let dmg = Math.max(15, Math.round(power * mitigation * (0.94 + Math.random() * 0.12)));

    if (attacker.blind)     { dmg = Math.round(dmg * 0.65); attacker.blind = false; }
    if (attacker.exhausted) { dmg = Math.round(dmg * 0.65); attacker.exhausted = false; }
    if (attacker.chilled)   { dmg = Math.round(dmg * 0.85); attacker.chilled = false; }

    let critChance = (attacker.hero.role === 'archer' || attacker.hero.role === 'warrior' ? 0.26 : 0.14) + (attacker.synCrit || 0);
    if (attP.infinity_crit) critChance += 0.15;
    if (attP.spellblade) critChance += 0.08;

    const isCrit = Math.random() < Math.min(0.85, critChance);
    if (isCrit) {
      let critMult = attP.infinity_crit ? 2.15 : 1.55;
      if (defP.crit_guard) critMult = Math.max(1.22, critMult - 0.30); // Khiên Băng Giá giảm ST chí mạng
      dmg = Math.round(dmg * critMult);
    }

    const totalDealt = dmg;
    attacker.dealt = (attacker.dealt || 0) + dmg; // cho bảng MVP cuối trận
    if (defender.shield > 0) {
      const absorb = Math.min(defender.shield, dmg);
      defender.shield -= absorb;
      dmg -= absorb;
    }
    defender.hp = Math.max(0, defender.hp - dmg);

    if (ui.battle && ui.battle.mode === 'worldboss' && defender.side === 'enemy') {
      ui.battle.bossDamageDealt += totalDealt;
      if (!silent) updateWorldBossBarDOM();
    }

    // Trượng Pha Lê Băng làm Tê Cóng mục tiêu (-15% đòn đánh kế)
    if (attP.chill && defender.hp > 0) defender.chilled = true;

    // Hút máu từ Huyết Kiếm (20% + tràn thành Khiên), Kiếm Dài (8%) & Kích Hệ Đấu Sĩ
    const lsRate = (attP.bloodthirst ? 0.20 : 0) + (attP.lifesteal_sm ? 0.08 : 0) + (attacker.synLifesteal || 0);
    if (lsRate > 0 && attacker.hp > 0 && totalDealt > 0) {
      const vamp = Math.round(totalDealt * lsRate);
      if (attP.bloodthirst && attacker.hp + vamp > attacker.maxHp) {
        const over = (attacker.hp + vamp) - attacker.maxHp;
        attacker.shield += Math.min(Math.round(attacker.maxHp * 0.35), over);
      }
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + vamp);
      if (!silent) updateUnitDOM(attacker);
    }

    // Giáp Gai Phản Đòn (24% sát thương phản ngược)
    if (defP.thorn && attacker !== defender && attacker.hp > 0 && totalDealt > 0) {
      const reflect = Math.min(Math.round(attacker.maxHp * 0.22), Math.max(15, Math.round(totalDealt * 0.24)));
      attacker.hp = Math.max(1, attacker.hp - reflect);
      if (!silent) {
        spawnFloatText(attacker.side, attacker.slot, '🛡️ -' + fmtNum(reflect), 'dmg');
        updateUnitDOM(attacker);
      }
    }

    // GIÁP THIÊN THẦN HỘ MỆNH: Tướng tử trận tự HỒI SINH 1 lần với 40% Máu!
    let triggeredRevive = false;
    if (defender.hp <= 0 && defP.revive && !defender.revived && !defender.isWorldBoss) {
      defender.revived = true;
      defender.hp = Math.round(defender.maxHp * 0.40);
      triggeredRevive = true;
    }

    if (!silent) {
      const prefix = defender.side === 'enemy' ? 'e' : 'a';
      const wrap = document.getElementById(`bunit-${prefix}-${defender.slot}`);
      if (wrap) {
        wrap.classList.remove('hit-shake');
        void wrap.offsetWidth;
        wrap.classList.add('hit-shake');
      }
      spawnFloatText(defender.side, defender.slot, (isCrit ? '💥 -' : '-') + fmtNum(totalDealt), isCrit ? 'crit' : 'dmg');
      if (triggeredRevive) {
        SFX.heal();
        setTimeout(() => spawnFloatText(defender.side, defender.slot, '✨ HỒI SINH!', 'heal'), 160);
      }
      updateUnitDOM(defender);
    }
    return { dmg: totalDealt, isCrit };
  }

  function applyHeal(target, amount, silent = false) {
    const gain = Math.max(20, Math.round(amount));
    target.hp = Math.min(target.maxHp, target.hp + gain);
    if (!silent) {
      spawnFloatText(target.side, target.slot, '+' + fmtNum(gain), 'heal');
      updateUnitDOM(target);
    }
  }

  async function executeSingleTurn(silent = false) {
    const b = ui.battle;
    if (!b || b.finished) return;

    const maxR = b.maxRounds || 20;
    const aliveAllies = b.allies.filter(u => u && u.hp > 0);
    const aliveEnemies = b.enemies.filter(u => u && u.hp > 0);
    if (aliveAllies.length === 0 || aliveEnemies.length === 0 || b.round > maxR) {
      finishBattle(b.mode === 'worldboss' ? true : aliveEnemies.length === 0);
      return;
    }

    let actor = null;
    for (let tries = 0; tries < 12; tries++) {
      const step = b.turnCursor % 12;
      b.turnCursor++;
      if (b.turnCursor % 12 === 0) {
        b.round++;
        b.spellCds = (b.spellCds || [0, 0]).map(c => Math.max(0, c - 1));
        if (!silent) refreshSpellButtonsDOM();
        const rEl = document.getElementById('b-round');
        if (rEl) rEl.textContent = Math.min(maxR, b.round);
        if (b.round > maxR) {
          finishBattle(b.mode === 'worldboss' ? true : aliveEnemies.length === 0);
          return;
        }
      }
      const slot = Math.floor(step / 2);
      const list = step % 2 === 0 ? b.allies : b.enemies;
      if (list[slot] && list[slot].hp > 0) {
        actor = list[slot];
        break;
      }
    }

    if (!actor) { finishBattle(b.mode === 'worldboss' ? true : aliveEnemies.length === 0); return; }

    // Hiệu ứng đầu lượt: Hồi phục Trượng Trường Sinh / Kích Hệ Hỗ Trợ + Đốt Giáp Lửa Thái Dương
    const regenRate = (actor.synRegen || 0) + (actor.passives && actor.passives.regen ? 0.07 : 0);
    if (regenRate > 0 && actor.hp < actor.maxHp) {
      applyHeal(actor, actor.maxHp * regenRate, silent);
    }

    const friends = actor.side === 'ally' ? b.allies : b.enemies;
    const foes = actor.side === 'ally' ? b.enemies : b.allies;
    if (actor.passives && actor.passives.sunfire) {
      const frontFoes = [foes[0], foes[1], foes[2]].filter(u => u && u.hp > 0);
      frontFoes.forEach(f => applyDamage(actor, f, Math.max(40, actor.maxHp * 0.055), true, 0, silent));
    }
    const isMag = actor.hero.role === 'mage' || actor.hero.role === 'support';
    const baseAtk = isMag ? actor.ap : actor.ad;
    const skillMult = actor.hero.skill.mult * (1 + (actor.card.skillLv - 1) * 0.1);

    if (actor.mp >= actor.cd) {
      // TUNG TUYỆT KỸ CÓ HIỆU ỨNG VŨ KHÍ & PHÉP THUẬT ĐẶC TRƯNG!
      actor.mp = 0;
      const sk = actor.hero.skill;
      const aliveFoes = foes.filter(u => u && u.hp > 0);
      const aliveFriends = friends.filter(u => u && u.hp > 0);

      // Xác định danh sách mục tiêu trước để VFX nhắm chuẩn tọa độ ô trên bàn cờ!
      let vfxTargets = [];
      let random3Picks = [];
      let snipePick = null;
      const mainColT = pickColumnTarget(actor.slot, foes);

      switch (sk.type) {
        case 'heal_one': {
          const low = aliveFriends.slice().sort((a, z) => (a.hp / a.maxHp) - (z.hp / z.maxHp))[0];
          if (low) vfxTargets = [low];
          break;
        }
        case 'heal_all':
        case 'heal_shield_all':
          vfxTargets = aliveFriends;
          break;
        case 'self_shield':
          vfxTargets = [actor];
          break;
        case 'col_pierce':
        case 'col_pierce_crit':
          if (mainColT) {
            const c = mainColT.slot % 3;
            vfxTargets = [foes[c], foes[c + 3]].filter(u => u && u.hp > 0);
          }
          break;
        case 'row_front_stun':
        case 'aoe_front_splash': {
          const front = [foes[0], foes[1], foes[2]].filter(u => u && u.hp > 0);
          vfxTargets = front.length ? front : aliveFoes;
          break;
        }
        case 'row_back':
        case 'back_snipe': {
          const back = [foes[3], foes[4], foes[5]].filter(u => u && u.hp > 0);
          const pool = back.length ? back : aliveFoes;
          if (sk.type === 'back_snipe') {
            snipePick = pool[Math.floor(Math.random() * pool.length)];
            vfxTargets = snipePick ? [snipePick] : [];
          } else {
            vfxTargets = pool;
          }
          break;
        }
        case 'assassinate': {
          const weakest = aliveFoes.slice().sort((a, z) => a.hp - z.hp)[0];
          vfxTargets = weakest ? [weakest] : [];
          break;
        }
        case 'aoe_3':
          random3Picks = aliveFoes.slice().sort(() => Math.random() - 0.5).slice(0, 3);
          vfxTargets = random3Picks;
          break;
        case 'aoe_all':
        case 'aoe_all_heal':
          vfxTargets = aliveFoes;
          break;
        default:
          vfxTargets = mainColT ? [mainColT] : [];
      }

      if (!silent) {
        SFX.heroAttack(actor.hero.id, true);
        if (window.VFX) {
          await window.VFX.playSkill(actor, vfxTargets, b.speed);
        }
        if (!ui.battle || ui.battle.finished) return;
      }

      const playPostSfx = !silent && !window.VFX;
      switch (sk.type) {
        case 'heal_one':
          if (vfxTargets[0]) applyHeal(vfxTargets[0], baseAtk * skillMult, silent);
          if (playPostSfx) SFX.heal();
          break;
        case 'heal_all':
        case 'heal_shield_all':
          vfxTargets.forEach(f => {
            applyHeal(f, baseAtk * skillMult, silent);
            if (sk.type === 'heal_shield_all') f.shield += Math.round(baseAtk * 0.45);
          });
          if (playPostSfx) SFX.heal();
          break;
        case 'self_shield':
          actor.shield += Math.round(actor.maxHp * 0.28);
          applyHeal(actor, actor.maxHp * 0.12, silent);
          if (playPostSfx) SFX.heal();
          break;
        case 'col_pierce':
        case 'col_pierce_crit':
          vfxTargets.forEach(t =>
            applyDamage(actor, t, baseAtk * skillMult, isMag, sk.type === 'col_pierce_crit' ? 0.4 : 0, silent)
          );
          if (playPostSfx) SFX.crit();
          break;
        case 'row_front_stun':
        case 'aoe_front_splash':
          vfxTargets.forEach(t => applyDamage(actor, t, baseAtk * skillMult, isMag, 0, silent));
          if (sk.type === 'aoe_front_splash') {
            [foes[3], foes[4], foes[5]].filter(u => u && u.hp > 0).forEach(t =>
              applyDamage(actor, t, baseAtk * skillMult * 0.5, isMag, 0, silent)
            );
          } else {
            actor.shield += Math.round(actor.maxHp * 0.22);
          }
          if (playPostSfx) SFX.hit();
          break;
        case 'row_back':
        case 'back_snipe':
          vfxTargets.forEach(t => applyDamage(actor, t, baseAtk * skillMult, isMag, 0, silent));
          if (sk.type === 'row_back') applyHeal(actor, baseAtk * 0.5, silent);
          if (playPostSfx) SFX.hit();
          break;
        case 'assassinate':
          if (vfxTargets[0]) applyDamage(actor, vfxTargets[0], baseAtk * skillMult, isMag, 0.25, silent);
          if (playPostSfx) SFX.crit();
          break;
        case 'aoe_3':
          random3Picks.forEach(t => applyDamage(actor, t, baseAtk * skillMult, isMag, 0, silent));
          if (playPostSfx) SFX.hit();
          break;
        case 'aoe_all':
        case 'aoe_all_heal':
          vfxTargets.forEach(t => applyDamage(actor, t, baseAtk * skillMult, isMag, 0, silent));
          if (sk.type === 'aoe_all_heal') applyHeal(actor, actor.maxHp * 0.25, silent);
          else actor.shield += Math.round(baseAtk * 0.7);
          if (playPostSfx) SFX.crit();
          break;
        default:
          if (vfxTargets[0]) {
            applyDamage(actor, vfxTargets[0], baseAtk * skillMult, isMag, 0, silent);
            if (sk.type === 'single_blind') vfxTargets[0].blind = true;
            if (sk.type === 'taunt_shield') actor.shield += Math.round(actor.maxHp * 0.28);
          }
          if (playPostSfx) SFX.hit();
      }
    } else {
      // ĐÁNH THƯỜNG CÓ LAO THẺ 3D / ĐẠN NGUYÊN TỐ RIÊNG + ÂM THANH VŨ KHÍ!
      actor.mp++;
      const t = pickColumnTarget(actor.slot, foes);
      if (t) {
        if (!silent) {
          SFX.heroAttack(actor.hero.id, false);
          if (window.VFX) {
            await window.VFX.playBasicAttack(actor, t, b.speed);
            if (!ui.battle || ui.battle.finished) return;
          }
        }
        const res = applyDamage(actor, t, baseAtk, isMag, 0, silent);
        if (!silent && res.isCrit) SFX.crit();
      }
    }

    if (!silent) updateUnitDOM(actor);

    const remAllies = b.allies.some(u => u && u.hp > 0);
    const remEnemies = b.enemies.some(u => u && u.hp > 0);
    if (!remAllies || !remEnemies) {
      const winFlag = b.mode === 'worldboss' ? true : (remAllies && !remEnemies);
      if (silent) finishBattle(winFlag);
      else setTimeout(() => finishBattle(winFlag), 380);
    }
  }

  async function stepBattleTurn() {
    const b = ui.battle;
    if (!b || b.finished) return;
    await executeSingleTurn(false);
    if (ui.battle && !ui.battle.finished) {
      const delay = b.speed >= 2 ? 190 : 520;
      b.timer = setTimeout(stepBattleTurn, delay);
    }
  }

  function finishBattle(isWin) {
    const b = ui.battle;
    if (!b || b.finished) return;
    b.finished = true;
    if (b.timer) clearTimeout(b.timer);

    let summaryHTML = '';
    let customTitle = isWin ? '🏆 CHIẾN THẮNG ÁP ĐẢO!' : '💥 THẤT BẠI ĐÁNG TIẾC!';
    let nextTowerFloor = null;

    if (b.mode === 'worldboss') {
      const { boss } = b.meta;
      const dealt = Math.max(1500, b.bossDamageDealt || 0);
      state.worldBoss.dmg[boss.id] = (state.worldBoss.dmg[boss.id] || 0) + dealt;
      const goldGain = Math.min(250000, 12000 + Math.round(dealt * 0.08));
      const hammerGain = dealt >= 400000 ? 4 : dealt >= 120000 ? 3 : 2;
      state.gold += goldGain;
      state.hammers = (state.hammers || 0) + hammerGain;
      addPlayerExp(80);
      const mvpCard = state.squad[0] ? getCard(state.squad[0]) : null;
      SFX.win(mvpCard ? mvpCard.heroId : null);
      customTitle = '🐉 TỔNG KẾT SĂN ĐẠI BOSS!';
      summaryHTML = `
        <div style="font-size:12.5px;line-height:1.7;margin-bottom:10px">
          💥 Sát thương trận này: <b style="color:#fde047">${fmtNum(dealt)}</b><br>
          🔥 Tích lũy lên ${boss.name}: <b style="color:#4ade80">${fmtNum(state.worldBoss.dmg[boss.id])}</b><br>
          🪙 Chiến lợi phẩm: <b style="color:#fde047">+${fmtNum(goldGain)} Vàng</b> &nbsp;•&nbsp; 🔨 <b style="color:#fde047">+${hammerGain} Búa Rèn</b>
        </div>
      `;
    } else if (isWin) {
      const mvpCard = state.squad[0] ? getCard(state.squad[0]) : null;
      SFX.win(mvpCard ? mvpCard.heroId : null);
      // Cộng số trận thắng cho các thẻ trong đội
      state.squad.forEach(id => { const c = id && getCard(id); if (c) c.wins = (c.wins || 0) + 1; });
      state.stats.wins++;
      if (b.mode === 'pvp') state.stats.pvpWins++;

      if (b.mode === 'pve') {
        const { chapIdx, stageIdx, stageData, chapData } = b.meta;
        const gIdx = chapIdx * 4 + stageIdx;
        if (gIdx > state.clearedStage) state.clearedStage = gIdx;
        state.quests.hunt++;

        state.gold += stageData.gold;
        addPlayerExp(stageData.exp);

        // Rơi Đá Lõi Tiến Hóa của Khu Vực
        const matGain = stageData.boss ? 2 : 1;
        state.mats[chapData.matDrop] = (state.mats[chapData.matDrop] || 0) + matGain;

        // Rơi Thẻ Bot nguyên liệu (hoặc Tướng Boss!)
        const fodders = D.HEROES.filter(h => h.fodder);
        let dropHeroId = fodders[Math.floor(Math.random() * fodders.length)].id;
        let dropRar = null;
        if (stageData.heroDrop && Math.random() < 0.45) {
          dropHeroId = stageData.heroDrop;
        }
        const droppedCard = makeCard(dropHeroId, 1, dropRar);
        state.cards.push(droppedCard);

        // 100% rơi 1–2 Mảnh Trang Bị Nhỏ Sơ Cấp (và ải Boss có thêm cơ hội rơi trang bị Lục/Lam!)
        const fragPool = D.EQUIPS.filter(e => e.isFragment);
        const droppedFrag = fragPool[Math.floor(Math.random() * fragPool.length)];
        state.equipBag.push(droppedFrag.id);
        let droppedEq = droppedFrag;
        let droppedBonusFrag = null;
        if (stageData.boss) {
          droppedBonusFrag = fragPool[Math.floor(Math.random() * fragPool.length)];
          state.equipBag.push(droppedBonusFrag.id);
        }

        summaryHTML = `
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px">
            🪙 +<b>${fmtNum(stageData.gold)} Vàng</b> &nbsp;•&nbsp; ⭐ +<b>${stageData.exp} EXP</b>
          </div>
          <div style="display:flex;justify-content:center;gap:10px;align-items:center;margin-bottom:10px">
            <div style="width:62px">${ART.renderCardHTML(droppedCard, { showName: true })}</div>
            <div style="width:48px;text-align:center">
              ${ART.matSVG(chapData.matDrop)}
              <div style="font-size:9.5px;color:#4ade80;font-weight:800">x${matGain} Lõi</div>
            </div>
            ${droppedEq ? `<div style="width:48px;text-align:center">${ART.equipSVG(droppedEq)}<div style="font-size:9px;color:#fde047">${stageData.boss ? 'x2 Mảnh!' : '+1 Mảnh!'}</div></div>` : ''}
          </div>
        `;
      } else if (b.mode === 'tower') {
        const spec = b.meta;
        state.gold += spec.gold;
        state.gems += spec.gems;
        state.hammers = (state.hammers || 0) + spec.hammers;
        addPlayerExp(45 + spec.floor * 3);
        if (spec.isBoss) {
          const matIdx = Math.min(4, Math.floor(spec.floor / 20));
          state.mats[matIdx] = (state.mats[matIdx] || 0) + 2;
          if (spec.equipDrop) state.equipBag.push(spec.equipDrop.id);
        }
        state.stats.towerBest = Math.max(state.stats.towerBest || 0, spec.floor);
        if (state.towerFloor <= spec.floor && spec.floor < 100) {
          state.towerFloor = spec.floor + 1;
          nextTowerFloor = state.towerFloor;
        }
        customTitle = `🗼 VƯỢT THÁP TẦNG ${spec.floor}!`;
        summaryHTML = `
          <div style="font-size:12.5px;line-height:1.7;margin-bottom:10px">
            🪙 +<b style="color:#fde047">${fmtNum(spec.gold)} Vàng</b> &nbsp;•&nbsp; 💎 +<b style="color:#fda4af">${spec.gems} Ngọc</b><br>
            🔨 +<b style="color:#fde047">${spec.hammers} Búa Rèn</b> &nbsp;•&nbsp; ⏳ <b>Tăng sản lượng Rương AFK!</b>
            ${spec.equipDrop ? `<br>🌟 Thưởng Tầng Boss: <b style="color:#4ade80">${spec.equipDrop.name}</b>` : ''}
          </div>
        `;
      } else if (b.mode === 'dungeon') {
        const { elem, L } = b.meta;
        state.dungeon.tries = Math.max(0, state.dungeon.tries - 1);
        state.dungeon.best[elem] = Math.max(state.dungeon.best[elem] || 0, L);
        state.stats.dungeon++;
        const got = grantReward(dungeonReward(L));
        addPlayerExp(30 + L * 10);
        customTitle = `🏯 PHÁ HẦM ${ELEM_INFO[elem].name.toUpperCase()} CẤP ${L}!`;
        summaryHTML = `
          <div style="font-size:12.5px;line-height:1.7;margin-bottom:10px">
            ${got.join('<br>')}
            ${L < DUNGEON_LEVELS.length && state.dungeon.best[elem] === L ? `<br>🔓 Đã mở <b style="color:#4ade80">Cấp ${L + 1}: ${DUNGEON_LEVELS[L].name}</b>` : ''}
            <br><span style="color:#94a3b8;font-size:11px">Lượt còn hôm nay: ${state.dungeon.tries}/${DUNGEON_TRIES}</span>
          </div>
        `;
      } else if (b.mode === 'cup') {
        const { opp, rIdx, roundGold, roundGems, roundHammers } = b.meta;
        state.gold += roundGold;
        state.gems += roundGems;
        state.hammers = (state.hammers || 0) + roundHammers;
        addPlayerExp(70);
        if (rIdx >= 3) {
          state.cup.titles = (state.cup.titles || 0) + 1;
          state.trophies += 80;
          state.cup.round = 0;
          state.cup.pool = null;
          customTitle = '👑 ĐĂNG QUANG CÚP CHIẾN THẦN!';
          summaryHTML = `
            <div style="font-size:12.5px;line-height:1.7;margin-bottom:10px">
              🏆 Bạn đã đánh bại <b>${opp.name}</b> ở Trận Chung Kết!<br>
              👑 Tổng số Cúp Vô Địch: <b style="color:#fde047">${state.cup.titles} Cúp</b> (+80 Điểm Xếp Hạng)<br>
              🪙 +<b style="color:#fde047">${fmtNum(roundGold)} Vàng</b> • 💎 +<b style="color:#fda4af">${roundGems} Ngọc</b> • 🔨 +<b>${roundHammers} Búa</b>
            </div>
          `;
        } else {
          state.cup.round = rIdx + 1;
          summaryHTML = `
            <div style="font-size:12.5px;line-height:1.7;margin-bottom:10px">
              ⚔️ Đã loại <b>${opp.name}</b>, tiến thẳng vào vòng tiếp theo!<br>
              🪙 +<b style="color:#fde047">${fmtNum(roundGold)} Vàng</b> • 💎 +<b style="color:#fda4af">${roundGems} Ngọc</b> • 🔨 +<b>${roundHammers} Búa</b>
            </div>
          `;
        }
      } else {
        // Thắng PvP "QUẤT ĐÊ"
        const en = b.meta;
        state.gold += en.goldReward;
        state.trophies += en.trophyReward;
        const gemWin = ui.pvpBonusReward ? 20 : 8;
        state.gems += gemWin;
        addPlayerExp(40);
        ui.pvpBonusReward = false;
        ui.pvpEnemy = null;

        summaryHTML = `
          <div style="font-size:12.5px;line-height:1.7;margin-bottom:10px">
            🏆 Cúp Danh Vọng: <b style="color:#fde047">+${en.trophyReward}</b> (Tổng: ${fmtNum(state.trophies)})<br>
            🪙 Chiến lợi phẩm: <b style="color:#fde047">+${fmtNum(en.goldReward)} Vàng</b><br>
            💎 Thưởng Đấu Trường: <b style="color:#fda4af">+${gemWin} Ngọc Đỏ</b>
          </div>
        `;
      }
    } else {
      SFX.lose();
      if (b.mode === 'pvp') {
        state.trophies = Math.max(0, state.trophies - 6);
        ui.pvpBonusReward = false;
        ui.pvpEnemy = null;
      }
      summaryHTML = `
        <div style="font-size:11.5px;color:#cbd5e1;margin-bottom:12px">
          💡 Hãy vào <b>RÈN ĐỒ +15</b>, <b>CƯỜNG HÓA</b> tăng cấp thẻ, kích hoạt thêm <b>KÍCH HỆ</b> hoặc dùng <b>PHÉP BỔ TRỢ</b> đúng nhịp để phục thù nhé!
        </div>
      `;
    }

    saveGame();
    const showWinColor = isWin || b.mode === 'worldboss';
    // Khung kết quả: dải băng, sao đánh giá, MVP, phần thưởng
    const allyList = b.allies.filter(Boolean);
    const aliveRatio = allyList.length ? allyList.filter(u => u.hp > 0).length / allyList.length : 0;
    const resStars = !showWinColor ? 0 : b.mode === 'worldboss' ? 3 : aliveRatio >= 0.8 ? 3 : aliveRatio >= 0.5 ? 2 : 1;
    const mvp = allyList.slice().sort((x, y) => (y.dealt || 0) - (x.dealt || 0))[0];
    const ribbon = b.mode === 'worldboss' ? 'TỔNG KẾT' : isWin ? 'CHIẾN THẮNG' : 'THẤT BẠI';
    openModal(`
      <div class="res-wrap ${showWinColor ? 'win' : 'lose'}">
        <div class="res-rays"></div>
        <div class="res-ribbon"><span>${ribbon}</span></div>
        <div class="res-stars">${[1, 2, 3].map(i => `<i class="${i <= resStars ? 'on' : ''}" style="animation-delay:${0.25 + i * 0.18}s">★</i>`).join('')}</div>
        <div class="res-sub">${customTitle}</div>
        ${mvp ? `<div class="res-mvp">
          <div class="res-mvp-img"><img src="heroes_cut/${mvp.hero.id}.webp?v=36" onerror="this.onerror=null;this.src='heroes/${mvp.hero.id}.webp?v=36'" alt=""></div>
          <div class="res-mvp-txt"><span class="res-mvp-tag">MVP</span><b>${mvp.hero.name}</b><small>⚔ Gây ${fmtNum(mvp.dealt || 0)} sát thương</small></div>
        </div>` : ''}
        <div class="res-rewards"><div class="res-rw-head">${showWinColor ? 'PHẦN THƯỞNG' : 'LỜI KHUYÊN'}</div>${summaryHTML}</div>
        <div class="res-btns">
          <button class="primary-btn ${nextTowerFloor ? '' : 'gold-btn'}" id="btn-battle-done">Tiếp tục</button>
          ${nextTowerFloor ? `<button class="primary-btn gold-btn" id="btn-next-tower">⚔️ Leo Tầng ${nextTowerFloor}</button>` : ''}
        </div>
      </div>
    `);
    document.getElementById('btn-battle-done').onclick = () => {
      closeModal();
      ui.battle = null;
      renderScreen();
    };
    const nxtBtn = document.getElementById('btn-next-tower');
    if (nxtBtn) {
      nxtBtn.onclick = () => {
        closeModal();
        ui.battle = null;
        startTowerBattle(nextTowerFloor);
      };
    }
  }

  // ================= 10. HỘI QUÁN GỘP CHUNG: CỬA HÀNG • BẢNG TOP • BẠN BÈ (TRỰC QUAN) =================
  function renderPlaza(root) {
    const tab = ui.plazaTab || 'shop';
    const today = new Date().toISOString().slice(0, 10);
    const gifted = state.friendGiftedDay === today;

    const myEntry = {
      name: state.name + ' (Bạn)',
      trophies: state.trophies,
      lv: state.lv,
      power: calcSquadPower(),
      isMe: true
    };
    const allRanks = D.ARENA_LADDER.concat([myEntry]).sort((a, b) => b.trophies - a.trophies);
    const myRank = allRanks.findIndex(x => x.isMe) + 1;

    const navBarHTML = `
      <div class="plaza-seg-bar">
        <button class="plaza-seg-btn ${tab === 'shop' ? 'active' : ''}" data-plaza-tab="shop">
          <img src="ui/nav_shop.webp?v=40" alt="">
          <span>CỬA HÀNG</span>
        </button>
        <button class="plaza-seg-btn ${tab === 'top' ? 'active' : ''}" data-plaza-tab="top">
          <img src="ui/nav_top.webp?v=40" alt="">
          <span>TOP #${myRank}</span>
        </button>
        <button class="plaza-seg-btn ${tab === 'friends' ? 'active' : ''}" data-plaza-tab="friends">
          ${!gifted ? '<span class="upd-dot" style="top:2px;right:3px"></span>' : ''}
          <img src="ui/nav_friends.webp?v=40" alt="">
          <span>BẠN BÈ</span>
        </button>
      </div>
    `;

    let bodyHTML = '';

    if (tab === 'shop') {
      const filter = ui.shopEqFilter === 'all' ? 'frags' : (ui.shopEqFilter || 'frags');
      const bagCounts = getEquipBagCounts();
      const equips = D.EQUIPS.filter(e => {
        if (filter === 'frags') return !!e.isFragment;
        if (filter === 'mid')   return !e.isFragment && e.rarity <= 3;
        if (filter === 'high')  return !e.isFragment && e.rarity >= 4;
        return !!e.isFragment;
      }).sort((a, b) => a.rarity - b.rarity || a.price - b.price);

      const shortStat = (eq) => {
        const s = [];
        if (eq.ad)  s.push(`+${eq.ad} Công VL`);
        if (eq.ap)  s.push(`+${eq.ap} Phép`);
        if (eq.hp)  s.push(`+${eq.hp} Máu`);
        if (eq.arm) s.push(`+${eq.arm} Giáp`);
        if (eq.mr)  s.push(`+${eq.mr} KP`);
        return s.slice(0, 3).join(' • ');
      };

      bodyHTML = `
        <!-- THANH TÀI NGUYÊN PHỤ & THƯ VIỆN TƯỚNG -->
        <div style="display:flex;justify-content:space-between;align-items:center;background:#0a0e16;border:1px solid #263246;border-radius:8px;padding:6px 9px;margin-bottom:8px;font-size:10.5px">
          <span>🤝 Tình Bạn: <b style="color:#4ade80">${fmtNum(state.friendPts)}</b> ${!gifted ? `<button class="mini-act-btn" id="plaza-jump-gift" style="padding:1px 6px;font-size:9.5px;margin-left:4px">+250 Miễn phí</button>` : ''}</span>
          <button class="mini-act-btn" id="shop-open-codex">📖 Thư viện ${D.HEROES.length} Tướng</button>
        </div>

        <!-- PHÂN KHU 1: ĐÀI CHIÊU MỘ CHIẾN BINH -->
        <div class="plaza-sec-lbl" style="margin-top:0">
          <span>✨ ĐÀI CHIÊU MỘ CHIẾN BINH</span>
          <span style="font-size:9.8px;color:#94a3b8;font-weight:700">60 Tướng Chibi 3D</span>
        </div>

        <div class="plaza-hero-gacha">
          <img class="gacha-art" src="heroes_cut/${(D.HEROES.filter(h => !h.fodder).slice(-1)[0] || D.HEROES[0]).id}.webp?v=36" alt="" onerror="this.remove()">
          <div style="flex:1;min-width:0;position:relative;z-index:1">
            <div style="font-size:10px;font-weight:900;color:#facc15;letter-spacing:0.4px">GÓI ĐỀ XUẤT • BẢO HIỂM TÍM / CAM / ĐỎ</div>
            <div style="font-size:13px;font-weight:900;color:#fff7d6;margin:1px 0">👑 Đại Triệu Hồi Lõi Rồng x5</div>
            <div style="font-size:10px;color:#cbd5e1">Chắc chắn ra ít nhất 1 Siêu Tướng 5★–7★!</div>
          </div>
          <button class="primary-btn gold-btn" id="gacha-gem5" style="width:auto;padding:10px 16px;font-size:14px;flex-shrink:0;position:relative;z-index:1">💎 800</button>
        </div>

        <div class="plaza-grid2">
          <div class="plaza-box-card tone-green">
            <div>
              <div style="font-weight:900;font-size:11.5px;color:#4ade80">🤝 Quay Tình Bạn x1</div>
              <div style="font-size:9.8px;color:#cbd5e1;margin-top:2px">Thẻ 2★–4★ dùng làm phôi Cường Hóa</div>
            </div>
            <button class="mini-act-btn" id="gacha-friend" style="justify-content:center;width:100%">Quay (100 🤝)</button>
          </div>
          <div class="plaza-box-card tone-blue">
            <div>
              <div style="font-weight:900;font-size:11.5px;color:#38bdf8">💎 Triệu Hồi Đơn x1</div>
              <div style="font-size:9.8px;color:#cbd5e1;margin-top:2px">Thử vận may mở Siêu Tướng 4★–7★</div>
            </div>
            <button class="mini-act-btn" id="gacha-gem1" style="justify-content:center;width:100%">Quay (💎 180)</button>
          </div>
        </div>

        <!-- PHÂN KHU 2: TRẠM TIẾP TẾ NHANH -->
        <div class="plaza-sec-lbl">
          <span>⚡ TIẾP TẾ NĂNG LƯỢNG &amp; BÚA RÈN</span>
          <span style="font-size:9.8px;color:#fde047;font-weight:800">🔨 Đang có: ${state.hammers} Búa</span>
        </div>
        <div class="plaza-grid2">
          <div class="plaza-box-card">
            <div>
              <div style="font-weight:900;font-size:11.5px;color:#fde047">⚡ Sạc Nhanh 120W</div>
              <div style="font-size:9.8px;color:#cbd5e1;margin-top:2px">+120 Sét Vàng &amp; +300 Sét Cam</div>
            </div>
            <button class="mini-act-btn" id="buy-energy" style="justify-content:center;width:100%">Mua (💎 50)</button>
          </div>
          <div class="plaza-box-card">
            <div>
              <div style="font-weight:900;font-size:11.5px;color:#fb923c">🔨 Túi 5 Búa Rèn</div>
              <div style="font-size:9.8px;color:#cbd5e1;margin-top:2px">Đập trang bị MOBA lên +15</div>
            </div>
            <button class="mini-act-btn" id="shop-buy-hammers" style="justify-content:center;width:100%">Mua (💎 60)</button>
          </div>
        </div>

        <!-- PHÂN KHU 3: TIỆM MẢNH TRANG BỊ NHỎ & XƯỞNG GHÉP ĐỒ MOBA -->
        <div class="plaza-sec-lbl">
          <span>🧩 TIỆM MẢNH NHỎ &amp; GHÉP ĐỒ</span>
          <div style="display:flex;gap:4px">
            <button class="mini-act-btn" data-eq-filter="frags" style="padding:2px 7px;font-size:9.5px;${filter==='frags'?'background:var(--gold);color:#000':''}">Mảnh nhỏ</button>
            <button class="mini-act-btn" data-eq-filter="mid" style="padding:2px 7px;font-size:9.5px;${filter==='mid'?'background:var(--gold);color:#000':''}">Ghép 3★–5★</button>
            <button class="mini-act-btn" data-eq-filter="high" style="padding:2px 7px;font-size:9.5px;${filter==='high'?'background:var(--gold);color:#000':''}">Ghép 6★–7★</button>
          </div>
        </div>

        <div class="plaza-grid2">
          ${equips.map(eq => `
            <div class="plaza-eq-card" style="border-color:${D.RARITIES[eq.rarity].color}55">
              <div style="display:flex;gap:7px;align-items:center">
                <div style="width:42px;height:42px;flex-shrink:0">${ART.equipSVG(eq)}</div>
                <div style="min-width:0;flex:1">
                  <div style="font-weight:900;font-size:10.8px;color:${D.RARITIES[eq.rarity].color};line-height:1.25">${eq.name}</div>
                  <div style="font-size:9.2px;color:#4ade80;margin-top:2px">${shortStat(eq)}</div>
                  <div style="font-size:8.8px;color:#fde68a;margin-top:1px">Đang có: x${bagCounts[eq.id] || 0}</div>
                </div>
              </div>
              ${eq.passive ? `<div style="font-size:8.8px;color:#94a3b8;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${eq.passive}</div>` : ''}
              ${eq.isFragment
                ? `<button class="mini-act-btn" data-buy-eq="${eq.id}" style="justify-content:center;width:100%">🪙 Mua mảnh (${fmtNum(eq.price)})</button>`
                : `<button class="mini-act-btn" data-shop-craft-eq="${eq.id}" style="justify-content:center;width:100%;background:rgba(212,176,106,0.18);border-color:#d4b06a;color:#fef08a">⚒️ Vào Ghép Đồ &raquo;</button>`}
            </div>
          `).join('')}
        </div>
      `;
    } else if (tab === 'top') {
      const p1 = allRanks[0], p2 = allRanks[1], p3 = allRanks[2];
      const rest = allRanks.slice(3);

      bodyHTML = `
        <!-- THANH HẠNG CỦA BẠN NỔI BẬT TRÊN ĐẦU -->
        <div class="list-card-row" style="border-color:var(--gold);background:linear-gradient(90deg,#241b0c,#131926);margin-bottom:9px">
          <div>
            <div style="font-size:10px;font-weight:900;color:var(--gold-bright)">THỨ HẠNG HIỆN TẠI CỦA BẠN</div>
            <div style="font-size:13.5px;font-weight:900;color:#fff">Hạng #${myRank} • <span style="color:#fde047">🏆 ${fmtNum(state.trophies)} Cúp</span></div>
            <div style="font-size:10px;color:#cbd5e1">👊 Đội hình: ${fmtNum(myEntry.power)} Lực chiến</div>
          </div>
          <button class="primary-btn gold-btn" id="top-go-pvp" style="width:auto;padding:7px 11px;font-size:11px">⚔️ Leo Top PvP</button>
        </div>

        <!-- BỤC VINH DANH TOP 3 HUYỀN THOẠI -->
        <div class="plaza-podium">
          ${[
            { p: p2, r: 2, cls: 'r2', badge: '🥈 HẠNG 2', col: '#e2e8f0' },
            { p: p1, r: 1, cls: 'r1', badge: '👑 QUÁN QUÂN', col: '#fde047' },
            { p: p3, r: 3, cls: 'r3', badge: '🥉 HẠNG 3', col: '#fb923c' }
          ].map(({ p, cls, badge, col }) => p ? `
            <div class="podium-col ${cls}" style="${p.isMe ? 'outline:2px solid #4ade80' : ''}">
              <div style="font-size:9.2px;font-weight:900;color:${col}">${badge}</div>
              <div style="font-size:11px;font-weight:900;color:#fff;margin:3px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
              <div style="font-size:9.2px;color:#94a3b8">LV.${p.lv} • 👊 ${fmtNum(p.power)}</div>
              <div style="font-size:11px;font-weight:900;color:#fde047;margin-top:3px">🏆 ${fmtNum(p.trophies)}</div>
            </div>
          ` : '').join('')}
        </div>

        <!-- BẢNG XẾP HẠNG TỪ #4 TRỞ ĐI -->
        ${rest.map((p, i) => {
          const rankNum = i + 4;
          return `
            <div class="list-card-row" style="${p.isMe ? 'border-color:var(--gold);background:#1f1a10' : ''}">
              <div style="width:30px;font-weight:900;font-size:12.5px;color:${p.isMe ? '#fde047' : '#94a3b8'}">#${rankNum}</div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:800;font-size:12px;color:${p.isMe ? 'var(--gold-bright)' : 'var(--ivory)'}">${p.name} <span style="font-size:10px;color:#94a3b8">LV.${p.lv}</span></div>
                <div style="font-size:10px;color:#cbd5e1">👊 Lực chiến: ${fmtNum(p.power)}</div>
              </div>
              <div style="font-weight:800;font-size:12px;color:#fde047">🏆 ${fmtNum(p.trophies)}</div>
            </div>
          `;
        }).join('')}
      `;
    } else {
      // TAB BẠN BÈ: QUÀ TÌNH BẠN + CHỌN TRỢ CHIẾN Ô THỨ 6 TRỰC TIẾP!
      bodyHTML = `
        <div class="list-card-row" style="border-color:#4ade80;background:linear-gradient(90deg,#0f2419,#111827);margin-bottom:8px">
          <div style="flex:1">
            <div style="font-size:11.5px;font-weight:900;color:#4ade80">🤝 Điểm Tình Bạn: ${fmtNum(state.friendPts)}</div>
            <div style="font-size:10px;color:#cbd5e1">Nhận tim mỗi ngày để quay thẻ ở Cửa Hàng &amp; chọn Chiến Hữu trợ chiến Ô thứ 6!</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0">
            <button class="mini-act-btn" id="btn-gift-all" ${gifted ? 'disabled style="opacity:0.48"' : 'style="background:var(--gold);color:#000"'}>
              ${gifted ? '✓ Đã nhận +250' : '💝 Nhận +250 🤝'}
            </button>
            <button class="mini-act-btn" id="fr-go-summon" style="justify-content:center;font-size:9.5px">Quay thẻ &raquo;</button>
          </div>
        </div>

        <div class="plaza-sec-lbl" style="margin-top:2px">
          <span>🛡️ CHỌN ĐỘI TRƯỞNG TRỢ CHIẾN Ô THỨ 6</span>
          <span style="font-size:9.5px;color:#93c5fd">Đi Săn &amp; Săn Boss</span>
        </div>

        ${D.FRIENDS.map(f => {
          const fh = getHero(f.heroId);
          const isSel = (ui.selectedFriendId || 'f1') === f.id;
          return `
            <div class="list-card-row" style="border-color:${isSel ? '#facc15' : '#242e40'};background:${isSel ? '#1c170d' : '#10151f'}">
              <div style="width:54px;flex-shrink:0">${ART.renderCardHTML({ heroId: f.heroId, rarity: f.rarity, lv: f.heroLv })}</div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:900;font-size:12px;color:var(--gold-bright)">${f.name} <span style="font-size:10px;color:#94a3b8">LV.${f.lv}</span></div>
                <div style="font-size:10.5px;font-weight:800;color:${D.RARITIES[f.rarity].color}">${fh.name} (${D.RARITIES[f.rarity].stars}★ LV.${f.heroLv})</div>
                <div style="font-size:9.5px;color:#94a3b8;margin-top:2px">"${f.quote}"</div>
              </div>
              <button class="mini-act-btn" data-pick-friend="${f.id}" style="flex-shrink:0;${isSel ? 'background:#166534;color:#bbf7d0;border-color:#4ade80' : ''}">
                ${isSel ? '✓ Trợ chiến' : 'Chọn'}
              </button>
            </div>
          `;
        }).join('')}
      `;
    }

    root.innerHTML = navBarHTML + bodyHTML;

    root.querySelectorAll('[data-plaza-tab]').forEach(btn => {
      btn.onclick = () => {
        ui.plazaTab = btn.dataset.plazaTab;
        renderScreen();
      };
    });

    if (tab === 'shop') {
      function showSummonResult(cards) {
        openModal(`
          <div style="text-align:center">
            <div style="font-size:15px;font-weight:900;color:var(--gold-bright);margin-bottom:10px">✨ KẾT QUẢ TRIỆU HỒI ✨</div>
            <div class="card-roster-grid" style="grid-template-columns:repeat(${Math.min(3, cards.length)},1fr);margin-bottom:12px">
              ${cards.map(c => ART.renderCardHTML(c, { showName: true })).join('')}
            </div>
            <button class="primary-btn gold-btn" id="m-sum-ok">Thu nhận vào Túi</button>
          </div>
        `);
        document.getElementById('m-sum-ok').onclick = () => { closeModal(); renderScreen(); };
      }

      function rollPremiumCard(guaranteedHigh = false) {
        const elites = D.HEROES.filter(h => !h.fodder);
        const r = Math.random();
        const minRar = guaranteedHigh ? 3 : (r < 0.07 ? 5 : r < 0.22 ? 4 : r < 0.55 ? 3 : 2);
        const pool = elites.filter(h => h.baseRarity <= minRar);
        const pick = pool[Math.floor(Math.random() * pool.length)] || elites[0];
        return makeCard(pick.id, 1, Math.max(pick.baseRarity, minRar));
      }

      const jmpGift = document.getElementById('plaza-jump-gift');
      if (jmpGift) jmpGift.onclick = () => { ui.plazaTab = 'friends'; renderScreen(); };

      const scBtn = document.getElementById('shop-open-codex');
      if (scBtn) scBtn.onclick = () => { ui.bagTab = 'codex'; navigate('bag'); };

      document.getElementById('gacha-friend').onclick = () => {
        if (state.friendPts < 100) { toast('⚠️ Chưa đủ 100 Điểm Tình Bạn! Hãy chuyển sang tab BẠN BÈ nhận +250!'); return; }
        state.friendPts -= 100;
        const pool = D.HEROES.filter(h => h.baseRarity <= 2);
        const h = pool[Math.floor(Math.random() * pool.length)];
        const c = makeCard(h.id, 1, h.baseRarity);
        state.cards.push(c);
        saveGame();
        showSummonResult([c]);
      };

      document.getElementById('gacha-gem1').onclick = () => {
        if (state.gems < 180) { toast('⚠️ Không đủ 180 Ngọc Đỏ! Hãy nhận miễn phí ở mục Quà & Code!'); return; }
        state.gems -= 180;
        const c = rollPremiumCard(false);
        state.cards.push(c);
        saveGame();
        showSummonResult([c]);
      };

      document.getElementById('gacha-gem5').onclick = () => {
        if (state.gems < 800) { toast('⚠️ Không đủ 800 Ngọc Đỏ! Kiếm thêm ở Nhiệm Vụ & Thành Tựu!'); return; }
        state.gems -= 800;
        const list = [rollPremiumCard(true), rollPremiumCard(false), rollPremiumCard(false), rollPremiumCard(false), rollPremiumCard(false)];
        list.forEach(c => state.cards.push(c));
        saveGame();
        showSummonResult(list);
      };

      document.getElementById('buy-energy').onclick = () => {
        if (state.gems < rCost) { toast(`⚠️ Không đủ ${rCost} Ngọc Đỏ!`); return; }
        state.gems -= rCost;
        state.refill.n++;
        state.pveEn += 120;
        state.pvpEn += 300;
        saveGame();
        toast('⚡ Đã sạc đầy +120 Sét Vàng & +300 Sét Cam!');
        renderScreen();
      };

      document.getElementById('shop-buy-hammers').onclick = () => {
        if (state.gems < 60) { toast('⚠️ Cần 60 Ngọc Đỏ để mua Túi 5 Búa Rèn!'); return; }
        state.gems -= 60;
        state.hammers = (state.hammers || 0) + 5;
        saveGame();
        toast('🔨 Đã mua +5 Búa Rèn Thần Khí!');
        renderScreen();
      };

      root.querySelectorAll('[data-eq-filter]').forEach(btn => {
        btn.onclick = () => {
          ui.shopEqFilter = btn.dataset.eqFilter;
          renderScreen();
        };
      });

      root.querySelectorAll('[data-buy-eq]').forEach(btn => {
        btn.onclick = () => {
          const eq = getEquip(btn.dataset.buyEq);
          if (!eq) return;
          if (state.gold < eq.price) { toast('⚠️ Chưa đủ Vàng!'); return; }
          state.gold -= eq.price;
          state.equipBag.push(eq.id);
          saveGame();
          toast(`🧩 Đã mua mảnh ${eq.name} vào Túi Đồ!`);
          renderScreen();
        };
      });

      root.querySelectorAll('[data-shop-craft-eq]').forEach(btn => {
        btn.onclick = () => {
          ui.forgeTab = 'craft';
          ui.craftTargetId = btn.dataset.shopCraftEq;
          ui.craftParentStack = [];
          navigate('forge');
        };
      });
    } else if (tab === 'top') {
      const goPvp = document.getElementById('top-go-pvp');
      if (goPvp) goPvp.onclick = () => navigate('pvp');
    } else {
      const giftBtn = document.getElementById('btn-gift-all');
      if (giftBtn) {
        giftBtn.onclick = () => {
          state.friendGiftedDay = today;
          state.friendPts += 250;
          saveGame();
          toast('💝 Đã nhận +250 Điểm Tình Bạn!');
          renderScreen();
        };
      }
      const goSum = document.getElementById('fr-go-summon');
      if (goSum) goSum.onclick = () => { ui.plazaTab = 'shop'; renderScreen(); };

      root.querySelectorAll('[data-pick-friend]').forEach(btn => {
        btn.onclick = () => {
          ui.selectedFriendId = btn.dataset.pickFriend;
          const f = D.FRIENDS.find(x => x.id === ui.selectedFriendId);
          toast(`🤝 Đã chọn ${f ? f.name : 'Chiến Hữu'} trợ chiến Ô thứ 6!`);
          renderScreen();
        };
      });
    }
  }

  // ================= MỤC CÀI ĐẶT GÓC TRÊN (TÀI KHOẢN ĐA GAME • ĐẶT TÊN • ÂM THANH • GIFTCODE • CẬP NHẬT) =================
  const GOOGLE_BTN_SVG = '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"/><path fill="#4285F4" d="M21.1 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.4-1.3 2.7-2.7 3.5l3.1 2.4c1.9-1.8 3.2-4.6 3.2-8.2z"/><path fill="#FBBC05" d="M6 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L2.8 7.2C2 8.7 1.6 10.3 1.6 12s.4 3.3 1.2 4.8L6 14.3z"/><path fill="#34A853" d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3.1-2.4c-.9.6-2 .9-3.3.9-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.6 3.2 4.9 5.5 8.8 5.5z"/></svg>';

  function escHtml(s) {
    return String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function openSettingsModal(authMode = 'login') {
    const zc = window.ZeldaCloud;
    const logged = !!(zc && zc.isLoggedIn());
    const auth = logged ? zc.getAuth() : null;
    const isReg = authMode === 'register';
    const soundOn = SFX.isOn();
    const allCodes = getAllAvailableGiftcodes();
    const verTxt = window.UPDATER ? window.UPDATER.getVersionText() : 'v1.0.0';
    const hasNewUpd = !!(window.UPDATER && window.UPDATER.hasUpdate && window.UPDATER.hasUpdate());
    const linked = logged ? zc.getLinkedGames() : { hasNgulong: false, hasZombie: false };

    const accountBlockHTML = logged ? `
      <div class="zc-acc-box">
        <div class="zc-avatar">
          ${auth.picture ? `<img src="${escHtml(auth.picture)}" referrerpolicy="no-referrer" alt="">` : escHtml((auth.displayName || auth.username || 'Z').slice(0, 1).toUpperCase())}
        </div>
        <div style="min-width:0;flex:1">
          <div style="font-size:12.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(auth.displayName)}</div>
          <div style="font-size:10px;color:#93c5fd">@${escHtml(auth.username)} • ID: <b>${escHtml(auth.gameId || zc.deriveGameId(auth.username))}</b></div>
          <div style="font-size:9.8px;color:${auth.localVault ? '#fbbf24' : '#86efac'};margin-top:1px">
            ${auth.localVault ? '⚡ Lưu trên máy (tự lên mây khi có mạng)' : '🟢 Đã đồng bộ ZELDA CLOUD • ' + zc.timeAgo(auth.lastSync)}
          </div>
        </div>
      </div>

      <div class="zc-eco-tags">
        <span class="zc-eco-chip on">✓ Zelda Arena (LV.${state.lv})</span>
        <span class="zc-eco-chip ${linked.hasNgulong ? 'on' : ''}">${linked.hasNgulong ? `✓ Ngư Long (${linked.ngulongFish || ''} cá)` : '• Ngư Long Truyền Kỳ'}</span>
        <span class="zc-eco-chip ${linked.hasZombie ? 'on' : ''}">${linked.hasZombie ? `✓ Zombie Phone (Khu ${linked.zombieZone || 1})` : '• Zombie Phone Smash'}</span>
      </div>

      <div style="display:grid;grid-template-columns:1.25fr 0.75fr;gap:6px">
        <button class="mini-act-btn" id="set-btn-sync" style="justify-content:center;padding:7px 8px;background:var(--gold);color:#000">☁ Sao lưu lên Mây ngay</button>
        <button class="mini-act-btn" id="set-btn-logout" style="justify-content:center;padding:7px 8px;border-color:#ef4444;color:#fca5a5;background:#220d11">Đăng xuất</button>
      </div>
    ` : `
      <div style="font-size:10.5px;color:#cbd5e1;line-height:1.42;margin-bottom:7px">
        Đăng nhập chung tài khoản với <b>Ngư Long Truyền Kỳ</b>, <b>Zombie Phone Smash</b> &amp; <b>zeldaphone.store</b> để đồng bộ đám mây và đặt tên chiến binh:
      </div>
      <div class="set-seg-tabs">
        <button class="set-seg-tab ${!isReg ? 'active' : ''}" id="set-tab-login">🔑 Đăng nhập</button>
        <button class="set-seg-tab ${isReg ? 'active' : ''}" id="set-tab-reg">✨ Đăng ký &amp; Đặt tên</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <input id="set-auth-user" class="zc-input" maxlength="20" autocapitalize="none" spellcheck="false" placeholder="Tên tài khoản (3–20 ký tự a-z, 0-9, _)">
        ${isReg ? `<input id="set-auth-disp" class="zc-input" maxlength="20" value="${state.name !== 'ZeldaMaster' ? escHtml(state.name) : ''}" placeholder="Đặt tên nhân vật hiển thị trong game">` : ''}
        <input id="set-auth-pass" class="zc-input" type="password" maxlength="40" placeholder="Mật khẩu (tối thiểu 4 ký tự)">
        <div id="set-auth-err" style="color:#fb7185;font-size:10.5px;min-height:14px"></div>
        <button class="primary-btn gold-btn" id="set-auth-submit" style="padding:8px 10px;font-size:12px">
          ${isReg ? '✨ Tạo Tài Khoản &amp; Đặt Tên' : '🚀 Đăng Nhập &amp; Đồng Bộ'}
        </button>
        <button class="zc-google-btn" id="set-auth-google">${GOOGLE_BTN_SVG}<span>Đăng nhập bằng Google</span></button>
      </div>
    `;

    openModal(`
      <div class="set-modal-wrap">
        <div class="sec-head" style="margin-bottom:0">
          <span class="sec-title" style="display:flex;align-items:center;gap:6px">${ART.ico('gear', 16)} CÀI ĐẶT &amp; TÀI KHOẢN</span>
          <button class="back-btn" id="set-close-btn">Đóng</button>
        </div>

        <!-- 1. ĐẶT TÊN CHIẾN BINH HIỂN THỊ -->
        <div class="set-card gold-border">
          <div class="set-card-head">
            <span>${ART.ico('user', 14)} HỒ SƠ NHÂN VẬT</span>
            <span style="font-size:9.8px;color:#94a3b8">LV.${state.lv} • 🏆 ${fmtNum(state.trophies)}</span>
          </div>
          <div class="set-prof-row">
            ${avatarHTML(46)}
            <div style="flex:1;min-width:0"><div class="prof-name" style="font-size:13px">${escHtml(state.name)}</div><div class="prof-sub">Đổi tên, ảnh đại diện & khung ảnh</div></div>
            <button class="mini-act-btn" id="set-open-prof" style="flex-shrink:0;padding:0 12px;background:var(--gold);color:#000">Hồ sơ</button>
          </div>
        </div>

        <!-- 2. ĐĂNG NHẬP & ĐỒNG BỘ ĐA GAME ZELDA CLOUD -->
        <div class="set-card">
          <div class="set-card-head">
            <span>${ART.ico('cloud', 15)} TÀI KHOẢN ĐỒNG BỘ ZELDA CLOUD</span>
            <span style="font-size:9.5px;color:${logged ? '#86efac' : '#93c5fd'}">${logged ? 'Đã liên kết' : 'Đa game ZELDA'}</span>
          </div>
          ${accountBlockHTML}
        </div>

        <!-- 3. ÂM THANH & TỐC ĐỘ TRẬN ĐẤU -->
        <div class="set-card">
          <div class="set-card-head" style="margin-bottom:3px">
            <span>${ART.ico(soundOn ? 'sound_on' : 'sound_off', 15)} ÂM THANH &amp; TỐC ĐỘ</span>
          </div>
          <div class="set-toggle-row">
            <div>
              <div style="font-size:11.5px;font-weight:800;color:#e2e8f0">Nhạc nền &amp; Hiệu ứng kỹ năng</div>
              <div style="font-size:9.8px;color:#94a3b8">Bật hoặc tắt toàn bộ âm thanh trong game</div>
            </div>
            <button class="mini-act-btn set-pill-switch ${soundOn ? 'is-on' : 'is-off'}" id="set-toggle-sound">
              ${ART.ico(soundOn ? 'sound_on' : 'sound_off', 13)}
              <span>${soundOn ? 'Đang Bật' : 'Đang Tắt'}</span>
            </button>
          </div>
          <div class="set-toggle-row">
            <div>
              <div style="font-size:11.5px;font-weight:800;color:#e2e8f0">Tốc độ đánh PvP &amp; Đi Ải</div>
              <div style="font-size:9.8px;color:#94a3b8">Tua nhanh hoạt ảnh tung chiêu gấp 2 lần</div>
            </div>
            <button class="mini-act-btn set-pill-switch ${state.battleSpeed === 2 ? 'is-on' : 'is-off'}" id="set-toggle-speed">
              <span>${state.battleSpeed === 2 ? '⏩ x2 Nhanh' : '▶ x1 Thường'}</span>
            </button>
          </div>
        </div>

        <!-- 4. NHẬP MÃ QUÀ GIFTCODE -->
        <div class="set-card">
          <div class="set-card-head">
            <span>${ART.ico('gift', 14)} NHẬP MÃ QUÀ GIFTCODE</span>
            <span style="font-size:9.8px;color:#fde047">Đã nhận ${state.usedCodes.length}/${allCodes.length}</span>
          </div>
          <div style="display:flex;gap:6px;margin-bottom:7px">
            <input id="set-code-inp" class="zc-input" placeholder="Nhập mã Giftcode..." style="text-transform:uppercase">
            <button class="mini-act-btn" id="set-claim-code" style="flex-shrink:0;padding:0 13px;background:var(--gold);color:#000">NHẬN</button>
          </div>
        </div>

        <!-- 5. KIỂM TRA & CẬP NHẬT PHIÊN BẢN MỚI -->
        <div class="set-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <div style="min-width:0;flex:1">
              <div style="font-size:11.5px;font-weight:900;color:var(--gold-bright);display:flex;align-items:center;gap:5px">
                ${ART.ico('download', 14)} <span>CẬP NHẬT TRÒ CHƠI</span>
                ${hasNewUpd ? '<span style="background:#dc2626;color:#fff;font-size:9px;padding:1px 6px;border-radius:99px">BẢN MỚI!</span>' : ''}
              </div>
              <div style="font-size:10px;color:#94a3b8;margin-top:2px">Phiên bản đang chạy: <b style="color:#e2e8f0">${escHtml(verTxt)}</b></div>
            </div>
            <button class="mini-act-btn" id="set-check-upd" style="flex-shrink:0;padding:6px 10px;${hasNewUpd ? 'background:var(--gold);color:#000' : ''}">
              Kiểm tra ngay
            </button>
          </div>
        </div>
      </div>
    `);

    document.getElementById('set-close-btn').onclick = () => { closeModal(); renderScreen(); };

    // 1. Lưu tên nhân vật

    document.getElementById('set-open-prof').onclick = () => { SFX.click(); openProfileModal(); };

    // 2. Sự kiện Đăng nhập / Đăng ký / Google / Sao lưu / Đăng xuất
    if (logged) {
      document.getElementById('set-btn-sync').onclick = async e => {
        const b = e.currentTarget;
        b.disabled = true;
        b.textContent = '⏳ Đang sao lưu...';
        const r = await zc.syncCloud(true);
        if (!r || !r.ok) toast('⚠️ ' + ((r && r.error) || 'Chưa kết nối được máy chủ đám mây'));
        openSettingsModal('login');
      };
      document.getElementById('set-btn-logout').onclick = () => {
        zc.logout();
        renderHUD();
        openSettingsModal('login');
      };
    } else if (zc) {
      document.getElementById('set-tab-login').onclick = () => openSettingsModal('login');
      document.getElementById('set-tab-reg').onclick = () => openSettingsModal('register');
      const setErr = msg => {
        const el = document.getElementById('set-auth-err');
        if (el) el.textContent = msg || '';
      };
      const doAuthSubmit = async () => {
        const u = (document.getElementById('set-auth-user')?.value || '').trim().toLowerCase();
        const p = document.getElementById('set-auth-pass')?.value || '';
        const d = isReg ? (document.getElementById('set-auth-disp')?.value || '').trim() : '';
        const btn = document.getElementById('set-auth-submit');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang kết nối ZELDA CLOUD...'; }
        const r = isReg ? await zc.registerAccount(u, d, p) : await zc.loginAccount(u, p);
        if (!r.ok) {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = isReg ? '✨ Tạo Tài Khoản &amp; Đặt Tên' : '🚀 Đăng Nhập &amp; Đồng Bộ';
          }
          setErr(r.error);
        }
      };
      document.getElementById('set-auth-submit').onclick = doAuthSubmit;
      document.getElementById('set-auth-pass').onkeydown = e => { if (e.key === 'Enter') doAuthSubmit(); };
      document.getElementById('set-auth-google').onclick = async e => {
        const btn = e.currentTarget;
        const old = btn.innerHTML;
        btn.disabled = true;
        btn.textContent = '⏳ Đang mở xác thực Google...';
        const r = await zc.loginWithGoogle();
        if (!r.ok) {
          btn.disabled = false;
          btn.innerHTML = old;
          if (!r.cancelled && r.error) setErr(r.error);
        }
      };
    }

    // 3. Bật / Tắt Âm Thanh & Tốc Độ x2
    document.getElementById('set-toggle-sound').onclick = () => {
      const nowOn = SFX.toggle();
      toast(nowOn ? '🔊 Đã bật âm thanh & nhạc nền!' : '🔇 Đã tắt âm thanh & nhạc nền!');
      openSettingsModal(authMode);
    };
    document.getElementById('set-toggle-speed').onclick = () => {
      state.battleSpeed = state.battleSpeed === 2 ? 1 : 2;
      saveGame();
      toast(state.battleSpeed === 2 ? '⏩ Đã bật tốc độ chiến đấu x2!' : '▶ Đã chuyển về tốc độ x1!');
      openSettingsModal(authMode);
    };

    // 4. Nhập Giftcode
    document.getElementById('set-claim-code').onclick = () => {
      const v = document.getElementById('set-code-inp')?.value || '';
      if (redeemGiftcode(v)) openSettingsModal(authMode);
    };
    document.getElementById('set-code-inp').onkeydown = e => {
      if (e.key === 'Enter') {
        if (redeemGiftcode(e.currentTarget.value)) openSettingsModal(authMode);
      }
    };

    // 5. Kiểm tra cập nhật
    document.getElementById('set-check-upd').onclick = () => {
      if (window.UPDATER) window.UPDATER.check(true);
    };
  }

  // ================= SỰ KIỆN NÚT TRÊN HUD & KHỞI ĐỘNG =================
  function bindGlobalControls() {
    // Khởi tạo bộ icon đúc kim loại / đá quý trên thanh Top HUD
    const setIco = (id, name, sz) => { const el = document.getElementById(id); if (el) el.innerHTML = ART.ico(name, sz); };
    setIco('ico-gear-wrap', 'gear', 15);
    setIco('ico-exp-wrap', 'star_exp', 14);
    setIco('ico-pve-wrap', 'bolt_pve', 14);
    setIco('ico-pvp-wrap', 'bolt_pvp', 14);
    setIco('ico-ruby-wrap', 'ruby', 15);
    setIco('ico-coin-wrap', 'coin', 15);

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.onclick = () => { navigate(btn.dataset.nav); };
    });
    const setBtn = document.getElementById('btn-settings');
    if (setBtn) setBtn.onclick = () => openSettingsModal('login');
    const profBtn = document.getElementById('btn-player-profile');
    if (profBtn) profBtn.onclick = () => { SFX.click(); openProfileModal(); };
    document.getElementById('btn-quick-shop').onclick = () => { navigate('shop'); };
    document.getElementById('btn-refill').onclick = () => {
      SFX.click();
      const rDay = new Date().toISOString().slice(0, 10);
      if (!state.refill || state.refill.day !== rDay) state.refill = { day: rDay, n: 0 };
      const REFILL_COSTS = [50, 100, 200, 400];
      if (state.refill.n >= REFILL_COSTS.length) { toast('⚠️ Hôm nay đã sạc đủ 4 lần, mai quay lại nhé!'); return; }
      const rCost = REFILL_COSTS[state.refill.n];
      openModal(`
        <div style="text-align:center">
          <div style="font-weight:900;font-size:14px;color:var(--gold-bright);margin-bottom:8px">⚡ TRẠM SẠC NĂNG LƯỢNG NHANH</div>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:12px">Dùng <b>💎 ${rCost} Ngọc Đỏ</b> để hồi ngay <b>+120 Sét Vàng</b> (Đi Săn) và <b>+300 Sét Cam</b> (PvP Quất Đê)?<br><span style="font-size:10.5px;color:#94a3b8">Lần ${state.refill.n + 1}/4 hôm nay • giá tăng dần mỗi lần</span></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button class="back-btn" id="m-ref-no">Để sau</button>
            <button class="primary-btn gold-btn" id="m-ref-yes">Sạc ngay (💎 ${rCost})</button>
          </div>
        </div>
      `);
      document.getElementById('m-ref-no').onclick = closeModal;
      document.getElementById('m-ref-yes').onclick = () => {
        if (state.gems < 50) { toast('⚠️ Không đủ 50 Ngọc Đỏ!'); return; }
        state.gems -= 50;
        state.pveEn += 120;
        state.pvpEn += 300;
        SFX.click();
        saveGame();
        closeModal();
        renderHUD();
        toast('⚡ Đã nạp đầy 2 thanh năng lượng!');
      };
    };
    document.getElementById('modal-backdrop').onclick = (e) => {
      if (e.target.id === 'modal-backdrop' && !modalLocked) closeModal();
    };

    // Phím Back vật lý / cử chỉ vuốt cạnh trên điện thoại Android
    const CapApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (CapApp && CapApp.addListener) {
      CapApp.addListener('backButton', () => {
        const bd = document.getElementById('modal-backdrop');
        if (bd && bd.classList.contains('open')) {
          if (!modalLocked) closeModal();
        } else if (currentScreen !== 'home') {
          navigate('home');
        } else if (CapApp.minimizeApp) {
          CapApp.minimizeApp();
        }
      });
    }
  }

  // Màn hình Load Game Dark-Fantasy nạp sẵn khung thẻ, nền hệ & hình 3D đội hình trước khi mở sảnh
  function runBootLoader() {
    const screenEl = document.getElementById('loading-screen');
    if (!screenEl) return;
    const fillEl = document.getElementById('load-fill');
    const pctEl = document.getElementById('load-pct');
    const statusEl = document.getElementById('load-status');
    const tipEl = document.getElementById('load-tip');

    const TIPS = [
      '✦ Mẹo: Đặt Đỡ Đòn & Đấu Sĩ ở Hàng Trước để che chắn cho Xạ Thủ & Pháp Sư Hàng Sau!',
      '✦ Mẹo: Xếp đủ hệ phái hoặc cặp tướng Duyên Phận để kích hoạt hào quang sức mạnh toàn đội!',
      '✦ Mẹo: Dùng Búa Rèn đập trang bị lên +15 để tăng thêm +120% chỉ số và mở Nội Tại MOBA!',
      '✦ Mẹo: Leo Tháp Thử Thách 100 Tầng càng cao, Rương Treo Máy AFK nhả Vàng & Búa càng lớn!',
      '✦ Mẹo: Đừng quên bấm tay 2 Phép Bổ Trợ trên thanh điều khiển giữa trận để lật kèo quyết định!',
      '✦ Mẹo: Làm Nhiệm Vụ hằng ngày & Thành Tựu để nhận Ngọc Đỏ triệu hồi tướng mạnh!'
    ];
    if (tipEl) tipEl.textContent = TIPS[Math.floor(Math.random() * TIPS.length)];

    const squadHeroKeys = (state.squad || [])
      .map(id => id && getCard(id))
      .filter(Boolean)
      .map(c => (state.activeSkins && state.activeSkins[c.heroId]) || c.heroId);

    const urls = [
      'ui/loading_bg.webp',
      'ui/logo_crest.webp?v=34',
      'frames/frame_white.webp', 'frames/frame_green.webp', 'frames/frame_blue.webp',
      'frames/frame_purple.webp', 'frames/frame_orange.webp', 'frames/frame_red.webp',
      'ui/elem/fire.webp?v=39', 'ui/elem/ice.webp?v=39', 'ui/elem/holy.webp?v=39', 'ui/elem/dark.webp?v=39',
      'ui/elem/wind.webp?v=39', 'ui/elem/earth.webp?v=39', 'ui/elem/lightning.webp?v=39', 'ui/elem/poison.webp?v=39',
      'ui/hub_boss.webp?v=40', 'ui/hub_tower.webp?v=40', 'ui/hub_cup.webp?v=40',
      ...squadHeroKeys.map(k => `heroes_cut/${k}.webp?v=32`)
    ];

    let loadedCount = 0;
    const total = urls.length;
    urls.forEach(src => {
      const img = new Image();
      const done = () => { loadedCount++; };
      img.onload = done;
      img.onerror = done;
      img.src = src;
    });

    const STAGES = [
      [0,  'Đang mở cổng Đấu Trường Cổ Đại...'],
      [28, 'Đang nạp Khung Thẻ & Pháp Trận 8 Hệ...'],
      [62, 'Đang triệu hồi 60 Chiến Binh Chibi 3D...'],
      [88, 'Đang đồng bộ Tuyệt Kỹ & Âm Thanh...'],
      [100,'Sẵn sàng chiến đấu!']
    ];

    const t0 = performance.now();
    const minDuration = 1650;
    let shownPct = 0;

    function tick(now) {
      const elapsed = now - t0;
      const timeCap = Math.min(1, elapsed / minDuration);
      const assetRatio = total > 0 ? (loadedCount / total) : 1;
      const effectiveAsset = elapsed > 2600 ? 1 : Math.max(timeCap * 0.85, assetRatio);
      const targetPct = Math.min(100, Math.round(Math.min(timeCap, effectiveAsset) * 100));

      shownPct = Math.min(100, Math.max(shownPct, targetPct));
      if (fillEl) fillEl.style.width = shownPct + '%';
      if (pctEl) pctEl.textContent = shownPct + '%';
      if (statusEl) {
        for (let i = STAGES.length - 1; i >= 0; i--) {
          if (shownPct >= STAGES[i][0]) { statusEl.textContent = STAGES[i][1]; break; }
        }
      }

      if (shownPct < 100) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          screenEl.classList.add('is-done');
          setTimeout(() => screenEl.remove(), 520);
        }, 180);
      }
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('DOMContentLoaded', () => {
    loadSave();
    if (window.ZeldaCloud) {
      window.ZeldaCloud.init({
        getState: () => state,
        applyState: (cloudObj) => applyCloudState(cloudObj),
        setLocalName: (newName) => {
          state.name = String(newName || 'ZeldaMaster').slice(0, 20);
          saveGame(true);
          renderHUD();
          if (currentScreen === 'plaza' && ui.plazaTab === 'top') renderScreen();
        },
        calcPower: () => calcSquadPower(),
        onAuthChange: (authObj) => {
          if (authObj && authObj.displayName && state && state.name === 'ZeldaMaster') {
            state.name = String(authObj.displayName).slice(0, 20);
            saveGame(true);
          }
          if (state) renderHUD();
        },
        toast,
        openModal,
        closeModal,
        setModalLocked: (locked) => { modalLocked = !!locked; },
        reopenSettings: () => openSettingsModal('login')
      });
    }
    bindGlobalControls();
    renderScreen();
    runBootLoader();
    setTimeout(() => {
      const bd = document.getElementById('modal-backdrop');
      if (canClaimLogin() && !(bd && bd.classList.contains('open'))) openDailyLoginModal();
    }, 2600);
    tickTimer = setInterval(updateEnergyTimers, 1000);
    if (window.UPDATER) {
      window.UPDATER.init({
        openModal,
        closeModal,
        toast,
        setModalLocked: (locked) => { modalLocked = !!locked; }
      });
    }
  });
})();
