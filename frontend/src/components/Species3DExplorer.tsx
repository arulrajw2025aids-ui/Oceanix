import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stage } from '@react-three/drei';
import * as THREE from 'three';

// Custom makeFish implementation from user's ocean-dive.html
function makeFish(T: any, { color = 0x6f8fa8, belly = 0xdfeaf2, length = 7 } = {}) {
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
  const finMat = (c: any) => new T.MeshStandardMaterial({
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
  function update(time: number) {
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

const ProceduralFish = ({ species, isPlaying }: { species: any, isPlaying: boolean }) => {
  const [animTime, setAnimTime] = useState(0);

  // Generate species-specific traits based on name
  const fishObj = useMemo(() => {
    const name = (species?.name || species?.common_name || species?.platform_type || "Unknown").toLowerCase();
    
    // Default shape
    let color = 0x6f8fa8;
    let belly = 0xdfeaf2;
    let length = 7;

    if (name.includes('tuna')) {
      color = name.includes('yellowfin') ? 0xb59a00 : 0x224488;
      length = 8;
    } else if (name.includes('shark')) {
      color = name.includes('whale') ? 0x2f4f4f : 0x778899;
      length = 10;
    } else if (name.includes('mackerel') || name.includes('sardine') || name.includes('anchovy')) {
      color = 0x6f8fa8;
      length = 4;
    } else if (name.includes('swordfish') || name.includes('marlin')) {
      color = 0x4682b4;
      length = 9;
    } else if (name.includes('grouper')) {
      color = 0x8b4513;
      length = 6;
    } else if (name.includes('squid')) {
      color = 0xff6347;
      length = 5;
    } else if (name.includes('salmon')) {
      color = 0xfa8072;
      length = 6;
    } else if (name.includes('pomfret')) {
      color = 0xdcdcdc;
      length = 4;
    }

    return makeFish(THREE, { color, belly, length });
  }, [species]);

  useFrame((state, delta) => {
    if (isPlaying) {
      setAnimTime(t => t + delta);
      fishObj.update(animTime);
    }
  });

  return (
    <primitive object={fishObj.group} />
  );
};

export const Species3DExplorer = ({ species, onClose }: { species: any, onClose: () => void }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const controlsRef = useRef<any>(null);

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const name = species?.name || species?.common_name || species?.platform_type || "Unknown Species";
  const scientific = species?.scientific_name || "Unknown";

  return (
    <div className="absolute inset-0 z-[200] bg-black/90 backdrop-blur-md flex flex-col md:flex-row overflow-hidden pointer-events-auto">
      {/* 3D Canvas Area */}
      <div className="flex-1 relative min-h-[50vh]">
        <Canvas shadows camera={{ position: [5, 2, 5], fov: 45 }}>
          <color attach="background" args={['#05101a']} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
          <directionalLight position={[-10, -10, -5]} intensity={0.3} color="#00ffff" />
          
          <Stage environment="city" intensity={0.5} adjustCamera={false}>
            <ProceduralFish species={species} isPlaying={isPlaying} />
          </Stage>
          
          <OrbitControls 
            ref={controlsRef}
            autoRotate={isPlaying}
            autoRotateSpeed={1.0}
            enablePan={false}
            minDistance={2}
            maxDistance={15}
          />
        </Canvas>

        {/* 3D Controls */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-10 bg-black/60 p-2 rounded-xl backdrop-blur-sm border border-white/10">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {isPlaying ? 'Ⅱ Pause' : '▶ Resume'}
          </button>
          <button 
            onClick={resetCamera}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            ↻ Reset View
          </button>
        </div>
        
        {/* Warning label for procedural models */}
        <div className="absolute top-6 left-6 text-xs text-white/50 bg-black/50 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md">
          * Illustrative Procedural Representation
        </div>
      </div>

      {/* Info Panel Area */}
      <div className="w-full md:w-[400px] bg-[#0B1527] border-t md:border-t-0 md:border-l border-white/10 p-6 flex flex-col h-full overflow-y-auto">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">{name}</h2>
            <p className="text-cyan-400 italic text-sm">{scientific}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 bg-white/5 hover:bg-red-500/20 text-white hover:text-red-400 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <h3 className="text-white/50 uppercase tracking-wider text-xs font-bold mb-3">Classification</h3>
            <div className="grid grid-cols-2 gap-y-3">
              <div><p className="text-white/40">Species ID</p><p className="text-white font-medium">{species?.species_id || `SP-${Math.floor(Math.random()*9000)+1000}`}</p></div>
              <div><p className="text-white/40">Family</p><p className="text-white font-medium">{species?.family || "Not available"}</p></div>
              <div><p className="text-white/40">Conservation</p>
                <p className={`font-medium ${species?.conservation_status === 'Vulnerable' || species?.conservation_status === 'Endangered' ? 'text-red-400' : 'text-emerald-400'}`}>
                  {species?.conservation_status || "Not Evaluated"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <h3 className="text-white/50 uppercase tracking-wider text-xs font-bold mb-3">Environment</h3>
            <div className="grid grid-cols-2 gap-y-3">
              <div><p className="text-white/40">Typical Habitat</p><p className="text-white font-medium">{species?.typical_habitat || "Oceanic"}</p></div>
              <div><p className="text-white/40">Temperature</p><p className="text-white font-medium">{species?.temperature_range || species?.preferred_sst_celsius ? `${species.preferred_sst_celsius}°C` : "Not available"}</p></div>
              <div><p className="text-white/40">Observed Depth</p><p className="text-white font-medium">{species?.depth || species?.avg_depth_meters ? `${species.depth || species.avg_depth_meters}m` : "Not available"}</p></div>
            </div>
          </div>

          {(species?.latitude != null && species?.longitude != null) || (species?.start_lat != null && species?.start_lon != null) ? (
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <h3 className="text-white/50 uppercase tracking-wider text-xs font-bold mb-3">Observation Data</h3>
              <div className="space-y-2">
                <div className="flex justify-between"><span className="text-white/40">Coordinates</span><span className="text-white">{Number(species.latitude || species.start_lat).toFixed(3)}°, {Number(species.longitude || species.start_lon).toFixed(3)}°</span></div>
                <div className="flex justify-between"><span className="text-white/40">Confidence</span><span className="text-cyan-400">{species?.confidence_score || species?.confidence || 90}%</span></div>
                <div className="flex justify-between"><span className="text-white/40">Source</span><span className="text-white">{species?.data_source || "OCEANIX Core"}</span></div>
              </div>
            </div>
          ) : null}
        </div>

        <button 
          onClick={onClose}
          className="mt-auto w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] mt-8"
        >
          Return to Globe
        </button>
      </div>
    </div>
  );
};
