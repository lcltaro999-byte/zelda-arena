// ZELDA ARENA – Hệ Thống Hoạt Họa Chiến Đấu Thẻ Bài 3D & 14 Tuyệt Kỹ MOBA Additive-Glow
window.VFX = (() => {
  function getWrap(side, slot) {
    return document.getElementById(`bunit-${side === 'enemy' ? 'e' : 'a'}-${slot}`);
  }

  function getCellCenter(stageEl, side, slot) {
    const cell = document.getElementById(`bcell-${side === 'enemy' ? 'e' : 'a'}-${slot}`);
    if (!cell || !stageEl) return { x: 155, y: side === 'enemy' ? 95 : 285, w: 80, h: 90 };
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

  function flashCard(side, slot, extraClass = null, extraMs = 650) {
    const w = getWrap(side, slot);
    if (!w) return;
    w.classList.add('hit-flash');
    setTimeout(() => w.classList.remove('hit-flash'), 170);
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
    setTimeout(() => stageEl.classList.remove('vfx-shake', 'vfx-shake-hard'), 380);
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

  // Màu nguyên tố đặc trưng của từng vị tướng cho cả Đánh Thường & Tuyệt Kỹ (Đủ 32 Tướng)
  const HERO_THEME = {
    phong_ba:      { c1: '#22d3ee', c2: '#e0f2fe', style: 'melee_wind' },
    cong_ly:       { c1: '#f59e0b', c2: '#fef08a', style: 'melee_gold' },
    thai_duong:    { c1: '#ea580c', c2: '#fde047', style: 'melee_sun' },
    chien_than:    { c1: '#ef4444', c2: '#fcd34d', style: 'melee_spear' },
    anh_vu:        { c1: '#e11d48', c2: '#fda4af', style: 'melee_shadow' },
    linh_khien:    { c1: '#94a3b8', c2: '#f8fafc', style: 'melee_bash' },
    ngo_khong:     { c1: '#f59e0b', c2: '#fef08a', style: 'melee_gold' },
    kiem_thanh:    { c1: '#4ade80', c2: '#dcfce7', style: 'melee_shadow' },
    ba_vuong:      { c1: '#38bdf8', c2: '#f97316', style: 'melee_wind' },
    may_cat:       { c1: '#dc2626', c2: '#fca5a5', style: 'melee_shadow' },
    trieu_van:     { c1: '#60a5fa', c2: '#f8fafc', style: 'melee_spear' },
    quy_kiem:      { c1: '#b91c1c', c2: '#f87171', style: 'melee_shadow' },
    hoang_tu:      { c1: '#eab308', c2: '#fef08a', style: 'melee_gold' },
    than_ca_sau:   { c1: '#10b981', c2: '#fde68a', style: 'melee_sun' },
    nguoi_may:     { c1: '#facc15', c2: '#38bdf8', style: 'melee_bash' },
    nam_doc:       { c1: '#4ade80', c2: '#c084fc', style: 'proj_dart' },
    cung_bang:     { c1: '#38bdf8', c2: '#f0f9ff', style: 'proj_ice' },
    ung_nhan:      { c1: '#60a5fa', c2: '#e2e8f0', style: 'proj_bolt' },
    tho_san_dem:   { c1: '#e2e8f0', c2: '#f43f5e', style: 'proj_bolt' },
    phao_thu:      { c1: '#ec4899', c2: '#38bdf8', style: 'proj_orb' },
    nha_tham_hiem: { c1: '#facc15', c2: '#38bdf8', style: 'proj_crescent' },
    tay_sung:      { c1: '#fef08a', c2: '#60a5fa', style: 'proj_bolt' },
    than_bai:      { c1: '#facc15', c2: '#ef4444', style: 'proj_card' },
    ho_ly:         { c1: '#f472b6', c2: '#38bdf8', style: 'proj_orb' },
    quang_cau:     { c1: '#fde047', c2: '#f472b6', style: 'proj_prism' },
    thoi_gian:     { c1: '#2dd4bf', c2: '#ccfbf1', style: 'proj_gear' },
    nguyet_anh:    { c1: '#e11d48', c2: '#e879f9', style: 'proj_crescent' },
    nu_hoang_gai:  { c1: '#9333ea', c2: '#e879f9', style: 'proj_orb' },
    hoa_vuong:     { c1: '#f97316', c2: '#fef08a', style: 'proj_orb' },
    cam_ca:        { c1: '#38bdf8', c2: '#fde047', style: 'proj_star' },
    tinh_tu:       { c1: '#fde047', c2: '#4ade80', style: 'proj_star' },
    linh_phep:     { c1: '#a855f7', c2: '#f3e8ff', style: 'proj_orb' }
  };

  // ================= 1. HOẠT HỌA ĐÁNH THƯỜNG (LAO THẺ 3D / BẮN ĐẠN RIÊNG + NỔ TIA LỬA) =================
  function playBasicAttack(actor, target, speed = 2) {
    return new Promise((resolve) => {
      const stageEl = document.querySelector('.arena-stage');
      if (!stageEl || !target) { resolve(); return; }
      const { ov } = ensureOverlay(stageEl);
      const sr = stageEl.getBoundingClientRect();
      const W = sr.width || 340, H = sr.height || 420;
      const from = getCellCenter(stageEl, actor.side, actor.slot);
      const to = getCellCenter(stageEl, target.side, target.slot);
      const actorWrap = getWrap(actor.side, actor.slot);
      const theme = HERO_THEME[actor.hero.id] || { c1: '#38bdf8', c2: '#ffffff', style: 'proj_orb' };
      const isMelee = theme.style.startsWith('melee');

      const { cvs, ctx } = makeCanvas(ov, W, H);
      const dur = speed === 3 ? 250 : speed === 2 ? 360 : 500;
      const t0 = performance.now();
      let hitTriggered = false;

      // Tạo 18 hạt tia lửa bắn tung tóe khi chạm mục tiêu
      const sparks = Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + Math.random() * 0.35;
        const spd = 24 + Math.random() * 44;
        return { vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 2 + Math.random() * 2.8 };
      });

      if (actorWrap) actorWrap.style.zIndex = '44';

      function step(now) {
        const p = Math.min(1, (now - t0) / dur);
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';

        if (isMelee) {
          // THẺ CẬN CHIẾN: Lao vút xuyên bàn cờ đến sát mặt thẻ mục tiêu rồi bật lộn về!
          const lunge = p < 0.52 ? (p / 0.52) : (1 - (p - 0.52) / 0.48);
          const ease = lunge * (2 - lunge);
          const dx = (to.x - from.x) * 0.76 * ease;
          const dy = (to.y - from.y) * 0.76 * ease;
          if (actorWrap) {
            const tilt = (to.x - from.x) * 0.08 * ease;
            actorWrap.style.transform = `translate(${dx}px, ${dy}px) scale(${1 + 0.18 * ease}) rotate(${tilt}deg)`;
          }

          // Vệt tốc biến kéo theo thẻ
          if (p < 0.6) {
            const grad = ctx.createLinearGradient(from.x, from.y, from.x + dx, from.y + dy);
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(1, theme.c1);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 14 * (1 - p);
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(from.x + dx, from.y + dy); ctx.stroke();
          }

          // Khoảnh khắc chém trúng mục tiêu!
          if (p >= 0.45) {
            if (!hitTriggered) {
              hitTriggered = true;
              flashCard(target.side, target.slot);
              shakeStage(stageEl, false);
            }
            const sp = (p - 0.45) / 0.55;
            // Vết chém kiếm khí chéo rực sáng trên mặt thẻ địch
            ctx.save();
            ctx.translate(to.x, to.y);
            ctx.rotate(theme.style === 'melee_shadow' ? 0.75 : -0.65);
            const len = 48;
            ctx.strokeStyle = theme.c1;
            ctx.lineWidth = 9 * (1 - sp);
            ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(len, 0); ctx.stroke();
            ctx.strokeStyle = theme.c2;
            ctx.lineWidth = 4 * (1 - sp);
            ctx.beginPath(); ctx.moveTo(-len * 0.85, 0); ctx.lineTo(len * 0.85, 0); ctx.stroke();
            if (theme.style === 'melee_shadow') {
              ctx.rotate(-1.5);
              ctx.strokeStyle = theme.c1;
              ctx.lineWidth = 8 * (1 - sp);
              ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(len, 0); ctx.stroke();
            }
            ctx.restore();
          }
        } else {
          // THẺ TẦM XA & PHÉP THUẬT: Nhấc thẻ bùng vòng ma pháp + bắn đạn riêng!
          if (actorWrap) {
            const recoil = p < 0.35 ? (p / 0.35) : Math.max(0, 1 - (p - 0.35) / 0.45);
            const dir = actor.side === 'ally' ? 6 : -6;
            actorWrap.style.transform = `translateY(${dir * recoil}px) scale(${1 + 0.1 * recoil})`;
          }

          const fly = Math.min(1, p / 0.58);
          const px = from.x + (to.x - from.x) * fly;
          const py = from.y + (to.y - from.y) * fly;
          const ang = Math.atan2(to.y - from.y, to.x - from.x);

          if (p < 0.62) {
            // Đuôi đạn phát sáng
            const tailX = from.x + (to.x - from.x) * Math.max(0, fly - 0.28);
            const tailY = from.y + (to.y - from.y) * Math.max(0, fly - 0.28);
            const tg = ctx.createLinearGradient(tailX, tailY, px, py);
            tg.addColorStop(0, 'rgba(0,0,0,0)');
            tg.addColorStop(1, theme.c1);
            ctx.strokeStyle = tg;
            ctx.lineWidth = 7;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(tailX, tailY); ctx.lineTo(px, py); ctx.stroke();

            // Đầu đạn thiết kế riêng theo tướng
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(ang);
            if (theme.style === 'proj_card') {
              ctx.rotate(p * 16);
              ctx.fillStyle = theme.c1;
              ctx.fillRect(-9, -6, 18, 12);
              ctx.strokeStyle = '#fff';
              ctx.strokeRect(-9, -6, 18, 12);
            } else if (theme.style === 'proj_ice' || theme.style === 'proj_bolt' || theme.style === 'proj_dart') {
              ctx.fillStyle = theme.c2;
              ctx.beginPath();
              ctx.moveTo(16, 0); ctx.lineTo(-8, -7); ctx.lineTo(-3, 0); ctx.lineTo(-8, 7);
              ctx.closePath(); ctx.fill();
            } else if (theme.style === 'proj_crescent') {
              ctx.fillStyle = theme.c1;
              ctx.beginPath();
              ctx.arc(0, 0, 14, -1.1, 1.1);
              ctx.arc(-5, 0, 12, 0.95, -0.95, true);
              ctx.closePath(); ctx.fill();
            } else if (theme.style === 'proj_star') {
              ctx.rotate(p * 10);
              ctx.fillStyle = theme.c1;
              ctx.font = '900 20px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('✦', 0, 7);
            } else {
              // Quang cầu / Lửa hồ ly / Bánh răng
              ctx.fillStyle = theme.c1;
              ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }

          if (p >= 0.56 && !hitTriggered) {
            hitTriggered = true;
            flashCard(target.side, target.slot);
          }
        }

        // Hạt tia lửa nổ tung tóe tại tâm mục tiêu ở nửa sau đòn đánh!
        if (hitTriggered) {
          const ep = Math.min(1, (p - 0.48) / 0.52);
          ctx.beginPath();
          ctx.arc(to.x, to.y, 8 + ep * 32, 0, Math.PI * 2);
          ctx.strokeStyle = theme.c1;
          ctx.globalAlpha = 1 - ep;
          ctx.lineWidth = 3.5 * (1 - ep);
          ctx.stroke();

          sparks.forEach((s, idx) => {
            ctx.fillStyle = idx % 2 === 0 ? theme.c2 : theme.c1;
            ctx.beginPath();
            ctx.arc(to.x + s.vx * ep, to.y + s.vy * ep, s.r * (1 - ep * 0.7), 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.globalAlpha = 1;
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

  // ================= 2. BANNER CUT-IN XUẤT CHIÊU =================
  function showCutIn(ov, actor) {
    const banner = document.createElement('div');
    banner.className = `skill-cutin ${actor.side}`;
    banner.innerHTML = `
      <img src="heroes/${actor.hero.id}.webp" onerror="this.style.display='none'" class="cutin-avatar" alt="">
      <div class="cutin-txt">
        <div class="cutin-hero">${actor.hero.name} • TUYỆT KỸ</div>
        <div class="cutin-skill">⚡ ${actor.hero.skill.name.toUpperCase()}!</div>
      </div>
    `;
    ov.appendChild(banner);
    setTimeout(() => banner.remove(), 880);
  }

  // ================= 3. 14 HOẠT HỌA TUYỆT KỸ MOBA ĐIỆN ẢNH =================
  function playSkill(actor, targetUnits, speed = 2) {
    return new Promise((resolve) => {
      const stageEl = document.querySelector('.arena-stage');
      if (!stageEl) { resolve(); return; }
      const { ov, dim } = ensureOverlay(stageEl);
      const sr = stageEl.getBoundingClientRect();
      const W = sr.width || 340, H = sr.height || 420;

      const from = getCellCenter(stageEl, actor.side, actor.slot);
      const validTargets = targetUnits && targetUnits.length ? targetUnits : [actor];
      const pts = validTargets.map(u => Object.assign({ unit: u }, getCellCenter(stageEl, u.side, u.slot)));
      const mainTo = pts[0] || { x: W / 2, y: actor.side === 'ally' ? H * 0.25 : H * 0.75 };

      const actorWrap = getWrap(actor.side, actor.slot);
      dim.classList.add('on');
      if (actorWrap) actorWrap.classList.add('casting-ult');
      showCutIn(ov, actor);

      const { cvs, ctx } = makeCanvas(ov, W, H);
      const dur = speed === 3 ? 720 : speed === 2 ? 1050 : 1380;
      const vfx = actor.hero.skill.vfx || 'sky_sword';
      const heroId = actor.hero.id;
      const tStart = performance.now();
      let impactDone = false;

      // Hạt nổ dùng chung cho hiệu ứng hoành tráng
      const particles = Array.from({ length: 42 }, (_, i) => {
        const a = (i / 42) * Math.PI * 2 + Math.random() * 0.25;
        const spd = 30 + Math.random() * 85;
        return { a, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, sz: 2.2 + Math.random() * 4, seed: Math.random() };
      });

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
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';

        // Kích hoạt rung màn hình & hiệu ứng trạng thái thẻ đúng thời điểm va chạm!
        if (p >= 0.48 && !impactDone) {
          impactDone = true;
          if (vfx !== 'starlight_wish' && vfx !== 'crescendo_wave') {
            shakeStage(stageEl, true);
            validTargets.forEach(u => {
              const extra = (vfx === 'ice_arrow' && heroId === 'cung_bang') ? 'frozen-ice'
                          : (vfx === 'mushroom_bomb') ? 'poison-cloud' : null;
              flashCard(u.side, u.slot, extra, 850);
            });
          }
        }

        switch (vfx) {
          // 1. KIẾM KHÁCH PHONG BA: Cột lốc xoáy hất tung thẻ địch bay lơ lửng + Tốc biến lên không chém 7 nhát Trăn Trối!
          case 'tornado_slash': {
            const flyP = Math.min(1, p / 0.42);
            const tx = from.x + (mainTo.x - from.x) * flyP;
            const ty = from.y + (mainTo.y - from.y) * flyP;

            // Vẽ vòi rồng bão gió nhiều tầng
            for (let i = 0; i < 14; i++) {
              const r = 8 + i * 3.8;
              const sway = Math.sin(p * 24 + i * 0.7) * 9;
              ctx.beginPath();
              ctx.ellipse(tx + sway, ty + 28 - i * 5.2, r, r * 0.35, 0, 0, Math.PI * 2);
              ctx.strokeStyle = i % 2 === 0 ? `rgba(34, 211, 238, ${0.85 * (1 - p * 0.4)})` : `rgba(224, 242, 254, ${0.75 * (1 - p * 0.4)})`;
              ctx.lineWidth = 3;
              ctx.stroke();
            }

            // Hất tung thẻ địch bay lơ lửng trên không & Phong Ba tốc biến áp sát chém liên hoàn!
            if (p > 0.34 && p < 0.9) {
              validTargets.forEach(u => {
                const tw = getWrap(u.side, u.slot);
                if (tw) tw.classList.add('knocked-air');
              });
              if (actorWrap) {
                const dx = (mainTo.x - from.x) * 0.72;
                const dy = (mainTo.y - from.y) * 0.72 - 22;
                const jitterX = Math.sin(p * 75) * 14;
                const jitterY = Math.cos(p * 65) * 10;
                actorWrap.style.transform = `translate(${dx + jitterX}px, ${dy + jitterY}px) scale(1.25) rotate(${Math.sin(p*50)*12}deg)`;
              }

              const sp = (p - 0.34) / 0.56;
              pts.forEach(pt => {
                const angles = [-0.65, 0.7, -0.1, 1.45, -1.2, 0.35, 2.2];
                angles.forEach((ang, idx) => {
                  const local = (sp - idx * 0.1) * 3.2;
                  if (local > 0 && local < 1.3) {
                    ctx.save();
                    ctx.translate(pt.x, pt.y - 24);
                    ctx.rotate(ang);
                    const L = 68;
                    ctx.strokeStyle = '#22d3ee';
                    ctx.lineWidth = 10 * Math.max(0, 1.2 - local);
                    ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.stroke();
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 4 * Math.max(0, 1.2 - local);
                    ctx.beginPath(); ctx.moveTo(-L * 0.9, 0); ctx.lineTo(L * 0.9, 0); ctx.stroke();
                    ctx.restore();
                  }
                });
              });
            } else if (p >= 0.9) {
              validTargets.forEach(u => {
                const tw = getWrap(u.side, u.slot);
                if (tw) tw.classList.remove('knocked-air');
              });
              if (actorWrap) actorWrap.style.transform = '';
            }
            break;
          }

          // 2. ĐẠI TƯỚNG CÔNG LÝ: Thẻ nhảy lên chỉ thiên -> Đại Kiếm Hoàng Kim 190px giáng xuyên tâm nứt toạc đất!
          case 'sky_sword': {
            if (actorWrap) {
              const jump = Math.sin(Math.min(1, p * 1.8) * Math.PI);
              actorWrap.style.transform = `translateY(${-22 * jump}px) scale(${1 + 0.25 * jump})`;
            }
            // Vòng ấn chú Hoàng Kim mở trên đầu mục tiêu
            ctx.save();
            ctx.translate(mainTo.x, mainTo.y + 12);
            ctx.scale(1, 0.42);
            ctx.strokeStyle = `rgba(253, 224, 71, ${Math.min(1, p * 2.5) * (1 - p * 0.3)})`;
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();

            // Đại kiếm khổng lồ rơi xuống
            const drop = Math.min(1, p / 0.48);
            const sy = -130 + (mainTo.y + 125) * (drop * drop * drop);
            ctx.save();
            ctx.translate(mainTo.x, sy);
            // Cột ánh sáng thần thánh bọc quanh kiếm
            const beam = ctx.createLinearGradient(-34, 0, 34, 0);
            beam.addColorStop(0, 'rgba(245,158,11,0)');
            beam.addColorStop(0.5, `rgba(254,240,138,${0.65 * (1 - Math.max(0, p - 0.6) * 2)})`);
            beam.addColorStop(1, 'rgba(245,158,11,0)');
            ctx.fillStyle = beam;
            ctx.fillRect(-34, -180, 68, 210);

            // Lưỡi Đại Kiếm
            ctx.fillStyle = '#fef9c3';
            ctx.beginPath();
            ctx.moveTo(0, 34); ctx.lineTo(-18, -75); ctx.lineTo(18, -75);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.moveTo(0, 34); ctx.lineTo(0, -75); ctx.lineTo(18, -75);
            ctx.closePath(); ctx.fill();
            // Chắn kiếm đôi cánh vàng
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.moveTo(-40, -84); ctx.lineTo(0, -72); ctx.lineTo(40, -84);
            ctx.lineTo(32, -96); ctx.lineTo(0, -86); ctx.lineTo(-32, -96);
            ctx.closePath(); ctx.fill();
            ctx.fillRect(-6, -128, 12, 44);
            ctx.beginPath(); ctx.arc(0, -132, 10, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Vết nứt đất & sóng xung kích vàng kim khi chạm đất
            if (p >= 0.48) {
              const ep = (p - 0.48) / 0.52;
              for (let k = 0; k < 8; k++) {
                const a = (k / 8) * Math.PI * 2 + 0.2;
                ctx.strokeStyle = `rgba(254, 240, 138, ${1 - ep})`;
                ctx.lineWidth = 4 * (1 - ep);
                ctx.beginPath();
                ctx.moveTo(mainTo.x, mainTo.y + 8);
                ctx.lineTo(mainTo.x + Math.cos(a) * ep * 85, mainTo.y + 8 + Math.sin(a) * ep * 45);
                ctx.stroke();
              }
              particles.forEach(pt => {
                ctx.fillStyle = '#fde047';
                ctx.beginPath();
                ctx.arc(mainTo.x + pt.vx * ep, mainTo.y + pt.vy * ep - ep * 35, pt.sz * (1 - ep), 0, Math.PI * 2);
                ctx.fill();
              });
            }
            break;
          }

          // 3. NỮ CUNG BĂNG GIÁ & XẠ THỦ CHIM ƯNG: Đại Tiễn Đóng Băng / Đại Bàng Linh Hồn Bão Tên!
          case 'ice_arrow': {
            if (heroId === 'ung_nhan') {
              // ĐẠI BÀNG LINH HỒN SẢI CÁNH BAY QUA TRÚT MƯA TÊN!
              const fx = -60 + (W + 120) * Math.min(1, p * 1.35);
              const fy = mainTo.y - 45;
              ctx.save();
              ctx.translate(fx, fy);
              ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
              ctx.beginPath();
              ctx.moveTo(35, 0);
              ctx.quadraticCurveTo(-10, -55, -70, -35);
              ctx.quadraticCurveTo(-25, -5, -45, 0);
              ctx.quadraticCurveTo(-25, 5, -70, 35);
              ctx.quadraticCurveTo(-10, 55, 35, 0);
              ctx.fill();
              ctx.restore();

              // 18 mũi tên bạc trút xuống như mưa
              if (p > 0.25) {
                const rp = (p - 0.25) / 0.75;
                for (let i = 0; i < 18; i++) {
                  const prog = Math.min(1, Math.max(0, rp * 1.8 - (i % 6) * 0.12));
                  if (prog <= 0 || prog >= 1) continue;
                  const ox = (i - 9) * 7;
                  const sx = mainTo.x + ox - 35;
                  const sy = mainTo.y - 140;
                  const ex = mainTo.x + ox * 0.6;
                  const ey = mainTo.y + (i % 3 - 1) * 12;
                  const cx = sx + (ex - sx) * prog;
                  const cy = sy + (ey - sy) * prog;
                  ctx.strokeStyle = '#bae6fd';
                  ctx.lineWidth = 3;
                  ctx.beginPath(); ctx.moveTo(cx - 8, cy - 22); ctx.lineTo(cx, cy); ctx.stroke();
                }
              }
            } else {
              // NỮ CUNG BĂNG GIÁ: Hiện cánh cung băng lớn + Bắn Đại Tiễn Pha Lê đóng băng cả cột!
              const ang = Math.atan2(mainTo.y - from.y, mainTo.x - from.x);
              if (p < 0.35) {
                ctx.save();
                ctx.translate(from.x, from.y);
                ctx.rotate(ang);
                ctx.strokeStyle = '#7dd3fc';
                ctx.lineWidth = 5;
                ctx.beginPath(); ctx.arc(-6, 0, 38, -1.2, 1.2); ctx.stroke();
                ctx.restore();
              }
              const fly = Math.min(1, Math.max(0, (p - 0.12) / 0.42));
              const ax = from.x + (mainTo.x - from.x) * fly;
              const ay = from.y + (mainTo.y - from.y) * fly;

              if (p < 0.62) {
                ctx.save();
                ctx.translate(ax, ay);
                ctx.rotate(ang);
                const tail = ctx.createLinearGradient(-110, 0, 20, 0);
                tail.addColorStop(0, 'rgba(56,189,248,0)');
                tail.addColorStop(1, 'rgba(224,242,254,0.95)');
                ctx.fillStyle = tail;
                ctx.fillRect(-110, -10, 120, 20);
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(38, 0); ctx.lineTo(-8, -18); ctx.lineTo(4, 0); ctx.lineTo(-8, 18);
                ctx.closePath(); ctx.fill();
                ctx.restore();
              }

              if (p >= 0.48) {
                const ep = (p - 0.48) / 0.52;
                pts.forEach(pt => {
                  for (let k = 0; k < 8; k++) {
                    const a = (k / 8) * Math.PI * 2;
                    ctx.save();
                    ctx.translate(pt.x + Math.cos(a) * (10 + ep * 36), pt.y + Math.sin(a) * (10 + ep * 36));
                    ctx.rotate(a);
                    ctx.fillStyle = `rgba(186, 230, 253, ${1 - ep})`;
                    ctx.beginPath();
                    ctx.moveTo(22, 0); ctx.lineTo(0, -8); ctx.lineTo(-6, 0); ctx.lineTo(0, 8);
                    ctx.closePath(); ctx.fill();
                    ctx.restore();
                  }
                });
              }
            }
            break;
          }

          // 4. TRINH SÁT NẤM ĐỘC: Quăng 3 quả Nấm Độc nảy 2 nhịp rồi nổ mây độc khổng lồ!
          case 'mushroom_bomb': {
            const offsets = [-20, 0, 20];
            if (p < 0.52) {
              const t = p / 0.52;
              offsets.forEach((ox, i) => {
                const lt = Math.min(1, Math.max(0, t * 1.15 - i * 0.07));
                const mx = from.x + (mainTo.x + ox - from.x) * lt;
                // Quỹ đạo nảy 2 nhịp cực vui mắt
                const bounce = Math.abs(Math.sin(lt * Math.PI * 2)) * -52 * (1 - lt * 0.35);
                const my = from.y + (mainTo.y - from.y) * lt + bounce;
                const swell = lt > 0.8 ? 1 + (lt - 0.8) * 2.2 : 1;
                ctx.save();
                ctx.translate(mx, my);
                ctx.scale(swell, swell);
                ctx.rotate(lt * 7);
                ctx.globalCompositeOperation = 'source-over';
                ctx.fillStyle = '#fef3c7';
                ctx.fillRect(-6, 0, 12, 13);
                ctx.fillStyle = '#9333ea';
                ctx.beginPath(); ctx.arc(0, 2, 16, Math.PI, 0); ctx.fill();
                ctx.fillStyle = '#4ade80';
                ctx.beginPath(); ctx.arc(-6, -5, 3.5, 0, 7); ctx.arc(6, -6, 4, 0, 7); ctx.arc(0, -10, 2.8, 0, 7); ctx.fill();
                ctx.restore();
              });
            } else {
              const ep = (p - 0.52) / 0.48;
              for (let i = 0; i < 16; i++) {
                const a = (i / 16) * Math.PI * 2 + ep * 1.5;
                const r = ep * 68;
                ctx.beginPath();
                ctx.arc(mainTo.x + Math.cos(a) * r, mainTo.y + Math.sin(a) * r * 0.75, 18 * (1 - ep * 0.55), 0, Math.PI * 2);
                ctx.fillStyle = i % 2 === 0 ? `rgba(74, 222, 128, ${0.8 * (1 - ep)})` : `rgba(168, 85, 247, ${0.8 * (1 - ep)})`;
                ctx.fill();
              }
            }
            break;
          }

          // 5. TIỂU THƯ ÁNH SÁNG: Tụ cầu lăng kính + Khóa tâm ngắm đỏ + Đại Pháo Cầu Vồng Tối Thượng!
          case 'rainbow_laser': {
            const ang = Math.atan2(mainTo.y - from.y, mainTo.x - from.x);
            // Quả cầu tụ sáng ở đầu trượng
            ctx.beginPath();
            ctx.arc(from.x, from.y - 12, 14 + Math.sin(p * 20) * 5, 0, Math.PI * 2);
            ctx.fillStyle = '#fef08a';
            ctx.fill();

            ctx.save();
            ctx.translate(from.x, from.y - 12);
            ctx.rotate(ang);
            if (p < 0.34) {
              ctx.strokeStyle = '#fb7185';
              ctx.lineWidth = 2.5;
              ctx.setLineDash([8, 5]);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(460, 0); ctx.stroke();
            } else {
              const lp = (p - 0.34) / 0.66;
              const w = Math.sin(lp * Math.PI) * 54 + 6;
              const grad = ctx.createLinearGradient(0, -w, 0, w);
              grad.addColorStop(0, 'rgba(236,72,153,0)');
              grad.addColorStop(0.18, 'rgba(244,114,182,0.85)');
              grad.addColorStop(0.35, 'rgba(250,204,21,0.95)');
              grad.addColorStop(0.5, 'rgba(255,255,255,1)');
              grad.addColorStop(0.65, 'rgba(56,189,248,0.95)');
              grad.addColorStop(0.82, 'rgba(168,85,247,0.85)');
              grad.addColorStop(1, 'rgba(168,85,247,0)');
              ctx.fillStyle = grad;
              ctx.fillRect(0, -w, 500, w * 2);

              // Vòng sóng quang học ở họng pháo
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.ellipse(16, 0, 10, w * 0.85, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();
            break;
          }

          // 6. THẦN BÀI MA THUẬT: Vòng xoay tráo 3 lá bài Đỏ - Vàng - Xanh trên đầu -> Phi nổ Lửa / Sét / Băng!
          case 'destiny_cards': {
            const cols = ['#ef4444', '#facc15', '#38bdf8'];
            if (p < 0.32) {
              // Xòe quạt 3 lá bài lấp lánh trên đầu Thần Bài
              const sp = p / 0.32;
              cols.forEach((c, i) => {
                ctx.save();
                ctx.translate(from.x + (i - 1) * 26 * sp, from.y - 46);
                ctx.rotate((i - 1) * 0.35 * sp);
                ctx.fillStyle = c;
                ctx.fillRect(-12, -18, 24, 36);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.strokeRect(-12, -18, 24, 36);
                ctx.restore();
              });
            } else {
              const fp = (p - 0.32) / 0.68;
              pts.slice(0, 3).forEach((pt, idx) => {
                const col = cols[idx % 3];
                const t = Math.min(1, Math.max(0, fp * 1.45 - idx * 0.1));
                const cx = from.x + (pt.x - from.x) * t + Math.sin(t * Math.PI) * (idx - 1) * 52;
                const cy = (from.y - 40) + (pt.y - (from.y - 40)) * t;
                if (t < 1) {
                  ctx.save();
                  ctx.translate(cx, cy);
                  ctx.rotate(t * 14);
                  ctx.fillStyle = col;
                  ctx.fillRect(-11, -16, 22, 32);
                  ctx.strokeStyle = '#fff';
                  ctx.lineWidth = 2;
                  ctx.strokeRect(-11, -16, 22, 32);
                  ctx.restore();
                } else {
                  const ep = Math.min(1, (fp - 0.55) * 2.2);
                  ctx.beginPath();
                  ctx.arc(pt.x, pt.y, 12 + ep * 48, 0, Math.PI * 2);
                  ctx.fillStyle = col;
                  ctx.globalAlpha = Math.max(0, 0.8 - ep * 0.8);
                  ctx.fill();
                  ctx.globalAlpha = 1;
                }
              });
            }
            break;
          }

          // 7. SÁT THỦ ẢNH VŨ: Tàng hình hóa 2 Phân Thân Bóng Đen lao chéo + Phi tiêu + Khắc Chữ X Đỏ Máu phát nổ!
          case 'death_mark_x': {
            if (actorWrap) actorWrap.style.opacity = p < 0.82 ? '0.2' : '1';
            // 2 Bóng đen phân thân lao chụm từ 2 góc sân vào mục tiêu!
            if (p < 0.45) {
              const dp = p / 0.45;
              [mainTo.x - 110, mainTo.x + 110].forEach(sx => {
                const sy = mainTo.y + (actor.side === 'ally' ? 95 : -95);
                const cx = sx + (mainTo.x - sx) * dp;
                const cy = sy + (mainTo.y - sy) * dp;
                ctx.globalCompositeOperation = 'source-over';
                ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
                ctx.strokeStyle = '#f43f5e';
                ctx.lineWidth = 2.5;
                ctx.fillRect(cx - 22, cy - 26, 44, 52);
                ctx.strokeRect(cx - 22, cy - 26, 44, 52);
              });
              ctx.globalCompositeOperation = 'lighter';
            }
            // Khắc Dấu Ấn Chữ X Đỏ Rực + Phi tiêu xoay quanh
            if (p >= 0.32) {
              const xp = Math.min(1, (p - 0.32) / 0.32);
              const r = 44;
              ctx.save();
              ctx.translate(mainTo.x, mainTo.y);
              const pulse = p > 0.68 ? 1 + Math.sin(p * 40) * 0.22 : 1;
              ctx.scale(pulse, pulse);
              ctx.strokeStyle = '#e11d48';
              ctx.lineWidth = 11 * (1 - Math.max(0, p - 0.8) * 4);
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(-r, -r); ctx.lineTo(-r + 2 * r * xp, -r + 2 * r * xp);
              ctx.moveTo(r, -r);  ctx.lineTo(r - 2 * r * xp, -r + 2 * r * xp);
              ctx.stroke();
              ctx.strokeStyle = '#ffe4e6';
              ctx.lineWidth = 3.5 * (1 - Math.max(0, p - 0.8) * 4);
              ctx.stroke();
              ctx.restore();
            }
            if (p > 0.72) {
              const ep = (p - 0.72) / 0.28;
              particles.forEach(pt => {
                ctx.fillStyle = '#fb7185';
                ctx.beginPath();
                ctx.arc(mainTo.x + pt.vx * ep * 1.2, mainTo.y + pt.vy * ep * 1.2, pt.sz * (1 - ep), 0, Math.PI * 2);
                ctx.fill();
              });
            }
            break;
          }

          // 8. CẬU BÉ THỜI GIAN: Thẻ lướt ngược về Bóng Hologram giữa sân + Vòm Đồng Hồ La Mã nổ tung!
          case 'chrono_rewind': {
            const cx = W / 2;
            const cy = actor.side === 'ally' ? H * 0.26 : H * 0.72;
            if (actorWrap && p > 0.25 && p < 0.78) {
              const lp = Math.sin(((p - 0.25) / 0.53) * Math.PI);
              actorWrap.style.transform = `translate(${(cx - from.x) * 0.75 * lp}px, ${(cy - from.y) * 0.75 * lp}px) scale(${1 + 0.28 * lp})`;
            }
            const rad = 64 + p * 34;
            ctx.save();
            ctx.translate(cx, cy);
            // Vòm năng lượng xanh ngọc
            const dome = ctx.createRadialGradient(0, 0, 8, 0, 0, rad);
            dome.addColorStop(0, `rgba(204, 251, 241, ${0.45 * Math.sin(p * Math.PI)})`);
            dome.addColorStop(0.7, `rgba(45, 212, 191, ${0.55 * (1 - p * 0.5)})`);
            dome.addColorStop(1, 'rgba(13, 148, 136, 0)');
            ctx.fillStyle = dome;
            ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();

            ctx.strokeStyle = `rgba(153, 246, 228, ${1 - p * 0.35})`;
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2); ctx.stroke();

            for (let h = 0; h < 12; h++) {
              const a = (h / 12) * Math.PI * 2;
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (rad - 12), Math.sin(a) * (rad - 12));
              ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
              ctx.stroke();
            }
            // 2 Kim đồng hồ quay ngược siêu tốc
            const h1 = -p * Math.PI * 7;
            const h2 = -p * Math.PI * 2.5;
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(h1) * (rad - 14), Math.sin(h1) * (rad - 14)); ctx.stroke();
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(h2) * (rad * 0.52), Math.sin(h2) * (rad * 0.52)); ctx.stroke();
            ctx.restore();
            break;
          }

          // 9. DIANA HUYẾT NGUYỆT: Thẻ lao vào tâm sân + Mặt Trăng Máu + Lưỡi Trăng Khuyết 360° & 3 Cầu Trăng!
          case 'blood_moon': {
            const cx = W / 2;
            const cy = actor.side === 'ally' ? H * 0.26 : H * 0.72;
            if (actorWrap && p < 0.85) {
              const lp = Math.sin((p / 0.85) * Math.PI);
              actorWrap.style.transform = `translate(${(cx - from.x) * 0.72 * lp}px, ${(cy - from.y) * 0.72 * lp}px) scale(${1 + 0.26 * lp})`;
            }
            // Trăng máu khổng lồ phía sau
            ctx.beginPath();
            ctx.arc(cx, cy - 15, 58, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(225, 29, 72, ${0.42 * Math.sin(p * Math.PI)})`;
            ctx.fill();

            // Lưỡi liềm Huyết Nguyệt xoay chém 360 độ
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(p * Math.PI * 3.2);
            const sc = 0.75 + p * 0.85;
            ctx.scale(sc, sc);
            ctx.fillStyle = `rgba(251, 113, 133, ${1 - p * 0.45})`;
            ctx.beginPath();
            ctx.arc(0, 0, 82, 0, Math.PI * 1.25);
            ctx.arc(-14, -10, 72, Math.PI * 1.2, 0.05, true);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // 3 Quả cầu trăng tím xoay quanh & cánh hoa huyết nguyệt bay tung
            for (let i = 0; i < 3; i++) {
              const a = p * 12 + (i * Math.PI * 2) / 3;
              ctx.beginPath();
              ctx.arc(cx + Math.cos(a) * 44, cy + Math.sin(a) * 28, 9, 0, Math.PI * 2);
              ctx.fillStyle = '#f0abfc';
              ctx.fill();
            }
            particles.slice(0, 22).forEach(pt => {
              ctx.fillStyle = '#f43f5e';
              ctx.beginPath();
              ctx.ellipse(cx + pt.vx * p * 1.3, cy + pt.vy * p * 1.1, 6, 3, pt.a + p * 5, 0, Math.PI * 2);
              ctx.fill();
            });
            break;
          }

          // 10. HỒ LY LỬA THIÊNG: Trái Tim Pha Lê Hồng Mê Hoặc + 3 Cầu Lửa Hồ Ly xoắn ốc + Dải Hút Máu!
          case 'charm_foxfire': {
            const fp = Math.min(1, p / 0.5);
            const hx = from.x + (mainTo.x - from.x) * fp;
            const hy = from.y + (mainTo.y - from.y) * fp;
            if (p < 0.62) {
              ctx.save();
              ctx.translate(hx, hy);
              ctx.scale(1.3 + Math.sin(p * 25) * 0.2, 1.3 + Math.sin(p * 25) * 0.2);
              ctx.fillStyle = '#f472b6';
              ctx.font = '900 32px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('❤', 0, 10);
              ctx.restore();
            }
            // 3 Ngọn lửa hồ ly xanh ngọc uốn lượn
            pts.forEach((pt, idx) => {
              const op = Math.min(1, Math.max(0, (p - 0.14) / 0.52));
              const wave = Math.sin(op * Math.PI * 3 + idx * 2) * 24 * (1 - op);
              const ox = from.x + (pt.x - from.x) * op + wave;
              const oy = from.y + (pt.y - from.y) * op;
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath(); ctx.arc(ox, oy, 11, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();
            });
            // Hút linh lực xanh lá bay ngược về Hồ Ly ở cuối chiêu!
            if (p > 0.62) {
              const dp = (p - 0.62) / 0.38;
              pts.forEach(pt => {
                const lx = pt.x + (from.x - pt.x) * dp;
                const ly = pt.y + (from.y - pt.y) * dp;
                ctx.fillStyle = '#4ade80';
                ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();
              });
            }
            break;
          }

          // 11. TINH LINH TINH TÚ: Sao Băng Hoàng Kim rơi chéo từ đỉnh trời + Cột Thánh Quang hồi máu toàn đội!
          case 'starlight_wish': {
            pts.forEach((pt, idx) => {
              const sp = Math.min(1, Math.max(0, p * 1.35 - idx * 0.05));
              // Sao băng vàng rơi xuống từng thẻ đồng đội
              if (sp < 0.45) {
                const fall = sp / 0.45;
                const sx = pt.x - 45 * (1 - fall);
                const sy = pt.y - 160 * (1 - fall);
                ctx.fillStyle = '#fef08a';
                ctx.font = '900 28px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('★', sx, sy);
              } else {
                const bp = (sp - 0.45) / 0.55;
                const alpha = Math.sin(bp * Math.PI);
                const grad = ctx.createLinearGradient(pt.x, pt.y - 150, pt.x, pt.y + 35);
                grad.addColorStop(0, 'rgba(254, 240, 138, 0)');
                grad.addColorStop(0.5, `rgba(250, 204, 21, ${alpha * 0.75})`);
                grad.addColorStop(1, `rgba(74, 222, 128, ${alpha * 0.9})`);
                ctx.fillStyle = grad;
                ctx.fillRect(pt.x - 28, pt.y - 150, 56, 185);

                // Vòng hào quang dưới chân & chữ thập xanh bay lên
                ctx.strokeStyle = `rgba(74, 222, 128, ${1 - bp})`;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.ellipse(pt.x, pt.y + 24, 34 * bp + 10, 12 * bp + 4, 0, 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = '#86efac';
                ctx.font = '900 18px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('✚', pt.x - 14, pt.y + 10 - bp * 45);
                ctx.fillText('✚', pt.x + 15, pt.y + 22 - bp * 52);
              }
            });
            break;
          }

          // 12. TỀ THIÊN ĐẠI THÁNH: Phóng to Gậy Như Ý Hoàng Kim xoay 360° cuốn bão lửa hất tung toàn đội địch!
          case 'monkey_cyclone': {
            const cx = W / 2;
            const cy = actor.side === 'ally' ? H * 0.27 : H * 0.72;
            if (actorWrap && p < 0.88) {
              const lp = Math.sin((p / 0.88) * Math.PI);
              actorWrap.style.transform = `translate(${(cx - from.x) * 0.78 * lp}px, ${(cy - from.y) * 0.78 * lp}px) scale(${1 + 0.25 * lp}) rotate(${p * 720}deg)`;
            }
            if (p > 0.28 && p < 0.86) {
              validTargets.forEach(u => { const tw = getWrap(u.side, u.slot); if (tw) tw.classList.add('knocked-air'); });
            }
            ctx.save();
            ctx.translate(cx, cy);
            for (let ring = 0; ring < 3; ring++) {
              ctx.strokeStyle = ring === 0 ? `rgba(250, 204, 21, ${0.9 * (1 - p * 0.4)})` : `rgba(249, 115, 22, ${0.75 * (1 - p * 0.4)})`;
              ctx.lineWidth = 8 - ring * 2;
              ctx.beginPath();
              ctx.arc(0, 0, 48 + ring * 26 + p * 22, p * 14 + ring, p * 14 + ring + Math.PI * 1.45);
              ctx.stroke();
            }
            ctx.rotate(p * Math.PI * 7.5);
            const staffLen = 112;
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 11;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-staffLen, 0); ctx.lineTo(staffLen, 0); ctx.stroke();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 13;
            ctx.beginPath(); ctx.moveTo(-staffLen, 0); ctx.lineTo(-staffLen + 26, 0); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(staffLen - 26, 0); ctx.lineTo(staffLen, 0); ctx.stroke();
            ctx.restore();
            break;
          }

          // 13. KIẾM THÁNH VÔ ẢNH: Biến mất khỏi sân, tia sét lục bảo Tuyệt Kỹ Alpha chém chữ Z siêu tốc qua 3 mục tiêu!
          case 'alpha_strike': {
            if (actorWrap) actorWrap.style.opacity = p < 0.82 ? '0.08' : '1';
            const nodes = [from, ...pts, from];
            const totalSegs = nodes.length - 1;
            const cur = p * totalSegs;
            const segIdx = Math.min(totalSegs - 1, Math.floor(cur));
            const segT = cur - segIdx;
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(nodes[0].x, nodes[0].y);
            for (let i = 1; i <= segIdx; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
            const hx = nodes[segIdx].x + (nodes[segIdx + 1].x - nodes[segIdx].x) * segT;
            const hy = nodes[segIdx].y + (nodes[segIdx + 1].y - nodes[segIdx].y) * segT;
            ctx.lineTo(hx, hy);
            ctx.stroke();
            ctx.strokeStyle = '#ecfdf5';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            pts.forEach((pt, idx) => {
              if (p > (idx + 0.6) / totalSegs) {
                ctx.save();
                ctx.translate(pt.x, pt.y);
                ctx.rotate(idx % 2 === 0 ? -0.65 : 0.65);
                ctx.strokeStyle = '#86efac';
                ctx.lineWidth = 8 * (1 - p * 0.6);
                ctx.beginPath(); ctx.moveTo(-48, 0); ctx.lineTo(48, 0); ctx.stroke();
                ctx.restore();
              }
            });
            break;
          }

          // 14. CHIẾN VƯƠNG BẤT TỬ: Hào quang Bất Tử Đỏ Rực + Lốc Đại Đao Lửa Băng bổ dọc cả cột!
          case 'rage_cleave': {
            if (actorWrap) {
              const lunge = Math.sin(p * Math.PI);
              actorWrap.style.transform = `translate(${(mainTo.x - from.x) * 0.72 * lunge}px, ${(mainTo.y - from.y) * 0.72 * lunge}px) scale(${1 + 0.28 * lunge})`;
            }
            ctx.beginPath();
            ctx.arc(from.x, from.y, 34 + Math.sin(p * 30) * 6, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(249, 115, 22, ${1 - p * 0.5})`;
            ctx.lineWidth = 4;
            ctx.stroke();
            if (p > 0.25) {
              const sp = (p - 0.25) / 0.75;
              ctx.save();
              ctx.translate(mainTo.x, mainTo.y);
              const grad = ctx.createLinearGradient(0, -95, 0, 95);
              grad.addColorStop(0, 'rgba(56, 189, 248, 0.95)');
              grad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
              grad.addColorStop(1, 'rgba(249, 115, 22, 0.95)');
              ctx.strokeStyle = grad;
              ctx.lineWidth = 18 * (1 - sp * 0.65);
              ctx.lineCap = 'round';
              ctx.beginPath(); ctx.moveTo(0, -92); ctx.lineTo(0, 92); ctx.stroke();
              ctx.restore();
            }
            break;
          }

          // 15. ĐAO PHỦ HUYẾT PHỦ: Nhảy vọt lên không bổ dọc Lưỡi Rìu Máy Chém Đỏ Thẫm chẻ đôi mục tiêu!
          case 'guillotine_axe': {
            if (actorWrap) {
              const jump = p < 0.46 ? Math.sin((p / 0.46) * Math.PI * 0.5) : Math.max(0, 1 - (p - 0.46) / 0.44);
              const dx = (mainTo.x - from.x) * 0.65 * Math.min(1, p * 1.9);
              const dy = (mainTo.y - from.y) * 0.65 * Math.min(1, p * 1.9) - jump * 85;
              actorWrap.style.transform = `translate(${dx}px, ${dy}px) scale(${1 + 0.28 * jump})`;
            }
            const drop = Math.min(1, p / 0.48);
            ctx.save();
            ctx.translate(mainTo.x, mainTo.y - 95 * (1 - drop * drop));
            ctx.rotate(-1.2 + drop * 1.25);
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.arc(0, 0, 56, -0.85, 0.85);
            ctx.lineTo(-10, 12);
            ctx.lineTo(-10, -12);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#fecaca';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.restore();
            if (p >= 0.48) {
              const ep = (p - 0.48) / 0.52;
              particles.forEach(pt => {
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(mainTo.x + pt.vx * ep * 1.1, mainTo.y + pt.vy * ep * 1.1, pt.sz * (1 - ep), 0, Math.PI * 2);
                ctx.fill();
              });
            }
            break;
          }

          // 16. LONG KỴ TRIỆU VÂN: Phóng Thương Bạch Ngân Long càn quét chữ S + tia sét bạc giật toàn hàng!
          case 'dragon_spear': {
            const sp = Math.min(1, p * 1.25);
            const lx = from.x + (mainTo.x - from.x) * sp;
            const ly = from.y + (mainTo.y - from.y) * sp;
            ctx.strokeStyle = '#93c5fd';
            ctx.lineWidth = 14 * (1 - p * 0.45);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.quadraticCurveTo(from.x - 55, (from.y + ly) / 2, lx, ly);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 5 * (1 - p * 0.45);
            ctx.stroke();
            if (p > 0.35) {
              const ep = (p - 0.35) / 0.65;
              ctx.save();
              ctx.translate(W / 2, mainTo.y);
              ctx.strokeStyle = `rgba(191, 219, 254, ${1 - ep})`;
              ctx.lineWidth = 12 * (1 - ep);
              ctx.beginPath();
              ctx.arc(0, 22, 115, Math.PI * 1.12, Math.PI * 1.88);
              ctx.stroke();
              ctx.restore();
            }
            break;
          }

          // 17. QUỶ KIẾM HẮC ÁM: Bung đôi cánh Quỷ Vương Đỏ Đen giữa sân + Đại Kiếm Tận Thế nổ toàn màn hình!
          case 'world_ender': {
            const cx = W / 2;
            const cy = actor.side === 'ally' ? H * 0.28 : H * 0.72;
            if (actorWrap && p < 0.86) {
              const lp = Math.sin((p / 0.86) * Math.PI);
              actorWrap.style.transform = `translate(${(cx - from.x) * 0.75 * lp}px, ${(cy - from.y) * 0.75 * lp - 24 * lp}px) scale(${1 + 0.34 * lp})`;
            }
            // Đôi cánh Quỷ Vương xòe rộng
            ctx.save();
            ctx.translate(cx, cy - 12);
            const wingSpan = 95 + Math.sin(p * Math.PI) * 35;
            [-1, 1].forEach(dir => {
              ctx.fillStyle = `rgba(185, 28, 28, ${0.75 * Math.sin(p * Math.PI)})`;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.quadraticCurveTo(dir * wingSpan * 0.65, -75, dir * wingSpan, -25);
              ctx.quadraticCurveTo(dir * wingSpan * 0.55, 10, dir * wingSpan * 0.75, 35);
              ctx.quadraticCurveTo(dir * 25, 15, 0, 12);
              ctx.fill();
            });
            ctx.restore();
            if (p >= 0.42) {
              const ep = (p - 0.42) / 0.58;
              ctx.strokeStyle = `rgba(248, 113, 113, ${1 - ep})`;
              ctx.lineWidth = 9 * (1 - ep);
              ctx.beginPath(); ctx.arc(cx, cy, 24 + ep * 145, 0, Math.PI * 2); ctx.stroke();
              pts.forEach(pt => {
                const lx = pt.x + (from.x - pt.x) * ep;
                const ly = pt.y + (from.y - pt.y) * ep;
                ctx.fillStyle = '#ef4444';
                ctx.beginPath(); ctx.arc(lx, ly, 6.5, 0, Math.PI * 2); ctx.fill();
              });
            }
            break;
          }

          // 18. HOÀNG TỬ LONG THƯƠNG: Nhảy dập xuống dựng Đấu Trường Đá Hoàng Kim Đại Địa Chấn!
          case 'cataclysm_crater': {
            const cx = W / 2;
            const cy = mainTo.y;
            if (actorWrap && p < 0.85) {
              const jump = Math.sin((p / 0.85) * Math.PI);
              actorWrap.style.transform = `translate(${(cx - from.x) * 0.7 * jump}px, ${(cy - from.y) * 0.7 * jump - 45 * Math.sin(p * Math.PI * 2)}px) scale(${1 + 0.25 * jump})`;
            }
            if (p >= 0.36) {
              const ep = (p - 0.36) / 0.64;
              ctx.save();
              ctx.translate(cx, cy + 8);
              for (let i = 0; i < 10; i++) {
                const a = (i / 10) * Math.PI * 2;
                const rx = Math.cos(a) * 108;
                const ry = Math.sin(a) * 42;
                const hRock = 28 * Math.sin(Math.min(1, ep * 2.2) * Math.PI * 0.5) * (1 - Math.max(0, ep - 0.7) * 2.5);
                ctx.fillStyle = '#eab308';
                ctx.beginPath();
                ctx.moveTo(rx - 10, ry);
                ctx.lineTo(rx, ry - hRock);
                ctx.lineTo(rx + 10, ry);
                ctx.closePath();
                ctx.fill();
              }
              ctx.scale(2.2, 0.85);
              ctx.strokeStyle = `rgba(253, 224, 71, ${1 - ep})`;
              ctx.lineWidth = 3.5;
              ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.stroke();
              ctx.restore();
            }
            break;
          }

          // 19. THẦN CÁ SẤU SA MẠC: Hóa khổng lồ giữa Bão Cát Lục Bảo Cổ Ngữ + Lưỡi Rìu Bán Nguyệt xoay tít!
          case 'desert_storm': {
            if (actorWrap) {
              const grow = Math.sin(p * Math.PI);
              actorWrap.style.transform = `scale(${1 + 0.36 * grow})`;
            }
            [from, mainTo].forEach((c, idx) => {
              ctx.save();
              ctx.translate(c.x, c.y);
              ctx.rotate(p * 10 * (idx === 0 ? 1 : -1));
              ctx.strokeStyle = idx === 0 ? `rgba(16, 185, 129, ${0.85 * (1 - p * 0.4)})` : `rgba(251, 191, 36, ${0.85 * (1 - p * 0.4)})`;
              ctx.lineWidth = 6;
              ctx.setLineDash([18, 10]);
              ctx.beginPath(); ctx.arc(0, 0, 44 + idx * 12, 0, Math.PI * 2); ctx.stroke();
              ctx.restore();
            });
            break;
          }

          // 20. THỢ SĂN BÓNG ĐÊM: 3 Vòng Ấn Bạc khóa mục tiêu + 3 Đại Tiễn Nỏ Bạc xuyên phá kích nổ!
          case 'silver_bolts': {
            pts.forEach(pt => {
              for (let r = 0; r < 3; r++) {
                if (p > r * 0.14) {
                  ctx.strokeStyle = r === 2 ? '#f43f5e' : '#e2e8f0';
                  ctx.lineWidth = 2.8;
                  ctx.beginPath();
                  ctx.arc(pt.x, pt.y, 18 + r * 11, 0, Math.PI * 2);
                  ctx.stroke();
                }
              }
            });
            for (let b = 0; b < 3; b++) {
              const bp = (p - b * 0.14) / 0.42;
              if (bp > 0 && bp < 1) {
                const bx = from.x + (mainTo.x - from.x) * bp;
                const by = from.y + (mainTo.y - from.y) * bp;
                const ang = Math.atan2(mainTo.y - from.y, mainTo.x - from.x);
                ctx.save();
                ctx.translate(bx, by);
                ctx.rotate(ang);
                ctx.strokeStyle = '#f8fafc';
                ctx.lineWidth = 5;
                ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(18, 0); ctx.stroke();
                ctx.restore();
              }
            }
            break;
          }

          // 21. PHÁO THỦ TÊN LỬA: Đầu Đạn Cá Mập khổng lồ lao vào giữa sân địch -> Nổ Nấm Khói Neon Hồng-Lam!
          case 'mega_rocket': {
            const cx = W / 2;
            const cy = actor.side === 'ally' ? H * 0.26 : H * 0.72;
            if (p < 0.48) {
              const fp = p / 0.48;
              const rx = from.x + (cx - from.x) * fp;
              const ry = from.y + (cy - from.y) * fp;
              const ang = Math.atan2(cy - from.y, cx - from.x);
              ctx.save();
              ctx.translate(rx, ry);
              ctx.rotate(ang);
              ctx.fillStyle = '#ec4899';
              ctx.beginPath();
              ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(-30, -14, 12, 28);
              ctx.fillStyle = '#fde047';
              ctx.beginPath(); ctx.arc(-34, 0, 10 + Math.random() * 6, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            } else {
              const ep = (p - 0.48) / 0.52;
              [ '#ec4899', '#38bdf8', '#fde047' ].forEach((col, i) => {
                ctx.strokeStyle = col;
                ctx.globalAlpha = 1 - ep;
                ctx.lineWidth = (12 - i * 3) * (1 - ep);
                ctx.beginPath();
                ctx.arc(cx, cy, 18 + ep * (135 - i * 24), 0, Math.PI * 2);
                ctx.stroke();
              });
              ctx.globalAlpha = 1;
              particles.forEach((pt, idx) => {
                ctx.fillStyle = idx % 2 === 0 ? '#f472b6' : '#38bdf8';
                ctx.beginPath();
                ctx.arc(cx + pt.vx * ep * 1.4, cy + pt.vy * ep * 1.2, pt.sz * 1.3 * (1 - ep), 0, Math.PI * 2);
                ctx.fill();
              });
            }
            break;
          }

          // 22. NHÀ THÁM HIỂM HOÀNG KIM: Sóng Bán Nguyệt Hoàng Kim khổng lồ càn quét xuyên toàn sân!
          case 'trueshot_barrage': {
            const ty = from.y + (mainTo.y - from.y) * Math.min(1.15, p * 1.35);
            const dir = mainTo.y < from.y ? -1 : 1;
            ctx.save();
            ctx.translate(W / 2, ty);
            ctx.scale(1, dir);
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 18 * (1 - p * 0.35);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(0, -35, 110, Math.PI * 0.18, Math.PI * 0.82);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 7 * (1 - p * 0.35);
            ctx.stroke();
            ctx.restore();
            break;
          }

          // 23. TAY SÚNG THANH TRỪNG: Trượt ngang vừa xả 22 viên đạn Ánh Sáng Đôi song song xuyên cột!
          case 'culling_barrage': {
            const strafe = Math.sin(p * Math.PI * 2) * 26;
            if (actorWrap) actorWrap.style.transform = `translateX(${strafe}px)`;
            const ang = Math.atan2(mainTo.y - from.y, mainTo.x - (from.x + strafe));
            for (let i = 0; i < 18; i++) {
              const bp = (p * 2.4 - i * 0.09);
              if (bp > 0 && bp < 1) {
                const lane = (i % 2 === 0 ? -9 : 9);
                const sx = from.x + strafe + lane;
                const bx = sx + (mainTo.x + lane - sx) * bp;
                const by = from.y + (mainTo.y - from.y) * bp;
                ctx.save();
                ctx.translate(bx, by);
                ctx.rotate(ang);
                ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#7dd3fc';
                ctx.fillRect(-14, -3, 28, 6);
                ctx.restore();
              }
            }
            break;
          }

          // 24. PHÁP SƯ BÓNG TỐI: 6 Quả Cầu Hư Không Tím Đen lơ lửng rồi dội liên hoàn vào mục tiêu!
          case 'dark_spheres': {
            for (let i = 0; i < 6; i++) {
              const orbitA = (i / 6) * Math.PI * 2 + p * 6;
              const ox = from.x + Math.cos(orbitA) * 44;
              const oy = from.y + Math.sin(orbitA) * 26 - 12;
              const fireT = Math.min(1, Math.max(0, (p - 0.18 - i * 0.08) / 0.36));
              const sx = ox + (mainTo.x - ox) * fireT;
              const sy = oy + (mainTo.y - oy) * fireT;
              ctx.fillStyle = '#9333ea';
              ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#f5d0fe';
              ctx.beginPath(); ctx.arc(sx - 3, sy - 3, 4.5, 0, Math.PI * 2); ctx.fill();
            }
            break;
          }

          // 25. HỘ VỆ HỎA TIỄN: Phóng Bàn Tay Sắt nối dây cáp sét kéo giật thẻ Hàng Sau địch tới trước mặt!
          case 'rocket_grab': {
            const ext = p < 0.44 ? (p / 0.44) : Math.max(0, 1 - (p - 0.44) / 0.44);
            const gx = from.x + (mainTo.x - from.x) * ext;
            const gy = from.y + (mainTo.y - from.y) * ext;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 5;
            ctx.setLineDash([8, 5]);
            ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(gx, gy); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(gx, gy, 15, 0, Math.PI * 2); ctx.fill();
            // Kéo giật vật lý thẻ mục tiêu về phía Hộ Vệ Hỏa Tiễn!
            const tWrap = validTargets[0] ? getWrap(validTargets[0].side, validTargets[0].slot) : null;
            if (tWrap && p >= 0.44 && p < 0.9) {
              const pull = 1 - ext;
              tWrap.style.transform = `translate(${(from.x - mainTo.x) * 0.58 * pull}px, ${(from.y - mainTo.y) * 0.58 * pull}px)`;
            }
            break;
          }

          // 26. ĐẠI CẦM SƯ THIÊN ÂM: Gảy sóng Khuông Nhạc Vàng-Lam hồi máu & phủ giáp giai điệu toàn đội!
          case 'crescendo_wave': {
            for (let w = 0; w < 4; w++) {
              const wp = (p * 1.4 - w * 0.14);
              if (wp > 0 && wp < 1) {
                ctx.strokeStyle = w % 2 === 0 ? `rgba(253, 224, 71, ${1 - wp})` : `rgba(56, 189, 248, ${1 - wp})`;
                ctx.lineWidth = 6 * (1 - wp * 0.5);
                ctx.beginPath();
                ctx.arc(from.x, from.y, 20 + wp * 165, 0, Math.PI * 2);
                ctx.stroke();
              }
            }
            pts.forEach(pt => {
              ctx.strokeStyle = `rgba(125, 211, 252, ${Math.sin(p * Math.PI)})`;
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(pt.x, pt.y, 34, 0, Math.PI * 2); ctx.stroke();
              ctx.fillStyle = '#fef08a';
              ctx.font = '900 18px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('♪', pt.x - 14, pt.y + 8 - p * 42);
              ctx.fillText('♫', pt.x + 14, pt.y + 18 - p * 48);
            });
            break;
          }

          // 27. TIỂU YÊU HỎA NGỤC: Thiên Thạch Hỏa Thần khổng lồ giáng chéo từ đỉnh trời nổ biển lửa!
          case 'inferno_meteor': {
            const cx = mainTo.x;
            const cy = mainTo.y;
            if (p < 0.48) {
              const fp = p / 0.48;
              const mx = cx + 95 * (1 - fp);
              const my = cy - 190 * (1 - fp);
              ctx.fillStyle = '#ea580c';
              ctx.beginPath(); ctx.arc(mx, my, 32, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath(); ctx.arc(mx - 4, my + 4, 18, 0, Math.PI * 2); ctx.fill();
            } else {
              const ep = (p - 0.48) / 0.52;
              pts.forEach(pt => {
                const rad = 16 + ep * 58;
                const g = ctx.createRadialGradient(pt.x, pt.y, 4, pt.x, pt.y, rad);
                g.addColorStop(0, `rgba(254, 240, 138, ${1 - ep})`);
                g.addColorStop(0.55, `rgba(249, 115, 22, ${0.85 * (1 - ep)})`);
                g.addColorStop(1, 'rgba(220, 38, 38, 0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2); ctx.fill();
              });
            }
            break;
          }

          // 28. CHIẾN BINH BẤT KHUẤT (TRỜI SẬP THIÊN THẠCH) & NỮ THẦN THÁI DƯƠNG (CỘT LỬA MẶT TRỜI)
          default: {
            if (heroId === 'chien_than') {
              // Thẻ Chiến Binh nhảy vọt khuất lên trời -> Vòng đỏ cảnh báo -> Đáp xuống như Thiên Thạch Lửa!
              if (actorWrap) {
                if (p < 0.44) {
                  const up = p / 0.44;
                  actorWrap.style.transform = `translateY(${-340 * up}px) scale(${1 + 0.3 * up})`;
                } else if (p < 0.78) {
                  const down = (p - 0.44) / 0.34;
                  const tx = (mainTo.x - from.x) * 0.8;
                  const ty = -320 * (1 - down) + (mainTo.y - from.y) * 0.75 * down;
                  actorWrap.style.transform = `translate(${tx}px, ${ty}px) scale(1.3)`;
                } else {
                  actorWrap.style.transform = '';
                }
              }
              // Vòng tròn cảnh báo Trời Sập dưới mặt đất hàng trước địch
              ctx.save();
              ctx.translate(W / 2, mainTo.y);
              ctx.scale(1.8, 0.45);
              ctx.strokeStyle = '#ef4444';
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.arc(0, 0, 68 * Math.min(1, p * 2.2), 0, Math.PI * 2); ctx.stroke();
              ctx.restore();
            }

            // Cột lửa Thái Dương / Sóng lửa chấn địa trên toàn bộ các mục tiêu!
            if (p > 0.36) {
              const ep = (p - 0.36) / 0.64;
              const alpha = Math.sin(ep * Math.PI);
              pts.forEach(pt => {
                const pillar = ctx.createLinearGradient(pt.x, -30, pt.x, pt.y + 35);
                pillar.addColorStop(0, 'rgba(251, 146, 60, 0)');
                pillar.addColorStop(0.5, `rgba(249, 115, 22, ${alpha * 0.85})`);
                pillar.addColorStop(1, `rgba(254, 240, 138, ${alpha})`);
                ctx.fillStyle = pillar;
                ctx.fillRect(pt.x - 32, -30, 64, pt.y + 65);

                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 14 + ep * 52, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(253, 224, 71, ${1 - ep})`;
                ctx.lineWidth = 5 * (1 - ep);
                ctx.stroke();
              });
            }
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

  return { playBasicAttack, playSkill };
})();
