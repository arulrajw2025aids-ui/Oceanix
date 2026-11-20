import os
import re

globe_path = r'c:\Users\arul8\OneDrive\Documents\Marine-Vessel-Management-System-main\frontend\src\components\OceanGlobe3D.tsx'

with open(globe_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add import
content = content.replace("import * as THREE from 'three';", "import * as THREE from 'three';\nimport { OceanDive } from './OceanDive.js';")

# 2. Add variables
dive_state_old = """    // Dive State
    let isDiving = false;
    let targetDiveDepth = 0;
    let currentDiveDepth = 0;
    let underwaterGroup: THREE.Group | null = null;
    let underwaterFishList: { mesh: THREE.Group, data: any, isTarget: boolean }[] = [];
    let diveTargetData: any = null;
    let diveTargetMesh: THREE.Group | null = null;
    let bubbles: THREE.Points | null = null;
    const DIVE_SCALE = 0.1;"""

dive_state_new = """    // Dive State
    let isDiving = false;
    let oceanDive: any = null;
    let globeGroup: THREE.Group | null = null;"""

content = content.replace(dive_state_old, dive_state_new)

# 3. Create globeGroup in init3D
init3d_old = """      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, e.clientWidth / e.clientHeight, 0.001, 100);
      camera.position.z = 3;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(e.clientWidth, e.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      e.appendChild(renderer.domElement);
      
      initUnderwaterScene();"""

init3d_new = """      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, e.clientWidth / e.clientHeight, 0.001, 100);
      camera.position.z = 3;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(e.clientWidth, e.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      e.appendChild(renderer.domElement);
      
      globeGroup = new THREE.Group();
      scene.add(globeGroup);"""

content = content.replace(init3d_old, init3d_new)

# 4. Add items to globeGroup instead of scene
content = content.replace("scene.add(earth);", "globeGroup!.add(earth);")
content = content.replace("scene.add(clouds);", "globeGroup!.add(clouds);")
content = content.replace("scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.03, 32, 32), new THREE.MeshBasicMaterial({ color: 0x43d5e9, wireframe: true, transparent: true, opacity: .06 })));", "globeGroup!.add(new THREE.Mesh(new THREE.SphereGeometry(1.03, 32, 32), new THREE.MeshBasicMaterial({ color: 0x43d5e9, wireframe: true, transparent: true, opacity: .06 })));")
content = content.replace("scene.add(earthPoints);", "globeGroup!.add(earthPoints);")
content = content.replace("scene.add(migrationArcsGroup);", "globeGroup!.add(migrationArcsGroup);")

# 5. Initialize oceanDive
animate_init_old = """      updateGlobeButtons();
      const legend = $("globeLegend");
      if (legend) legend.innerHTML = legendHTML();

      animate();"""

animate_init_new = """      updateGlobeButtons();
      const legend = $("globeLegend");
      if (legend) legend.innerHTML = legendHTML();

      oceanDive = new OceanDive({ THREE, scene, camera, renderer, globe: globeGroup, container: e });
      oceanDive.onExit = () => {
         controlsRef.current.resetGlobeView?.();
      };

      animate();"""

content = content.replace(animate_init_old, animate_init_new)

# 6. Update animate loop
animate_loop_old = """      reqId = requestAnimationFrame(animate);
      updateCameraAnimation();

      if (!isDiving && earth && clouds && earthPoints && rotationMode !== "stop" && !zoomedIn && !isDraggingGlobe) {"""

animate_loop_new = """      reqId = requestAnimationFrame(animate);
      updateCameraAnimation();

      let skipDefault = false;
      if (oceanDive) {
         skipDefault = oceanDive.update(performance.now());
      }

      if (!skipDefault && !isDiving && earth && clouds && earthPoints && rotationMode !== "stop" && !zoomedIn && !isDraggingGlobe) {"""

content = content.replace(animate_loop_old, animate_loop_new)

# 7. Update zoomToSelectedObservation
zoom_old = """    controlsRef.current.zoomToSelectedObservation = () => {
      try {
        const btn = $("obsZoomBtn") as HTMLButtonElement;
        if (btn && btn.disabled) return;
        
        console.log("[Oceanix] Zoom requested");
        if (selectedDotIndex == null || !earthPoints) {
           console.log("[Oceanix] No observation selected");
           return;
        }
        
        const idx = selectedDotIndex;
        const data = pointMeta[idx];
        if (!data) return;

        const lat = Number(data.latitude);
        const lon = Number(data.longitude);
        const depth = Math.max(0, Number(data.depth) || 50);

        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            console.error("[Oceanix] Invalid observation coordinates", data);
            return;
        }

        console.log("[Oceanix] Observation:", data);
        console.log("[Oceanix] Lat/Lon/Depth:", lat, lon, depth);

        if (typeof onZoomToObservation === 'function') {
           onZoomToObservation(data);
        }

        if (btn) {
           btn.innerHTML = "◌ Zooming...";
           btn.disabled = true;
           btn.style.opacity = "0.7";
           btn.style.cursor = "not-allowed";
        }

        rotationMode = "stop";
        zoomedIn = true;
        camAnim = null;
        updateGlobeButtons();

        // Calculate camera target directly above the observation point
        const [cx, cy, cz] = latLonToXYZ(lat, lon, 1.4); 
        const cameraTarget = new THREE.Vector3(cx, cy, cz);
        
        earthPoints.updateMatrixWorld(true);
        const worldCameraTarget = cameraTarget.clone();
        earthPoints.localToWorld(worldCameraTarget);
        
        console.log("[Oceanix] Camera target:", worldCameraTarget);

        // Just zoom to the surface and stay there, no dive sequence
        animateCameraTo(worldCameraTarget, 1500);
        
      } catch (error) {
         console.error("[Oceanix] Zoom to observation failed:", error);
         const btn = $("obsZoomBtn") as HTMLButtonElement;
         if (btn) {
            btn.innerHTML = "⚠ Retry Zoom";
            btn.disabled = false;
            btn.style.opacity = "1";
            btn.style.cursor = "pointer";
         }
      }
    };"""

zoom_new = """    controlsRef.current.zoomToSelectedObservation = () => {
      try {
        const btn = $("obsZoomBtn") as HTMLButtonElement;
        if (btn && btn.disabled) return;
        
        console.log("[Oceanix] Zoom requested");
        if (selectedDotIndex == null || !earthPoints) {
           console.log("[Oceanix] No observation selected");
           return;
        }
        
        const idx = selectedDotIndex;
        const data = pointMeta[idx];
        if (!data) return;

        const lat = Number(data.latitude);
        const lon = Number(data.longitude);
        const depth = Math.max(0, Number(data.depth) || 50);
        const confidence = data.confidence_score || 90;
        const temp = data.preferred_sst_celsius || 1.85;

        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

        if (typeof onZoomToObservation === 'function') {
           onZoomToObservation(data);
        }

        rotationMode = "stop";
        zoomedIn = true;
        updateGlobeButtons();
        controlsRef.current.closeDotDetail();

        if (oceanDive) {
          oceanDive.start({
            lat,
            lon,
            species: {
              name: data.platform_type || "Deep-sea Medusa",
              depth: depth,
              temp: temp,
              confidence: confidence
            }
          });
        }
      } catch (error) {
         console.error("[Oceanix] Zoom to observation failed:", error);
      }
    };"""

content = content.replace(zoom_old, zoom_new)

# Disable the animateCameraTo called inside animateDiveSequence by completely removing the old animateDiveSequence
# Actually we can just leave animateDiveSequence there since it won't be called, but we'll remove it just in case.

with open(globe_path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated OceanGlobe3D.tsx")
