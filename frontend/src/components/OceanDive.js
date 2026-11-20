// OceanDive.js — cinematic deep sea species 3D inspection for Three.js

/* ---------- Procedural 3D fish (faces +X, tail waves along Z) ---------- */
function makeFish(T, { color = 0x2563eb, belly = 0xf59e0b, length = 4.6, finColor = null } = {}) {
  const fColor = finColor || color;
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

  // Main body mesh with specular glow
  root.add(new T.Mesh(bodyGeo, new T.MeshStandardMaterial({
    vertexColors: true, roughness: 0.18, metalness: 0.35,
    emissive: 0x06283d, emissiveIntensity: 0.65, transparent: true, opacity: 0.98 })));
  
  // Holographic wireframe overlay
  root.add(new T.Mesh(bodyGeo, new T.MeshBasicMaterial({
    color: 0x5ee7ff, wireframe: true, transparent: true, opacity: 0.16 })));

  // Fins
  const finMat = (c) => new T.MeshStandardMaterial({
    color: c, side: T.DoubleSide, transparent: true, opacity: 0.9, roughness: 0.3,
    emissive: 0x0a3a4a, emissiveIntensity: 0.65 });

  const tailShape = new T.Shape();
  tailShape.moveTo(0, 0.12);
  tailShape.quadraticCurveTo(-0.6, 0.35, -1.1, 0.95);
  tailShape.quadraticCurveTo(-0.85, 0, -1.1, -0.95);
  tailShape.quadraticCurveTo(-0.6, -0.35, 0, -0.12);
  const tailPivot = new T.Group();
  tailPivot.position.set(-HALF + 0.05, 0, 0);
  tailPivot.add(new T.Mesh(new T.ShapeGeometry(tailShape, 24), finMat(fColor)));
  root.add(tailPivot);

  const dShape = new T.Shape();
  dShape.moveTo(0.8, 0);
  dShape.quadraticCurveTo(0.3, 0.75, -0.7, 0.55);
  dShape.quadraticCurveTo(-0.6, 0.25, -0.9, 0);
  const dorsal = new T.Mesh(new T.ShapeGeometry(dShape, 16), finMat(fColor));
  dorsal.position.set(0, 0.62, 0);
  root.add(dorsal);

  const pShape = new T.Shape();
  pShape.moveTo(0, 0);
  pShape.quadraticCurveTo(-0.3, -0.55, -0.75, -0.45);
  pShape.quadraticCurveTo(-0.45, -0.1, 0, 0);
  const pGeo = new T.ShapeGeometry(pShape, 12);
  const pecL = new T.Group(), pecR = new T.Group();
  const mL = new T.Mesh(pGeo, finMat(fColor)), mR = new T.Mesh(pGeo, finMat(fColor));
  mL.rotation.x = mR.rotation.x = Math.PI / 2;
  pecL.add(mL); pecR.add(mR);
  pecL.position.set(0.7, -0.2, 0.36); pecR.position.set(0.7, -0.2, -0.36);
  root.add(pecL, pecR);

  // Eyes
  const eyeGeo = new T.SphereGeometry(0.12, 16, 16), pupGeo = new T.SphereGeometry(0.065, 12, 12);
  for (const side of [1, -1]) {
    const eye = new T.Mesh(eyeGeo, new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x888888 }));
    const pupil = new T.Mesh(pupGeo, new T.MeshBasicMaterial({ color: 0x000000 }));
    pupil.position.set(0.05, 0, 0.05 * side);
    eye.add(pupil); eye.position.set(1.15, 0.2, 0.28 * side); root.add(eye);
  }

  // Swim animation
  const AMP = 0.32, FREQ = 1.7, SPEED = 5.0;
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
    tailPivot.rotation.y = -Math.atan2(Math.cos(tx * FREQ - ph) * FREQ * AMP, 1);
    dorsal.rotation.x = Math.sin(ph * 0.5) * 0.05;
    pecL.rotation.x = Math.sin(ph * 0.6) * 0.35;
    pecR.rotation.x = -Math.sin(ph * 0.6) * 0.35;
  }
  return { group, update };
}

export class OceanDive {
  constructor({ THREE, scene, camera, renderer, globe, container, duration = 14, getWorldPos, speciesList = [], onSpeciesSelect = null }) {
    Object.assign(this, { THREE, scene, camera, renderer, globe, container, duration, getWorldPos, speciesList, onSpeciesSelect });
    this.state = 'idle';
    this.currentDepthOffset = 0;
    this.targetDepthOffset = 0;
    this._buildSea();
    this._buildHud();
    if (speciesList && speciesList.length > 0) {
      this.setSpeciesList(speciesList);
    }
  }

  setSpeciesList(list) {
    this.speciesList = list || [];
    if (!this.hud) return;
    const select = this.hud.querySelector('#od-species-select');
    if (!select) return;
    select.innerHTML = '';
    const currentName = this.speciesData?.name || '';
    
    const all = Array.from(new Set([currentName, ...this.speciesList].filter(Boolean)));
    all.forEach(name => {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      if (name === currentName) opt.selected = true;
      select.appendChild(opt);
    });
  }

  getSpeciesNumericDepth() {
    const raw = this.speciesData?.observedDepth || this.envData?.depth || "89 m";
    const match = String(raw).match(/\d+/);
    return match ? parseInt(match[0], 10) : 89;
  }

  /* ---------- public API ---------- */
  start({ lat, lon, species = {}, region = "Ocean Region", temp = 15, depth = 100 } = {}) {
    const rawSpecies = (species && typeof species === 'object' && species.species) ? species.species : species;
    const sName = rawSpecies.name || rawSpecies.commonName || rawSpecies.common_name || 'Large Yellow Croaker';
    
    const obsDepth = rawSpecies.observedDepth || (depth != null ? (typeof depth === 'number' ? `${depth} m` : depth) : '89 m');
    const obsTemp = rawSpecies.temperature || (temp != null ? (typeof temp === 'number' ? `${temp.toFixed(1)} °C` : temp) : '28.1 °C');

    this.speciesData = {
      name: sName,
      scientificName: rawSpecies.scientificName || rawSpecies.scientific_name || 'Not available',
      confidence: rawSpecies.confidence ?? rawSpecies.confidence_score ?? 90,
      observedDepth: obsDepth,
      temperature: obsTemp,
      preferredDepth: rawSpecies.preferredDepth || rawSpecies.depthRange || rawSpecies.depth || 'Not available',
      temperatureRange: rawSpecies.temperatureRange || rawSpecies.temperature_range || 'Not available',
      habitat: rawSpecies.habitat || rawSpecies.typical_habitat || 'Not available',
      populationStatus: rawSpecies.populationStatus || rawSpecies.conservationStatus || rawSpecies.conservation_status || 'Not available',
      ...rawSpecies
    };
    this.envData = { lat, lon, region, temp, depth };
    this.currentDepthOffset = 0;
    this.targetDepthOffset = 0;

    if (this.state !== 'idle') {
      this._updateFishModel();
      this._fillHud();
      return;
    }

    const T = this.THREE;
    this.saved = {
      pos: this.camera.position.clone(), quat: this.camera.quaternion.clone(),
      bg: this.scene.background, fog: this.scene.fog,
    };
    if (this.getWorldPos) {
      this.target = this.getWorldPos(lat, lon);
    } else {
      this.target = this._latLon(lat, lon, 1.02);
    }
    this.startPos = this.camera.position.clone();
    this.t0 = performance.now();
    this.state = 'dive';
    this.phase = 'fly';

    // During fly phase (first ~2.2s), globe remains visible for the swoop to the observation marker!
    if (this.globe) {
      this.globe.visible = true;
      this.globe.traverse(c => { c.visible = true; });
    }
    if (this.sea) this.sea.visible = false;
    if (this.fishRig) this.fishRig.visible = false;

    // Calculate depths and ruler ticks
    const baseDepth = this.getSpeciesNumericDepth();
    this.targetDepth = Math.max(10, baseDepth);
    const maxRulerDepth = Math.max(150, Math.ceil(this.targetDepth * 1.25 / 50) * 50);
    this.maxRulerDepth = maxRulerDepth;

    if (this.ruler) {
      this.ruler.innerHTML = '';
      const step = Math.max(25, Math.round(maxRulerDepth / 5 / 25) * 25);
      for (let d = 0; d <= maxRulerDepth; d += step) {
        const s = document.createElement('span');
        s.style.top = ((d / maxRulerDepth) * 72 + 14) + '%';
        s.textContent = '-' + d + ' m';
        this.ruler.appendChild(s);
      }
      this.ruler.classList.add('od-hide');
    }

    if (this.read) {
      this.read.textContent = '0 m';
      this.read.style.top = '14%';
      this.read.classList.add('od-hide');
    }

    if (this.stepLabel) {
      this.stepLabel.textContent = 'ZOOMING TO OBSERVATION…';
      this.stepLabel.classList.remove('od-hide');
    }

    this._fillHud();
    this.hud.style.opacity = 1;
    this.fade.style.opacity = 0;
    this.hud.querySelectorAll('.od-late').forEach(e => e.classList.add('od-hide'));
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._updateFishModel();
  }

  updateSpecies(input = {}) {
    if (!input) return;
    const rawSpecies = (input && typeof input === 'object' && input.species) ? input.species : input;
    const lat = input.lat ?? rawSpecies.lat ?? rawSpecies.latitude ?? this.envData?.lat;
    const lon = input.lon ?? rawSpecies.lon ?? rawSpecies.longitude ?? this.envData?.lon;
    const region = input.region ?? rawSpecies.region ?? rawSpecies.habitat ?? rawSpecies.typical_habitat ?? this.envData?.region ?? "Ocean Region";
    const temp = input.temp ?? rawSpecies.temperature ?? rawSpecies.preferred_sst_celsius ?? this.envData?.temp;
    const depth = input.depth ?? rawSpecies.observedDepth ?? rawSpecies.depth ?? this.envData?.depth;

    this.envData = {
      lat: lat != null ? Number(lat) : this.envData?.lat,
      lon: lon != null ? Number(lon) : this.envData?.lon,
      region,
      temp: temp != null ? temp : this.envData?.temp,
      depth: depth != null ? depth : this.envData?.depth
    };

    const sName = rawSpecies.name || rawSpecies.commonName || rawSpecies.common_name || this.speciesData?.name || 'Unknown';
    
    this.speciesData = {
      ...this.speciesData,
      ...rawSpecies,
      name: sName,
      scientificName: rawSpecies.scientificName || rawSpecies.scientific_name || this.speciesData?.scientificName || 'Not available',
      confidence: rawSpecies.confidence ?? rawSpecies.confidence_score ?? this.speciesData?.confidence ?? 90,
      observedDepth: rawSpecies.observedDepth || (depth != null ? (typeof depth === 'number' ? `${depth} m` : depth) : (this.speciesData?.observedDepth || 'Not available')),
      temperature: rawSpecies.temperature || (temp != null ? (typeof temp === 'number' ? `${temp.toFixed(1)} °C` : temp) : (this.speciesData?.temperature || 'Not available')),
      preferredDepth: rawSpecies.preferredDepth || rawSpecies.depthRange || rawSpecies.depth || this.speciesData?.preferredDepth || 'Not available',
      temperatureRange: rawSpecies.temperatureRange || rawSpecies.temperature_range || this.speciesData?.temperatureRange || 'Not available',
      habitat: rawSpecies.habitat || rawSpecies.typical_habitat || this.speciesData?.habitat || 'Not available',
      populationStatus: rawSpecies.populationStatus || rawSpecies.conservationStatus || rawSpecies.conservation_status || this.speciesData?.populationStatus || 'Not available',
    };

    this.currentDepthOffset = 0;
    this.targetDepthOffset = 0;

    this._updateFishModel();
    this._fillHud();
  }

  _updateFishModel() {
    const T = this.THREE;
    if (!T || !this.fishRig) return;
    let color = 0x2563eb, belly = 0xf59e0b, length = 4.6, finColor = 0x38bdf8;
    const sName = (this.speciesData?.name || this.speciesData?.commonName || '').toLowerCase();
    
    if (sName.includes('croaker') || sName.includes('yellow croaker')) {
      color = 0x8a6218; belly = 0xfacc15; length = 4.6; finColor = 0xfbbf24;
    } else if (sName.includes('yellowfin')) {
      color = 0x16324f; belly = 0xf59e0b; length = 4.8; finColor = 0xfbbf24;
    } else if (sName.includes('bluefin')) {
      color = 0x0f2537; belly = 0x94a3b8; length = 5.2; finColor = 0x38bdf8;
    } else if (sName.includes('bigeye')) {
      color = 0x172554; belly = 0xcfd8dc; length = 4.9; finColor = 0x60a5fa;
    } else if (sName.includes('skipjack')) {
      color = 0x1e3a5f; belly = 0xdbeafe; length = 4.3; finColor = 0x93c5fd;
    } else if (sName.includes('albacore')) {
      color = 0x1e4056; belly = 0xf1f5f9; length = 4.5; finColor = 0x38bdf8;
    } else if (sName.includes('tuna')) {
      color = 0x1e3a5f; belly = 0xdbeafe; length = 4.7; finColor = 0x60a5fa;
    } else if (sName.includes('shark')) {
      if (sName.includes('whale')) { color = 0x1e293b; belly = 0xf1f5f9; length = 6.4; finColor = 0x475569; }
      else { color = 0x334155; belly = 0xe2e8f0; length = 5.8; finColor = 0x64748b; }
    } else if (sName.includes('sardine') || sName.includes('anchovy')) {
      color = 0x3b82f6; belly = 0xf8fafc; length = 3.4; finColor = 0x93c5fd;
    } else if (sName.includes('mackerel')) {
      color = 0x0d9488; belly = 0xf0fdfa; length = 3.6; finColor = 0x2dd4bf;
    } else if (sName.includes('cod')) {
      color = 0x57534e; belly = 0xf5f5f4; length = 4.6; finColor = 0x78716c;
    } else if (sName.includes('swordfish') || sName.includes('marlin')) {
      color = 0x0f172a; belly = 0x94a3b8; length = 5.8; finColor = 0x38bdf8;
    } else if (sName.includes('grouper')) {
      color = 0x451a03; belly = 0xfef3c7; length = 4.8; finColor = 0xb45309;
    } else if (sName.includes('salmon')) {
      color = 0x134e4a; belly = 0xfecdd3; length = 4.7; finColor = 0xf43f5e;
    } else if (sName.includes('mahi')) {
      color = 0x059669; belly = 0xfacc15; length = 4.9; finColor = 0x34d399;
    } else if (sName.includes('pomfret')) {
      color = 0x64748b; belly = 0xf8fafc; length = 3.8; finColor = 0x94a3b8;
    } else if (sName.includes('plaice')) {
      color = 0x5c4a38; belly = 0xeee7dc; length = 4.2; finColor = 0x8a7056;
    } else if (sName.includes('squid') || sName.includes('cuttlefish')) {
      color = 0x881337; belly = 0xfecdd3; length = 4.2; finColor = 0xf43f5e;
    }

    if (this.fishObj && this.fishRig) {
      this.fishRig.remove(this.fishObj.group);
      this.fishObj = makeFish(T, { color, belly, length, finColor });
      this.fishRig.add(this.fishObj.group);
    }
  }

  exit() {
    if (this.state === 'idle') return;
    this.phase = 'idle';
    if (this.globe) {
      this.globe.visible = true;
      this.globe.traverse(c => { c.visible = true; });
    }
    if (this.sea) this.sea.visible = false; 
    if (this.fishRig) this.fishRig.visible = false;
    if (this.saved) {
      this.scene.background = this.saved.bg || null; 
      this.scene.fog = this.saved.fog || null;
      if (this.saved.pos) this.camera.position.copy(this.saved.pos); 
      if (this.saved.quat) this.camera.quaternion.copy(this.saved.quat);
    } else {
      this.scene.background = null;
      this.scene.fog = null;
    }
    if (this.renderer) {
      this.renderer.setClearColor(0x000000, 0);
    }
    this.hud.style.opacity = 0; 
    this.fade.style.opacity = 0;
    if (this.ruler) this.ruler.classList.add('od-hide');
    if (this.read) this.read.classList.add('od-hide');
    if (this.stepLabel) this.stepLabel.classList.add('od-hide');
    this.hud.querySelectorAll('.od-late').forEach(e => e.classList.add('od-hide'));
    this.state = 'idle';
    if (this.onExit) this.onExit();
  }

  /** Call every frame. Returns true while the dive owns the camera. */
  update(now) {
    if (this.state === 'idle') return false;
    const T = this.THREE, tt = now / 1000, t = (now - this.t0) / 1000;
    const k = (x) => Math.min(1, Math.max(0, x));
    const ease = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const lerp = (a, b, s) => a + (b - a) * s;
    const cam = this.camera;

    const baseDepth = this.targetDepth || this.getSpeciesNumericDepth();
    this.currentDepthOffset = lerp(this.currentDepthOffset || 0, this.targetDepthOffset || 0, 0.05);

    // PHASE 1: Fly-to observation marker on globe (0 to 2.2s)
    if (t < 2.2 && !this.reducedMotion) {
      this.phase = 'fly';
      if (this.globe && !this.globe.visible) {
        this.globe.visible = true;
        this.globe.traverse(c => { c.visible = true; });
      }
      if (this.sea && this.sea.visible) this.sea.visible = false;
      if (this.fishRig && this.fishRig.visible) this.fishRig.visible = false;

      const s = ease(k(t / 2.2));
      const targetPos = this.target ? this.target.clone() : new T.Vector3(0, 0, 1.02);
      const wp = this.globe ? targetPos.applyMatrix4(this.globe.matrixWorld) : targetPos;
      const dir = wp.clone().normalize();
      
      cam.position.lerpVectors(this.startPos, dir.clone().multiplyScalar(1.35), s);
      cam.lookAt(lerp(0, wp.x, s), lerp(0, wp.y, s), lerp(0, wp.z, s));

      // Atmospheric fade-in as camera approaches water surface
      if (t > 1.4) {
        this.fade.style.opacity = k((t - 1.4) / 0.8) * 0.85;
      } else {
        this.fade.style.opacity = 0;
      }
      this.hud.querySelectorAll('.od-late').forEach(e => e.classList.add('od-hide'));
      return true;
    } 
    // PHASE 2: Plunging down into ocean depth (2.2s to 7.2s)
    else if (t < 7.2 && !this.reducedMotion) {
      this.phase = 'underwater';
      if (this.globe && this.globe.visible) {
        this.globe.visible = false;
        this.globe.traverse(c => { c.visible = false; });
      }
      if (this.sea && !this.sea.visible) this.sea.visible = true;
      if (this.fishRig && !this.fishRig.visible) this.fishRig.visible = true;

      // Safe background & fog initialization
      if (!this.scene.background || typeof this.scene.background.setRGB !== 'function') {
        this.scene.background = new T.Color(0x0a5a78);
      }
      if (!this.scene.fog) {
        this.scene.fog = new T.FogExp2(0x062c40, 0.018);
      }

      const u = t - 2.2; // 0 to 5.0s
      const d = ease(k(u / 5.0));

      // Clear surface splash fade
      this.fade.style.opacity = k(1 - u / 1.0) * 0.85;

      // Show depth ruler and gauge
      if (this.ruler) this.ruler.classList.remove('od-hide');
      if (this.read) this.read.classList.remove('od-hide');
      if (this.stepLabel) this.stepLabel.classList.remove('od-hide');

      // Descending camera plunging down through water column from y = 6 to y = -50, z = 10 to -4
      cam.position.set(Math.sin(u * 0.4) * 0.8, lerp(6.0, -50.0, d), lerp(10.0, -4.0, k(u / 6.0)));
      cam.lookAt(0, cam.position.y - lerp(2.0, 1.5, d), lerp(-10.0, -14.0, d));

      // Depth gauge counter dynamically counting down
      const currentDescDepth = Math.round(d * baseDepth);
      if (this.read) {
        this.read.textContent = `${currentDescDepth} m`;
        const pct = k(currentDescDepth / (this.maxRulerDepth || 200));
        this.read.style.top = (pct * 72 + 14) + '%';
      }
      if (this.stepLabel) {
        this.stepLabel.textContent = `DESCENDING TO DEPTH · ${currentDescDepth} m`;
      }
      this.hud.querySelectorAll('[data-f="current-depth"]').forEach(e => (e.textContent = `${currentDescDepth} m`));

      // Ocean depth atmospheric darkening: light blue sunlit surface -> deep abyssal navy
      const shade = k(u / 5.5);
      this.scene.background.setRGB(lerp(0.04, 0.008, shade), lerp(0.35, 0.04, shade), lerp(0.47, 0.09, shade));
      if (this.scene.fog && this.scene.fog.color) {
        this.scene.fog.color.copy(this.scene.background);
      }

      this.hud.querySelectorAll('.od-late').forEach(e => e.classList.add('od-hide'));
      this._animateSea(tt, true);
      return true;
    } 
    // PHASE 3: Arrived at habitat depth - species inspection HUD active
    else {
      this.phase = 'at-depth';
      if (this.globe && this.globe.visible) {
        this.globe.visible = false;
        this.globe.traverse(c => { c.visible = false; });
      }
      if (this.sea && !this.sea.visible) this.sea.visible = true;
      if (this.fishRig && !this.fishRig.visible) this.fishRig.visible = true;

      // Safe background & fog initialization
      if (!this.scene.background || typeof this.scene.background.setRGB !== 'function') {
        this.scene.background = new T.Color(0x0a5a78);
      }
      if (!this.scene.fog) {
        this.scene.fog = new T.FogExp2(0x062c40, 0.018);
      }

      this.fade.style.opacity = 0;
      if (this.ruler) this.ruler.classList.add('od-hide');
      if (this.read) this.read.classList.add('od-hide');
      if (this.stepLabel) this.stepLabel.classList.add('od-hide');

      // Reveal inspection HUD
      this.hud.querySelectorAll('.od-late').forEach(e => e.classList.remove('od-hide'));

      // Center camera directly facing the swimming 3D fish
      const depthY = -50.0 + (this.currentDepthOffset || 0) * 0.01;
      cam.position.set(Math.sin(tt * 0.25) * 0.6, depthY, -4.0);
      cam.lookAt(0, -51.5 + (this.currentDepthOffset || 0) * 0.01, -14.0);

      // Depth display matching species observed depth + interactive offsets
      const currentDisplayDepth = Math.max(0, Math.round(baseDepth + this.currentDepthOffset));
      this.currentDisplayDepth = currentDisplayDepth;
      this.hud.querySelectorAll('[data-f="current-depth"]').forEach(e => (e.textContent = `${currentDisplayDepth} m`));

      // Atmospheric ocean lighting at habitat depth
      this.scene.background.setRGB(0.008, 0.04, 0.09);
      if (this.scene.fog && this.scene.fog.color) {
        this.scene.fog.color.copy(this.scene.background);
      }

      this._animateSea(tt, false);
      return true;
    }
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

    // Water surface above at y = 8
    this.surf = new T.Mesh(new T.PlaneGeometry(160, 160, 60, 60), wire(0x2fb6d8, .4));
    this.surf.rotation.x = -Math.PI / 2; 
    this.surf.position.y = 8;
    sea.add(this.surf);

    // Deep seabed canyon at y = -60
    const N = 60, terr = new T.PlaneGeometry(140, 140, N, N);
    for (let i = 0; i < terr.attributes.position.count; i++) {
      const x = terr.attributes.position.getX(i), y = terr.attributes.position.getY(i);
      const canyon = Math.min(1, Math.abs(x) / 12);
      terr.attributes.position.setZ(i, canyon * (3 + 4 * Math.sin(x * .3) * Math.cos(y * .25) + 2 * Math.sin(y * .7 + x * .4)));
    }
    terr.computeVertexNormals();
    const bed = new T.Mesh(terr, wire(0x36b4c8, .45)); 
    bed.rotation.x = -Math.PI / 2; 
    bed.position.y = -60; 
    sea.add(bed);

    const floor = new T.Mesh(new T.PlaneGeometry(140, 140), new T.MeshBasicMaterial({ color: 0x031726 }));
    floor.rotation.x = -Math.PI / 2; 
    floor.position.y = -60.2; 
    sea.add(floor);

    // Marine snow particles spanning y = 8 down to y = -65
    const pts = []; 
    for (let i = 0; i < 1500; i++) {
      pts.push((Math.random() - .5) * 60, 8 - Math.random() * 73, (Math.random() - .5) * 60);
    }
    this.snow = new T.Points(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)),
      new T.PointsMaterial({ size: .12, color: 0x9fe9f5, transparent: true, opacity: .65 })
    );
    sea.add(this.snow);

    // Light rays spanning vertically through water column
    this.rays = new T.Group();
    for (let i = 0; i < 7; i++) {
      const m = new T.Mesh(new T.PlaneGeometry(2 + Math.random() * 2, 60),
        new T.MeshBasicMaterial({ color: 0x8feaff, transparent: true, opacity: .07, side: 2, depthWrite: false }));
      m.position.set((i - 3) * 5, -25, -8 - Math.random() * 10); 
      m.rotation.z = .14; 
      this.rays.add(m);
    }
    sea.add(this.rays);

    // 3D Fish rig placed centrally right at (0, -51.5, -14)
    const rig = this.fishRig = new T.Group(); 
    rig.visible = false; 
    rig.position.set(0, -51.5, -14); 
    sea.add(rig);
    
    this.fishObj = makeFish(T, { length: 5.0, color: 0x5b3a1a, belly: 0xfde68a, finColor: 0xd97706 });
    rig.add(this.fishObj.group);
    
    // Dedicated studio lighting directly centered on the fish at y = -51.5
    sea.add(new T.AmbientLight(0x88aacc, 1.4));
    const key = new T.DirectionalLight(0xbfe8ff, 2.0); 
    key.position.set(3, -42, -4); 
    sea.add(key);

    const backKey = new T.DirectionalLight(0x38bdf8, 1.2); 
    backKey.position.set(-3, -48, -18); 
    sea.add(backKey);
    
    // Cyan spotlight directly in front of the 3D fish
    const fishSpot = new T.PointLight(0x7fefff, 2.8, 35);
    fishSpot.position.set(0, -48, -8);
    sea.add(fishSpot);
  }

  _animateSea(tt, isDivingFast = false) {
    if (this.surf) this.surf.position.y = 8 + Math.sin(tt) * .15;
    if (this.rays) this.rays.children.forEach((m, i) => (m.material.opacity = .04 + .03 * Math.sin(tt * .6 + i)));
    
    if (this.snow) {
      const sp = this.snow.geometry.attributes.position;
      const speed = isDivingFast ? 0.45 : 0.03;
      for (let i = 0; i < sp.count; i++) { 
        let y = sp.getY(i) - speed; 
        if (y < -65) y = 8; 
        sp.setY(i, y); 
      }
      sp.needsUpdate = true;
    }
    
    // Fish swims in realistic 3D motion around (0, -51.5, -14)
    const a = tt * 0.4;
    const rx = 2.4, rz = 1.6;
    if (this.fishRig && this.fishObj) {
      const depthY = -51.5 + (this.currentDepthOffset || 0) * 0.01;
      this.fishRig.position.set(Math.sin(a) * rx, depthY + Math.sin(tt * 0.8) * 0.35, -14 + Math.cos(a) * rz);
      this.fishObj.group.rotation.y = Math.atan2(Math.cos(a) * rx, -Math.sin(a) * rz); // face travel direction
      this.fishObj.update(tt);
    }
  }

  _buildHud() {
    const css = document.createElement('style');
    css.textContent = `
    .od-hud{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 0.6s;color:#cfeef2;font:12px/1.4 "Segoe UI",Arial,sans-serif;z-index:40}
    .od-p{position:absolute;background:rgba(8,28,40,.88);border:1px solid rgba(95,240,238,.45);border-radius:8px;padding:12px 14px;backdrop-filter:blur(8px);pointer-events:auto;box-shadow:0 8px 32px rgba(0,0,0,0.6)}
    .od-p h4{margin:0 0 6px;font-size:11px;letter-spacing:.12em;color:#5ff0ee}
    .od-hide{display:none!important}
    .od-row{display:flex;justify-content:space-between;border-bottom:1px solid rgba(95,240,238,.15);padding:4px 0}
    .od-cross{position:absolute;left:50%;top:0;bottom:0;border-left:1px solid rgba(95,240,238,.18)}
    .od-cross.h{left:0;right:0;top:50%;bottom:auto;border-left:0;border-top:1px solid rgba(95,240,238,.18)}
    .od-fade{position:absolute;inset:0;background:#051b29;opacity:0;pointer-events:none;transition:opacity 0.4s}
    .od-replay{pointer-events:auto;background:rgba(8,28,40,.88);border:1px solid #5ff0ee;border-radius:6px;color:#5ff0ee;padding:6px 14px;font-weight:600;font-size:12px;cursor:pointer;transition:all 0.2s}
    .od-replay:hover{background:rgba(95,240,238,.2);color:#fff;box-shadow:0 0 12px rgba(95,240,238,0.4)}
    .od-select{width:100%;background:#091b28;color:#5ff0ee;border:1px solid rgba(95,240,238,0.5);border-radius:6px;padding:6px 8px;font-size:12px;outline:none;cursor:pointer;margin-bottom:8px}
    .od-select:focus{border-color:#5ff0ee;box-shadow:0 0 8px rgba(95,240,238,0.3)}
    .od-ruler{position:absolute;right:36px;top:14%;bottom:14%;width:90px;border:0;border-left:1px solid #5ff0ee;background:none;padding:0;pointer-events:none;z-index:45}
    .od-ruler span{position:absolute;left:8px;transform:translateY(-50%);color:#5ff0ee;font-size:11px;font-family:monospace}
    .od-ruler span::before{content:"";position:absolute;left:-8px;top:50%;width:6px;border-top:1px solid #5ff0ee}
    .od-read{position:absolute;right:130px;padding:4px 12px;border:1px solid #5ff0ee;background:rgba(8,28,40,.92);color:#5ff0ee;font-weight:bold;font-size:15px;font-family:monospace;border-radius:4px;transform:translateY(-50%);box-shadow:0 0 15px rgba(95,240,238,0.4);pointer-events:none;z-index:46}
    .od-step{position:absolute;left:50%;top:20px;transform:translateX(-50%);color:#5ff0ee;letter-spacing:0.18em;font-size:12px;font-weight:700;background:rgba(8,28,40,0.85);padding:6px 18px;border-radius:20px;border:1px solid rgba(95,240,238,0.4);box-shadow:0 4px 16px rgba(0,0,0,0.5);pointer-events:none;z-index:45}`;
    document.head.appendChild(css);
    if (getComputedStyle(this.container).position === 'static') this.container.style.position = 'relative';

    const hud = this.hud = document.createElement('div'); hud.className = 'od-hud';
    hud.innerHTML = `
      <div class="od-cross"></div><div class="od-cross h"></div>
      <div class="od-step od-hide" id="od-step-label">DIVING INTO OCEAN DEPTH…</div>
      <div class="od-p od-ruler od-hide" id="od-ruler"></div>
      <div class="od-read od-hide" id="od-read">0 m</div>
      
      <div class="od-p od-late od-hide" style="left:24px;top:24px;width:240px">
        <h4>OBSERVATION</h4>
        <b style="font-size:22px;color:#fff" data-f="current-depth">--</b>
        <div class="od-row" style="margin-top:8px"><span>Region</span><span data-f="region"></span></div>
        <div class="od-row"><span>Coordinates</span><span data-f="latlon"></span></div>
        <div class="od-row"><span>Temperature</span><span data-f="temp"></span></div>
      </div>
      
      <div class="od-p od-late od-hide" style="right:24px;top:24px;width:290px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h4 style="margin:0">SPECIES INTELLIGENCE</h4>
          <span style="font-size:9px;font-weight:bold;color:#5ff0ee;background:rgba(95,240,238,0.15);padding:2px 6px;border-radius:4px;border:1px solid rgba(95,240,238,0.3)">LIVE 3D</span>
        </div>
        
        <div>
          <select id="od-species-select" class="od-select">
          </select>
        </div>

        <div id="species-content">
          <h2 style="margin:4px 0 2px;font-size:20px;font-weight:bold;color:#fff" data-f="name"></h2>
          <div style="font-style:italic;color:#5ff0ee;margin-bottom:10px;font-size:11px" data-f="sci-name"></div>
          
          <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:8px">
            <div style="font-size:22px;font-weight:bold;color:#fff" data-f="conf"></div>
            <div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#94a3b8">Detection Confidence</div>
          </div>
          
          <div class="od-row"><span>Observed Depth</span><span data-f="depth" style="color:#fff;font-weight:600"></span></div>
          <div class="od-row"><span>Temperature</span><span data-f="temp" style="color:#fff;font-weight:600"></span></div>
          <div class="od-row" style="margin-top:6px"><span>Preferred Depth</span><span data-f="pref-depth"></span></div>
          <div class="od-row"><span>Temperature Range</span><span data-f="pref-temp"></span></div>
          <div class="od-row"><span>Habitat</span><span data-f="habitat"></span></div>
          <div class="od-row"><span>Population</span><span data-f="pop"></span></div>
        </div>
        <div id="species-empty" class="od-hide" style="margin-top:16px;color:#fff;font-size:13px">
          No high-confidence species detected.<br/><br/>
          <span style="color:#5ff0ee;font-size:11px">Try selecting another ocean region.</span>
        </div>
      </div>
      
      <div class="od-p od-late od-hide" style="left:24px;bottom:24px;width:230px">
        <h4>DEPTH PROFILE</h4>
        <canvas width="220" height="70" style="width:100%"></canvas>
      </div>
      
      <div class="od-late od-hide" style="position:absolute; right: 24px; bottom: 80px; display:flex; flex-direction:column; gap:8px;">
        <button class="od-replay" id="btn-ascend">▲ Ascend</button>
        <button class="od-replay" id="btn-dive">▼ Dive Deeper</button>
      </div>

      <button class="od-replay od-late od-hide" id="btn-exit" style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%);">✕ Return to Globe</button>
      <div class="od-fade"></div>`;
    this.container.appendChild(hud);
    this.fade = hud.querySelector('.od-fade');
    this.ruler = hud.querySelector('#od-ruler');
    this.read = hud.querySelector('#od-read');
    this.stepLabel = hud.querySelector('#od-step-label');
    
    hud.querySelector('#btn-exit').onclick = () => {
      this.targetDepthOffset = 0;
      this.currentDepthOffset = 0;
      this.exit();
    };
    
    hud.querySelector('#btn-ascend').onclick = () => {
      const base = this.getSpeciesNumericDepth();
      this.targetDepthOffset = Math.max(-base + 5, this.targetDepthOffset - 15);
    };
    
    hud.querySelector('#btn-dive').onclick = () => {
      this.targetDepthOffset = Math.min(2000, this.targetDepthOffset + 25);
    };

    const select = hud.querySelector('#od-species-select');
    if (select) {
      select.onchange = (e) => {
        const val = e.target.value;
        if (this.onSpeciesSelect) {
          this.onSpeciesSelect(val);
        } else {
          this.updateSpecies({ name: val });
        }
      };
    }

    const g = hud.querySelector('canvas').getContext('2d'); 
    g.strokeStyle = '#5ff0ee'; 
    g.beginPath();
    for (let x = 0; x < 220; x += 4) { 
      const y = 35 + 18 * Math.sin(x * .05) + 8 * Math.sin(x * .19); 
      x ? g.lineTo(x, y) : g.moveTo(x, y); 
    }
    g.stroke();
  }

  _fillHud() {
    if (!this.hud || !this.speciesData) return;
    const set = (k, v) => this.hud.querySelectorAll(`[data-f="${k}"]`).forEach(e => (e.textContent = (v != null && v !== '') ? v : 'Not available'));
    
    const obsDepth = this.speciesData.observedDepth 
      ? this.speciesData.observedDepth 
      : (this.envData?.depth != null ? `${this.envData.depth} m` : 'Not available');
    const obsTemp = this.speciesData.temperature 
      ? this.speciesData.temperature 
      : (this.envData?.temp != null ? (typeof this.envData.temp === 'number' ? `${this.envData.temp.toFixed(1)} °C` : this.envData.temp) : 'Not available');
    
    const currentDepthNum = this.getSpeciesNumericDepth();
    set('current-depth', `${currentDepthNum} m`);
    set('depth', obsDepth);
    set('temp', obsTemp);
    if (this.envData?.lat != null && this.envData?.lon != null) {
      set('latlon', `${Math.abs(this.envData.lat).toFixed(2)}°${this.envData.lat >= 0 ? 'N' : 'S'}, ${Math.abs(this.envData.lon).toFixed(2)}°${this.envData.lon >= 0 ? 'E' : 'W'}`);
    } else {
      set('latlon', 'Not available');
    }
    set('region', this.envData?.region || 'Not available');
    
    const sName = this.speciesData.name || this.speciesData.commonName;
    if (sName && sName !== 'Unknown') {
      set('name', sName);
      set('sci-name', this.speciesData.scientificName || 'Not available');
      set('conf', this.speciesData.confidence != null ? `${Math.round(Number(this.speciesData.confidence))}%` : 'Not available');
      set('pref-depth', this.speciesData.preferredDepth || 'Not available');
      set('pref-temp', this.speciesData.temperatureRange || 'Not available');
      set('habitat', this.speciesData.habitat || 'Not available');
      set('pop', this.speciesData.populationStatus || 'Not available');
      this.hud.querySelector('#species-content')?.classList.remove('od-hide');
      this.hud.querySelector('#species-empty')?.classList.add('od-hide');

      const select = this.hud.querySelector('#od-species-select');
      if (select) {
        if (!Array.from(select.options).some(o => o.value === sName)) {
          const opt = document.createElement('option');
          opt.value = sName;
          opt.textContent = sName;
          select.appendChild(opt);
        }
        select.value = sName;
      }
    } else {
      this.hud.querySelector('#species-content')?.classList.add('od-hide');
      this.hud.querySelector('#species-empty')?.classList.remove('od-hide');
    }
  }
}
