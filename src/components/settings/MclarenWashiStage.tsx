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

const PETAL_COUNT = 16;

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

function buildSeamlessWashiFloor(disposeables: {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
}): THREE.Group {
  const group = new THREE.Group();

  // Seamless shadow-only catcher directly on warm Washi background (no grey disc seam)
  const shadowGeo = new THREE.PlaneGeometry(24, 24);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.ShadowMaterial({
    color: 0x1e1610,
    opacity: 0.24
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = -0.002;
  shadowPlane.receiveShadow = true;
  group.add(shadowPlane);
  disposeables.geometries.push(shadowGeo);
  disposeables.materials.push(shadowMat);

  // Delicate double concentric sumi & vermilion hairline floor rings
  const innerRingGeo = new THREE.RingGeometry(2.44, 2.465, 112);
  innerRingGeo.rotateX(-Math.PI / 2);
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: 0xa81814,
    transparent: true,
    opacity: 0.36
  });
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.position.y = 0.001;
  group.add(innerRing);
  disposeables.geometries.push(innerRingGeo);
  disposeables.materials.push(innerRingMat);

  const outerRingGeo = new THREE.RingGeometry(2.74, 2.752, 112);
  outerRingGeo.rotateX(-Math.PI / 2);
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0x181614,
    transparent: true,
    opacity: 0.14
  });
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.position.y = 0.0005;
  group.add(outerRing);
  disposeables.geometries.push(outerRingGeo);
  disposeables.materials.push(outerRingMat);

  return group;
}

function createPetalGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.04, 0.02, 0.05, 0.072, 0.014, 0.095);
  shape.lineTo(0, 0.084);
  shape.lineTo(-0.014, 0.095);
  shape.bezierCurveTo(-0.05, 0.072, -0.04, 0.02, 0, 0);
  return new THREE.ShapeGeometry(shape, 5);
}

/**
 * Ensures any cached violet or overly bright coral material renders in rich deep
 * Japanese Urushi Crimson, and simplifies transmissive glass for reliable mobile WebGL.
 */
function sanitizeSupercarMaterial(mat: THREE.Material): void {
  if (!(mat instanceof THREE.MeshStandardMaterial)) return;

  const c = mat.color;
  const isViolet = c.b > 0.35 && c.r > 0.12 && c.g < 0.15;
  const isBrightCoral = c.r > 0.5 && c.g < 0.08 && c.b < 0.08 && mat.emissiveIntensity === 0;
  if (isViolet || isBrightCoral) {
    c.setRGB(0.38, 0.006, 0.006);
    mat.metalness = 0.36;
    mat.roughness = 0.18;
  }

  if (mat instanceof THREE.MeshPhysicalMaterial && mat.transmission > 0) {
    mat.transmission = 0;
    mat.transparent = true;
    mat.opacity = 0.54;
    mat.roughness = 0.08;
    mat.metalness = 0.32;
    mat.color.setHex(0x111418);
  }

  mat.envMapIntensity = Math.max(mat.envMapIntensity ?? 1, 1.25);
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
        alpha: true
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
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(30, initial.w / initial.h, 0.1, 60);

    const disposeables = {
      geometries: [] as THREE.BufferGeometry[],
      materials: [] as THREE.Material[],
      textures: [] as THREE.Texture[]
    };

    // Neutral crisp studio gallery lighting so carbon black stays deep & red stays true crimson
    const hemi = new THREE.HemisphereLight(0xfffaf2, 0xd8cec0, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffcf6, 2.3);
    key.position.set(5.4, 6.8, 5.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 22;
    key.shadow.camera.left = -3.6;
    key.shadow.camera.right = 3.6;
    key.shadow.camera.top = 3.6;
    key.shadow.camera.bottom = -3.6;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const coolRim = new THREE.DirectionalLight(0xf6f2ec, 1.05);
    coolRim.position.set(-5.2, 3.1, -4.8);
    scene.add(coolRim);

    const softFill = new THREE.DirectionalLight(0xffffff, 0.78);
    softFill.position.set(-3.8, 2.2, 4.6);
    scene.add(softFill);

    scene.add(buildSeamlessWashiFloor(disposeables));

    const carPivot = new THREE.Group();
    scene.add(carPivot);

    // Subtle delicate drifting crimson petals around outer margin
    const petalGeo = createPetalGeometry();
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    const petalsMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
    petalsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const petals: PetalState[] = [];
    const petalColors = [
      new THREE.Color(0xa81814),
      new THREE.Color(0xc93b32),
      new THREE.Color(0xe6b5ae)
    ];

    for (let i = 0; i < PETAL_COUNT; i++) {
      petals.push({
        baseAngle: (i / PETAL_COUNT) * Math.PI * 2 + (i % 4) * 0.23,
        radius: 2.65 + ((i * 29) % 100) / 70,
        speed: 0.08 + ((i * 17) % 100) / 750,
        y: 0.22 + ((i * 37) % 100) / 48,
        vy: 0.08 + ((i * 19) % 100) / 560,
        swayFreq: 0.72 + ((i * 11) % 8) * 0.08,
        phase: i * 0.73,
        scale: 0.45 + ((i * 13) % 8) * 0.05,
        rotSpeedX: 0.32 + ((i * 7) % 6) * 0.12,
        rotSpeedZ: 0.24 + ((i * 5) % 7) * 0.1
      });
      petalsMesh.setColorAt(i, petalColors[i % petalColors.length]);
    }
    if (petalsMesh.instanceColor) petalsMesh.instanceColor.needsUpdate = true;
    scene.add(petalsMesh);
    disposeables.geometries.push(petalGeo);
    disposeables.materials.push(petalMat);

    // Multi-file LoadingManager for smooth accurate progress across GLTF + bin + textures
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
        const scale = 4.25 / maxDim;
        root.scale.setScalar(scale);

        const fittedBox = new THREE.Box3().setFromObject(root);
        const center = fittedBox.getCenter(new THREE.Vector3());
        root.position.set(-center.x, -fittedBox.min.y, -center.z);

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

      // Adapt radius smoothly so nose-to-wing fits generously on both mobile & desktop
      const aspectBoost = camera.aspect < 1.55 ? 1.55 / Math.max(camera.aspect, 0.96) : 1.0;
      const r = curRadius * aspectBoost;
      const lookY = 0.44;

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
        p.y -= p.vy * dt * 0.34;
        if (p.y < 0.04) p.y = 2.3;
        const a = p.baseAngle + elapsed * p.speed;
        const wobble = Math.sin(elapsed * p.swayFreq + p.phase) * 0.14;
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
