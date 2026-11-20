import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import axios from "axios";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";

import {
  OrbitControls,
  Line,
  Html,
  PerspectiveCamera,
} from "@react-three/drei";
import * as turf from '@turf/turf';

import { useVessels } from "../hooks/useVessels";

/* =========================================================
   GEOGRAPHIC VALIDATION (LAND MASK)
========================================================= */
// Simplified rough polygon representing India/Sri Lanka landmass
const landPolygon = turf.polygon([[
  [68.0, 23.5], [72.5, 19.0], [74.0, 15.0], [75.0, 12.0], [77.5, 8.0], 
  [79.5, 7.0], [81.5, 7.0], [81.0, 9.5], [79.0, 11.0], [80.3, 13.0], 
  [82.0, 16.0], [85.0, 20.0], [88.0, 22.0], [88.0, 35.0], [68.0, 35.0], 
  [68.0, 23.5]
]]);

function isOcean(lon: number, lat: number) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return false;
  // Bounding box filter first
  if (lon < 40 || lon > 110 || lat < -5 || lat > 35) return false;
  // Point in polygon test to exclude land
  const pt = turf.point([lon, lat]);
  return !turf.booleanPointInPolygon(pt, landPolygon);
}

/* =========================================================
   TYPES
========================================================= */

interface Ocean3DMapProps {
  layers: {
    showDepth?: boolean;
    showFish?: boolean;
    showVessels?: boolean;
    showMigration?: boolean;
    showPollution?: boolean;
    showPressure?: boolean;
  };

  filters: {
    species?: string;
    minDepth?: number;
    maxDepth?: number;
  };

  onFishClick?: (info: any) => void;
  targetObservation?: any;
  onReturnToGlobe?: () => void;
  onReturnComplete?: () => void;
  isReturning?: boolean;
}

interface MarinePoint {
  longitude: number;
  latitude: number;

  availability_index?: number;
  depth?: number;
  species?: string;

  pollution_risk?: number;

  fishing_pressure?: number;

  [key: string]: any;
}

interface MigrationPoint {
  source: [number, number];
  target: [number, number];

  species?: string;

  [key: string]: any;
}

/* =========================================================
   CONSTANTS
========================================================= */

const CENTER_LON = 85;
const CENTER_LAT = 15;

/*
 * Scale geographic coordinates into the 3D ocean.
 *
 * This is intentionally exaggerated so India / Arabian Sea /
 * Bay of Bengal data is visible in the 3D scene.
 */
const SCALE_X = 70;
const SCALE_Z = 70;

/* =========================================================
   GEO → 3D
========================================================= */

function geoTo3D(
  longitude: number,
  latitude: number,
  depth = 0
): [number, number, number] {
  const x =
    (longitude - CENTER_LON) * SCALE_X;

  const z =
    -(latitude - CENTER_LAT) * SCALE_Z;

  /*
   * Convert real depth into underwater Y.

   0m    -> surface
   100m  -> slightly below
   1000m -> deeper
   5000m -> very deep

   We compress the real-world depth because otherwise
   a 5000m vertical ocean would be impossible to view.
  */
  const y =
    -(Math.max(0, depth) / 5000) * 24;

  return [x, y, z];
}

/* =========================================================
   FLOATING PARTICLES
========================================================= */

function OceanParticles() {
  const pointsRef =
    useRef<THREE.Points>(null);

  const particleCount = 900;

  const geometry = useMemo(() => {
    const positions = new Float32Array(
      particleCount * 3
    );

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      positions[i3] =
        (Math.random() - 0.5) * 180;

      positions[i3 + 1] =
        Math.random() * 55 - 18;

      positions[i3 + 2] =
        (Math.random() - 0.5) * 180;
    }

    const geo =
      new THREE.BufferGeometry();

    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(
        positions,
        3
      )
    );

    return geo;
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;

    pointsRef.current.rotation.y +=
      delta * 0.003;

    const position =
      pointsRef.current.geometry.attributes
        .position.array as Float32Array;

    for (
      let i = 1;
      i < position.length;
      i += 3
    ) {
      position[i] += delta * 0.025;

      if (position[i] > 38) {
        position[i] = -18;
      }
    }

    pointsRef.current.geometry.attributes
      .position.needsUpdate = true;
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
    >
      <pointsMaterial
        color="#8deaff"
        size={0.16}
        transparent
        opacity={0.45}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/* =========================================================
   WATER SURFACE
========================================================= */

function WaterSurface() {
  const meshRef =
    useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;

    const time =
      clock.getElapsedTime();

    meshRef.current.rotation.z =
      Math.sin(time * 0.08) * 0.002;

    meshRef.current.position.y =
      27 +
      Math.sin(time * 0.3) * 0.15;
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[
        -Math.PI / 2,
        0,
        0,
      ]}
      position={[0, 27, 0]}
    >
      <planeGeometry
        args={[220, 220, 64, 64]}
      />

      <meshPhysicalMaterial
        color="#0a91bd"
        transparent
        opacity={0.18}
        roughness={0.15}
        metalness={0.05}
        transmission={0.15}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/* =========================================================
   LIGHT RAYS
========================================================= */

function UnderwaterLightRays() {
  const rays = useMemo(() => {
    return Array.from(
      { length: 12 },
      (_, i) => ({
        x: -80 + i * 15,
        z: -70 + (i % 3) * 45,
        rotation:
          -0.15 +
          Math.random() * 0.3,
        scale:
          12 + Math.random() * 10,
      })
    );
  }, []);

  return (
    <group>
      {rays.map((ray, index) => (
        <mesh
          key={index}
          position={[
            ray.x,
            12,
            ray.z,
          ]}
          rotation={[
            0,
            ray.rotation,
            0,
          ]}
        >
          <planeGeometry
            args={[
              ray.scale,
              60,
            ]}
          />

          <meshBasicMaterial
            color="#61e7ff"
            transparent
            opacity={0.025}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/* =========================================================
   PROCEDURAL OCEAN FLOOR
========================================================= */

function OceanFloor() {
  const geometry = useMemo(() => {
    const size = 190;
    const segments = 100;

    const geo =
      new THREE.PlaneGeometry(
        size,
        size,
        segments,
        segments
      );

    const position =
      geo.attributes.position;

    for (
      let i = 0;
      i < position.count;
      i++
    ) {
      const x =
        position.getX(i);

      const y =
        position.getY(i);

      /*
       * Procedural bathymetry.
       *
       * Multiple sine waves create:
       * - ridges
       * - valleys
       * - underwater formations
       */

      const terrain =
        Math.sin(x * 0.08) * 2.2 +
        Math.cos(y * 0.07) * 2.4 +
        Math.sin(
          (x + y) * 0.035
        ) * 4 +
        Math.cos(
          (x - y) * 0.025
        ) * 3;

      position.setZ(
        i,
        terrain
      );
    }

    geo.computeVertexNormals();

    return geo;
  }, []);

  return (
    <group
      rotation={[
        -Math.PI / 2,
        0,
        0,
      ]}
      position={[0, -7, 0]}
    >
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#062b3a"
          roughness={0.92}
          metalness={0.05}
          emissive="#02151f"
          emissiveIntensity={0.5}
        />
      </mesh>

      <BathymetryGrid />
    </group>
  );
}

/* =========================================================
   BATHYMETRY GRID
========================================================= */

function BathymetryGrid() {
  const lines: React.ReactNode[] =
    [];

  const size = 190;
  const step = 10;

  for (
    let x = -size / 2;
    x <= size / 2;
    x += step
  ) {
    lines.push(
      <Line
        key={`x-${x}`}
        points={[
          [x, 0.05, -size / 2],
          [x, 0.05, size / 2],
        ]}
        color="#00d9ff"
        transparent
        opacity={0.12}
        lineWidth={0.7}
      />
    );
  }

  for (
    let z = -size / 2;
    z <= size / 2;
    z += step
  ) {
    lines.push(
      <Line
        key={`z-${z}`}
        points={[
          [-size / 2, 0.05, z],
          [size / 2, 0.05, z],
        ]}
        color="#00d9ff"
        transparent
        opacity={0.12}
        lineWidth={0.7}
      />
    );
  }

  return (
    <group>
      {lines}
    </group>
  );
}

/* =========================================================
   DEPTH SCALE
========================================================= */

function DepthScale({
  show,
}: {
  show?: boolean;
}) {
  if (!show) return null;

  const depths = [
    0,
    100,
    500,
    1000,
    2000,
    3000,
    5000,
  ];

  return (
    <group
      position={[-82, 0, 0]}
    >
      <Line
        points={[
          [0, 28, 0],
          [0, -31, 0],
        ]}
        color="#54e8ff"
        lineWidth={1}
        transparent
        opacity={0.7}
      />

      {depths.map(
        (depth) => {
          const y =
            27 -
            (depth / 5000) * 58;

          return (
            <group
              key={depth}
              position={[
                0,
                y,
                0,
              ]}
            >
              <Line
                points={[
                  [-1.5, 0, 0],
                  [1.5, 0, 0],
                ]}
                color="#54e8ff"
                lineWidth={1}
              />

              <Html
                position={[
                  -2,
                  0,
                  0,
                ]}
                center
                distanceFactor={12}
              >
                <div
                  style={{
                    color: "#8cefff",
                    fontSize: "11px",
                    whiteSpace:
                      "nowrap",
                    textShadow:
                      "0 0 8px #00d9ff",
                  }}
                >
                  {depth} m
                </div>
              </Html>
            </group>
          );
        }
      )}
    </group>
  );
}

/* =========================================================
   FISH MARKERS
========================================================= */

function FishLayer({
  data,
  onFishClick,
}: {
  data: MarinePoint[];
  onFishClick?: (
    info: any
  ) => void;
}) {
  return (
    <group>
      {data.map(
        (fish, index) => {
          const [
            x,
            y,
            z,
          ] = geoTo3D(
            fish.longitude,
            fish.latitude,
            fish.depth ?? 100
          );

          const availability =
            Number(
              fish.availability_index ??
                50
            );

          const scale =
            0.35 +
            (availability /
              100) *
              0.9;

          return (
            <group
              key={`fish-${index}`}
              position={[
                x,
                y,
                z,
              ]}
              onClick={(e) => {
                e.stopPropagation();

                onFishClick?.(
                  fish
                );
              }}
            >
              {/* Glow */}
              <mesh>
                <sphereGeometry
                  args={[
                    scale * 1.7,
                    12,
                    12,
                  ]}
                />

                <meshBasicMaterial
                  color="#00e5ff"
                  transparent
                  opacity={0.08}
                />
              </mesh>

              {/* Main observation */}
              <mesh>
                <sphereGeometry
                  args={[
                    scale,
                    16,
                    16,
                  ]}
                />

                <meshStandardMaterial
                  color="#19e6ff"
                  emissive="#00cfff"
                  emissiveIntensity={
                    2.5
                  }
                  transparent
                  opacity={0.95}
                />
              </mesh>

              <Html
                position={[
                  0,
                  scale + 0.8,
                  0,
                ]}
                center
                distanceFactor={14}
              >
                <div
                  style={{
                    background:
                      "rgba(0,20,32,0.75)",
                    border:
                      "1px solid rgba(0,220,255,.35)",
                    color:
                      "#a5f4ff",
                    padding:
                      "3px 7px",
                    borderRadius:
                      "5px",
                    fontSize:
                      "10px",
                    whiteSpace:
                      "nowrap",
                    backdropFilter:
                      "blur(6px)",
                  }}
                >
                  {fish.species ??
                    "Fish"}
                  {" "}
                  {Math.round(
                    availability
                  )}
                  %
                </div>
              </Html>
            </group>
          );
        }
      )}
    </group>
  );
}

/* =========================================================
   LIVE VESSELS
========================================================= */

function VesselLayer({
  vessels,
}: {
  vessels: any[];
}) {
  return (
    <group>
      {vessels.map(
        (vessel, index) => {
          if (
            typeof vessel.longitude !==
              "number" ||
            typeof vessel.latitude !==
              "number"
          ) {
            return null;
          }

          const [
            x,
            ,
            z,
          ] = geoTo3D(
            vessel.longitude,
            vessel.latitude,
            0
          );

          return (
            <group
              key={
                vessel.mmsi ??
                vessel.id ??
                index
              }
              position={[
                x,
                0,
                z,
              ]}
            >
              <mesh rotation={[
                -Math.PI / 2,
                0,
                0,
              ]}>
                <coneGeometry
                  args={[
                    0.9,
                    2.2,
                    4,
                  ]}
                />

                <meshStandardMaterial
                  color="#ffffff"
                  emissive="#00d9ff"
                  emissiveIntensity={2}
                />
              </mesh>

              <mesh>
                <sphereGeometry
                  args={[
                    1.8,
                    12,
                    12,
                  ]}
                />

                <meshBasicMaterial
                  color="#00eaff"
                  transparent
                  opacity={0.08}
                />
              </mesh>

              <Html
                position={[
                  0,
                  1.5,
                  0,
                ]}
                center
                distanceFactor={18}
              >
                <div
                  style={{
                    color: "#d7fbff",
                    fontSize: "9px",
                    whiteSpace:
                      "nowrap",
                  }}
                >
                  {vessel.name ??
                    vessel.mmsi ??
                    "VESSEL"}
                </div>
              </Html>
            </group>
          );
        }
      )}
    </group>
  );
}

/* =========================================================
   POLLUTION
========================================================= */

function PollutionLayer({
  data,
}: {
  data: MarinePoint[];
}) {
  return (
    <group>
      {data.map(
        (point, index) => {
          const [
            x,
            y,
            z,
          ] = geoTo3D(
            point.longitude,
            point.latitude,
            point.depth ?? 30
          );

          const risk =
            Number(
              point.pollution_risk ??
                50
            );

          const radius =
            1 +
            risk / 25;

          return (
            <group
              key={`pollution-${index}`}
              position={[
                x,
                y,
                z,
              ]}
            >
              <mesh rotation={[
                -Math.PI / 2,
                0,
                0,
              ]}>
                <circleGeometry
                  args={[
                    radius,
                    32,
                  ]}
                />

                <meshBasicMaterial
                  color="#ff3b5c"
                  transparent
                  opacity={0.18}
                  side={
                    THREE.DoubleSide
                  }
                />
              </mesh>

              <mesh>
                <sphereGeometry
                  args={[
                    0.25 +
                      risk / 150,
                    12,
                    12,
                  ]}
                />

                <meshBasicMaterial
                  color="#ff4566"
                />
              </mesh>
            </group>
          );
        }
      )}
    </group>
  );
}

/* =========================================================
   MIGRATION PATHS
========================================================= */

function MigrationLayer({
  data,
}: {
  data: MigrationPoint[];
}) {
  return (
    <group>
      {data.map(
        (migration, index) => {
          const [
            sx,
            sy,
            sz,
          ] = geoTo3D(
            migration.source[0],
            migration.source[1],
            100
          );

          const [
            tx,
            ty,
            tz,
          ] = geoTo3D(
            migration.target[0],
            migration.target[1],
            100
          );

          const mid: [
            number,
            number,
            number
          ] = [
            (sx + tx) / 2,
            Math.min(
              sy,
              ty
            ) - 4,
            (sz + tz) / 2,
          ];

          return (
            <group
              key={`migration-${index}`}
            >
              <Line
                points={[
                  [sx, sy, sz],
                  mid,
                  [tx, ty, tz],
                ]}
                color="#ffd84a"
                lineWidth={2}
                transparent
                opacity={0.75}
              />

              <mesh
                position={[
                  tx,
                  ty,
                  tz,
                ]}
              >
                <coneGeometry
                  args={[
                    0.5,
                    1.5,
                    3,
                  ]}
                />

                <meshBasicMaterial
                  color="#ffe35b"
                />
              </mesh>
            </group>
          );
        }
      )}
    </group>
  );
}

/* =========================================================
   PRESSURE LAYER
========================================================= */

function PressureLayer({
  data,
}: {
  data: MarinePoint[];
}) {
  return (
    <group>
      {data.map(
        (point, index) => {
          const pressure =
            Number(
              point.fishing_pressure ??
                50
            );

          if (
            !point.longitude ||
            !point.latitude
          ) {
            return null;
          }

          const [
            x,
            y,
            z,
          ] = geoTo3D(
            point.longitude,
            point.latitude,
            20
          );

          const height =
            1 +
            pressure / 8;

          return (
            <mesh
              key={`pressure-${index}`}
              position={[
                x,
                y +
                  height / 2,
                z,
              ]}
            >
              <cylinderGeometry
                args={[
                  0.5,
                  0.9,
                  height,
                  16,
                ]}
              />

              <meshBasicMaterial
                color="#ff9b42"
                transparent
                opacity={0.35}
              />
            </mesh>
          );
        }
      )}
    </group>
  );
}

/* =========================================================
   OCEAN HUD
========================================================= */

function OceanHUD({
  fishCount,
  vesselCount,
}: {
  fishCount: number;
  vesselCount: number;
}) {
  return (
    <div
      className="absolute top-4 left-4 pointer-events-none"
      style={{
        color: "#a8f3ff",
        fontFamily:
          "Inter, sans-serif",
      }}
    >
      <div
        style={{
          fontSize: "13px",
          fontWeight: 700,
          letterSpacing:
            "0.16em",
          textShadow:
            "0 0 10px #00d9ff",
        }}
      >
        OCEANIX
      </div>

      <div
        style={{
          fontSize: "9px",
          opacity: 0.65,
          marginTop: "3px",
          letterSpacing:
            "0.1em",
        }}
      >
        MARINE INTELLIGENCE
      </div>

      <div
        className="mt-3"
        style={{
          background:
            "rgba(2,20,30,.6)",
          border:
            "1px solid rgba(0,220,255,.2)",
          borderRadius:
            "8px",
          padding:
            "8px 10px",
          backdropFilter:
            "blur(10px)",
        }}
      >
        <div>
          <span
            style={{
              color:
                "#57edff",
            }}
          >
            ●
          </span>{" "}
          LIVE OCEAN
        </div>

        <div
          style={{
            marginTop:
              "4px",
            opacity: 0.7,
          }}
        >
          Fish: {fishCount}
        </div>

        <div
          style={{
            opacity: 0.7,
          }}
        >
          Vessels:{" "}
          {vesselCount}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   CAMERA MANAGER
========================================================= */

function CameraManager({
  targetObservation,
  isReturning,
  onReturnComplete
}: {
  targetObservation?: any;
  isReturning?: boolean;
  onReturnComplete?: () => void;
}) {
  const { camera, scene } = import("@react-three/fiber").then(() => {}) as any; // Not used directly, useFrame gives state
  
  useFrame((state, delta) => {
    if (!targetObservation) return;
    const depth = targetObservation.depth || 100;
    const [targetX, targetY, targetZ] = geoTo3D(targetObservation.longitude, targetObservation.latitude, depth);
    
    // We want the camera to be slightly offset from the target
    const targetCamY = targetY + (isReturning ? 60 : 5);
    const targetCamZ = targetZ + (isReturning ? 100 : 25);
    const targetCamX = targetX + (isReturning ? 0 : 5);
    
    // Lerp camera position
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCamX, delta * 1.5);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, delta * 1.5);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, delta * 1.5);
    
    // Lerp camera rotation to look at target (or surface if returning)
    const lookTarget = new THREE.Vector3(targetX, targetY - 2, targetZ);
    if (isReturning) {
       lookTarget.set(targetX, 0, targetZ - 100);
    }
    
    // Smoothly rotate camera towards the target point
    const currentQuat = state.camera.quaternion.clone();
    const dummyCamera = state.camera.clone();
    dummyCamera.lookAt(lookTarget);
    state.camera.quaternion.slerp(dummyCamera.quaternion, delta * 2.0);
    
    // Depth-based lighting/fog adjustment
    const currentDepthMeters = (state.camera.position.y / -24) * 5000;
    const darknessFactor = Math.min(1, Math.max(0, currentDepthMeters / 4000));
    
    if (state.scene.fog && state.scene.fog instanceof THREE.Fog) {
       const near = 45 - darknessFactor * 35;
       const far = 190 - darknessFactor * 120;
       state.scene.fog.near = THREE.MathUtils.lerp(state.scene.fog.near, near, delta * 2);
       state.scene.fog.far = THREE.MathUtils.lerp(state.scene.fog.far, far, delta * 2);
    }
    
    // Fire callback when returned to surface
    if (isReturning && state.camera.position.y > 20 && onReturnComplete) {
       onReturnComplete();
    }
  });

  return null;
}

/* =========================================================
   SELECTED OBSERVATION MARKER
========================================================= */

function SelectedObservationMarker({
  targetObservation,
}: {
  targetObservation?: any;
}) {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.y += Math.sin(clock.elapsedTime * 2) * 0.005;
      meshRef.current.children[0].rotation.z += 0.02; // Pulsing ring
      meshRef.current.children[0].scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.1);
    }
  });

  if (!targetObservation || !targetObservation.latitude) return null;
  
  const depth = targetObservation.depth || 100;
  const [x, y, z] = geoTo3D(targetObservation.longitude, targetObservation.latitude, depth);
  
  return (
    <group position={[x, y, z]}>
      <group ref={meshRef}>
        <mesh rotation={[-Math.PI/2, 0, 0]}>
          <ringGeometry args={[2, 2.5, 32]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
        
        <mesh position={[0, 5, 0]}>
          <cylinderGeometry args={[0.05, 0.5, 10, 8]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
        </mesh>
        
        <mesh>
          <sphereGeometry args={[0.8, 16, 16]} />
          <meshStandardMaterial color="#ffffff" emissive="#00ffff" emissiveIntensity={3} />
        </mesh>
      </group>
      
      <Html position={[0, 4, 0]} center distanceFactor={15}>
        <div className="bg-black/80 border border-cyan-400/50 rounded-lg p-2 backdrop-blur-md whitespace-nowrap text-cyan-50">
          <div className="text-xs font-bold text-cyan-400 border-b border-cyan-400/30 pb-1 mb-1">SELECTED OBSERVATION</div>
          <div className="text-[10px] tracking-wider font-mono">{targetObservation.platform_id || 'SPC-062-START'}</div>
          <div className="text-[10px] text-cyan-200 mt-1">DEPTH: {depth} m</div>
        </div>
      </Html>
    </group>
  );
}

/* =========================================================
   MAIN SCENE
========================================================= */

function OceanScene({
  gridData,
  pollutionData,
  migrationData,
  vessels,
  layers,
  onFishClick,
  targetObservation,
  isReturning,
  onReturnComplete
}: {
  gridData: MarinePoint[];
  pollutionData: MarinePoint[];
  migrationData: MigrationPoint[];
  vessels: any[];
  layers: Ocean3DMapProps["layers"];
  onFishClick?: (info: any) => void;
  targetObservation?: any;
  isReturning?: boolean;
  onReturnComplete?: () => void;
}) {
  return (
    <>
      <CameraManager targetObservation={targetObservation} isReturning={isReturning} onReturnComplete={onReturnComplete} />
      <SelectedObservationMarker targetObservation={targetObservation} />
      
      {!targetObservation && (
        <PerspectiveCamera
          makeDefault
          position={[0, 25, 55]}
          fov={55}
        />
      )}
      
      {targetObservation && (
        <PerspectiveCamera
          makeDefault
          position={[0, 25, 55]} // Initial position, CameraManager will lerp it
          fov={55}
        />
      )}

      <color attach="background" args={["#020b14"]} />
      <fog attach="fog" args={["#031827", 45, 190]} />
      <ambientLight intensity={0.35} color="#2bc7e8" />
      <directionalLight position={[-20, 50, 20]} intensity={2.2} color="#5cecff" />
      <pointLight position={[0, 20, 0]} intensity={5} distance={100} color="#00cfff" />

      <WaterSurface />
      <UnderwaterLightRays />
      <OceanParticles />
      <OceanFloor />

      {layers.showDepth && <DepthScale show />}
      {layers.showFish && <FishLayer data={gridData} onFishClick={onFishClick} />}
      {layers.showVessels && <VesselLayer vessels={vessels} />}
      {layers.showPollution && <PollutionLayer data={pollutionData} />}
      {layers.showMigration && <MigrationLayer data={migrationData} />}
      {layers.showPressure && <PressureLayer data={gridData} />}

      {!targetObservation && (
        <OrbitControls
          enableDamping
          dampingFactor={0.06}
          minDistance={18}
          maxDistance={130}
          minPolarAngle={Math.PI * 0.18}
          maxPolarAngle={Math.PI * 0.82}
          target={[0, -5, 0]}
        />
      )}
    </>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

const Ocean3DMap: React.FC<Ocean3DMapProps> = ({
  layers,
  filters,
  onFishClick,
  targetObservation,
  onReturnToGlobe,
  onReturnComplete,
  isReturning,
}) => {
  const [
    gridData,
    setGridData,
  ] = useState<
    MarinePoint[]
  >([]);

  const [
    pollutionData,
    setPollutionData,
  ] = useState<
    MarinePoint[]
  >([]);

  const [
    migrationData,
    setMigrationData,
  ] = useState<
    MigrationPoint[]
  >([]);

  const [loading, setLoading] =
    useState(false);

  const { vessels } =
    useVessels();

  /* =======================================================
     FETCH DATA
  ======================================================= */

  useEffect(() => {
    let cancelled = false;

    const fetchData =
      async () => {
        try {
          setLoading(true);

          const queryParams =
            new URLSearchParams();

          if (
            filters.species
          ) {
            queryParams.append(
              "species",
              filters.species
            );
          }

          if (
            filters.minDepth !==
            undefined
          ) {
            queryParams.append(
              "min_depth",
              filters.minDepth.toString()
            );
          }

          if (
            filters.maxDepth !==
            undefined
          ) {
            queryParams.append(
              "max_depth",
              filters.maxDepth.toString()
            );
          }

          const token =
            localStorage.getItem(
              "token"
            );

          const config = {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          };

          if (
            layers.showFish ||
            layers.showDepth ||
            layers.showPressure
          ) {
            const response =
              await axios.get(
                `http://localhost:8000/api/environment/marine-grid?${queryParams.toString()}`,
                config
              );

            if (!cancelled) {
              setGridData(
                Array.isArray(
                  response.data
                )
                  ? response.data
                  : response.data?.data ??
                      []
              );
            }
          }

          if (
            layers.showPollution
          ) {
            const response =
              await axios.get(
                "http://localhost:8000/api/environment/pollution",
                config
              );

            if (!cancelled) {
              setPollutionData(
                Array.isArray(
                  response.data
                )
                  ? response.data
                  : response.data?.data ??
                      []
              );
            }
          }

          if (
            layers.showMigration
          ) {
            const response =
              await axios.get(
                `http://localhost:8000/api/environment/migration-paths?${queryParams.toString()}`,
                config
              );

            if (!cancelled) {
              setMigrationData(
                Array.isArray(
                  response.data
                )
                  ? response.data
                  : response.data?.data ??
                      []
              );
            }
          }
        } catch (error) {
          console.error(
            "Ocean3DMap data error:",
            error
          );
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [
    layers.showFish,
    layers.showDepth,
    layers.showPressure,
    layers.showPollution,
    layers.showMigration,
    filters.species,
    filters.minDepth,
    filters.maxDepth,
  ]);

  /* =======================================================
     FILTER INVALID LAND / BAD COORDINATES
  ======================================================= */

  const validGridData =
    useMemo(() => {
      return gridData.filter(
        (d) => isOcean(d.longitude, d.latitude)
      );
    }, [gridData]);

  const validPollutionData = useMemo(() => {
    return pollutionData.filter((d) => isOcean(d.longitude, d.latitude));
  }, [pollutionData]);

  const validMigrationData = useMemo(() => {
    return migrationData.filter((d) => isOcean(d.source[0], d.source[1]) && isOcean(d.target[0], d.target[1]));
  }, [migrationData]);

  const validVessels = useMemo(() => {
    return vessels.filter((v) => isOcean(v.longitude, v.latitude));
  }, [vessels]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className="
        relative
        w-full
        h-full
        overflow-hidden
        rounded-xl
        border
        border-cyan-400/20
        bg-[#020b14]
        shadow-2xl
      "
    >
      <Canvas
        dpr={[1, 1.8]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference:
            "high-performance",
        }}
      >
        <OceanScene
          gridData={validGridData}
          pollutionData={validPollutionData}
          migrationData={validMigrationData}
          vessels={validVessels}
          layers={layers}
          onFishClick={onFishClick}
          targetObservation={targetObservation}
          isReturning={isReturning}
          onReturnComplete={onReturnComplete}
        />
      </Canvas>

      {/* =================================================
          HUD
      ================================================= */}

      {targetObservation && onReturnToGlobe && (
        <button
          onClick={(e) => { e.stopPropagation(); onReturnToGlobe(); }}
          disabled={isReturning}
          className="absolute top-4 left-4 z-50 rounded-lg border border-cyan-400/30 bg-black/50 px-4 py-2 text-xs text-cyan-200 backdrop-blur-md hover:bg-cyan-900/30 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ← Return to Globe
        </button>
      )}

      <OceanHUD
        fishCount={
          validGridData.length
        }
        vesselCount={
          validVessels.length
        }
      />

      {/* TOP RIGHT STATUS */}

      <div
        className="
          absolute
          top-4
          right-4
          rounded-lg
          border
          border-cyan-400/20
          bg-black/40
          px-3
          py-2
          text-[10px]
          text-cyan-100
          backdrop-blur-md
        "
      >
        <div className="flex items-center gap-2">
          <span
            className="
              h-2
              w-2
              rounded-full
              bg-cyan-400
              shadow-[0_0_10px_#00e5ff]
              animate-pulse
            "
          />

          LIVE DATA
        </div>

        <div className="mt-1 text-white/50">
          India Ocean Region
        </div>
      </div>

      {/* DEPTH INDICATOR */}

      <div
        className="
          absolute
          bottom-4
          left-4
          rounded-lg
          border
          border-cyan-400/20
          bg-black/40
          px-3
          py-2
          text-[10px]
          text-cyan-100
          backdrop-blur-md
        "
      >
        <div className="text-cyan-300">
          OCEAN DEPTH
        </div>

        <div className="mt-1 text-lg font-semibold text-white">
          0 — 5000 m
        </div>
      </div>

      {/* LOADING */}

      {loading && (
        <div
          className="
            absolute
            bottom-4
            right-4
            rounded-lg
            border
            border-cyan-400/20
            bg-black/50
            px-3
            py-2
            text-xs
            text-cyan-200
            backdrop-blur-md
          "
        >
          Loading marine data...
        </div>
      )}

      {/* ENGINE LABEL */}

      <div
        className="
          absolute
          bottom-4
          right-4
          pointer-events-none
          text-[9px]
          tracking-[0.18em]
          text-cyan-300/40
        "
      >
        OCEANIX 3D ENGINE
      </div>
    </div>
  );
};

export default Ocean3DMap;