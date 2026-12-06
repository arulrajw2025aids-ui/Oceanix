import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import * as THREE from 'three';
import { Fish, ChevronDown, ChevronUp, Compass } from 'lucide-react';
// @ts-ignore
import { OceanDive } from './OceanDive.js';
import { SpeciesIntelligenceService, DEFAULT_SPECIES_DATA, type SpeciesIntelligence } from '../services/speciesIntelligenceService';
import * as turf from '@turf/turf';

interface OceanGlobe3DProps {
  className?: string;
  onZoomToObservation?: (observation: any) => void;
  onDiveComplete?: () => void;
  onObservationSelected?: (observation: any) => void;
  onSpeciesSelect?: (species: SpeciesIntelligence) => void;
  selectedSpeciesName?: string;
  viewMode?: string;
  triggerDive?: boolean;
  initialDiveData?: any;
}

const OceanGlobe3D: React.FC<OceanGlobe3DProps> = ({ 
  className = "", 
  onZoomToObservation,
  onDiveComplete,
  onObservationSelected,
  onSpeciesSelect,
  selectedSpeciesName,
  viewMode,
  triggerDive,
  initialDiveData
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<any>({});
  
  const location = useLocation();
  const [activeLayer, setActiveLayer] = useState("Sea Surface Temperature");
  const [activeDepth, setActiveDepth] = useState("0–500 m");
  const [isPlaying, setIsPlaying] = useState(true);
  const [isStopped, setIsStopped] = useState(false);

  // Selected species source of truth
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesIntelligence>(() => {
    if (initialDiveData?.species) {
      return SpeciesIntelligenceService.resolveSpeciesIntelligence(initialDiveData.species);
    }
    if (location.state && location.state.species) {
      return SpeciesIntelligenceService.resolveSpeciesIntelligence(location.state.species);
    }
    return DEFAULT_SPECIES_DATA;
  });
  const [userHasSelectedSpecies, setUserHasSelectedSpecies] = useState<boolean>(() => {
    return Boolean(initialDiveData?.species || (location.state && location.state.species));
  });
  const [availableSpeciesList, setAvailableSpeciesList] = useState<string[]>([
    "Yellowfin Tuna",
    "Bigeye Tuna",
    "Skipjack Tuna",
    "Albacore Tuna",
    "Bluefin Tuna",
    "Indian Oil Sardine",
    "Indian Mackerel",
    "Swordfish",
    "Mahi Mahi"
  ]);
  const [isDivingState, setIsDivingState] = useState(false);
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);

  const selectedSpeciesRef = useRef<SpeciesIntelligence>(selectedSpecies);
  useEffect(() => {
    selectedSpeciesRef.current = selectedSpecies;
  }, [selectedSpecies]);

  // Helper to compute effective dive data from props or location state
  const getNavDiveData = () => {
    if (initialDiveData?.species) {
      const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(initialDiveData.species);
      return {
        lat: initialDiveData.lat ?? resolved.lat ?? 1.7975,
        lon: initialDiveData.lon ?? resolved.lon ?? 41.7449,
        species: resolved
      };
    }
    if (location.state && location.state.species) {
      const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(location.state.species);
      return {
        lat: location.state.species.latitude || location.state.lat || resolved.lat || 1.7975,
        lon: location.state.species.longitude || location.state.lon || resolved.lon || 41.7449,
        species: resolved
      };
    }
    return null;
  };

  const [effectiveDiveData, setEffectiveDiveData] = useState<any>(getNavDiveData);

  useEffect(() => {
    if (location.state && location.state.species) {
      const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(location.state.species);
      setSelectedSpecies(resolved);
      setUserHasSelectedSpecies(true);
      if (onSpeciesSelect) onSpeciesSelect(resolved);
      const data = {
        lat: location.state.species.latitude || location.state.lat || resolved.lat || 1.7975,
        lon: location.state.species.longitude || location.state.lon || resolved.lon || 41.7449,
        species: resolved
      };
      setEffectiveDiveData(data);
      if (controlsRef.current.oceanDive) {
        controlsRef.current.oceanDive.updateSpecies?.(resolved);
      }
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    if (selectedSpeciesName && selectedSpeciesName !== 'All') {
      const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(selectedSpeciesName);
      setSelectedSpecies(resolved);
      setUserHasSelectedSpecies(true);
      controlsRef.current.selectSpeciesByName?.(selectedSpeciesName);
      if (controlsRef.current.oceanDive) {
        controlsRef.current.oceanDive.updateSpecies?.(resolved);
      }
    }
  }, [selectedSpeciesName]);

  const handleSpeciesSelectByName = (name: string) => {
    const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(name);
    setSelectedSpecies(resolved);
    setUserHasSelectedSpecies(true);
    if (onSpeciesSelect) onSpeciesSelect(resolved);
    controlsRef.current.selectSpeciesByName?.(name);
    if (controlsRef.current.oceanDive) {
      controlsRef.current.oceanDive.updateSpecies?.(resolved);
    }
  };

  useEffect(() => {
    if (viewMode === 'transitioning-to-globe' && controlsRef.current.returnToSurface) {
      controlsRef.current.returnToSurface();
    }
  }, [viewMode]);

  useEffect(() => {
    if (triggerDive && controlsRef.current.zoomToSelectedObservation) {
      controlsRef.current.zoomToSelectedObservation();
    }
  }, [triggerDive]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    let isMounted = true;
    
    // Clear previous renders if any (strict mode)
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    const $ = (x: string) => document.getElementById(x);
    function safe(label: string, fn: Function) { try { fn(); } catch (e) { console.warn(`[safe] ${label}:`, e); } }

    const SPECIES_COLORS: Record<string, string> = {
      "Yellowfin Tuna": "#ff4d5e",
      "Bigeye Tuna": "#35d3ed",
      "Skipjack Tuna": "#f3c75b",
      "Albacore Tuna": "#3ee08a",
      "Bluefin Tuna": "#a78bfa",
      "Other Species": "#ff9f43"
    };
    const speciesColor = (t: string) => SPECIES_COLORS[t] || SPECIES_COLORS["Other Species"];
    function legendHTML() {
      return Object.entries(SPECIES_COLORS)
        .map(([name, c]) => `<span style="display:flex;align-items:center;gap:6px;font-size:12px;"><i class="dot-legend" style="background:${c};width:10px;height:10px;border-radius:50%;display:inline-block;"></i>${name}</span>`).join("");
    }

    // State
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let earth: THREE.Mesh | null = null;
    let clouds: THREE.Mesh | null = null;
    let wireframeMesh: THREE.Mesh | null = null;
    let earthPoints: THREE.InstancedMesh | null = null;
    let rotationMode = "play", zoomedIn = false;
    let raycaster: THREE.Raycaster | null = null;
    let mouseVec: THREE.Vector2 | null = null;
    let camAnim: any = null;
    let pointMeta: any[] = [];
    let selectedDotIndex: number | null = null;
    let selectedMarkerGroup: THREE.Group | null = null;
    let pulseRing: THREE.Mesh | null = null;
    let highlightDot: THREE.Mesh | null = null;
    let hoveredDotIndex: number | null = null;
    let migrationArcsGroup: THREE.Group | null = null;
    let migrationData: any[] = [];
    let globalLandMask: any = null;
    let landMaskBounds: number[][] = [];
    let isPointerDown = false;
    
    // Dive State
    let isDiving = false;
    let oceanDive: any = null;
    let lastClickedTime = 0;
    let lastClickedDotIndex: number | null = null;
    let globeGroup: THREE.Group | null = null;
    let isDraggingGlobe = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastDragPos = { x: 0, y: 0 };
    let totalDragDist = 0;
    let globePitch = 0;
    let lastCalculatedCardPos = { x: 20, y: 20 };
    let reqId: number | null = null;
    let animationTime = 0;
    let lastFrameTime = performance.now();

    // Geolocation Helpers
    function latLonToXYZ(lat: number, lon: number, r: number) {
      const phi = (90 - lat) * Math.PI / 180;
      const theta = (lon + 180) * Math.PI / 180;
      return [-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)];
    }

    function xyzToLatLon(x: number, y: number, z: number) {
      const r = Math.sqrt(x * x + y * y + z * z) || 1;
      const ny = y / r, nx = x / r, nz = z / r;
      const phi = Math.acos(Math.max(-1, Math.min(1, ny)));
      const lat = 90 - (phi * 180 / Math.PI);
      let lon = Math.atan2(nz, -nx) * 180 / Math.PI - 180;
      if (lon < -180) lon += 360;
      if (lon > 180) lon -= 360;
      return { lat, lon };
    }

    function isOnLand(longitude: number, latitude: number) {
      if (!globalLandMask) return false;

      const point = turf.point([longitude, latitude]);
      return globalLandMask.features.some((feature: any, index: number) => {
        const bounds = landMaskBounds[index];
        return bounds &&
          longitude >= bounds[0] && longitude <= bounds[2] &&
          latitude >= bounds[1] && latitude <= bounds[3] &&
          turf.booleanPointInPolygon(point, feature);
      });
    }

    function buildSpeciesPins(radius: number, records: any[]) {
      if (!records || records.length === 0) return new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 0);
      
      const count = records.length;
      
      // Pin shape (4-sided cone / pyramid) stays visible against the globe.
      const geometry = new THREE.ConeGeometry(0.008, 0.035, 4);
      geometry.translate(0, 0.0175, 0); // shift up so tip is at origin
      geometry.rotateX(Math.PI / 2); // align to Z axis which points outward from globe
      
      const material = new THREE.MeshPhongMaterial({ 
        color: 0xffffff, emissive: 0x222222, shininess: 120, transparent: true, opacity: 0.95
      });
      
      // we'll put one pin for each migration record's start location, and one for end location
      const mesh = new THREE.InstancedMesh(geometry, material, count * 2);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      
      const dummy = new THREE.Object3D();
      
      pointMeta = [];
      const pts: number[] = [];
      
      let i = 0;
      records.forEach(record => {
         const species = record.common_name || "Other Species";
         const col = new THREE.Color(speciesColor(species));

         // Add Start Pin if in ocean
         if (!isOnLand(record.start_lon, record.start_lat)) {
           let [x, y, z] = latLonToXYZ(record.start_lat, record.start_lon, radius);
           pts.push(x, y, z);
           dummy.position.set(x, y, z);
           dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y, z).normalize());
           dummy.updateMatrix();
           mesh.setMatrixAt(i, dummy.matrix);
           mesh.setColorAt(i, col);
           pointMeta.push({ 
             ...record, 
             platform_id: `${record.species_id}-START`,
             platform_type: species,
             latitude: record.start_lat, 
             longitude: record.start_lon,
             depth: record.avg_depth_meters
           });
           i++;
         }

         // Add End Pin if in ocean
         if (!isOnLand(record.end_lon, record.end_lat)) {
           let [x, y, z] = latLonToXYZ(record.end_lat, record.end_lon, radius);
           pts.push(x, y, z);
           dummy.position.set(x, y, z);
           dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y, z).normalize());
           dummy.updateMatrix();
           mesh.setMatrixAt(i, dummy.matrix);
           mesh.setColorAt(i, col);
           pointMeta.push({ 
             ...record, 
             platform_id: `${record.species_id}-END`,
             platform_type: species,
             latitude: record.end_lat, 
             longitude: record.end_lon,
             depth: record.avg_depth_meters
           });
           i++;
         }
      });
      
      mesh.count = i;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      
      const dummyGeo = new THREE.BufferGeometry();
      dummyGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      (mesh as any).legacyGeometry = dummyGeo;
      
      return mesh;
    }

    function buildMigrationArcs(radius: number, records: any[]) {
      const group = new THREE.Group();
      if (!records || records.length === 0) return group;

      const materialHistorical = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.2 });
      const materialPrediction = new THREE.LineBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.6, linewidth: 2 });
      const historicalPositions: number[] = [];
      const predictionPositions: number[] = [];
      const historicalRecords: any[] = [];
      const predictionRecords: any[] = [];

      records.forEach(record => {
        const isPrediction = record.predicted_year === 2025;
        const pts: THREE.Vector3[] = [];
        
        // Convert lat/lon to xyz
        const addPt = (lat: number, lon: number, depth: number) => {
          // Normalize depth to globe scale. Max ocean depth ~11000m. Let's use 1000m = 0.01 radius offset.
          const depthOffset = (depth || 0) / 100000;
          const [x, y, z] = latLonToXYZ(lat, lon, radius + depthOffset);
          pts.push(new THREE.Vector3(x, y, z));
        };

        addPt(record.start_lat, record.start_lon, record.avg_depth_meters);
        if (record.waypoints) {
          record.waypoints.forEach((wp: [number, number]) => addPt(wp[0], wp[1], record.avg_depth_meters));
        }
        addPt(record.end_lat, record.end_lon, record.avg_depth_meters);

        // Create a smooth curve
        const curve = new THREE.CatmullRomCurve3(pts);
        const curvePoints = curve.getPoints(12);
        const positions = isPrediction ? predictionPositions : historicalPositions;
        const segmentRecords = isPrediction ? predictionRecords : historicalRecords;

        for (let i = 0; i < curvePoints.length - 1; i++) {
          const start = curvePoints[i];
          const end = curvePoints[i + 1];
          positions.push(start.x, start.y, start.z, end.x, end.y, end.z);
          segmentRecords.push(record);
        }
      });

      const addSegments = (positions: number[], segmentRecords: any[], material: THREE.LineBasicMaterial, isPrediction: boolean) => {
        if (positions.length === 0) return;

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geometry.computeBoundingSphere();

        const lines = new THREE.LineSegments(geometry, material);
        lines.userData = { records: segmentRecords, isPrediction };
        group.add(lines);
      };

      addSegments(historicalPositions, historicalRecords, materialHistorical, false);
      addSegments(predictionPositions, predictionRecords, materialPrediction, true);
      return group;
    }

    function getMigrationHitData(hit: THREE.Intersection) {
      const segmentIndex = Math.floor((hit.index ?? 0) / 2);
      const records = hit.object.userData.records as any[] | undefined;
      return {
        data: records?.[segmentIndex],
        isPrediction: Boolean(hit.object.userData.isPrediction)
      };
    }

    function init3D() {
      if (!isMounted || renderer) return;
      const e = container;
      while (e.firstChild) {
        e.removeChild(e.firstChild);
      }
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, e.clientWidth / e.clientHeight, 0.001, 100);
      camera.position.z = 3;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(e.clientWidth, e.clientHeight);
      e.appendChild(renderer.domElement);
      
      globeGroup = new THREE.Group();
      scene.add(globeGroup);

      const loader = new THREE.TextureLoader();
      const TEX = "https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/textures/planets/";
      const dayMap = loader.load(TEX + "earth_atmos_2048.jpg");
      const specMap = loader.load(TEX + "earth_specular_2048.jpg");
      const cloudMap = loader.load(TEX + "earth_clouds_1024.png");

      earth = new THREE.Mesh(
        new THREE.SphereGeometry(1, 64, 64),
        new THREE.MeshPhongMaterial({ map: dayMap, specularMap: specMap, specular: new THREE.Color(0x333333), shininess: 12 })
      );
      globeGroup!.add(earth);

      clouds = new THREE.Mesh(
        new THREE.SphereGeometry(1.008, 64, 64),
        new THREE.MeshPhongMaterial({ map: cloudMap, transparent: true, opacity: .45, depthWrite: false })
      );
      globeGroup!.add(clouds);
      
      wireframeMesh = new THREE.Mesh(new THREE.SphereGeometry(1.03, 32, 32), new THREE.MeshBasicMaterial({ color: 0x43d5e9, wireframe: true, transparent: true, opacity: .06 }));
      globeGroup!.add(wireframeMesh);

      earthPoints = buildSpeciesPins(1.02, migrationData);
      globeGroup!.add(earthPoints);

      migrationArcsGroup = buildMigrationArcs(1.025, migrationData);
      globeGroup!.add(migrationArcsGroup);

      selectedMarkerGroup = new THREE.Group();
      selectedMarkerGroup.visible = false;
      
      const dotGeo = new THREE.SphereGeometry(0.019, 16, 16);
      const dotMat = new THREE.MeshBasicMaterial({ color: 0x00ffff, depthTest: false, transparent: true, opacity: 1 });
      highlightDot = new THREE.Mesh(dotGeo, dotMat);
      highlightDot.renderOrder = 999;
      selectedMarkerGroup.add(highlightDot);

      const ringGeo = new THREE.RingGeometry(0.024, 0.040, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x35d3ed, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthTest: false });
      pulseRing = new THREE.Mesh(ringGeo, ringMat);
      pulseRing.renderOrder = 998;
      selectedMarkerGroup.add(pulseRing);

      earthPoints.add(selectedMarkerGroup);

      scene.add(new THREE.AmbientLight(0x8bd7ed, 1.1));
      let l = new THREE.DirectionalLight(0xffffff, 1.6);
      l.position.set(3, 2, 4);
      scene.add(l);

      raycaster = new THREE.Raycaster();
      (raycaster.params.Points as any).threshold = 0.038;
      (raycaster.params.Line as any).threshold = 0.05;
      mouseVec = new THREE.Vector2();

      const dom = renderer.domElement;
      dom.addEventListener("pointerdown", onGlobePointerDown);
      dom.addEventListener("pointermove", onGlobePointerMove);
      dom.addEventListener("pointerup", onGlobePointerUp);
      dom.addEventListener("pointercancel", onGlobePointerUp);
      dom.addEventListener("wheel", onGlobeWheel, { passive: false });
      dom.addEventListener("dblclick", onGlobeDblClick);
      window.addEventListener("resize", onGlobeResize);

      const legend = $("globeLegend");
      if (legend) legend.innerHTML = legendHTML();

      oceanDive = new OceanDive({ 
        THREE, 
        scene, 
        camera, 
        renderer, 
        globe: globeGroup, 
        container: e,
        globeRadius: 1.02,
        speciesList: availableSpeciesList,
        onSpeciesSelect: (speciesName: string) => {
          handleSpeciesSelectByName(speciesName);
        },
        getWorldPos: (lat: number, lon: number) => {
          const [x, y, z] = latLonToXYZ(lat, lon, 1.02);
          return new THREE.Vector3(x, y, z);
        }
      });
      controlsRef.current.oceanDive = oceanDive;
      oceanDive.onExit = () => {
         $("oceanGlobeToolbar")?.classList.remove("hidden");
         isDiving = false;
         setIsDivingState(false);
         if (globeGroup) {
           globeGroup.visible = true;
           globeGroup.traverse((c: any) => { c.visible = true; });
         }
         if (earth) earth.visible = true;
         if (clouds) clouds.visible = true;
         if (wireframeMesh) wireframeMesh.visible = true;
         if (earthPoints) earthPoints.visible = true;
         if (migrationArcsGroup) migrationArcsGroup.visible = true;
         controlsRef.current.resetGlobeView?.();
      };
      
      // If initialized with dive data (e.g., from navigation or direct props), trigger dive automatically
      const autoTarget = getNavDiveData() || effectiveDiveData;
      if (autoTarget && autoTarget.species && autoTarget.lat != null && autoTarget.lon != null) {
        setTimeout(() => {
          $("oceanGlobeToolbar")?.classList.add("hidden");
          const res = SpeciesIntelligenceService.resolveSpeciesIntelligence(autoTarget.species);
          oceanDive.start({
            lat: autoTarget.lat,
            lon: autoTarget.lon,
            region: res.habitat && res.habitat !== 'Not available' ? res.habitat : "Ocean Region",
            species: res
          });
          isDiving = true;
          setIsDivingState(true);
        }, 100);
      }

      animate();
    }

    function animate() {
      reqId = requestAnimationFrame(animate);
      updateCameraAnimation();

      const now = performance.now();
      const dt = now - lastFrameTime;
      lastFrameTime = now;

      if (rotationMode === "play") {
        animationTime += dt;
      } else if (rotationMode === "stop") {
        animationTime = 0; // Reset timeline on stop
      }

      let skipDefault = false;
      if (oceanDive) {
         skipDefault = oceanDive.update(performance.now());
      }

      if (oceanDive && oceanDive.state === 'dive' && oceanDive.phase !== 'fly') {
        if (globeGroup && globeGroup.visible) globeGroup.visible = false;
        if (earth && earth.visible) earth.visible = false;
        if (clouds && clouds.visible) clouds.visible = false;
        if (wireframeMesh && wireframeMesh.visible) wireframeMesh.visible = false;
        if (earthPoints && earthPoints.visible) earthPoints.visible = false;
        if (migrationArcsGroup && migrationArcsGroup.visible) migrationArcsGroup.visible = false;
        if (selectedMarkerGroup && selectedMarkerGroup.visible) selectedMarkerGroup.visible = false;
      }

      if (!skipDefault && !isDiving && earth && clouds && earthPoints && rotationMode === "play" && !zoomedIn && !isDraggingGlobe) {
        const earthSpeed = .008;
        const cloudSpeed = .01;
        earth.rotation.y += earthSpeed;
        clouds.rotation.y += cloudSpeed;
        earthPoints.rotation.y = earth.rotation.y;
        if (wireframeMesh) wireframeMesh.rotation.y = earth.rotation.y;
        if (migrationArcsGroup) migrationArcsGroup.rotation.y = earth.rotation.y;
      }

      // Leftover code removed

      if (selectedMarkerGroup && selectedMarkerGroup.visible && pulseRing && pulseRing.material) {
        const t = animationTime * 0.005;
        const scale = 1.0 + 0.38 * Math.sin(t);
        pulseRing.scale.set(scale, scale, 1);
        (pulseRing.material as THREE.Material).opacity = 0.4 + 0.5 * Math.abs(Math.cos(t));
      }

      const detail = $("dotDetail");
      if (selectedDotIndex != null && detail && !detail.classList.contains("hidden")) {
        updateObservationCardPosition();
      }

      if (renderer && scene && camera) renderer.render(scene, camera);
    }

    function animateCameraTo(pos: THREE.Vector3, duration = 1200) {
      if(!camera) return;
      camAnim = { startPos: camera.position.clone(), endPos: pos.clone(), startTime: performance.now(), duration, type: 'basic' };
    }
    
    

    function animateSurfaceSequence() {
      if(!camera) return;
      
      // Calculate start and end positions
      const startPos = camera.position.clone();
      const endPos = camera.position.clone().normalize().multiplyScalar(3.0);
      
      camAnim = {
        startPos,
        endPos,
        startTime: performance.now(),
        duration: 2000,
        type: 'surface',
        completed: false
      };
      
      $("oceanGlobeToolbar")?.classList.remove("hidden");
      $("diveUIOverlay")?.classList.add("hidden");
    }

    function updateCameraAnimation() {
      if (!camAnim || !camera || isDiving) return;
      const t = Math.min(1, (performance.now() - camAnim.startTime) / camAnim.duration);
      
      if (camAnim.type === 'basic') {
        const eased = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, eased);
        camera.lookAt(0, 0, 0);
        if (t >= 1) {
          camAnim = null;
          const btn = $("obsZoomBtn") as HTMLButtonElement;
          if (btn) {
             btn.innerHTML = "Zoom to Observation";
             btn.disabled = false;
             btn.style.opacity = "1";
             btn.style.cursor = "pointer";
          }
        }
        if (selectedDotIndex != null) updateObservationCardPosition();
      } 
      else if (camAnim.type === 'observationDive') {
        const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const eased = easeInOutCubic(t);
        
        if (eased < 0.6) {
           const subT = eased / 0.6;
           const startDist = camAnim.startPos.length();
           const hoverDist = camAnim.targetSurfacePos.length();
           const currentDist = startDist + (hoverDist - startDist) * subT;
           
           const startDir = camAnim.startPos.clone().normalize();
           const hoverDir = camAnim.targetSurfacePos.clone().normalize();
           const currentDir = startDir.lerp(hoverDir, subT).normalize();
           
           camera.position.copy(currentDir.multiplyScalar(currentDist));
           
           // Look at center initially, slowly shift gaze to the surface target
           const lookCenter = new THREE.Vector3(0,0,0);
           const currentLook = lookCenter.lerp(camAnim.surfaceLookAt, subT);
           camera.lookAt(currentLook);
        } else {
           const subT = (eased - 0.6) / 0.4;
           camera.position.lerpVectors(camAnim.targetSurfacePos, camAnim.targetUnderwaterPos, subT);
           
           // Shift gaze from surface to fish
           const currentLook = camAnim.surfaceLookAt.clone().lerp(camAnim.targetLookAt, subT);
           camera.lookAt(currentLook);
        }
        
        const dist = camera.position.length();
        let calculatedDepth = dist < 1.0 ? (1.0 - dist) / camAnim.DEPTH_SCALE : 0;
        const currentDiveDepth = Math.max(0, Math.min(calculatedDepth, camAnim.targetDepth));
        
        if (dist < 1.01) {
          if (scene && !scene.fog) {
            console.log("[Oceanix] Underwater mode activated");
            scene.fog = new THREE.FogExp2(0x001e36, 1.5);
            renderer?.setClearColor(0x001e36, 1);
            if (earth) (earth.material as THREE.Material).transparent = true;
          }
          if (earth) {
            (earth.material as THREE.Material).opacity = Math.max(0, (dist - 0.99) / 0.02);
            if (clouds) clouds.visible = false;
          }
          if (!camAnim.notifiedDiveComplete && typeof onDiveComplete === 'function') {
            camAnim.notifiedDiveComplete = true;
            onDiveComplete();
          }
        }
        
        const slider = $("diveDepthSlider") as HTMLInputElement;
        if(slider) slider.value = String(Math.round(currentDiveDepth));
        
        if (t >= 1 && !camAnim.completed) {
          console.log("[Oceanix] Target depth reached, animation completed");
          camera.position.copy(camAnim.targetUnderwaterPos);
          camera.lookAt(camAnim.targetLookAt);
          isDiving = true;
          camAnim.completed = true;
          camAnim = null;
          
          const btn = $("obsZoomBtn") as HTMLButtonElement;
          if (btn) {
             btn.innerHTML = "✓ At Observation";
             btn.disabled = false;
             btn.style.opacity = "1";
             btn.style.cursor = "pointer";
          }
        }
      }
      else if (camAnim.type === 'surface') {
        const eased = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, eased);
        camera.lookAt(0, 0, 0);
        
        const dist = camera.position.length();
        if (dist > 1.0) {
          if (scene && scene.fog) {
            scene.fog = null;
            renderer?.setClearColor(0x000000, 0);
          }
          if (earth) {
            (earth.material as THREE.Material).opacity = 1;
            (earth.material as THREE.Material).transparent = false;
            if (clouds) clouds.visible = true;
          }
        }
        
        if (t >= 1) {
          isDiving = false;
          camAnim = null;
          controlsRef.current.resetGlobeView();
        }
      }
    }

    function updateSelectionMarker(index: number | null) {
      if (index == null || !earthPoints || !selectedMarkerGroup) {
        if (selectedMarkerGroup) selectedMarkerGroup.visible = false;
        return;
      }
      const geom = (earthPoints as any).legacyGeometry || earthPoints.geometry;
      const posAttr = geom.attributes.position;
      if (!posAttr || index >= posAttr.count) {
        selectedMarkerGroup.visible = false;
        return;
      }
      const localPos = new THREE.Vector3(posAttr.getX(index), posAttr.getY(index), posAttr.getZ(index));
      selectedMarkerGroup.position.copy(localPos);
      const normal = localPos.clone().normalize();
      selectedMarkerGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      selectedMarkerGroup.visible = true;
    }

    function updateObservationCardPosition() {
      const card = $("dotDetail");
      if (!card || card.classList.contains("hidden")) return;
      const c = container;
      if (!c || !camera || !earthPoints) return;
      const rect = c.getBoundingClientRect();
      const W = rect.width, H = rect.height;
      if (W <= 0 || H <= 0) return;
      if (window.innerWidth <= 700) { card.style.transform = "none"; return; }

      const cardW = card.offsetWidth || 280;
      const cardH = card.offsetHeight || 300;
      const pad = 20;
      const overlayRect = document.querySelector("#oceanGlobeOverlay")?.getBoundingClientRect();
      const overlayW = overlayRect ? (overlayRect.width + 16) : 280;
      const overlayH = overlayRect ? (overlayRect.height + 16) : 230;

      let screenX = -9999, screenY = -9999, isFrontSide = false;
      if (selectedDotIndex != null) {
        const geom = (earthPoints as any).legacyGeometry || earthPoints.geometry;
        const posAttr = geom.attributes.position;
        if (posAttr && selectedDotIndex < posAttr.count) {
          const localPos = new THREE.Vector3(posAttr.getX(selectedDotIndex), posAttr.getY(selectedDotIndex), posAttr.getZ(selectedDotIndex));
          const worldPos = localPos.clone().applyMatrix4(earthPoints.matrixWorld);
          const normal = worldPos.clone().normalize();
          const toCam = camera.position.clone().sub(worldPos).normalize();
          isFrontSide = normal.dot(toCam) > 0.05;
          const proj = worldPos.clone().project(camera);
          screenX = (proj.x * 0.5 + 0.5) * W;
          screenY = (-proj.y * 0.5 + 0.5) * H;
        }
      }

      const candidates = [
        { name: "top-right", x: W - cardW - pad, y: pad },
        { name: "bottom-right", x: W - cardW - pad, y: H - cardH - pad },
        { name: "bottom-left", x: pad, y: H - cardH - pad },
        { name: "mid-right", x: W - cardW - pad, y: Math.max(pad, (H - cardH) / 2) },
        { name: "bottom-center", x: Math.max(pad, (W - cardW) / 2), y: H - cardH - pad },
        { name: "mid-left", x: pad, y: Math.max(overlayH + 10, (H - cardH) / 2) }
      ];

      let bestCandidate: any = null;
      let highestScore = -Infinity;

      candidates.forEach(cand => {
        const cLeft = cand.x, cTop = cand.y, cRight = cLeft + cardW, cBottom = cTop + cardH;
        const cCenterX = cLeft + cardW / 2, cCenterY = cTop + cardH / 2;

        if (cLeft < pad - 8 || cTop < pad - 8 || cRight > W - pad + 8 || cBottom > H - pad + 8) return;
        if (cLeft < overlayW && cTop < overlayH) return;

        let score = 1000;
        if (isFrontSide) {
          const overlapsDot = (screenX >= cLeft - 55 && screenX <= cRight + 55 && screenY >= cTop - 55 && screenY <= cBottom + 55);
          if (overlapsDot) score -= 100000;
          score += Math.hypot(cCenterX - screenX, cCenterY - screenY) * 1.3;
          const dotRelX = screenX - W / 2, dotRelY = screenY - H / 2, candRelX = cCenterX - W / 2, candRelY = cCenterY - H / 2;
          if (dotRelX < -25 && candRelX > 25) score += 950;
          if (dotRelX > 25 && candRelX < -25) score += 950;
          if (dotRelY < -25 && candRelY > 25) score += 750;
          if (dotRelY > 25 && candRelY < -25) score += 750;
        } else {
          score += 400;
        }
        score += Math.hypot(cCenterX - W / 2, cCenterY - H / 2) * 0.5;
        if (Math.hypot(cLeft - lastCalculatedCardPos.x, cTop - lastCalculatedCardPos.y) < 35) score += 180;

        if (score > highestScore) { highestScore = score; bestCandidate = { x: Math.round(cLeft), y: Math.round(cTop) }; }
      });

      if (bestCandidate) {
        lastCalculatedCardPos = bestCandidate;
        card.style.transform = `translate3d(${bestCandidate.x}px, ${bestCandidate.y}px, 0)`;
      }
    }

    function showMigrationDetail(data: any, isPrediction: boolean) {
      rotationMode = "stop";
      selectedDotIndex = null;
      updateSelectionMarker(null);
      
      const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(data);
      setSelectedSpecies(resolved);
      setUserHasSelectedSpecies(true);
      if (onSpeciesSelect) onSpeciesSelect(resolved);
      if (oceanDive) oceanDive.updateSpecies?.(resolved);

      const title = isPrediction ? "Predicted Migration" : "Historical Migration";
      const rows = [
        ["Species", `${resolved.name} (${resolved.scientificName})`],
        ["Season", data.migration_season || "Not available"],
        ["Year", isPrediction ? (data.predicted_year || "2025") : (data.historical_year || "Historical")],
        ["Start", `${data.start_lat}°, ${data.start_lon}°`],
        ["End", `${data.end_lat}°, ${data.end_lon}°`],
        ["Avg Depth", resolved.observedDepth],
        ["Pref. Temp", resolved.temperature],
        ["Confidence", `${resolved.confidence}%`]
      ];
      const footnote = data.climate_anomaly_impact || (isPrediction ? "AI Generated Prediction for 2025 based on historical data." : "Historical observation record.");
      showSidePanel(title, rows, footnote);
    }

    function showDotDetail(index: number) {
      selectedDotIndex = index;
      const o = pointMeta[index];
      if (!o) return;
      rotationMode = "stop";
      updateSelectionMarker(index);

      const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(o);
      setSelectedSpecies(resolved);
      setUserHasSelectedSpecies(true);
      if (onSpeciesSelect) onSpeciesSelect(resolved);
      if (oceanDive) oceanDive.updateSpecies?.(resolved);

      if (onObservationSelected) {
        onObservationSelected(o);
      }

      // Display floating detail panel with all 9 attributes
      const rows = [
        ["Species", resolved.name],
        ["Scientific Name", resolved.scientificName],
        ["Observation ID", o.platform_id || `OBS-${1000 + index}`],
        ["Coordinates", `${Number(o.latitude).toFixed(2)}°, ${Number(o.longitude).toFixed(2)}°`],
        ["Observed Depth", resolved.observedDepth],
        ["Temperature", resolved.temperature],
        ["Preferred Depth", resolved.preferredDepth],
        ["Temp Range", resolved.temperatureRange],
        ["Habitat", resolved.habitat],
        ["Status", resolved.populationStatus],
        ["Confidence", `${resolved.confidence}%`]
      ];
      showSidePanel(`Observation: ${resolved.name}`, rows, `Species observation: ${o.platform_id || 'Pinned Location'}`);
    }

    // Attach to controlsRef so onclick works safely
    controlsRef.current.closeDotDetail = () => {
      selectedDotIndex = null;
      updateSelectionMarker(null);
      $("dotDetail")?.classList.add("hidden");
      $("globeTooltip")?.classList.add("hidden");
    };

    controlsRef.current.selectSpeciesByName = (name: string) => {
      if (!name || name === 'All') return;
      const lower = name.toLowerCase().trim();
      let foundIdx = -1;
      for (let i = 0; i < pointMeta.length; i++) {
        const meta = pointMeta[i];
        if (
          meta.common_name?.toLowerCase().includes(lower) || 
          meta.platform_type?.toLowerCase().includes(lower) ||
          lower.includes(meta.common_name?.toLowerCase() || '')
        ) {
          foundIdx = i;
          break;
        }
      }

      if (foundIdx !== -1) {
        const meta = pointMeta[foundIdx];
        const [x, y, z] = latLonToXYZ(meta.latitude, meta.longitude, 1.02);
        const targetPos = new THREE.Vector3(x, y, z).normalize().multiplyScalar(2.2);
        animateCameraTo(targetPos, 1000);
        showDotDetail(foundIdx);
      } else {
        const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(name);
        setSelectedSpecies(resolved);
        setUserHasSelectedSpecies(true);
        if (onSpeciesSelect) onSpeciesSelect(resolved);
        if (oceanDive) oceanDive.updateSpecies?.(resolved);

        const rows = [
          ["Species", resolved.name],
          ["Scientific Name", resolved.scientificName],
          ["Observed Depth", resolved.observedDepth],
          ["Temperature", resolved.temperature],
          ["Preferred Depth", resolved.preferredDepth],
          ["Temp Range", resolved.temperatureRange],
          ["Habitat", resolved.habitat],
          ["Status", resolved.populationStatus],
          ["Confidence", `${resolved.confidence}%`]
        ];
        showSidePanel(`Species: ${resolved.name}`, rows, "Selected from species index.");
      }
    };

    controlsRef.current.zoomToSelectedObservation = () => {
      try {
        const btn = $("obsZoomBtn") as HTMLButtonElement;
        if (btn && btn.disabled) return;
        
        console.log("[Oceanix] Zoom requested");
        const curr = selectedSpeciesRef.current || DEFAULT_SPECIES_DATA;
        let lat = curr.lat;
        let lon = curr.lon;
        let depth = 100;
        let temp = 22.0;

        if (selectedDotIndex != null && pointMeta[selectedDotIndex]) {
          const meta = pointMeta[selectedDotIndex];
          lat = Number(meta.latitude) || lat;
          lon = Number(meta.longitude) || lon;
          depth = Math.max(0, Number(meta.depth) || depth);
          temp = meta.preferred_sst_celsius || temp;
        }

        if (lat == null || lon == null || !Number.isFinite(lat) || !Number.isFinite(lon)) {
          lat = 1.7975;
          lon = 41.7449;
        }

        if (typeof onZoomToObservation === 'function') {
           onZoomToObservation({
             latitude: lat,
             longitude: lon,
             platform_type: curr.name,
             depth
           });
        }

        rotationMode = "stop";
        zoomedIn = true;
        isDiving = true;
        setIsDivingState(true);
        camAnim = null;
        controlsRef.current.closeDotDetail();

        if (oceanDive) {
          $("oceanGlobeToolbar")?.classList.add("hidden");
          oceanDive.start({
            lat,
            lon,
            region: curr.habitat && curr.habitat !== 'Not available' ? curr.habitat : "Ocean Region",
            temp,
            depth,
            species: curr
          });
        }
      } catch (error) {
         console.error("[Oceanix] Zoom to observation failed:", error);
      }
    };

    controlsRef.current.returnToSurface = () => {
      animateSurfaceSequence();
    };

    

    

    function findNearestPinToRay(ray: THREE.Ray, maxThreshold = 0.075): number | null {
      if (!earthPoints || !camera || pointMeta.length === 0) return null;
      const geom = (earthPoints as any).legacyGeometry || earthPoints.geometry;
      const posAttr = geom.attributes.position;
      if (!posAttr) return null;

      let nearestIdx: number | null = null;
      let minDistance = maxThreshold;
      const camPos = camera.position;

      for (let i = 0; i < pointMeta.length; i++) {
        if (pointMeta[i].isHiddenByDepth) continue;
        const localPos = new THREE.Vector3(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
        const worldPos = localPos.clone().applyMatrix4(earthPoints.matrixWorld);
        const normal = worldPos.clone().normalize();
        const toCam = camPos.clone().sub(worldPos).normalize();

        // Must be on the front side of the globe facing the camera
        if (normal.dot(toCam) <= 0.05) continue;

        const dist = ray.distanceToPoint(worldPos);
        if (dist < minDistance) {
          minDistance = dist;
          nearestIdx = i;
        }
      }

      return nearestIdx;
    }

    function onGlobePointerMove(event: PointerEvent) {
      if (isDiving) return;
      if (isPointerDown && earth && clouds && earthPoints && renderer) {
        const dx = event.clientX - lastDragPos.x;
        const dy = event.clientY - lastDragPos.y;
        totalDragDist += Math.hypot(dx, dy);
        lastDragPos = { x: event.clientX, y: event.clientY };

        if (totalDragDist > 4) {
          isDraggingGlobe = true;
          renderer.domElement.style.cursor = "grabbing";
          $("globeTooltip")?.classList.add("hidden");

          earth.rotation.y += dx * 0.006;
          clouds.rotation.y += dx * 0.007;
          globePitch = Math.max(-1.2, Math.min(1.2, globePitch + dy * 0.006));
          earth.rotation.x = globePitch;
          clouds.rotation.x = globePitch;
          earthPoints.rotation.copy(earth.rotation);
          if (migrationArcsGroup) migrationArcsGroup.rotation.copy(earth.rotation);
          if (selectedDotIndex != null) updateObservationCardPosition();
          return;
        }
      }

      if (!scene || !camera || !raycaster || !renderer) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const curX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const curY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(curX, curY), camera);

      const tooltip = $("globeTooltip");
      if (!tooltip) return;

      if (!isDraggingGlobe && earthPoints) {
        const lineHits = migrationArcsGroup ? raycaster.intersectObjects(migrationArcsGroup.children) : [];
        const nearestPin = findNearestPinToRay(raycaster.ray, 0.055);

        if (nearestPin !== null) {
          hoveredDotIndex = nearestPin;
          renderer.domElement.style.cursor = "pointer";
          const o = pointMeta[nearestPin];
          if (o) {
            const speciesName = o.common_name || o.platform_type || "Species Observation";
            if ($("globeTooltipId")) $("globeTooltipId")!.textContent = speciesName;
            if ($("globeTooltipType")) $("globeTooltipType")!.textContent = `${o.platform_id || 'Pinned'} • Depth: ${o.depth || o.avg_depth_meters || 50}m`;
            tooltip.style.left = `${event.clientX - rect.left + 12}px`;
            tooltip.style.top = `${event.clientY - rect.top + 12}px`;
            tooltip.classList.remove("hidden");
            return;
          }
        } else if (lineHits.length > 0) {
          const hit = lineHits[0];
          const { data, isPrediction: isPred } = getMigrationHitData(hit);
          if (data) {
            hoveredDotIndex = -1;
            renderer.domElement.style.cursor = "pointer";
            if ($("globeTooltipId")) $("globeTooltipId")!.textContent = data.common_name || "Unknown Species";
            if ($("globeTooltipType")) $("globeTooltipType")!.textContent = isPred ? `AI Predicted (${data.predicted_year})` : `Historical (${data.historical_year})`;
            tooltip.style.left = `${event.clientX - rect.left + 12}px`;
            tooltip.style.top = `${event.clientY - rect.top + 12}px`;
            tooltip.classList.remove("hidden");
            return;
          }
        }
      }

      hoveredDotIndex = null;
      if (!isDraggingGlobe) renderer.domElement.style.cursor = "grab";
      tooltip.classList.add("hidden");
    }

    function onGlobePointerDown(event: PointerEvent) {
      if (isDiving) return;
      isPointerDown = true;
      isDraggingGlobe = false;
      totalDragDist = 0;
      pointerDownPos = { x: event.clientX, y: event.clientY };
      lastDragPos = { x: event.clientX, y: event.clientY };
    }

    function onGlobePointerUp(event: PointerEvent) {
      const wasDragging = isDraggingGlobe;
      isPointerDown = false;
      isDraggingGlobe = false;
      if (renderer) renderer.domElement.style.cursor = "grab";
      if (!wasDragging) handleGlobeClick(event);
    }

    function handleGlobeClick(event: MouseEvent) {
      if (isDiving || !scene || !camera || !raycaster || !renderer || !earthPoints || !mouseVec || !earth) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouseVec.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseVec.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseVec, camera);

      // 1. Proximity pin click detection (prevents missing tiny cone meshes)
      const nearestPinIdx = findNearestPinToRay(raycaster.ray, 0.075);
      const lineHits = migrationArcsGroup ? raycaster.intersectObjects(migrationArcsGroup.children) : [];

      if (nearestPinIdx !== null) {
        lastClickedTime = Date.now();
        lastClickedDotIndex = nearestPinIdx;
        showDotDetail(nearestPinIdx);
        return;
      } else if (lineHits.length > 0) {
        const hit = lineHits[0];
        const { data, isPrediction } = getMigrationHitData(hit);
        if (data) showMigrationDetail(data, isPrediction);
        return;
      }

      // If clicked empty space, only clear selection if it's NOT a double-click attempt
      if (Date.now() - lastClickedTime > 400) {
        selectedDotIndex = null;
        updateSelectionMarker(null);
        $("dotDetail")?.classList.add("hidden");
        $("globeTooltip")?.classList.add("hidden");
        rotationMode = "play";
        controlsRef.current.closeDotDetail();
      }

      // 2. Earth surface click - find the nearest species pin geographically so we never fall back to Yellowfin Tuna
      const earthHit = raycaster.intersectObject(earth)[0];
      if (earthHit) {
        const { lat, lon } = xyzToLatLon(earthHit.point.x, earthHit.point.y, earthHit.point.z);
        let closestIdx = -1;
        let minDistSq = Infinity;
        for (let i = 0; i < pointMeta.length; i++) {
          const p = pointMeta[i];
          const dLat = (p.latitude - lat);
          const dLon = (p.longitude - lon);
          const dSq = dLat * dLat + dLon * dLon;
          if (dSq < minDistSq) {
            minDistSq = dSq;
            closestIdx = i;
          }
        }

        if (closestIdx !== -1 && minDistSq < 500) {
          lastClickedTime = Date.now();
          lastClickedDotIndex = closestIdx;
          showDotDetail(closestIdx);
          return;
        }

        // Deep open ocean zone analysis (never hardcoded Yellowfin Tuna)
        const temp = 22.0;
        const depth = 80;
        const intel = SpeciesIntelligenceService.analyzeLocation(lat, lon, depth, temp);
        const bestSpecies = intel.species.length > 0 ? intel.species[0] : null;
        if (bestSpecies) {
          const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence({
            ...bestSpecies,
            lat,
            lon,
            observedDepth: `${depth} m`,
            temperature: `${temp} °C`
          });
          setSelectedSpecies(resolved);
          setUserHasSelectedSpecies(true);
          if (onSpeciesSelect) onSpeciesSelect(resolved);
          if (oceanDive) oceanDive.updateSpecies?.(resolved);

          const rows = [
            ["Species", resolved.name],
            ["Scientific Name", resolved.scientificName],
            ["Region", intel.region],
            ["Coordinates", `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`],
            ["Observed Depth", resolved.observedDepth],
            ["Temperature", resolved.temperature],
            ["Preferred Depth", resolved.preferredDepth],
            ["Confidence", `${resolved.confidence}%`]
          ];
          showSidePanel(`Ocean Zone: ${intel.region}`, rows, `Regional marine species: ${resolved.name}`);
        }
      }
    }

    function onGlobeDblClick(event: MouseEvent) {
      event.preventDefault();
      controlsRef.current.zoomToSelectedObservation?.();
    }

    function onGlobeWheel(event: WheelEvent) {
      event.preventDefault();
      if (!camera || isDiving) return;
      let dist = camera.position.length();
      dist = Math.max(1.35, Math.min(5.5, dist + event.deltaY * 0.0015));
      camera.position.normalize().multiplyScalar(dist);
      if (selectedDotIndex != null) updateObservationCardPosition();
    }

    function onGlobeResize() {
      const e = container;
      if (e && renderer && camera) {
        camera.aspect = e.clientWidth / e.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(e.clientWidth, e.clientHeight);
        if (selectedDotIndex != null) updateObservationCardPosition();
      }
    }

    controlsRef.current.toggleGlobePlayPause = () => { 
      if (rotationMode === "stop") {
        rotationMode = "play";
        setIsPlaying(true);
        setIsStopped(false);
      } else {
        rotationMode = rotationMode === "play" ? "pause" : "play"; 
        setIsPlaying(rotationMode === "play");
        setIsStopped(false);
      }
    };
    controlsRef.current.stopGlobe = () => { 
      if (rotationMode === "stop") {
        rotationMode = "play";
        setIsPlaying(true);
        setIsStopped(false);
      } else {
        rotationMode = "stop"; 
        setIsPlaying(false);
        setIsStopped(true);
      }
    };
    controlsRef.current.updateLayer = (layer: string) => {
      if (!wireframeMesh || !earth) return;
      const mat = wireframeMesh.material as THREE.MeshBasicMaterial;
      const earthMat = earth.material as THREE.MeshPhongMaterial;
      
      mat.opacity = 0.25; 
      
      if (layer === 'Sea Surface Temperature') {
        mat.color.setHex(0xef4444); 
        earthMat.color.setHex(0xffdddd);
      }
      else if (layer === 'Fish Distribution') {
        mat.color.setHex(0xf59e0b); 
        earthMat.color.setHex(0xffeedd);
      }
      else if (layer === 'Species Density') {
        mat.color.setHex(0x10b981); 
        earthMat.color.setHex(0xddffdd);
      }
      else if (layer === 'Vessel Tracking') {
        mat.color.setHex(0x64748b); 
        earthMat.color.setHex(0xeeeeee);
      }
      else if (layer === 'Ocean Depth / Bathymetry') {
        mat.color.setHex(0x3b82f6); 
        earthMat.color.setHex(0xddddff);
      }
      else if (layer === 'Marine Pollution') {
        mat.color.setHex(0xa8a29e); 
        earthMat.color.setHex(0xdddddd);
      }
      else if (layer === 'Ocean Currents') {
        mat.color.setHex(0x06b6d4); 
        earthMat.color.setHex(0xddffff);
      }
      else if (layer === 'Chlorophyll Concentration') {
        mat.color.setHex(0xa855f7); 
        earthMat.color.setHex(0xffddff);
      }
    };
    controlsRef.current.updateDepth = (depth: string) => {
      if (!wireframeMesh) return;
      const mat = wireframeMesh.material as THREE.MeshBasicMaterial;
      if (depth === '0–500 m') { mat.opacity = 0.15; wireframeMesh.scale.set(1.03, 1.03, 1.03); }
      else if (depth === '500–1,000 m') { mat.opacity = 0.20; wireframeMesh.scale.set(1.02, 1.02, 1.02); }
      else if (depth === '1,000–3,000 m') { mat.opacity = 0.25; wireframeMesh.scale.set(1.01, 1.01, 1.01); }
      else if (depth === '3,000–5,000 m') { mat.opacity = 0.30; wireframeMesh.scale.set(1.005, 1.005, 1.005); }
      else if (depth === 'Full Ocean Depth') { mat.opacity = 0.40; wireframeMesh.scale.set(1.0, 1.0, 1.0); }

      // Filter displayed observations
      if (earthPoints && earthPoints.instanceMatrix) {
         let minDepth = 0, maxDepth = 15000;
         if (depth === '0–500 m') { maxDepth = 500; }
         else if (depth === '500–1,000 m') { minDepth = 500; maxDepth = 1000; }
         else if (depth === '1,000–3,000 m') { minDepth = 1000; maxDepth = 3000; }
         else if (depth === '3,000–5,000 m') { minDepth = 3000; maxDepth = 5000; }
         
         const dummy = new THREE.Object3D();
         for (let i = 0; i < pointMeta.length; i++) {
           const meta = pointMeta[i];
           const d = Number(meta.depth) || 50;

           meta.isHiddenByDepth = d < minDepth || d > maxDepth;
           earthPoints.getMatrixAt(i, dummy.matrix);
           dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
           dummy.scale.setScalar(meta.isHiddenByDepth ? 0 : 1);
           dummy.updateMatrix();
           earthPoints.setMatrixAt(i, dummy.matrix);
         }
         earthPoints.instanceMatrix.needsUpdate = true;
      }
    };
    controlsRef.current.resetGlobeView = () => {
      $("oceanGlobeToolbar")?.classList.remove("hidden");
      if (camera) animateCameraTo(new THREE.Vector3(0, 0, 3), 1200);
      zoomedIn = false; globePitch = 0;
      if (earth && clouds && earthPoints) { earth.rotation.x = 0; clouds.rotation.x = 0; earthPoints.rotation.x = 0; }
      if (wireframeMesh) wireframeMesh.rotation.x = 0;
      if (migrationArcsGroup) migrationArcsGroup.rotation.x = 0;
      $("globeBackBtn")?.classList.add("hidden");
      controlsRef.current.closeDotDetail();
      $("globeTooltip")?.classList.add("hidden");

      // Reset layer and depth
      setActiveLayer("Sea Surface Temperature");
      setActiveDepth("Full Ocean Depth");
      controlsRef.current.updateLayer("Sea Surface Temperature");
      controlsRef.current.updateDepth("Full Ocean Depth");
    };

    function onEarthClicked(point: THREE.Vector3) {
      animateCameraTo(point.clone().normalize().multiplyScalar(1.35), 1400);
      rotationMode = "stop"; zoomedIn = true;
      $("globeBackBtn")?.classList.remove("hidden");
      const { lat, lon } = xyzToLatLon(point.x, point.y, point.z);
      showSidePanel("Zoomed-in location", [
        ["Latitude", lat.toFixed(2) + "°"], ["Longitude", lon.toFixed(2) + "°"], ["Rotation", "Stopped"]
      ], "Use 'Back to Globe' to zoom out and resume.");
    }

    function showSidePanel(title: string, rows: any[], footnote: string) {
      const panel = $("dotDetail");
      if (!panel) return;
      $("obsCardContent")?.classList.add("hidden");
      const body = $("dotDetailBody");
      if (body) {
        body.classList.remove("hidden");
        body.innerHTML = rows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;margin:5px 0;"><span>${k}</span><b>${v ?? "--"}</b></div>`).join("") + (footnote ? `<p style="margin:10px 0 0;font-size:10px;color:#aaa;">${footnote}</p>` : "");
      }
      if($("dotDetailTitle")) $("dotDetailTitle")!.textContent = title;
      panel.classList.remove("hidden");
      updateObservationCardPosition();
    }

    // Initialize
    Promise.all([
      fetch('/data/fish_migration_dataset.json').then(r => r.json()).catch(() => []),
      fetch('/data/land_mask.geojson').then(r => r.json()).catch(() => null)
    ]).then(([migration, landMask]) => {
      migrationData = migration;
      globalLandMask = landMask;
      landMaskBounds = globalLandMask?.features?.map((feature: any) => turf.bbox(feature)) ?? [];
      if (Array.isArray(migration) && migration.length > 0) {
        const unique = Array.from(new Set(migration.map((m: any) => m.common_name).filter(Boolean))) as string[];
        if (unique.length > 0) {
          setAvailableSpeciesList(unique.sort());
          if (oceanDive) oceanDive.setSpeciesList?.(unique.sort());
        }
      }
      if (!isMounted) return;
      init3D();
      if (selectedSpeciesName && selectedSpeciesName !== 'All') {
        setTimeout(() => {
          if (!isMounted) return;
          controlsRef.current.selectSpeciesByName?.(selectedSpeciesName);
        }, 100);
      }
      
      // Auto-trigger dive if navigating from another page (e.g., Species Intelligence)
      const targetNavData = getNavDiveData() || effectiveDiveData;
      if (targetNavData && targetNavData.species && oceanDive && oceanDive.state === 'idle') {
         $("oceanGlobeToolbar")?.classList.add("hidden");
         rotationMode = "stop";
         
         const lat = targetNavData.lat;
         const lon = targetNavData.lon;
         const resolved = SpeciesIntelligenceService.resolveSpeciesIntelligence(targetNavData.species);
         const d = resolved.observedDepth ? parseInt(String(resolved.observedDepth).replace(/[^0-9]/g, '')) || 100 : 100;
         const t = resolved.temperature ? parseFloat(String(resolved.temperature).replace(/[^0-9.]/g, '')) || 20 : 20;

         setSelectedSpecies(resolved);
         setUserHasSelectedSpecies(true);
         if (onSpeciesSelect) onSpeciesSelect(resolved);

         oceanDive.start({
            lat,
            lon,
            region: resolved.habitat && resolved.habitat !== 'Not available' ? resolved.habitat : "Ocean Region",
            temp: t,
            depth: d,
            species: resolved
         });
         isDiving = true;
         setIsDivingState(true);
      }
    }).catch(() => {
      if (!isMounted) return;
      init3D();
    });

    return () => {
      isMounted = false;
      if (reqId) cancelAnimationFrame(reqId);
      window.removeEventListener("resize", onGlobeResize);
      if (oceanDive) {
        try {
          oceanDive.exit?.();
          if (oceanDive.hud && oceanDive.hud.parentNode) {
            oceanDive.hud.parentNode.removeChild(oceanDive.hud);
          }
        } catch (e) {}
      }
      if (renderer) {
        try {
          const dom = renderer.domElement;
          dom.removeEventListener("pointerdown", onGlobePointerDown);
          dom.removeEventListener("pointermove", onGlobePointerMove as any);
          dom.removeEventListener("pointerup", onGlobePointerUp);
          dom.removeEventListener("pointercancel", onGlobePointerUp);
          dom.removeEventListener("wheel", onGlobeWheel as any);
          dom.removeEventListener("dblclick", onGlobeDblClick as any);
          renderer.dispose();
          if (container.contains(dom)) {
            container.removeChild(dom);
          }
        } catch (e) {}
      }
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`relative w-full h-full bg-[#0b1d2c] overflow-hidden ${className}`} style={{ margin: 0, padding: 0 }}>
      {/* 3D Canvas Container */}
      <div ref={containerRef} className="w-full h-full absolute inset-0" style={{ touchAction: 'none' }} />

      {/* Toolbar overlay */}
      <div className="absolute top-4 left-4 z-[50] flex flex-wrap gap-2 md:gap-3 pointer-events-auto" id="oceanGlobeToolbar" style={{ zIndex: 9999 }}>
        <select 
          value={activeLayer}
          onChange={(e) => {
            e.stopPropagation();
            setActiveLayer(e.target.value);
            controlsRef.current.updateLayer?.(e.target.value);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto bg-black/70 text-white border border-white/20 rounded-md px-3 py-1.5 text-sm font-medium outline-none cursor-pointer hover:bg-black/90 transition-colors shadow-sm"
        >
          <option value="Sea Surface Temperature">Sea Surface Temperature</option>
          <option value="Fish Distribution">Fish Distribution</option>
          <option value="Ocean Depth / Bathymetry">Ocean Depth / Bathymetry</option>
          <option value="Ocean Currents">Ocean Currents</option>
        </select>
        <select 
          value={activeDepth}
          onChange={(e) => {
            e.stopPropagation();
            setActiveDepth(e.target.value);
            controlsRef.current.updateDepth?.(e.target.value);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto bg-black/70 text-white border border-white/20 rounded-md px-3 py-1.5 text-sm font-medium outline-none cursor-pointer hover:bg-black/90 transition-colors shadow-sm"
        >
          <option value="0–500 m">0–500 m</option>
          <option value="500–1,000 m">500–1,000 m</option>
          <option value="1,000–3,000 m">1,000–3,000 m</option>
          <option value="3,000–5,000 m">3,000–5,000 m</option>
          <option value="Full Ocean Depth">Full Ocean Depth</option>
        </select>

        {/* Species Selector Dropdown */}
        <select 
          value={selectedSpecies.name}
          onChange={(e) => {
            e.stopPropagation();
            handleSpeciesSelectByName(e.target.value);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto bg-black/70 text-cyan-300 border border-cyan-500/30 rounded-md px-3 py-1.5 text-sm font-medium outline-none cursor-pointer hover:bg-black/90 transition-colors shadow-sm"
          title="Select Species"
        >
          {Array.from(new Set([selectedSpecies.name, ...availableSpeciesList].filter(Boolean))).map((sp) => (
            <option key={sp} value={sp} className="bg-slate-900 text-white">
              {sp}
            </option>
          ))}
        </select>

        <button 
          onClick={(e) => { e.stopPropagation(); controlsRef.current.toggleGlobePlayPause?.(); }} 
          className={`pointer-events-auto hover:bg-white/20 text-white border border-white/20 rounded-md px-4 py-1.5 text-sm font-medium transition-colors shadow-sm ${isPlaying && !isStopped ? 'bg-white/20' : 'bg-black/70'}`}
        >
          {isPlaying && !isStopped ? 'Ⅱ Pause' : '▶ Resume'}
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); controlsRef.current.stopGlobe?.(); }} 
          className="pointer-events-auto bg-black/70 hover:bg-red-500/50 hover:text-white hover:border-red-500 text-white border border-white/20 rounded-md px-4 py-1.5 text-sm font-medium transition-colors shadow-sm"
        >
          {isStopped ? '▶ Start' : '■ Stop'}
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); controlsRef.current.resetGlobeView?.(); }} 
          className="pointer-events-auto bg-black/70 hover:bg-white/20 text-white border border-white/20 rounded-md px-4 py-1.5 text-sm font-medium transition-colors shadow-sm"
        >
          ↻ Reset View
        </button>
        <button 
          id="globeBackBtn" 
          onClick={(e) => { e.stopPropagation(); controlsRef.current.resetGlobeView?.(); }} 
          className="hidden pointer-events-auto bg-primary/20 hover:bg-primary/40 text-primary border border-primary/50 rounded-md px-4 py-1.5 text-sm font-bold transition-colors shadow-sm"
        >
          ↻ Back to Globe
        </button>
      </div>


      {/* Dynamic Layer Legend */}
      <div className="absolute bottom-4 right-4 z-[60] bg-black/80 border border-white/20 p-3 rounded-xl backdrop-blur-sm text-white shadow-lg pointer-events-none">
        <h4 className="font-bold text-xs mb-2 text-slate-300 uppercase tracking-wider">{activeLayer} Scale</h4>
        {activeLayer === 'Sea Surface Temperature' && (
          <div>
            <div className="h-2 w-32 rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-red-500"></div>
            <div className="flex justify-between text-[10px] mt-1 font-medium text-slate-400">
              <span>-2°C</span>
              <span>15°C</span>
              <span>32°C</span>
            </div>
          </div>
        )}
        {activeLayer === 'Fish Distribution' && (
          <div>
            <div className="h-2 w-32 rounded-full bg-gradient-to-r from-yellow-900 via-amber-500 to-yellow-200"></div>
            <div className="flex justify-between text-[10px] mt-1 font-medium text-slate-400">
              <span>Sparse</span>
              <span>Moderate</span>
              <span>Dense</span>
            </div>
          </div>
        )}
        {activeLayer === 'Ocean Depth / Bathymetry' && (
          <div>
            <div className="h-2 w-32 rounded-full bg-gradient-to-r from-blue-900 via-blue-600 to-blue-200"></div>
            <div className="flex justify-between text-[10px] mt-1 font-medium text-slate-400">
              <span>11,000m</span>
              <span>4,000m</span>
              <span>Surface</span>
            </div>
          </div>
        )}
        {activeLayer === 'Ocean Currents' && (
          <div>
            <div className="h-2 w-32 rounded-full bg-gradient-to-r from-teal-900 via-cyan-400 to-sky-200"></div>
            <div className="flex justify-between text-[10px] mt-1 font-medium text-slate-400">
              <span>0.1 m/s</span>
              <span>1.2 m/s</span>
              <span>2.5 m/s</span>
            </div>
          </div>
        )}
      </div>

      {/* Species Intelligence Panel */}
      {!isDivingState && (
        <div 
          id="speciesIntelligencePanel"
          className="absolute top-4 md:top-6 right-4 z-[60] bg-slate-950/85 border border-cyan-500/30 rounded-2xl p-4 backdrop-blur-md text-white shadow-2xl w-80 max-w-[calc(100vw-2rem)] pointer-events-auto transition-all duration-300 ease-out"
        >
          <div className="flex items-center justify-between mb-3 border-b border-cyan-500/20 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <h3 className="font-extrabold text-cyan-400 text-xs uppercase tracking-widest flex items-center gap-1.5">
                <Fish className="w-3.5 h-3.5 text-cyan-400" /> Species Intelligence
              </h3>
            </div>
            <div className="flex items-center gap-1">
              <button 
                onClick={(e) => { e.stopPropagation(); setIsPanelCollapsed(!isPanelCollapsed); }}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                title={isPanelCollapsed ? "Expand panel" : "Collapse panel"}
              >
                {isPanelCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!isPanelCollapsed ? (
            <div className="flex flex-col gap-3">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight leading-tight">
                  {selectedSpecies.name}
                </h2>
                <div className="text-xs italic text-cyan-300 font-mono mt-0.5">
                  {selectedSpecies.scientificName || "Not available"}
                </div>
              </div>

              {/* Confidence Badge */}
              <div className="bg-gradient-to-r from-cyan-950/50 to-blue-950/50 border border-cyan-500/20 rounded-xl p-2.5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Detection Confidence</div>
                  <div className="text-base font-black text-cyan-300">
                    {selectedSpecies.confidence != null ? `${selectedSpecies.confidence}%` : "Not available"}
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {selectedSpecies.confidence >= 90 ? "VERIFIED" : "ESTIMATED"}
                </span>
              </div>

              {/* Key Attributes Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-black/30 border border-white/5 rounded-lg p-2">
                  <div className="text-[10px] text-slate-400 font-medium">Observed Depth</div>
                  <div className="font-bold text-white text-xs mt-0.5">{selectedSpecies.observedDepth || "Not available"}</div>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-lg p-2">
                  <div className="text-[10px] text-slate-400 font-medium">Temperature</div>
                  <div className="font-bold text-white text-xs mt-0.5">{selectedSpecies.temperature || "Not available"}</div>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-lg p-2">
                  <div className="text-[10px] text-slate-400 font-medium">Preferred Depth</div>
                  <div className="font-bold text-cyan-200 text-xs mt-0.5">{selectedSpecies.preferredDepth || "Not available"}</div>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-lg p-2">
                  <div className="text-[10px] text-slate-400 font-medium">Temp Range</div>
                  <div className="font-bold text-cyan-200 text-xs mt-0.5">{selectedSpecies.temperatureRange || "Not available"}</div>
                </div>
                <div className="col-span-2 bg-black/30 border border-white/5 rounded-lg p-2">
                  <div className="text-[10px] text-slate-400 font-medium">Habitat</div>
                  <div className="font-semibold text-slate-200 text-xs mt-0.5">{selectedSpecies.habitat || "Not available"}</div>
                </div>
                <div className="col-span-2 bg-black/30 border border-white/5 rounded-lg p-2 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-medium">Population Status</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    selectedSpecies.populationStatus?.toLowerCase().includes('endangered') || selectedSpecies.populationStatus?.toLowerCase().includes('threatened')
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    {selectedSpecies.populationStatus || "Not available"}
                  </span>
                </div>
              </div>

              {/* Action */}
              <button 
                id="obsZoomBtn" 
                onClick={(e) => {
                  e.stopPropagation();
                  controlsRef.current.zoomToSelectedObservation?.();
                }} 
                className="w-full mt-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/50 transition-all cursor-pointer active:scale-95"
              >
                <Compass className="w-3.5 h-3.5" /> Dive to Underwater View
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between py-1">
              <span className="text-sm font-bold text-white truncate mr-2">{selectedSpecies.name}</span>
              <span className="text-xs font-bold text-cyan-300">{selectedSpecies.confidence}%</span>
            </div>
          )}
        </div>
      )}
      {/* Tooltip */}
      <div id="globeTooltip" className="hidden absolute pointer-events-none bg-black/80 text-white p-2 rounded z-[1000] text-xs border border-white/10 shadow-lg backdrop-blur-sm">
        <b id="globeTooltipId">--</b><br />
        <span id="globeTooltipType">--</span>
      </div>


    </div>
  );
};

export default OceanGlobe3D;
