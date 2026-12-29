// Tướng 3D + sàn đấu 3D cho màn đánh (three.js). Gắn thêm lên giao diện thẻ có sẵn, không thay luật chơi.
//  - Lớp sau (dưới thẻ): sàn đấu Blender (models/arena.glb), lò lửa, tàn lửa bay.
//  - Lớp trước (trên thẻ): tướng 3D đứng trong khung thẻ, đầu nhô khỏi khung; tự đánh/trúng đòn/chết/ăn mừng.
// game.js chỉ cần gọi window.HERO3D.attach(stageEl, battle, opts) mỗi lần vẽ màn đánh.
import * as THREE from 'three';
import { GLTFLoader } from './lib/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/addons/libs/meshopt_decoder.module.js';
import { clone as skClone } from './lib/addons/utils/SkeletonUtils.js';
import { Particles } from './lib/fx.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const gltfCache = {};
const loadHero = id => gltfCache[id] || (gltfCache[id] = loader.loadAsync(`models/h3d/${id}.glb`).catch(() => null));
let INDEX = null;
const loadIndex = () => INDEX || (INDEX = fetch('models/h3d/index.json').then(r => r.json()).then(l => Object.fromEntries(l.map(h => [h.id, h]))).catch(() => ({})));

function canWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
const OK = canWebGL();

// Hoa văn vẽ bằng canvas: trận pháp, vùng mờ, vạch sáng, cột nắng
function floorEmblem() {
  const mk = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const gold = mk(1024, 1024, g => {
    g.translate(512, 512); g.strokeStyle = '#fff'; g.fillStyle = '#fff';
    [[500, 6], [478, 2], [400, 3], [388, 1.5], [250, 2]].forEach(([r, w]) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
    g.font = 'bold 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const gl = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
    for (let i = 0; i < 36; i++) { g.save(); g.rotate(i / 36 * Math.PI * 2); g.fillText(gl[i % gl.length], 0, -440); g.restore(); }
    // ngôi sao 8 cánh
    g.lineWidth = 3; g.beginPath();
    for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 175 : 388; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.stroke();
    for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI * 2 + k * Math.PI / 4; g.lineTo(Math.cos(a) * 388, Math.sin(a) * 388); } g.lineWidth = 1.5; g.stroke(); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 400, Math.sin(a) * 400, 16, 0, Math.PI * 2); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(Math.cos(a) * 400, Math.sin(a) * 400, 6, 0, Math.PI * 2); g.fill(); }
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 500); rg.addColorStop(0, 'rgba(255,255,255,0.22)'); rg.addColorStop(0.5, 'rgba(255,255,255,0.05)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 500, 0, Math.PI * 2); g.fill();
  });
  const inner = mk(512, 512, g => {
    g.translate(256, 256); g.strokeStyle = '#fff'; g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, 246, 0, Math.PI * 2); g.stroke();
    g.setLineDash([14, 10]); g.beginPath(); g.arc(0, 0, 226, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = i / 3 * Math.PI * 2 + k * Math.PI / 3 - Math.PI / 2; g.lineTo(Math.cos(a) * 226, Math.sin(a) * 226); } g.stroke(); }
  });
  const fade = mk(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const line = mk(256, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.2, '#000'); gx.addColorStop(0.8, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gx; g.fillRect(0, 0, w, h);
  });
  const ray = mk(64, 256, (g, w, h) => {
    const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gx; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, h); gy.addColorStop(0, 'rgba(0,0,0,0.9)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, w, h);
  });
  return { gold, inner, fade, line, ray };
}

// Bộ sàn theo chế độ/ải: màu đá, sương, trận pháp, lửa lò, hạt bay
//  fx: ember (tàn lửa bay lên) | snow (tuyết rơi) | firefly (đom đóm) | sand (cát bay ngang) | spark (tia phép) | ash (tro đỏ rơi) | star (sao lấp lánh)
const FLOOR_THEMES = {
  colosseum: { tile: 0x8a8f9c, bg: 0x0b0806, emb: 0xd99a3a, inner: 0x4fb4e8, fire: [0xff5a10, 0xffd27a], wall: 0x5a4a3c, fx: 'ember' },
  forest:    { tile: 0x7f9a78, bg: 0x06100a, emb: 0x8fdc6a, inner: 0xd9f99d, fire: [0x7cff4a, 0xe6ffb0], wall: 0x3c4a34, fx: 'firefly' },
  ice:       { tile: 0xb8d4ee, bg: 0x08121e, emb: 0x8fe3ff, inner: 0xffffff, fire: [0x3aa0ff, 0xc8f0ff], wall: 0x5a7088, fx: 'snow' },
  desert:    { tile: 0xd6b07a, bg: 0x1a1006, emb: 0xffc857, inner: 0xff8a3a, fire: [0xff7a1a, 0xffe08a], wall: 0x8a6a40, fx: 'sand' },
  arcane:    { tile: 0x8e88c0, bg: 0x0c0818, emb: 0xb69cff, inner: 0x7dd3fc, fire: [0x9b5cff, 0xe0ccff], wall: 0x4a4070, fx: 'spark' },
  blood:     { tile: 0x9a6060, bg: 0x160405, emb: 0xff4a4a, inner: 0xffa0a0, fire: [0xff2020, 0xffb070], wall: 0x5a2a2a, fx: 'ash' },
  abyss:     { tile: 0x5a5470, bg: 0x050308, emb: 0x9b6bff, inner: 0xff5ae0, fire: [0x7a3cff, 0xff8ae8], wall: 0x2a2238, fx: 'spark' },
  war:       { tile: 0xb8ab90, bg: 0x120c06, emb: 0xffd166, inner: 0xffffff, fire: [0xff6a10, 0xfff0a0], wall: 0x6a5434, fx: 'ember' },
  galaxy:    { tile: 0x7080b8, bg: 0x03051a, emb: 0x7dd3fc, inner: 0xf0abfc, fire: [0x38bdf8, 0xe0f2fe], wall: 0x283460, fx: 'star' },
  marble:    { tile: 0xe6dfd0, bg: 0x14110a, emb: 0xffe08a, inner: 0xffffff, fire: [0xffb020, 0xfff6c0], wall: 0x8a7e66, fx: 'star' },
  storm:     { tile: 0x8a94a8, bg: 0x070a12, emb: 0xfacc15, inner: 0x93c5fd, fire: [0xfde047, 0xffffff], wall: 0x3a4250, fx: 'spark' },
  toxic:     { tile: 0x86a070, bg: 0x070e04, emb: 0xa3e635, inner: 0x4ade80, fire: [0x84cc16, 0xecfccb], wall: 0x3a4a2a, fx: 'firefly' },
  lava:      { tile: 0x8a5a48, bg: 0x140602, emb: 0xff6a1a, inner: 0xffd27a, fire: [0xff3a00, 0xffc04a], wall: 0x4a2a1c, fx: 'ember' },
};
function themeFor(b) {
  if (!b) return 'colosseum';
  const m = b.meta || {};
  if (b.mode === 'pve') return ['forest', 'ice', 'desert', 'arcane', 'blood', 'abyss', 'war', 'galaxy'][m.chapIdx] || 'colosseum';
  if (b.mode === 'dungeon') return { fire: 'lava', ice: 'ice', wind: 'forest', earth: 'desert', lightning: 'storm', poison: 'toxic', holy: 'marble', dark: 'abyss' }[m.elem] || 'arcane';
  if (b.mode === 'tower') return m.isBoss ? 'abyss' : 'arcane';
  if (b.mode === 'cup') return 'marble';
  if (b.mode === 'worldboss') return 'lava';
  return 'colosseum'; // PvP: đấu trường la mã
}
// Gạch tường vẽ bằng canvas
let BRICK = null;
function brickTex() {
  if (BRICK) return BRICK;
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#2a2622'; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 8; r++) for (let k = -1; k < 9; k++) {
    const x = k * 64 + (r % 2) * 32, y = r * 32, v = 150 + Math.random() * 70;
    g.fillStyle = `rgb(${v},${v * 0.95},${v * 0.88})`; g.fillRect(x + 2, y + 2, 60, 28);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 2, y + 24, 60, 6);
  }
  BRICK = new THREE.CanvasTexture(c); BRICK.colorSpace = THREE.SRGBColorSpace; BRICK.wrapS = BRICK.wrapT = THREE.RepeatWrapping; BRICK.repeat.set(10, 2.2);
  return BRICK;
}

// ---------------- SÀN ĐẤU (lớp sau) ----------------
class Floor {
  constructor(stage, themeName) {
    const TH = this.th = FLOOR_THEMES[themeName] || FLOOR_THEMES.colosseum;
    this.cvs = document.createElement('canvas');
    this.cvs.className = 'h3d-floor';
    stage.prepend(this.cvs);
    this.r = new THREE.WebGLRenderer({ canvas: this.cvs, antialias: false, powerPreference: 'low-power' });
    this.r.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.25;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(TH.bg);
    s.fog = new THREE.Fog(TH.bg, 16, 34);
    this.cam = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
    s.add(new THREE.HemisphereLight(0xcfe3ff, 0x2a1a10, 0.55));
    const sun = new THREE.DirectionalLight(0xffe6c0, 1.2); sun.position.set(-3, 9, 6); s.add(sun);
    // Trận pháp khảm vàng lớn giữa sân + vòng rune xanh quay ngược
    const emb = floorEmblem();
    this.runes = [];
    [[3.4, TH.emb, 0.42, emb.gold], [2.35, TH.inner, 0.32, emb.inner]].forEach(([R, c, o, map], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), new THREE.MeshBasicMaterial({ map, color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(0, 0.1 + i * 0.004, 0); s.add(m); this.runes.push(m);
    });
    // Vùng hai phe: ánh xanh phía ta (gần), ánh đỏ phía địch (xa), mờ dần về chiến tuyến
    const zone = (color, z, flip) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.5), new THREE.MeshBasicMaterial({ map: emb.fade, color, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; if (flip) m.rotation.z = Math.PI; m.position.set(0, 0.085, z); s.add(m); return m;
    };
    this.zoneA = zone(0x1d6fe0, 3.25, true);
    this.zoneE = zone(0xd0302a, -3.25, false);
    // Chiến tuyến: vạch vàng phát sáng chia đôi sân
    const lineMat = new THREE.MeshBasicMaterial({ map: emb.line, color: TH.emb, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    this.line = new THREE.Mesh(new THREE.PlaneGeometry(11, 0.4), lineMat);
    this.line.rotation.x = -Math.PI / 2; this.line.position.set(0, 0.115, 0); s.add(this.line);
    // Cột nắng chiếu xiên từ trên xuống
    this.rays = [];
    [[-2.6, -1.5, 0.9], [0.4, -3.2, 1.3], [3.0, -0.6, 0.8]].forEach(([x, z, w], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 9), new THREE.MeshBasicMaterial({ map: emb.ray, color: new THREE.Color(TH.fire[1]).lerp(new THREE.Color(0xffffff), 0.5), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.position.set(x, 4.2, z); m.rotation.z = 0.32; m.userData.ph = i * 2.1; s.add(m); this.rays.push(m);
    });
    // Đèn màu hai phe làm bóng đá sàn ánh xanh/đỏ
    const la = new THREE.PointLight(0x4f8cff, 10, 13); la.position.set(0, 3.2, 3.6); s.add(la);
    const le = new THREE.PointLight(0xff4a3a, 10, 13); le.position.set(0, 3.2, -3.6); s.add(le);
    const lc = new THREE.PointLight(TH.emb, 7, 6); lc.position.set(0, 1.2, 0); s.add(lc);
    this.teamLights = [la, le, lc];
    // Tường đấu trường vòng cung phía sau + nền ngoài sân: lấp kín phần trên màn hình
    const wallMat = new THREE.MeshStandardMaterial({ map: brickTex(), color: TH.wall, roughness: 0.9, side: THREE.BackSide, emissive: new THREE.Color(TH.wall).multiplyScalar(1.3), emissiveMap: brickTex(), fog: false });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(10.2, 10.2, 7, 64, 1, true, Math.PI - 1.35, 2.7), wallMat);
    wall.position.set(0, 3.0, 0.6); s.add(wall);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd4b06a, roughness: 0.35, metalness: 0.9, emissive: 0x2a1c04 });
    [0.25, 2.2].forEach(y => { const t = new THREE.Mesh(new THREE.CylinderGeometry(10.1, 10.1, 0.14, 64, 1, true, Math.PI - 1.35, 2.7), trimMat); t.material.side = THREE.DoubleSide; t.position.set(0, y - 0.5 + 0.5, 0.6); s.add(t); });
    const gTex = brickTex().clone(); gTex.repeat.set(14, 14); gTex.needsUpdate = true;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: gTex, color: new THREE.Color(TH.wall).multiplyScalar(0.9), roughness: 0.8 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.5; s.add(ground);
    // Đèn tường: hắt màu lửa lên gạch
    [-5.5, -1.8, 1.8, 5.5].forEach(x => { const l = new THREE.PointLight(TH.fire[0], 9, 7); l.position.set(x, 0.9, -7.2); s.add(l); });
    const back = new THREE.DirectionalLight(new THREE.Color(TH.emb).lerp(new THREE.Color(0xffffff), 0.5), 1.4); back.position.set(0, 6, 9); back.target.position.set(0, 0, -9); s.add(back, back.target);
    this.parts = new Particles(s, 700);
    this.fires = [];
    this.lights = [];
    loader.load('models/arena.glb', g => {
      const m = g.scene; s.add(m);
      m.updateMatrixWorld(true);
      m.traverse(o => {
        if (/^Fire_/.test(o.name)) this.fires.push(o.getWorldPosition(new THREE.Vector3()));
        if (/^(Slot|MidRing|MidLine)/.test(o.name)) o.visible = false; // ô lục giác cũ: thay bằng bệ đá dưới từng tướng
        const mt = o.isMesh && o.material;
        if (mt && /Rune/.test(mt.name)) mt.emissiveIntensity = 0.8;
        else if (mt && /^Stone/.test(mt.name) && !mt.userData.tuned) { mt.userData.tuned = 1; mt.color.multiply(new THREE.Color(TH.tile)); mt.roughness = 0.42; mt.metalness = 0.2; } // đá xám xanh, hơi bóng để bắt ánh đèn hai phe
      });
      this.fires.forEach(p => { const l = new THREE.PointLight(TH.fire[0], 6, 7); l.position.copy(p).y += 0.4; s.add(l); this.lights.push(l); });
    });
  }
  resize(w, h) {
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    // Nhìn từ phía phe ta, chếch cao: phe địch ở xa (trên màn hình), phe ta ở gần
    const d = 10.5 / Math.min(1, this.cam.aspect * 1.45);
    this.cam.position.set(0, d * 0.78, d * 0.62);
    this.cam.lookAt(0, 0, 0.4);
    this.cam.updateProjectionMatrix();
  }
  frame(dt, t) {
    this.runes[0].rotation.z += dt * 0.08; this.runes[1].rotation.z -= dt * 0.16;
    this.runes[0].material.opacity = 0.38 + Math.sin(t * 1.3) * 0.07;
    this.line.material.opacity = 0.5 + Math.sin(t * 2.2) * 0.15;
    this.zoneA.material.opacity = 0.45 + Math.sin(t * 0.9) * 0.08; this.zoneE.material.opacity = 0.45 + Math.sin(t * 0.9 + 2) * 0.08;
    this.rays.forEach(m => { m.material.opacity = 0.11 + Math.sin(t * 0.5 + m.userData.ph) * 0.06; m.lookAt(this.cam.position.x, m.position.y, this.cam.position.z); m.rotateZ(0.3); });
    this.teamLights[2].intensity = 6 + Math.sin(t * 2.2) * 1.5;
    this.fires.forEach(p => this.parts.emit(p, 2, { color: this.th.fire[0], color2: this.th.fire[1], radius: 0.25, flat: true, speed: 0.25, up: 1.6, size: 0.32, life: 0.55, drag: 0.6 }));
    if (Math.random() < 0.35) this.parts.emit(new THREE.Vector3((Math.random() - 0.5) * 8, 0.12, (Math.random() - 0.5) * 0.4), 1, { color: 0xffe08a, color2: 0xff9a3a, speed: 0.05, up: 0.6, size: 0.07, life: 1.6, drag: 0.3 }); // tia lửa trên chiến tuyến
    this.ambient();
    this.lights.forEach((l, i) => l.intensity = 5.5 + Math.sin(t * 9 + i * 2) * 0.8 + Math.random() * 0.6);
    this.parts.update(dt);
    this.r.render(this.scene, this.cam);
  }
  ambient() {
    const P = this.parts, rnd = n => (Math.random() - 0.5) * n, V = (x, y, z) => new THREE.Vector3(x, y, z), f = this.th.fire;
    switch (this.th.fx) {
      case 'snow': if (Math.random() < 0.9) P.emit(V(rnd(14), 6, rnd(14) - 1), 1, { color: 0xffffff, color2: 0xdbeafe, speed: 0.3, up: -0.9, size: 0.1, life: 6, drag: 0.1 }); break;
      case 'firefly': if (Math.random() < 0.3) P.emit(V(rnd(10), 0.3 + Math.random() * 1.5, rnd(10)), 1, { color: this.th.emb, color2: 0xfef9c3, speed: 0.3, up: 0.1, size: 0.12, life: 3, drag: 0.2 }); break;
      case 'sand': if (Math.random() < 0.8) P.emit(V(-7, 0.2 + Math.random() * 1.2, rnd(12)), 1, { color: 0xf5d08a, color2: 0xc8964a, dir: V(3, 0.2, 0), spread: 0.2, speed: 1, size: 0.06, life: 4, drag: 0 }); break;
      case 'spark': if (Math.random() < 0.5) P.emit(V(rnd(10), 0.15, rnd(10)), 1, { color: this.th.emb, color2: this.th.inner, speed: 0.1, up: 1.3, size: 0.08, life: 1.8, drag: 0.4 }); break;
      case 'ash': if (Math.random() < 0.6) P.emit(V(rnd(13), 5, rnd(12)), 1, { color: 0xff5a3a, color2: 0x3a0a0a, speed: 0.3, up: -0.6, size: 0.08, life: 6, drag: 0.1 }); break;
      case 'star': if (Math.random() < 0.5) P.emit(V(rnd(12), 0.5 + Math.random() * 3, rnd(10) - 2), 1, { color: 0xffffff, color2: this.th.emb, speed: 0.05, size: 0.1, life: 1.4, drag: 1 }); break;
      default: if (Math.random() < 0.5) P.emit(V(rnd(9), 0.2, rnd(9)), 1, { color: f[1], color2: f[0], speed: 0.1, up: 0.9, size: 0.09, life: 2.4, drag: 0.2 });
    }
  }
  dispose() { this.r.dispose(); this.cvs.remove(); }
}

// ---------------- TƯỚNG (lớp trước) ----------------
const glow = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();

// Bệ đá bát giác viền vàng + vòng rune màu hệ (dựng bằng code, rất nhẹ)
const PED = (() => {
  const stone = new THREE.MeshStandardMaterial({ color: 0x3a3732, roughness: 0.85, metalness: 0.05 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 0.9 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4b06a, roughness: 0.35, metalness: 0.9, emissive: 0x3a2a08 });
  return {
    base: new THREE.CylinderGeometry(0.5, 0.56, 0.12, 8), top: new THREE.CylinderGeometry(0.44, 0.5, 0.07, 8),
    rim: new THREE.TorusGeometry(0.455, 0.018, 6, 8), ring: new THREE.RingGeometry(0.3, 0.38, 48), stone, dark, gold
  };
})();
function makePedestal(color) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(PED.base, PED.dark); b.position.y = -0.13; g.add(b);
  const t = new THREE.Mesh(PED.top, PED.stone); t.position.y = -0.035; g.add(t);
  const r = new THREE.Mesh(PED.rim, PED.gold); r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI / 8; r.position.y = 0.0; g.add(r);
  const ring = new THREE.Mesh(PED.ring, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.004; g.add(ring);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: glow, color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.006; g.add(halo);
  g.userData = { ring, halo };
  return g;
}

// ---------- VÒNG HÀO QUANG DƯỚI CHÂN THEO CẤP BẬC (Trắng → Đỏ Rồng) ----------
// Bậc 0: vòng đơn · 1: thêm vòng rune xoay ngược · 2: vòng chữ cổ · 3: + quả cầu sáng bay quanh
// 4: + lục giác tinh + đốm sáng bốc lên · 5: + cột sáng xoay + vòng gai ngoài, tất cả nhanh và rực hơn
const AURA_COLORS = ['#cbd5e1', '#4ade80', '#60a5fa', '#c084fc', '#f59e0b', '#ef4444'];
const auraTexCache = {};
function auraTex(kind, tier) {
  const key = kind + tier; if (auraTexCache[key]) return auraTexCache[key];
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), m = S / 2; g.translate(m, m); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; g.shadowColor = '#fff'; g.shadowBlur = 6;
  const circ = (r, w, dash) => { g.lineWidth = w * 1.7; g.setLineDash(dash || []); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); };
  if (kind === 'runes') {
    circ(118, 3); circ(102, 1.5);
    const n = 12 + tier * 4;
    for (let i = 0; i < n; i++) { // ký tự cổ giả: các nét gạch/tam giác ngẫu nhiên cố định theo i
      g.save(); g.rotate(i / n * Math.PI * 2); g.translate(0, -110); g.lineWidth = 3.4; g.scale(1.3, 1.3);
      const t = (i * 7 + tier) % 4; g.beginPath();
      if (t === 0) { g.moveTo(-4, -5); g.lineTo(0, 5); g.lineTo(4, -5); }
      else if (t === 1) { g.moveTo(-4, 0); g.lineTo(4, 0); g.moveTo(0, -5); g.lineTo(0, 5); }
      else if (t === 2) { g.arc(0, 0, 4, 0, Math.PI * 2); }
      else { g.moveTo(-4, -5); g.lineTo(4, -5); g.lineTo(-4, 5); g.lineTo(4, 5); }
      g.stroke(); g.restore();
    }
    if (tier >= 2) { circ(84, 2, [10, 6]); }
  } else if (kind === 'ticks') {
    circ(124, 2);
    for (let i = 0; i < 48; i++) { g.save(); g.rotate(i / 48 * Math.PI * 2); g.lineWidth = i % 4 ? 2.6 : 5; g.beginPath(); g.moveTo(0, -124); g.lineTo(0, i % 4 ? -116 : -106); g.stroke(); g.restore(); }
  } else if (kind === 'hex') {
    g.lineWidth = 4.5;
    for (const off of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = off + i / 3 * Math.PI * 2 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 100, Math.sin(a) * 100); } g.stroke(); }
    circ(100, 1.5); circ(52, 2);
  } else if (kind === 'spikes') {
    g.lineWidth = 3.6; const n = 24; g.beginPath();
    for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 106 : 126; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    g.stroke();
  } else if (kind === 'beam') { // dải dọc mờ dần lên trên cho cột sáng
    g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createLinearGradient(0, S, 0, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; for (let x = 0; x < S; x += 32) g.fillRect(x + 4, 0, 14, S);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (auraTexCache[key] = t);
}
const addMat = (map, color, opacity) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
function makeAura(tier) {
  tier = Math.max(0, Math.min(5, tier | 0));
  const col = new THREE.Color(AURA_COLORS[tier]).multiplyScalar(1.25), g = new THREE.Group(), parts = [];
  const flat = (kind, size, op, spin, y = 0.01) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), addMat(auraTex(kind, tier), col, op));
    m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); parts.push({ m, spin, op }); return m;
  };
  if (tier >= 1) flat('ticks', 1.42 + tier * 0.05, 0.95, -0.35 - tier * 0.08);
  if (tier >= 2) flat('runes', 1.2, 1, 0.5 + tier * 0.1, 0.012);
  if (tier >= 4) flat('hex', 1.0, 0.95, -0.7, 0.014);
  if (tier >= 5) flat('spikes', 1.85, 0.9, 0.25, 0.008);
  const orbs = [];
  if (tier >= 3) {
    const n = tier === 3 ? 2 : tier === 4 ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: col.clone().lerp(new THREE.Color('#fff'), 0.35), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.scale.setScalar(0.24 + tier * 0.02); g.add(sp); orbs.push({ sp, a: i / n * Math.PI * 2 });
    }
  }
  const motes = [];
  if (tier >= 4) for (let i = 0; i < (tier === 4 ? 8 : 14); i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.scale.setScalar(0.1); g.add(sp); motes.push({ sp, a: Math.random() * 6.3, r: 0.25 + Math.random() * 0.35, t: Math.random(), v: 0.35 + Math.random() * 0.35 });
  }
  let beam = null;
  if (tier >= 5) {
    beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 1.5, 24, 1, true), addMat(auraTex('beam', tier), col, 0.32));
    beam.position.y = 0.75; g.add(beam);
  }
  return { g, parts, orbs, motes, beam, tier };
}
function tickAura(a, dt, now, live) {
  const sp = 1 + a.tier * 0.12;
  a.parts.forEach(p => { p.m.rotation.z += dt * p.spin * sp; p.m.material.opacity = p.op * live * (0.8 + Math.sin(now * 2.2 + p.spin * 9) * 0.2); });
  a.orbs.forEach((o, i) => {
    o.a += dt * (1.6 + a.tier * 0.2);
    o.sp.position.set(Math.cos(o.a) * 0.62, 0.18 + Math.sin(now * 3 + i) * 0.08, Math.sin(o.a) * 0.62);
    o.sp.material.opacity = live;
  });
  a.motes.forEach(m => {
    m.t += dt * m.v; if (m.t > 1) { m.t = 0; m.a = Math.random() * 6.3; m.r = 0.25 + Math.random() * 0.35; }
    m.sp.position.set(Math.cos(m.a) * m.r, m.t * 1.3, Math.sin(m.a) * m.r);
    m.sp.material.opacity = Math.sin(m.t * Math.PI) * live;
  });
  if (a.beam) { a.beam.rotation.y += dt * 0.8; a.beam.material.opacity = (0.26 + Math.sin(now * 2.5) * 0.08) * live; }
}

class Heroes {
  constructor(stage) {
    this.cvs = document.createElement('canvas');
    this.cvs.className = 'h3d-heroes';
    stage.appendChild(this.cvs);
    this.r = new THREE.WebGLRenderer({ canvas: this.cvs, antialias: true, alpha: true });
    this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.35;
    const s = this.scene = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);
    this.cam.position.z = 1000;
    s.add(new THREE.HemisphereLight(0xffffff, 0x554433, 2.8));
    const key = new THREE.DirectionalLight(0xffe6c0, 1.6); key.position.set(-0.4, 0.8, 1); s.add(key);
    const rim = new THREE.DirectionalLight(0x8fb8ff, 1.4); rim.position.set(0.6, 0.6, -1); s.add(rim);
    this.units = new Map(); // unit object -> view
  }
  resize(w, h) {
    this.w = w; this.h = h;
    this.r.setSize(w, h, false);
    Object.assign(this.cam, { left: 0, right: w, top: 0, bottom: -h });
    this.cam.updateProjectionMatrix();
  }
  async add(u, color) {
    const g = await loadHero(u.hero.id);
    if (!g || this.dead) return;
    const root = skClone(g.scene);
    root.traverse(o => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      o.material = o.material.clone();
      const m = o.material;
      if (!m.emissiveMap && m.map) { m.emissiveMap = m.map; m.emissive.setScalar(1); m.emissiveIntensity = 0.55; }
      m.transparent = true;
    });
    const holder = new THREE.Group();
    holder.add(root);
    // Vòng sáng màu hệ dưới chân + bóng đổ
    const c = new THREE.Color(color || '#d4b06a');
    const pad = makePedestal(c);
    // Vòng hào quang theo cấp bậc thẻ (rarity 0..5)
    const aura = makeAura(u.card ? u.card.rarity : 0); pad.add(aura.g);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: glow, color: 0x000000, transparent: true, opacity: 0.8, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.19; pad.add(shadow);
    this.scene.add(pad, holder);
    const mixer = new THREE.AnimationMixer(root);
    const acts = {};
    g.animations.forEach(cl => { acts[cl.name] = mixer.clipAction(cl); });
    ['attack', 'cast', 'hit', 'die'].forEach(n => { if (acts[n]) { acts[n].setLoop(THREE.LoopOnce); acts[n].clampWhenFinished = true; } });
    const v = { u, root, holder, pad, shadow, aura, mixer, acts, cur: null, dead: false, busy: 0, fade: 1, lastHp: u.hp, phase: Math.random() * 6 };
    mixer.addEventListener('finished', e => {
      if (v.dead) return;
      if (e.action === acts.attack || e.action === acts.cast || e.action === acts.hit) { v.busy = 0; this.play(v, 'idle', 0.25); }
    });
    this.units.set(u, v);
    if (u.hp <= 0) { v.dead = true; v.fade = 0; this.play(v, 'die', 0); } else this.play(v, 'idle', 0);
    const wrap = this.wrapOf(u);
    if (wrap) wrap.classList.add('m3d');
  }
  wrapOf(u) { return document.getElementById(`bunit-${u.side === 'enemy' ? 'e' : 'a'}-${u.slot}`); }
  play(v, name, fade = 0.15) {
    const a = v.acts[name]; if (!a) return;
    if (v.cur === a && name !== 'hit') return;
    a.reset(); a.setEffectiveWeight(1); a.fadeIn(fade); a.play();
    if (v.cur && v.cur !== a) v.cur.fadeOut(fade);
    v.cur = a;
  }
  act(u, name) {
    const v = this.units.get(u); if (!v || v.dead) return;
    v.busy = 1; this.play(v, name, 0.08);
  }
  victory(side) {
    this.units.forEach(v => { if (!v.dead && v.u.side === side && v.acts.victory) { v.busy = 1; this.play(v, 'victory', 0.3); } });
  }
  frame(dt, speed, stageRect) {
    this.units.forEach(v => {
      const u = v.u;
      v.mixer.timeScale = speed;
      // Trúng đòn / chết / hồi sinh: tự nhận ra từ máu
      if (u.hp < v.lastHp && u.hp > 0 && !v.busy && !v.dead) this.play(v, 'hit', 0.05);
      if (u.hp <= 0 && !v.dead) { v.dead = true; v.busy = 0; this.play(v, 'die', 0.1); v.dieT = 0; }
      if (u.hp > 0 && v.dead) { v.dead = false; v.fade = 1; this.play(v, 'idle', 0.2); }
      v.lastHp = u.hp;
      if (v.dead) { v.dieT += dt * speed; if (v.dieT > 1.0) v.fade = Math.max(0, v.fade - dt * 1.6); }
      v.mixer.update(dt);
      // Bám theo ô thẻ (kể cả khi thẻ lao lên đánh)
      const w = this.wrapOf(u), cell = w && w.parentElement;
      if (!w || !cell) { v.holder.visible = v.pad.visible = false; return; }
      v.pad.visible = true;
      const r = w.getBoundingClientRect();
      // Bệ đá đứng yên theo ô (tướng lao đi đánh thì bệ ở lại)
      const cr = cell.getBoundingClientRect();
      const ps = cr.height * 1.12 / 1.4;
      v.pad.position.set(cr.left - stageRect.left + cr.width / 2, -(cr.top - stageRect.top + cr.height * 0.8), cr.top - stageRect.top + cr.height * 0.8 - 60);
      v.pad.scale.setScalar(ps);
      v.pad.rotation.x = 0.32;
      const x = r.left - stageRect.left + r.width / 2, footY = r.top - stageRect.top + r.height * 0.8;
      const s = r.height * 1.12 / 1.4;
      const z = footY; // hàng dưới đứng trước
      v.holder.visible = true;
      v.root.visible = v.fade > 0.01;
      v.holder.position.set(x, -footY, z);
      v.holder.scale.setScalar(s);
      // Đội hình nghiêng: hai phe xoay mặt vào nhau
      const yaw = this.diag ? Math.max(-0.45, Math.min(0.45, (stageRect.width / 2 - x) / stageRect.width * 1.1)) : 0; // cột bên quay vào giữa
      v.holder.rotation.set(0.32, yaw, 0);
      v.root.traverse(o => { if (o.isMesh) o.material.opacity = v.fade; });
      // Bệ: vòng rune nhấp nháy; tướng chết thì tắt sáng
      const pu = v.pad.userData, live = v.dead ? 0.12 : 1;
      pu.ring.material.opacity = (0.65 + Math.sin(performance.now() / 420 + v.phase) * 0.3) * live;
      pu.halo.material.opacity = (0.4 + Math.sin(performance.now() / 600 + v.phase) * 0.15) * live;
      pu.ring.rotation.z += dt * 0.8;
      if (v.aura) tickAura(v.aura, dt, performance.now() / 1000, live);
    });
    this.r.render(this.scene, this.cam);
  }
  dispose() {
    this.dead = true;
    this.units.forEach(v => { const w = this.wrapOf(v.u); if (w) w.classList.remove('m3d'); });
    this.r.dispose(); this.cvs.remove();
  }
}

// ---------------- ĐIỀU PHỐI ----------------
let cur = null; // { stage, battle, floor, heroes, raf }

function stop() {
  if (!cur) return;
  cancelAnimationFrame(cur.raf);
  cur.ro && cur.ro.disconnect();
  cur.floor && cur.floor.dispose();
  cur.heroes && cur.heroes.dispose();
  cur = null;
}

async function attach(stage, battle, opts = {}) {
  if (!OK || !stage) return stop();
  const wantFloor = opts.floor !== false, wantHeroes = opts.heroes !== false;
  if (cur && cur.stage === stage && cur.battle === battle) return;
  stop();
  if (!wantFloor && !wantHeroes) return;
  let floor = null, heroes = null;
  try {
    if (wantFloor) floor = new Floor(stage, themeFor(battle));
    if (wantHeroes) { heroes = new Heroes(stage); heroes.diag = stage.classList.contains('diag'); }
  } catch (e) { console.warn('3D tắt:', e); floor && floor.dispose(); heroes && heroes.dispose(); return; }
  stage.classList.add('has-3d');
  const c = cur = { stage, battle, floor, heroes, raf: 0, won: false };
  const fit = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    floor && floor.resize(w, h); heroes && heroes.resize(w, h);
  };
  fit();
  c.ro = new ResizeObserver(fit); c.ro.observe(stage);
  if (heroes) {
    const idx = await loadIndex();
    if (cur !== c) return;
    [...battle.allies, ...battle.enemies].forEach(u => {
      if (u && u.hero && !u.isWorldBoss && idx[u.hero.id]) heroes.add(u, idx[u.hero.id].color);
    });
  }
  let last = performance.now(), slow = 0;
  const loop = now => {
    if (cur !== c) return;
    if (!stage.isConnected) return stop();
    c.raf = requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    // Máy yếu: khung hình chậm kéo dài thì giảm độ nét
    slow = dt > 0.045 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 90) { slow = 0; [floor, heroes].forEach(x => x && x.r.getPixelRatio() > 1 && (x.r.setPixelRatio(1), fit())); }
    const sr = stage.getBoundingClientRect();
    if (floor) floor.frame(dt, now / 1000);
    if (heroes) {
      heroes.frame(dt, battle.speed || 1, sr);
      if (battle.finished && !c.won) {
        c.won = true;
        const aWin = battle.allies.some(u => u && u.hp > 0);
        heroes.victory(aWin ? 'ally' : 'enemy');
      }
    }
  };
  c.raf = requestAnimationFrame(loop);
}

// Đánh thường / tuyệt kỹ: bọc các hàm VFX có sẵn để tướng 3D ra đòn cùng lúc
function hookVFX() {
  const V = window.VFX;
  if (!V || V.__h3d) return;
  V.__h3d = true;
  const ba = V.playBasicAttack, sk = V.playSkill;
  V.playBasicAttack = function (actor, ...rest) { cur && cur.heroes && cur.heroes.act(actor, 'attack'); return ba.call(this, actor, ...rest); };
  V.playSkill = function (actor, ...rest) { cur && cur.heroes && cur.heroes.act(actor, 'cast'); return sk.call(this, actor, ...rest); };
}
hookVFX();

// ---------------- TẾ ĐÀN 3D ----------------
// Trận pháp chữ X: 4 bệ góc + 1 bệ giữa, tướng đặt lên bệ hiện 3D. Hợp thể: 5 tướng bay vào giữa, cột sáng, tướng mới hiện ra.
const ALTAR_POS = [[0.22, 0.24], [0.78, 0.24], [0.22, 0.76], [0.78, 0.76], [0.5, 0.5]];
let altarCur = null;
function runeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); g.translate(256, 256);
  g.strokeStyle = '#fff'; g.fillStyle = '#fff';
  [[240, 3], [222, 1.5], [150, 2], [132, 1]].forEach(([r, w]) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
  g.font = 'bold 22px serif'; g.textAlign = 'center';
  const glyphs = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * Math.PI * 2); g.fillText(glyphs[i], 0, -226 + 2); g.restore(); }
  g.lineWidth = 2; g.beginPath();
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2; const x = Math.cos(a) * 150, y = Math.sin(a) * 150; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2; g.moveTo(Math.cos(a) * 150, Math.sin(a) * 150); g.lineTo(Math.cos(a + Math.PI * 2 / 3) * 150, Math.sin(a + Math.PI * 2 / 3) * 150); } g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let RUNE = null;

function altarStop() {
  if (!altarCur) return;
  cancelAnimationFrame(altarCur.raf); altarCur.ro.disconnect();
  altarCur.r.dispose(); altarCur.cvs.remove();
  altarCur = null;
}

async function altar(el, heroIds) {
  if (!OK || !el) return altarStop();
  altarStop();
  const cvs = document.createElement('canvas'); cvs.className = 'h3d-altar';
  el.prepend(cvs); el.classList.add('has-3d');
  let r;
  try { r = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true }); } catch (e) { el.classList.remove('has-3d'); cvs.remove(); return; }
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.35;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -3000, 3000); cam.position.z = 1500;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x443322, 2.6));
  const key = new THREE.DirectionalLight(0xffe6c0, 1.5); key.position.set(-0.3, 0.8, 1); scene.add(key);
  const parts = new Particles(scene, 900);
  RUNE = RUNE || runeTexture();
  const A = altarCur = { el, cvs, r, scene, cam, parts, raf: 0, slots: [], w: 1, h: 1, fx: null };
  // Mặt đất trận pháp: 2 vòng rune lớn (vàng + xanh) quay ngược chiều, đường chữ X phát sáng
  const mkRune = (color, op) => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: RUNE, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  const runeA = mkRune(0xd4b06a, 0.75), runeB = mkRune(0x38bdf8, 0.45);
  const xGeo = new THREE.PlaneGeometry(1, 1);
  const xMat = new THREE.MeshBasicMaterial({ map: glow, color: 0x38bdf8, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
  const xLines = [new THREE.Mesh(xGeo, xMat), new THREE.Mesh(xGeo, xMat)];
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 32, 1, true), new THREE.MeshBasicMaterial({ map: glow, color: 0xfff1c4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  scene.add(runeA, runeB, ...xLines, pillar);
  const idx = await loadIndex();
  if (altarCur !== A) return;
  // 5 bệ + tướng
  ALTAR_POS.forEach(([px, py], i) => {
    const id = heroIds[i];
    const color = new THREE.Color(id && idx[id] ? idx[id].color : (i === 4 ? '#d4b06a' : '#38bdf8'));
    const ped = makePedestal(color);
    scene.add(ped);
    const s = { i, px, py, id, ped, holder: null, mixer: null, acts: null };
    A.slots.push(s);
    if (id) loadHero(id).then(g => {
      if (!g || altarCur !== A) return;
      const root = skClone(g.scene);
      root.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.material = o.material.clone(); const m = o.material; if (!m.emissiveMap && m.map) { m.emissiveMap = m.map; m.emissive.setScalar(1); m.emissiveIntensity = 0.5; } } });
      const holder = new THREE.Group(); holder.add(root); scene.add(holder);
      s.holder = holder; s.root = root;
      s.mixer = new THREE.AnimationMixer(root); s.acts = {};
      g.animations.forEach(c => s.acts[c.name] = s.mixer.clipAction(c));
      s.acts.idle && s.acts.idle.play();
    });
  });
  const fit = () => {
    A.w = el.clientWidth; A.h = el.clientHeight;
    r.setSize(A.w, A.h, false);
    Object.assign(cam, { left: 0, right: A.w, top: 0, bottom: -A.h }); cam.updateProjectionMatrix();
    const S = Math.min(A.w, A.h * 1.3);
    runeA.scale.set(S * 0.98, S * 0.98 * 0.62, 1); runeA.position.set(A.w / 2, -A.h / 2, -900);
    runeB.scale.set(S * 0.62, S * 0.62 * 0.62, 1); runeB.position.set(A.w / 2, -A.h / 2, -899);
    // chữ X nối 4 bệ góc qua tâm
    [[0, 3], [1, 2]].forEach(([a, b], k) => {
      const [x1, y1] = ALTAR_POS[a], [x2, y2] = ALTAR_POS[b];
      const dx = (x2 - x1) * A.w, dy = (y2 - y1) * A.h, len = Math.hypot(dx, dy);
      const m = xLines[k]; m.scale.set(len, 14, 1); m.position.set(A.w / 2, -A.h / 2, -898);
      m.rotation.z = -Math.atan2(dy, dx);
    });
  };
  fit();
  A.ro = new ResizeObserver(fit); A.ro.observe(el);
  let last = performance.now();
  const loop = now => {
    if (altarCur !== A) return;
    if (!el.isConnected) return altarStop();
    A.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000, spin = A.fx ? A.fx.spin : 1;
    runeA.rotation.z += dt * 0.25 * spin; runeB.rotation.z -= dt * 0.4 * spin;
    xMat.opacity = 0.55 + Math.sin(t * 3) * 0.2;
    const unit = A.h * 0.3; // chiều cao tướng ~ 30% khung
    A.slots.forEach(s => {
      const x = s.px * A.w, y = s.py * A.h + unit * 0.42, z = y;
      s.ped.position.set(x, -y, z - 80); s.ped.scale.setScalar(unit * 0.95 / 1.4 * (s.i === 4 ? 1.25 : 1)); s.ped.rotation.x = 0.38;
      s.ped.userData.ring.rotation.z += dt * 0.8;
      s.ped.userData.ring.material.opacity = 0.6 + Math.sin(t * 2.4 + s.i) * 0.3;
      if (s.holder && !s.flying) {
        s.holder.position.set(x, -y, z); s.holder.scale.setScalar(unit * (s.i === 4 ? 1.2 : 1) / 1.4); s.holder.rotation.set(0.3, Math.sin(t * 0.6 + s.i) * 0.35, 0);
      }
      s.mixer && s.mixer.update(dt);
      if (Math.random() < 0.08) parts.emit(new THREE.Vector3(x + (Math.random() - 0.5) * unit * 0.6, -y, z + 5), 1, { color: s.id ? 0xfde68a : 0x7dd3fc, speed: 4, up: unit * 0.9, size: unit * 0.05, life: 1.1, drag: 0.3 });
    });
    if (A.fx) A.fx.step(dt, t);
    parts.update(dt);
    r.render(scene, cam);
  };
  A.raf = requestAnimationFrame(loop);
  A.pillar = pillar;
}

// Hợp thể: trả về Promise khi tướng mới đã hiện
function altarFuse(newHeroId) {
  const A = altarCur;
  if (!A) return Promise.resolve();
  return new Promise(async resolve => {
    const g = await loadHero(newHeroId);
    const idx = await loadIndex();
    const col = new THREE.Color(idx[newHeroId] ? idx[newHeroId].color : '#fde68a');
    const cx = A.w / 2, unit = A.h * 0.3, cy = A.h * 0.5 + unit * 0.42;
    let T = 0, born = null, flashed = false;
    const flash = document.createElement('div'); flash.className = 'h3d-altar-flash'; A.el.appendChild(flash);
    A.slots.forEach(s => { if (s.holder) { s.flying = true; s.from = s.holder.position.clone(); } });
    A.fx = { spin: 1, step: (dt, t) => {
      T += dt; A.fx.spin = 1 + Math.min(T, 1.6) * 9;
      // 0-1.4s: các tướng xoay, bay lên rồi hút vào giữa
      A.slots.forEach(s => {
        if (!s.holder || !s.flying) return;
        const p = Math.min(1, T / 1.4), e = p * p;
        const tx = cx, ty = -(cy - unit * 0.6);
        s.holder.position.set(s.from.x + (tx - s.from.x) * e, s.from.y + (ty - s.from.y) * e + Math.sin(p * Math.PI) * unit * 0.8, 2000);
        s.holder.rotation.y += dt * (4 + p * 20);
        s.holder.scale.setScalar(unit / 1.4 * (1 - p * 0.85));
        if (Math.random() < 0.7) A.parts.emit(s.holder.position.clone(), 3, { color: 0xfde68a, color2: 0x7dd3fc, speed: unit * 0.4, size: unit * 0.07, life: 0.5 });
        if (p >= 1) s.holder.visible = false;
      });
      // 1.1-2.2s: cột sáng
      const pp = Math.max(0, Math.min(1, (T - 1.1) / 0.6));
      A.pillar.visible = pp > 0;
      A.pillar.scale.set(unit * 0.5 * (0.3 + pp), A.h * 2, unit * 0.5 * (0.3 + pp));
      A.pillar.position.set(cx, -cy + A.h * 0.4, 2100);
      A.pillar.material.opacity = T < 2.2 ? pp * 0.9 : Math.max(0, 0.9 - (T - 2.2) * 1.5);
      if (T > 1.9 && !flashed) {
        flashed = true;
        flash.classList.add('on'); setTimeout(() => flash.classList.remove('on'), 120);
        A.parts.emit(new THREE.Vector3(cx, -cy + unit * 0.5, 2200), 220, { color: col.getHex(), color2: 0xffffff, speed: unit * 3.2, size: unit * 0.1, life: 0.9, drag: 2 });
        A.slots.forEach(s => { if (s.holder) { A.scene.remove(s.holder); s.holder = null; } s.mixer = null; });
        if (g) {
          const root = skClone(g.scene);
          root.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.material = o.material.clone(); const m = o.material; if (!m.emissiveMap && m.map) { m.emissiveMap = m.map; m.emissive.setScalar(1); m.emissiveIntensity = 0.55; } } });
          const holder = new THREE.Group(); holder.add(root); A.scene.add(holder);
          const mixer = new THREE.AnimationMixer(root);
          const acts = {}; g.animations.forEach(c => acts[c.name] = mixer.clipAction(c));
          (acts.victory || acts.idle).play();
          born = { holder, mixer, t: 0 };
          const s = A.slots[4]; s.mixer = mixer; // tướng mới: không đưa vào vòng bay

          s.ped.userData.ring.material.color.copy(col); s.ped.userData.halo.material.color.copy(col);
        }
      }
      if (born) {
        born.t += dt;
        const k = Math.min(1, born.t / 0.45), sc = unit * 1.5 / 1.4 * (k < 1 ? 1 - Math.pow(1 - k, 3) * 1 + Math.sin(k * Math.PI) * 0.15 : 1);
        born.holder.position.set(cx, -cy, cy + 10); born.holder.scale.setScalar(Math.max(0.001, sc)); born.holder.rotation.set(0.3, Math.sin(born.t * 0.8) * 0.3, 0);
        if (Math.random() < 0.5) A.parts.emit(new THREE.Vector3(cx + (Math.random() - 0.5) * unit, -cy, cy + 20), 2, { color: col.getHex(), color2: 0xffffff, speed: 6, up: unit * 1.2, size: unit * 0.06, life: 1.2 });
      }
      if (T > 3.2 && !A.fx.done) { A.fx.done = true; flash.remove(); resolve(); }
    } };
  });
}

window.HERO3D = { attach, stop, supported: OK, preload: ids => ids.forEach(loadHero), altar, altarFuse };
// Dùng cho trang dựng ảnh băng rôn (tools): không ảnh hưởng game
window.HERO3D._dev = { THREE, Floor, FLOOR_THEMES, loadHero, makePedestal, makeAura, tickAura, skClone };
