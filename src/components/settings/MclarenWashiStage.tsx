"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MCLAREN_MODEL_ATTRIBUTION } from "@/data/ownerPortfolio";

export type CameraPresetKey = "hero" | "profile" | "rear";

export interface MclarenStageBridge {
  targetTheta: number;
  targetPhi: number;
  targetRadius: number;
  autoSpin: boolean;
}

interface MclarenWashiStageProps {
  readonly stageBridgeRef: React.MutableRefObject<MclarenStageBridge>;
  readonly reloadNonce?: number;
  readonly onLoadProgress: (pct: number) => void;
  readonly onModelReady: () => void;
  readonly onLoadError: () => void;
}

const PETAL_COUNT = 22;

interface PetalState {
  baseAngle: number;
  radius: number;
  speed: number;
  y: number;
  vy: number;
  swayFreq: number;
  phase: number;
  scale: number;
  rotSpeedX: number;
  rotSpeedZ: number;
}

function buildMinimalGalleryPlinth(disposeables: {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
}): THREE.Group {
  const group = new THREE.Group();

  // Seamless warm Washi cyclorama floor catching crisp shadows
  const floorGeo = new THREE.CircleGeometry(18, 72);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xf1ebde,
    roughness: 0.96,
    metalness: 0.0
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.04;
  floor.receiveShadow = true;
  group.add(floor);
  disposeables.geometries.push(floorGeo);
  disposeables.materials.push(floorMat);

  // Clean ultra-low Sumi charcoal turntable plate
  const plinthGeo = new THREE.CylinderGeometry(2.62, 2.74, 0.036, 80);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x1e1c1a,
    roughness: 0.56,
    metalness: 0.16
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -0.018;
  plinth.receiveShadow = true;
  group.add(plinth);
  disposeables.geometries.push(plinthGeo);
  disposeables.materials.push(plinthMat);

  // Razor-thin Urushi Vermilion Red hairline accent ring matching car stripes
  const ringGeo = new THREE.TorusGeometry(2.66, 0.012, 12, 96);
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xb8241e,
    emissive: 0x4b0d09,
    emissiveIntensity: 0.35,
    roughness: 0.32,
    metalness: 0.28
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.y = -0.002;
  group.add(ring);
  disposeables.geometries.push(ringGeo);
  disposeables.materials.push(ringMat);

  // Subtle concentric ivory stone rule ring outside turntable
  const outerGeo = new THREE.RingGeometry(2.96, 3.0, 96);
  outerGeo.rotateX(-Math.PI / 2);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xb8241e,
    transparent: true,
    opacity: 0.2
  });
  const outerRule = new THREE.Mesh(outerGeo, outerMat);
  outerRule.position.y = -0.036;
  group.add(outerRule);
  disposeables.geometries.push(outerGeo);
  disposeables.materials.push(outerMat);

  return group;
}

function createPetalGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.042, 0.022, 0.052, 0.075, 0.015, 0.1);
  shape.lineTo(0, 0.088);
  shape.lineTo(-0.015, 0.1);
  shape.bezierCurveTo(-0.052, 0.075, -0.042, 0.022, 0, 0);
  return new THREE.ShapeGeometry(shape, 5);
}

/**
 * Ensures any cached or residual violet material renders in rich Urushi Vermilion Red,
 * and replaces multi-pass KHR transmission glass so mobile GPUs always render cleanly.
 */
function sanitizeSupercarMaterial(mat: THREE.Material): void {
  if (!(mat instanceof THREE.MeshStandardMaterial)) return;

  const c = mat.color;
  const isViolet = c.b > 0.35 && c.r > 0.12 && c.g < 0.15;
  if (isViolet) {
    c.setRGB(0.68, 0.038, 0.032);
    mat.metalness = 0.34;
    mat.roughness = 0.24;
  }

  if (mat instanceof THREE.MeshPhysicalMaterial && mat.transmission > 0) {
    mat.transmission = 0;
    mat.transparent = true;
    mat.opacity = 0.48;
    mat.roughness = 0.08;
    mat.metalness = 0.28;
    mat.color.setHex(0x14171c);
  }

  mat.envMapIntensity = Math.max(mat.envMapIntensity ?? 1, 1.35);
  mat.needsUpdate = true;
}

export function MclarenWashiStage({
  stageBridgeRef,
  reloadNonce = 0,
  onLoadProgress,
  onModelReady,
  onLoadError
}: MclarenWashiStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const callbacksRef = useRef({ onLoadProgress, onModelReady, onLoadError });

  useEffect(() => {
    callbacksRef.current = { onLoadProgress, onModelReady, onLoadError };
  }, [onLoadProgress, onModelReady, onLoadError]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "default",
        alpha: false
      });
    } catch {
      callbacksRef.current.onLoadError();
      return;
    }

    let cancelled = false;
    let rafId = 0;

    const getSize = () => ({
      w: Math.max(container.clientWidth, 280),
      h: Math.max(container.clientHeight, 220)
    });

    const initial = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initial.w, initial.h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf3eee2);
    scene.fog = new THREE.FogExp2(0xf3eee2, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(32, initial.w / initial.h, 0.1, 60);

    const disposeables = {
      geometries: [] as THREE.BufferGeometry[],
      materials: [] as THREE.Material[],
      textures: [] as THREE.Texture[]
    };

    // Serene Kyoto gallery studio lighting: crisp warm key, subtle crimson rim, soft fill
    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xd8cbb6, 1.55);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff9ee, 2.55);
    key.position.set(5.2, 6.4, 5.6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 22;
    key.shadow.camera.left = -3.8;
    key.shadow.camera.right = 3.8;
    key.shadow.camera.top = 3.8;
    key.shadow.camera.bottom = -3.8;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const crimsonRim = new THREE.DirectionalLight(0xd9382e, 1.15);
    crimsonRim.position.set(-5.0, 2.9, -4.6);
    scene.add(crimsonRim);

    const softFill = new THREE.DirectionalLight(0xfffaf0, 1.1);
    softFill.position.set(-4.0, 2.4, 5.0);
    scene.add(softFill);

    scene.add(buildMinimalGalleryPlinth(disposeables));

    const carPivot = new THREE.Group();
    scene.add(carPivot);

    // Subtle delicate drifting red sakura petals strictly along outer perimeter
    const petalGeo = createPetalGeometry();
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide
    });
    const petalsMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
    petalsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const petals: PetalState[] = [];
    const petalColors = [
      new THREE.Color(0xb8241e),
      new THREE.Color(0xd95f55),
      new THREE.Color(0xe6b4ae)
    ];

    for (let i = 0; i < PETAL_COUNT; i++) {
      petals.push({
        baseAngle: (i / PETAL_COUNT) * Math.PI * 2 + (i % 4) * 0.21,
        radius: 2.75 + ((i * 29) % 100) / 70,
        speed: 0.08 + ((i * 17) % 100) / 720,
        y: 0.14 + ((i * 37) % 100) / 42,
        vy: 0.09 + ((i * 19) % 100) / 520,
        swayFreq: 0.72 + ((i * 11) % 8) * 0.08,
        phase: i * 0.73,
        scale: 0.48 + ((i * 13) % 8) * 0.055,
        rotSpeedX: 0.35 + ((i * 7) % 6) * 0.12,
        rotSpeedZ: 0.26 + ((i * 5) % 7) * 0.11
      });
      petalsMesh.setColorAt(i, petalColors[i % petalColors.length]);
    }
    if (petalsMesh.instanceColor) petalsMesh.instanceColor.needsUpdate = true;
    scene.add(petalsMesh);
    disposeables.geometries.push(petalGeo);
    disposeables.materials.push(petalMat);

    // Load live McLaren P1 GTR 2015 GLTF (red-striped edition) with multi-file progress tracking
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, itemsLoaded, itemsTotal) => {
      if (cancelled || itemsTotal <= 0) return;
      const pct = Math.min(99, Math.max(8, Math.round((itemsLoaded / itemsTotal) * 100)));
      callbacksRef.current.onLoadProgress(pct);
    };
    const loader = new GLTFLoader(manager);
    let loadedRoot: THREE.Group | null = null;
    let entryReveal = 0;

    loader.load(
      MCLAREN_MODEL_ATTRIBUTION.gltfPath,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        const rawBox = new THREE.Box3().setFromObject(root);
        const rawSize = rawBox.getSize(new THREE.Vector3());
        const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
        const scale = 4.18 / maxDim;
        root.scale.setScalar(scale);

        const fittedBox = new THREE.Box3().setFromObject(root);
        const center = fittedBox.getCenter(new THREE.Vector3());
        root.position.set(-center.x, -fittedBox.min.y + 0.003, -center.z);

        root.traverse((node) => {
          if (node instanceof THREE.Mesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            disposeables.geometries.push(node.geometry);
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            for (const mat of mats) {
              sanitizeSupercarMaterial(mat);
              disposeables.materials.push(mat);
              if (mat instanceof THREE.MeshStandardMaterial && mat.map) {
                disposeables.textures.push(mat.map);
              }
            }
          }
        });

        loadedRoot = root;
        carPivot.scale.setScalar(0.95);
        carPivot.add(root);
        callbacksRef.current.onLoadProgress(100);
        callbacksRef.current.onModelReady();
      },
      undefined,
      () => {
        if (!cancelled) callbacksRef.current.onLoadError();
      }
    );

    const handleResize = () => {
      if (cancelled) return;
      const { w, h } = getSize();
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(handleResize);
    observer.observe(container);

    let curTheta = stageBridgeRef.current.targetTheta;
    let curPhi = stageBridgeRef.current.targetPhi;
    let curRadius = stageBridgeRef.current.targetRadius;
    let lastTime = performance.now();
    const dummy = new THREE.Object3D();

    const animate = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now * 0.001;

      const bridge = stageBridgeRef.current;
      if (bridge.autoSpin) {
        bridge.targetTheta += dt * 0.2;
      }

      const alpha = 1 - Math.exp(-8.5 * dt);
      curTheta += (bridge.targetTheta - curTheta) * alpha;
      curPhi += (bridge.targetPhi - curPhi) * alpha;
      curRadius += (bridge.targetRadius - curRadius) * alpha;

      // Adapt radius smoothly so nose-to-wing always fits with room above the bottom dock
      const aspectBoost = camera.aspect < 1.55 ? 1.55 / Math.max(camera.aspect, 0.92) : 1.0;
      const r = curRadius * aspectBoost;
      const lookY = 0.28;

      camera.position.set(
        r * Math.sin(curPhi) * Math.sin(curTheta),
        lookY + r * Math.cos(curPhi),
        r * Math.sin(curPhi) * Math.cos(curTheta)
      );
      camera.lookAt(0, lookY, 0);

      if (loadedRoot && entryReveal < 1) {
        entryReveal = Math.min(1, entryReveal + dt * 2.4);
        const ease = 1 - Math.pow(1 - entryReveal, 3);
        carPivot.scale.setScalar(0.95 + 0.05 * ease);
      }

      for (let i = 0; i < PETAL_COUNT; i++) {
        const p = petals[i];
        p.y -= p.vy * dt * 0.36;
        if (p.y < 0.02) p.y = 2.4;
        const a = p.baseAngle + elapsed * p.speed;
        const wobble = Math.sin(elapsed * p.swayFreq + p.phase) * 0.16;
        dummy.position.set(
          Math.cos(a) * (p.radius + wobble),
          p.y,
          Math.sin(a) * (p.radius + wobble)
        );
        dummy.rotation.set(
          elapsed * p.rotSpeedX + p.phase,
          a * 0.5,
          elapsed * p.rotSpeedZ
        );
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        petalsMesh.setMatrixAt(i, dummy.matrix);
      }
      petalsMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      envTarget.dispose();
      for (const tex of disposeables.textures) tex.dispose();
      for (const mat of disposeables.materials) mat.dispose();
      for (const geo of disposeables.geometries) geo.dispose();
      renderer.dispose();
    };
  }, [stageBridgeRef, reloadNonce]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden"
      }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
    </div>
  );
}
