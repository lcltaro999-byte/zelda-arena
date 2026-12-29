import * as THREE from 'three';
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
const runeTex = canvasTex(512, 512, (g, w) => {
  const c = w / 2; g.translate(c, c); g.strokeStyle = '#fff'; g.fillStyle = '#fff';
  g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 240, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 205, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(0, 0, 120, 0, Math.PI * 2); g.stroke();
  for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = i / 3 * Math.PI * 2 + k * Math.PI / 3 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 200, Math.sin(a) * 200); } g.stroke(); }
  g.font = 'bold 26px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * Math.PI * 2); g.fillText(runes[i], 0, -223); g.restore(); }
});
const ringTex = canvasTex(256, 256, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.75, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});

// Tween nhỏ gọn
const tweens = [];
const ease = { out: t => 1 - Math.pow(1 - t, 3), inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), lin: t => t };
function tween(dur, fn, e = ease.out) {
  return new Promise(res => tweens.push({ t0: performance.now(), dur: dur * 1000, fn, e, res }));
}
const wait = s => new Promise(r => setTimeout(r, s * 1000));
function stepTweens(now) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; const t = Math.min(1, (now - tw.t0) / tw.dur);
    tw.fn(tw.e(t), t);
    if (t >= 1) { tweens.splice(i, 1); tw.res(); }
  }
}

// Hệ hạt dùng chung (cộng sáng)
class Particles {
  constructor(scene, max = 1400) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max); this.life = new Float32Array(max); this.age = new Float32Array(max); this.alpha = new Float32Array(max);
    this.grav = new Float32Array(max); this.drag = new Float32Array(max);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    this.geo = geo;
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: glowTex }, scale: { value: 300 } },
      vertexShader: `attribute float size; attribute float alpha; varying vec3 vC; varying float vA; uniform float scale;
        void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D map; varying vec3 vC; varying float vA;
        void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC * 1.6, t.a * vA); }`,
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, vertexColors: true
    });
    this.points = new THREE.Points(geo, mat); this.points.frustumCulled = false; scene.add(this.points);
  }
  emit(p, count, o = {}) {
    const c = new THREE.Color(o.color ?? 0xffffff), c2 = new THREE.Color(o.color2 ?? o.color ?? 0xffffff);
    for (let k = 0; k < count; k++) {
      const i = this.n < this.max ? this.n++ : Math.floor(Math.random() * this.max);
      const sp = (o.speed ?? 2) * (0.4 + Math.random() * 0.8);
      let dx = Math.random() * 2 - 1, dy = Math.random() * 2 - 1, dz = Math.random() * 2 - 1;
      if (o.dir) { dx = o.dir.x + dx * (o.spread ?? 0.4); dy = o.dir.y + dy * (o.spread ?? 0.4); dz = o.dir.z + dz * (o.spread ?? 0.4); }
      const l = Math.hypot(dx, dy, dz) || 1;
      const r = o.radius ?? 0;
      this.pos[i * 3] = p.x + (Math.random() * 2 - 1) * r; this.pos[i * 3 + 1] = p.y + (Math.random() * 2 - 1) * r * (o.flat ? 0 : 1); this.pos[i * 3 + 2] = p.z + (Math.random() * 2 - 1) * r;
      this.vel[i * 3] = dx / l * sp; this.vel[i * 3 + 1] = dy / l * sp + (o.up ?? 0); this.vel[i * 3 + 2] = dz / l * sp;
      const m = Math.random(); const cc = c.clone().lerp(c2, m);
      this.col[i * 3] = cc.r; this.col[i * 3 + 1] = cc.g; this.col[i * 3 + 2] = cc.b;
      this.size[i] = (o.size ?? 0.25) * (0.6 + Math.random() * 0.8);
      this.life[i] = (o.life ?? 0.8) * (0.6 + Math.random() * 0.7); this.age[i] = 0;
      this.grav[i] = o.gravity ?? 0; this.drag[i] = o.drag ?? 1.5;
    }
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.age[i] >= this.life[i]) { this.alpha[i] = 0; continue; }
      this.age[i] += dt;
      const d = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i * 3] *= d; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * d - this.grav[i] * dt; this.vel[i * 3 + 2] *= d;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const k = this.age[i] / this.life[i];
      this.alpha[i] = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
    }
    const g = this.geo.attributes; g.position.needsUpdate = g.color.needsUpdate = g.size.needsUpdate = g.alpha.needsUpdate = true;
  }
}

function additive(map, color = 0xffffff, opacity = 1) {
  return new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
}
function heroMat(t) {
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02, depthWrite: false, side: THREE.DoubleSide });
}
export { canvasTex, glowTex, ringTex, runeTex, tween, wait, ease, stepTweens, Particles, additive };
