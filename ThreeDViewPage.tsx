import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Compass, Pause, Play, AlertTriangle, Info, Activity, Crosshair } from 'lucide-react';
// @ts-ignore  (OceanDive.js is plain JS; remove this line if your tsconfig has allowJs + types)
import { OceanDive } from './OceanDive'; // adjust path, e.g. '../components/OceanDive'

/* ------------------------------------------------------------------ */
/* Data — replace SPECIES seed with your API response (needs lat/lon)  */
/* ------------------------------------------------------------------ */
type Species = {
  id: number; name: string; depth: number; temp: number; conf: number;
  lat: number; lon: number; color: number;
};

const R = 5; // globe radius (must match OceanDive's default globeRadius)

const TYPES = [
  { name: 'Skipjack Tuna',   depth: 60,   temp: 26,  conf: 95, color: 0xffc94d },
  { name: 'Yellowfin Tuna',  depth: 120,  temp: 24,  conf: 93, color: 0xff5a5a },
  { name: 'Albacore Tuna',   depth: 250,  temp: 14,  conf: 88, color: 0x4fe3a0 },
  { name: 'Bigeye Tuna',     depth: 450,  temp: 12,  conf: 90, color: 0x3fc8ff },
  { name: 'Lanternfish',     depth: 800,  temp: 6,   conf: 89, color: 0x9d8cff },
  { name: 'Deep-sea Medusa', depth: 1500, temp: 3.9, conf: 91, color: 0x6fa8ff },
  { name: 'Anglerfish',      depth: 2200, temp: 2.5, conf: 84, color: 0xff9a4d },
];

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function makeSpecies(): Species[] {
  const r = rng(42); const out: Species[] = []; let id = 0;
  TYPES.forEach(t => { for (let i = 0; i < 6; i++) out.push({
    id: id++, ...t, depth: Math.round(t.depth * (0.8 + r() * 0.4)),
    lat: -45 + r() * 90, lon: -180 + r() * 360,
  }); });
  return out;
}

const ZONES: Record<string, [number, number]> = {
  all: [0, 1e6], sun: [0, 200], twi: [200, 1000], mid: [1000, 4000],
};

// same lat/lon → xyz mapping OceanDive uses internally
const latLon = (la: number, lo: number, r: number) => {
  const a = (la * Math.PI) / 180, b = (lo * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(a) * Math.sin(b), r * Math.sin(a), r * Math.cos(a) * Math.cos(b));
};

function earthTexture() {
  const rand = rng(7), c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#0b3c6e'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 70; i++) {
    const x = rand() * 1024, y = 60 + rand() * 390, r = 15 + rand() * 60;
    g.fillStyle = rand() < 0.5 ? '#3f7d3a' : '#b59a5c';
    g.beginPath(); g.ellipse(x, y, r, r * 0.6, rand() * 3, 0, 7); g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,.3)';
  for (let i = 0; i < 50; i++) { g.beginPath(); g.ellipse(rand() * 1024, rand() * 512, 30 + rand() * 60, 6, 0, 0, 7); g.fill(); }
  return new THREE.CanvasTexture(c);
}

/* ------------------------------------------------------------------ */
const ThreeDViewPage = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const speciesRef = useRef<Species[]>(makeSpecies());
  const pointsRef = useRef<THREE.Mesh[]>([]);
  const diveRef = useRef<any>(null);
  const resetViewRef = useRef<() => void>(() => {});
  const pausedRef = useRef(false);
  const divingRef = useRef(false);

  const [selected, setSelected] = useState<Species | null>(null);
  const [hover, setHover] = useState<{ s: Species; x: number; y: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [diving, setDiving] = useState(false);
  const [zone, setZone] = useState('all');

  /* ---------- three.js setup ---------- */
  useEffect(() => {
    const wrap = wrapRef.current!, mount = mountRef.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x040f1a);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500); camera.position.set(0, 2, 15);
    scene.add(new THREE.AmbientLight(0x88aacc, 0.8));
    const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(10, 6, 10); scene.add(sun);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.minDistance = 8; controls.maxDistance = 28; controls.enablePan = false;

    /* globe group: earth + glow + dots + arcs (this is what OceanDive hides while diving) */
    const globe = new THREE.Group(); scene.add(globe);
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 64), new THREE.MeshPhongMaterial({ map: earthTexture(), shininess: 20 })));
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x4fc3ff, transparent: true, opacity: 0.12, side: THREE.BackSide })));

    const pts: THREE.Mesh[] = [];
    speciesRef.current.forEach(s => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshBasicMaterial({ color: s.color }));
      m.position.copy(latLon(s.lat, s.lon, R * 1.01)); m.userData.s = s; globe.add(m); pts.push(m);
    });
    pointsRef.current = pts;

    // migration arcs: 3 predicted (cyan) + 3 historical (grey)
    const S = speciesRef.current;
    [[0, 6], [12, 20], [24, 30], [3, 15], [18, 36], [8, 40]].forEach(([a, b], i) => {
      const A = latLon(S[a].lat, S[a].lon, R * 1.01), B = latLon(S[b].lat, S[b].lon, R * 1.01);
      const mid = A.clone().add(B).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.15 + A.distanceTo(B) * 0.03));
      const pts3 = new THREE.QuadraticBezierCurve3(A, mid, B).getPoints(48);
      globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts3),
        new THREE.LineBasicMaterial({ color: i < 3 ? 0x22d3ee : 0x8899aa, transparent: true, opacity: 0.8 })));
    });

    /* cinematic dive */
    const dive = new OceanDive({ THREE, scene, camera, renderer, globe, container: wrap, globeRadius: R, controls });
    diveRef.current = dive;

    resetViewRef.current = () => { camera.position.set(0, 2, 15); controls.target.set(0, 0, 0); controls.update(); };

    /* sizing */
    const resize = () => {
      const w = mount.clientWidth || 1, h = mount.clientHeight || 1;
      renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(mount); resize();

    /* picking */
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const pick = (e: PointerEvent) => {
      const b = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(pts.filter(p => p.visible), false)[0];
      return hit ? { s: hit.object.userData.s as Species, x: e.clientX - b.left, y: e.clientY - b.top } : null;
    };
    let down: [number, number] | null = null;
    const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY]; };
    const onUp = (e: PointerEvent) => {
      if (!down || divingRef.current) return;
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) { const h = pick(e); if (h) setSelected(h.s); }
      down = null;
    };
    const onMove = (e: PointerEvent) => {
      if (divingRef.current) return;
      const h = pick(e);
      setHover(prev => (prev?.s.id === h?.s.id ? prev : h));
    };
    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointerup', onUp); el.addEventListener('pointermove', onMove);

    /* loop */
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const active = dive.update(now);
      if (active !== divingRef.current) { divingRef.current = active; setDiving(active); if (active) setHover(null); }
      if (!active) {
        if (!pausedRef.current) globe.rotation.y += 0.0015;
        controls.update();
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointerup', onUp); el.removeEventListener('pointermove', onMove);
      controls.dispose(); dive.hud?.remove(); renderer.dispose(); mount.removeChild(renderer.domElement);
    };
  }, []);

  /* ---------- reactive bits ---------- */
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  useEffect(() => { // depth filter
    const [lo, hi] = ZONES[zone];
    pointsRef.current.forEach(p => { const d = (p.userData.s as Species).depth; p.visible = d >= lo && d < hi; });
    setSelected(s => (s && (s.depth < lo || s.depth >= hi) ? null : s));
  }, [zone]);

  useEffect(() => { // highlight selected
    pointsRef.current.forEach(p => p.scale.setScalar((p.userData.s as Species).id === selected?.id ? 2.2 : 1));
  }, [selected]);

  const startDive = () => {
    if (!selected || !diveRef.current) return;
    setPaused(true); pausedRef.current = true;
    diveRef.current.start({ lat: selected.lat, lon: selected.lon,
      species: { name: selected.name, depth: selected.depth, temp: selected.temp, confidence: selected.conf } });
  };

  const visible = pointsRef.current.filter(p => p.visible).length || speciesRef.current.length;
  const avgConf = Math.round(speciesRef.current.reduce((a, s) => a + s.conf, 0) / speciesRef.current.length);

  /* ---------- UI ---------- */
  return (
    <div ref={wrapRef} className="flex flex-col h-[calc(100vh-8rem)] relative rounded-2xl overflow-hidden border border-slate-700 bg-secondary shadow-2xl">
      {/* 1. WebGL canvas */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* hover tooltip */}
      {hover && !diving && (
        <div className="absolute z-20 pointer-events-none bg-black/70 text-white text-xs px-2 py-1 rounded border border-white/20"
             style={{ left: hover.x + 12, top: hover.y + 12 }}>
          <div className="font-bold">{hover.s.name}</div>
          <div className="text-white/70">{hover.s.depth} m · {hover.s.temp} °C</div>
        </div>
      )}

      {!diving && (<>
        {/* 2a. Compass = reset view */}
        <div className="absolute top-6 left-6 z-10">
          <button onClick={() => resetViewRef.current()} title="Reset view"
                  className="bg-surface/10 backdrop-blur-md border border-white/20 p-2 rounded-full shadow-lg hover:bg-white/10">
            <Compass className="w-10 h-10 text-white/80" />
          </button>
          <div className="mt-3 text-[11px] text-white/60 max-w-[220px] leading-snug">
            Drag to rotate · scroll to zoom · click a dot to select
          </div>
        </div>

        {/* 2b. Right column: live feed + selected species */}
        <div className="absolute top-6 right-6 z-10 w-80 space-y-3">
          <div className="bg-surface/10 backdrop-blur-md border border-white/20 rounded-xl overflow-hidden shadow-2xl">
            <div className="bg-surface/20 border-b border-white/10 p-3 flex justify-between items-center">
              <h3 className="font-bold text-white flex items-center gap-2 text-sm">
                <Activity className="w-4 h-4 text-accent" /> Migration Live Feed
              </h3>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-danger"></span>
              </span>
            </div>
            <div className="p-3 space-y-3">
              <div className="bg-black/20 p-3 rounded-lg border border-white/5 text-sm">
                <div className="flex gap-2 items-start text-white/90">
                  <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <p>1. School of Mackerel moving NE in Sunlight Zone</p>
                </div>
              </div>
              <div className="bg-black/20 p-3 rounded-lg border border-warning/30 text-sm">
                <div className="flex gap-2 items-start text-white/90">
                  <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                  <p>2. Deep-sea Anglerfish concentration increase near Hadal Trench</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface/10 backdrop-blur-md border border-white/20 rounded-xl p-3 shadow-2xl text-white text-sm">
            {selected ? (<>
              <div className="text-white/50 text-xs font-bold uppercase tracking-wider">Selected</div>
              <div className="text-lg font-bold">{selected.name}</div>
              <div className="flex justify-between text-white/80 mt-1"><span>Depth</span><span>{selected.depth} m</span></div>
              <div className="flex justify-between text-white/80"><span>Temperature</span><span>{selected.temp} °C</span></div>
              <div className="flex justify-between text-white/80"><span>Confidence</span><span>{selected.conf}%</span></div>
              <button onClick={startDive}
                      className="mt-3 w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent/80 text-white font-semibold py-2 rounded-lg transition-colors">
                <Crosshair className="w-4 h-4" /> ZOOM TO OBSERVATION
              </button>
            </>) : (
              <div className="text-white/60">Click a species dot on the globe, then choose “Zoom to Observation”.</div>
            )}
          </div>
        </div>

        {/* 3. Bottom telemetry bar */}
        <div className="absolute bottom-0 w-full z-10 p-4">
          <div className="bg-surface/10 backdrop-blur-lg border border-white/20 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
            <div className="flex gap-6 text-white">
              <div>
                <div className="text-white/50 text-xs font-bold uppercase tracking-wider">Active Corridors</div>
                <div className="text-2xl font-bold text-accent">3</div>
              </div>
              <div className="w-px bg-white/20"></div>
              <div>
                <div className="text-white/50 text-xs font-bold uppercase tracking-wider">Species Tracked</div>
                <div className="text-2xl font-bold text-success">{visible}</div>
              </div>
              <div className="w-px bg-white/20"></div>
              <div>
                <div className="text-white/50 text-xs font-bold uppercase tracking-wider">AI Accuracy</div>
                <div className="text-2xl font-bold text-white">{avgConf}%</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select value={zone} onChange={e => setZone(e.target.value)}
                      className="bg-black/30 border border-white/20 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-accent">
                <option value="all">All Depths</option>
                <option value="sun">Sunlight (0-200m)</option>
                <option value="twi">Twilight (200-1000m)</option>
                <option value="mid">Midnight (1000-4000m)</option>
              </select>
              <button onClick={() => setPaused(p => !p)} title={paused ? 'Resume rotation' : 'Pause rotation'}
                      className="bg-accent hover:bg-accent/80 text-white p-3 rounded-full transition-colors">
                {paused ? <Play className="w-5 h-5 fill-current" /> : <Pause className="w-5 h-5 fill-current" />}
              </button>
            </div>
          </div>
        </div>
      </>)}
    </div>
  );
};

export default ThreeDViewPage;
