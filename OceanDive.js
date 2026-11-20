// OceanDive.js — drop-in cinematic "globe → deep sea → species HUD" for an existing Three.js globe page.
// Usage:
//   import * as THREE from 'three';
//   import { OceanDive } from './OceanDive.js';
//   const dive = new OceanDive({ THREE, scene, camera, renderer, globe, container: document.querySelector('#twin-panel') });
//   // in your animation loop:  if (dive.update(performance.now())) { /* skip your OrbitControls/auto-rotate */ }
//   // on species dot click:    dive.start({ lat: 11, lon: -40, species: { name:'Yellowfin Tuna', depth:1510, temp:1.85, confidence:91 } });

/* ---------- Procedural 3D fish (faces +X, tail waves along Z) ---------- */
function makeFish(T, { color = 0x6f8fa8, belly = 0xdfeaf2, length = 7 } = {}) {
  const HALF = 1.8;
  const group = new T.Group();
  const root = new T.Group();
  root.scale.setScalar(length / (HALF * 2));
  group.add(root);

  // body: sphere -> tapered fish shape, with dark back / light belly
  const bodyGeo = new T.SphereGeometry(1, 64, 40);
  const p = bodyGeo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const cTop = new T.Color(color), cBelly = new T.Color(belly), tmp = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * HALF;
    let y = p.getY(i) * 0.75, z = p.getZ(i) * 0.45;
    const k = Math.min(1, Math.max(0, (x + HALF) / 2.2));
    const s = 0.22 + 0.78 * Math.sin(k * Math.PI / 2);
    y *= s; z *= s;
    p.setXYZ(i, x, y, z);
    tmp.copy(cBelly).lerp(cTop, T.MathUtils.smoothstep(y, -0.35, 0.35));
    colors.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  bodyGeo.setAttribute('color', new T.BufferAttribute(colors, 3));
  bodyGeo.computeVertexNormals();
  const basePos = Float32Array.from(p.array);

  root.add(new T.Mesh(bodyGeo, new T.MeshStandardMaterial({
    vertexColors: true, roughness: 0.35, metalness: 0.25,
    emissive: 0x0a3a4a, emissiveIntensity: 0.8, transparent: true, opacity: 0.94 })));
  root.add(new T.Mesh(bodyGeo, new T.MeshBasicMaterial({   // holographic wireframe overlay
    color: 0x5ee7ff, wireframe: true, transparent: true, opacity: 0.14 })));

  // fins
  const finMat = (c) => new T.MeshStandardMaterial({
    color: c, side: T.DoubleSide, transparent: true, opacity: 0.78, roughness: 0.5,
    emissive: 0x0a3a4a, emissiveIntensity: 0.7 });

  const tailShape = new T.Shape();
  tailShape.moveTo(0, 0.12);
  tailShape.quadraticCurveTo(-0.6, 0.35, -1.1, 0.95);
  tailShape.quadraticCurveTo(-0.85, 0, -1.1, -0.95);
  tailShape.quadraticCurveTo(-0.6, -0.35, 0, -0.12);
  const tailPivot = new T.Group();
  tailPivot.position.set(-HALF + 0.05, 0, 0);
  tailPivot.add(new T.Mesh(new T.ShapeGeometry(tailShape, 24), finMat(color)));
  root.add(tailPivot);

  const dShape = new T.Shape();
  dShape.moveTo(0.8, 0);
  dShape.quadraticCurveTo(0.3, 0.75, -0.7, 0.55);
  dShape.quadraticCurveTo(-0.6, 0.25, -0.9, 0);
  const dorsal = new T.Mesh(new T.ShapeGeometry(dShape, 16), finMat(color));
  dorsal.position.set(0, 0.62, 0);
  root.add(dorsal);

  const pShape = new T.Shape();
  pShape.moveTo(0, 0);
  pShape.quadraticCurveTo(-0.3, -0.55, -0.75, -0.45);
  pShape.quadraticCurveTo(-0.45, -0.1, 0, 0);
  const pGeo = new T.ShapeGeometry(pShape, 12);
  const pecL = new T.Group(), pecR = new T.Group();
  const mL = new T.Mesh(pGeo, finMat(belly)), mR = new T.Mesh(pGeo, finMat(belly));
  mL.rotation.x = mR.rotation.x = Math.PI / 2;
  pecL.add(mL); pecR.add(mR);
  pecL.position.set(0.7, -0.2, 0.36); pecR.position.set(0.7, -0.2, -0.36);
  root.add(pecL, pecR);

  // eyes
  const eyeGeo = new T.SphereGeometry(0.11, 16, 16), pupGeo = new T.SphereGeometry(0.06, 12, 12);
  for (const side of [1, -1]) {
    const eye = new T.Mesh(eyeGeo, new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x666666 }));
    const pupil = new T.Mesh(pupGeo, new T.MeshBasicMaterial({ color: 0x000000 }));
    pupil.position.set(0.05, 0, 0.05 * side);
    eye.add(pupil); eye.position.set(1.15, 0.2, 0.28 * side); root.add(eye);
  }

  // swim animation: sine wave travelling from head to tail
  const AMP = 0.35, FREQ = 1.6, SPEED = 6;
  function update(time) {
    const ph = time * SPEED, pos = bodyGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = basePos[i * 3];
      let w = Math.min(1, Math.max(0, (0.4 - bx) / 2.2)); w *= w;
      pos.setXYZ(i, bx, basePos[i * 3 + 1], basePos[i * 3 + 2] + Math.sin(bx * FREQ - ph) * AMP * w);
    }
    pos.needsUpdate = true;
    bodyGeo.computeVertexNormals();
    const tx = -HALF;
    tailPivot.position.z = Math.sin(tx * FREQ - ph) * AMP;
    tailPivot.rotation.y = -Math.atan(Math.cos(tx * FREQ - ph) * FREQ * AMP);
    dorsal.rotation.x = Math.sin(ph * 0.5) * 0.05;
    pecL.rotation.x = Math.sin(ph * 0.6) * 0.35;
    pecR.rotation.x = -Math.sin(ph * 0.6) * 0.35;
  }
  return { group, update };
}

export class OceanDive {
  constructor({ THREE, scene, camera, renderer, globe, container, duration = 14 }) {
    Object.assign(this, { THREE, scene, camera, renderer, globe, container, duration });
    this.state = 'idle';
    this._buildSea();
    this._buildHud();
  }

  /* ---------- public API ---------- */
  start({ lat, lon, species = {} }) {
    if (this.state !== 'idle') return;
    const T = this.THREE;
    this.species = { name: 'Snowy Grouper', depth: 1500, temp: 1.85, confidence: 91, ...species };
    this.saved = {
      pos: this.camera.position.clone(), quat: this.camera.quaternion.clone(),
      bg: this.scene.background, fog: this.scene.fog,
    };
    this.target = this._latLon(lat, lon, 5); // assumes globe radius 5 — change if yours differs
    this.startPos = this.camera.position.clone();
    this.t0 = performance.now();
    this.state = 'dive';
    this._fillHud();
    this.hud.style.opacity = 1;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  exit() {
    if (this.state === 'idle') return;
    this.sea.visible = false; this.globe.visible = true;
    this.scene.background = this.saved.bg; this.scene.fog = this.saved.fog;
    this.camera.position.copy(this.saved.pos); this.camera.quaternion.copy(this.saved.quat);
    this.hud.style.opacity = 0; this.fade.style.opacity = 0;
    this.hud.querySelectorAll('.od-late').forEach(e => e.classList.add('od-hide'));
    this.state = 'idle';
  }

  /** Call every frame. Returns true while the dive owns the camera. */
  update(now) {
    if (this.state === 'idle') return false;
    const T = this.THREE, tt = now / 1000, t = (now - this.t0) / 1000;
    const k = (x) => Math.min(1, Math.max(0, x));
    const ease = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const lerp = (a, b, s) => a + (b - a) * s;
    const cam = this.camera;

    if (t < 3.2) {                                   // 1) fly to marker
      const s = ease(k(t / 3.2));
      const wp = this.globe.localToWorld(this.target.clone());
      cam.position.lerpVectors(this.startPos, wp.clone().normalize().multiplyScalar(6.4), s);
      cam.lookAt(wp.clone().multiplyScalar(s));
      this.fade.style.opacity = t > 2.4 ? k((t - 2.4) / .8) : 0;
    } else {                                         // 2) underwater
      if (!this.sea.visible) {
        this.sea.visible = true; this.globe.visible = false;
        this.scene.background = new T.Color(0x0a5a78);
        this.scene.fog = new T.FogExp2(0x062c40, .02);
        this.ruler.classList.remove('od-hide'); this.read.classList.remove('od-hide');
      }
      const u = this.reducedMotion ? 99 : t - 3.2;
      this.fade.style.opacity = k(1 - u / 1.2);
      const d = ease(k(u / 8));
      cam.position.set(Math.sin(u * .3) * 1.2, lerp(6, -50, d), lerp(10, 4, k(u / 12)));
      cam.lookAt(0, cam.position.y - lerp(1, 3, d), -20);
      const depth = Math.round(k(-cam.position.y / 56) * 1500);
      this.read.textContent = depth + ' m'; this.read.style.top = (k(depth / 1600) * 88 + 6) + '%';
      const sh = k(u / 9);
      this.scene.background.setRGB(lerp(.04, .01, sh), lerp(.35, .07, sh), lerp(.47, .14, sh));
      this.scene.fog.color.copy(this.scene.background);

      if (u > 6.5) this.fishRig.visible = true;
      if (u > 8) {                                   // 3) species HUD
        const j = ease(k((u - 8) / 3));
        cam.position.set(0, -50, lerp(4, -5, j)); cam.lookAt(0, -52, -14);
        this.ruler.classList.add('od-hide'); this.read.classList.add('od-hide');
        this.hud.querySelectorAll('.od-late').forEach(e => e.classList.remove('od-hide'));
      }
      this._animateSea(tt);
    }
    return true;
  }

  /* ---------- internals ---------- */
  _latLon(la, lo, r) {
    const T = this.THREE; la *= Math.PI / 180; lo *= Math.PI / 180;
    return new T.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
  }

  _buildSea() {
    const T = this.THREE;
    const sea = this.sea = new T.Group(); sea.visible = false; this.scene.add(sea);
    const wire = (c, o) => new T.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: o });

    this.surf = new T.Mesh(new T.PlaneGeometry(200, 200, 80, 80), wire(0x2fb6d8, .5));
    this.surf.rotation.x = -Math.PI / 2; sea.add(this.surf);

    const N = 70, g = new T.PlaneGeometry(120, 120, N, N), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, Math.min(1, Math.abs(x) / 12) * (3 + 4 * Math.sin(x * .3) * Math.cos(y * .25) + 2 * Math.sin(y * .7 + x * .4)));
    }
    g.computeVertexNormals();
    const bed = new T.Mesh(g, wire(0x36b4c8, .55)); bed.rotation.x = -Math.PI / 2; bed.position.y = -60; sea.add(bed);
    const floor = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshBasicMaterial({ color: 0x04202e }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -60.2; sea.add(floor);

    const pts = []; for (let i = 0; i < 1500; i++) pts.push((Math.random() - .5) * 60, -Math.random() * 65, (Math.random() - .5) * 60);
    this.snow = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)),
      new T.PointsMaterial({ size: .12, color: 0x9fe9f5, transparent: true, opacity: .6 }));
    sea.add(this.snow);

    this.rays = new T.Group();
    for (let i = 0; i < 7; i++) {
      const m = new T.Mesh(new T.PlaneGeometry(2 + Math.random() * 2, 60),
        new T.MeshBasicMaterial({ color: 0x8feaff, transparent: true, opacity: .07, side: 2, depthWrite: false }));
      m.position.set((i - 3) * 5, -25, -8 - Math.random() * 10); m.rotation.z = .15; this.rays.add(m);
    }
    sea.add(this.rays);

    // fish (replaces the old jellyfish)
    const rig = this.fishRig = new T.Group(); rig.visible = false; rig.position.set(0, -52, -14); sea.add(rig);
    this.fishObj = makeFish(T, { length: 7 });
    rig.add(this.fishObj.group);
    // lights local to the sea group so the fish is properly shaded
    sea.add(new T.AmbientLight(0x88aacc, 1.2));
    const key = new T.DirectionalLight(0xbfe8ff, 1.6); key.position.set(3, 5, 6); sea.add(key);
  }

  _animateSea(tt) {
    this.surf.position.y = Math.sin(tt) * .15;
    this.rays.children.forEach((m, i) => (m.material.opacity = .05 + .04 * Math.sin(tt * .6 + i)));
    const sp = this.snow.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) { let y = sp.getY(i) - .008; if (y < -65) y = 0; sp.setY(i, y); }
    sp.needsUpdate = true;
    // fish swims in a gentle loop in front of the camera
    const a = tt * .3, rx = 3.5, rz = 2.5;
    this.fishRig.position.set(Math.cos(a) * rx, -52 + Math.sin(tt * .8) * .3, -14 + Math.sin(a) * rz);
    this.fishObj.group.rotation.y = -Math.atan2(Math.cos(a) * rz, -Math.sin(a) * rx); // face travel direction
    this.fishObj.update(tt);
  }

  _buildHud() {
    const css = document.createElement('style');
    css.textContent = `
    .od-hud{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1s;color:#cfeef2;font:12px/1.4 "Segoe UI",Arial,sans-serif}
    .od-p{position:absolute;background:rgba(8,28,40,.78);border:1px solid rgba(95,240,238,.45);padding:8px 10px;backdrop-filter:blur(4px);pointer-events:auto}
    .od-p h4{margin:0 0 6px;font-size:11px;letter-spacing:.12em;color:#5ff0ee}
    .od-hide{display:none!important}
    .od-row{display:flex;justify-content:space-between;border-bottom:1px solid rgba(95,240,238,.15);padding:2px 0}
    .od-ruler{right:40px;top:12%;bottom:12%;width:90px;border:0;border-left:1px solid #5ff0ee;background:none;padding:0}
    .od-ruler span{position:absolute;left:8px;transform:translateY(-50%);color:#5ff0ee}
    .od-read{position:absolute;right:130px;padding:3px 10px;border:1px solid #5ff0ee;background:rgba(8,28,40,.78);color:#fff;font-size:14px;transform:translateY(-50%)}
    .od-cross{position:absolute;left:50%;top:0;bottom:0;border-left:1px solid rgba(95,240,238,.35)}
    .od-cross.h{left:0;right:0;top:50%;bottom:auto;border-left:0;border-top:1px solid rgba(95,240,238,.35)}
    .od-gauges{display:flex;gap:8px;margin-top:8px}.od-gauges div{flex:1;text-align:center;border:2px solid #5ff0ee;border-radius:50%;padding:10px 0;color:#fff}
    .od-fade{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
    .od-replay{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);pointer-events:auto;background:rgba(8,28,40,.78);border:1px solid #5ff0ee;color:#5ff0ee;padding:6px 14px;cursor:pointer}`;
    document.head.appendChild(css);
    if (getComputedStyle(this.container).position === 'static') this.container.style.position = 'relative';

    const hud = this.hud = document.createElement('div'); hud.className = 'od-hud';
    hud.innerHTML = `
      <div class="od-cross"></div><div class="od-cross h"></div>
      <div class="od-p od-ruler od-hide"></div><div class="od-read od-hide">0 m</div>
      <div class="od-p od-late od-hide" style="left:24px;top:24px;width:190px"><h4>OBSERVATION</h4>
        <b style="font-size:18px;color:#fff" data-f="depth"></b></div>
      <div class="od-p od-late od-hide" style="right:24px;top:24px;width:250px"><h4>SPECIES</h4>
        <h2 style="margin:2px 0 8px;font-size:20px;color:#fff" data-f="name"></h2>
        <div class="od-row"><span>Observed Depth</span><span data-f="depth"></span></div>
        <div class="od-row"><span>Temperature</span><span data-f="temp"></span></div>
        <div class="od-row"><span>Confidence</span><span data-f="conf"></span></div>
        <div class="od-gauges"><div>95%</div><div>88%</div><div data-f="conf"></div></div></div>
      <div class="od-p od-late od-hide" style="left:24px;bottom:24px;width:230px"><h4>DEPTH PROFILE</h4>
        <canvas width="220" height="70" style="width:100%"></canvas></div>
      <button class="od-replay od-late od-hide">✕ Exit</button>
      <div class="od-fade"></div>`;
    this.container.appendChild(hud);
    this.fade = hud.querySelector('.od-fade');
    this.ruler = hud.querySelector('.od-ruler'); this.read = hud.querySelector('.od-read');
    for (let d = 0; d <= 1600; d += 200) {
      const s = document.createElement('span'); s.style.top = d / 1600 * 100 + '%'; s.textContent = '-' + d + ' m'; this.ruler.appendChild(s);
    }
    hud.querySelector('.od-replay').onclick = () => this.exit();
    const g = hud.querySelector('canvas').getContext('2d'); g.strokeStyle = '#5ff0ee'; g.beginPath();
    for (let x = 0; x < 220; x += 4) { const y = 35 + 18 * Math.sin(x * .05) + 8 * Math.sin(x * .19); x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }

  _fillHud() {
    const s = this.species, set = (k, v) => this.hud.querySelectorAll(`[data-f="${k}"]`).forEach(e => (e.textContent = v));
    set('name', s.name); set('depth', Number(s.depth).toLocaleString() + ' m');
    set('temp', s.temp + ' °C'); set('conf', s.confidence + ' %');
  }
}
