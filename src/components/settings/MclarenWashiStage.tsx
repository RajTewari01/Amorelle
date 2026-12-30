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
  scrollProgress: number;
  autoSpin: boolean;
  soloInspect: boolean;
}

interface MclarenWashiStageProps {
  readonly stageBridgeRef: React.MutableRefObject<MclarenStageBridge>;
  readonly onLoadProgress: (pct: number) => void;
  readonly onModelReady: () => void;
  readonly onLoadError: () => void;
}

const PETAL_COUNT = 84;

interface PetalParticle {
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

function buildShojiBackdropGroup(disposeables: {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
}): THREE.Group {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x201b18,
    roughness: 0.72,
    metalness: 0.08
  });
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xfbf6ea,
    emissive: 0xf3e7cf,
    emissiveIntensity: 0.34,
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide
  });
  const vermilionLacquerMat = new THREE.MeshStandardMaterial({
    color: 0xb83b2a,
    emissive: 0x4e110a,
    emissiveIntensity: 0.28,
    roughness: 0.36,
    metalness: 0.24
  });

  disposeables.materials.push(frameMat, paperMat, vermilionLacquerMat);

  // Sumi/Urushi round plinth with fine Vermilion Shu-iro accent ring
  const plinthGeo = new THREE.CylinderGeometry(2.95, 3.22, 0.2, 72);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x201d1a,
    roughness: 0.56,
    metalness: 0.18
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -0.105;
  plinth.receiveShadow = true;
  group.add(plinth);
  disposeables.geometries.push(plinthGeo);
  disposeables.materials.push(plinthMat);

  const outerStoneGeo = new THREE.RingGeometry(3.25, 11.5, 72);
  outerStoneGeo.rotateX(-Math.PI / 2);
  const outerStoneMat = new THREE.MeshStandardMaterial({
    color: 0xeee7d8,
    roughness: 0.98,
    metalness: 0.0
  });
  const outerStone = new THREE.Mesh(outerStoneGeo, outerStoneMat);
  outerStone.position.y = -0.2;
  outerStone.receiveShadow = true;
  group.add(outerStone);
  disposeables.geometries.push(outerStoneGeo);
  disposeables.materials.push(outerStoneMat);

  const ensoGeo = new THREE.TorusGeometry(2.98, 0.02, 12, 96);
  ensoGeo.rotateX(Math.PI / 2);
  const ensoRing = new THREE.Mesh(ensoGeo, vermilionLacquerMat);
  ensoRing.position.y = -0.004;
  group.add(ensoRing);
  disposeables.geometries.push(ensoGeo);

  // Back Kyoto Shoji Screen Pavilion (3 angled rice-paper lattice panels)
  const panelConfigs = [
    { x: 0, z: -5.4, ry: 0, w: 4.8 },
    { x: -4.45, z: -4.15, ry: 0.44, w: 3.6 },
    { x: 4.45, z: -4.15, ry: -0.44, w: 3.6 }
  ];

  const barGeo = new THREE.BoxGeometry(1, 1, 1);
  disposeables.geometries.push(barGeo);

  for (const cfg of panelConfigs) {
    const shoji = new THREE.Group();
    shoji.position.set(cfg.x, 1.85, cfg.z);
    shoji.rotation.y = cfg.ry;

    const sheetGeo = new THREE.PlaneGeometry(cfg.w, 4.3);
    disposeables.geometries.push(sheetGeo);
    const sheet = new THREE.Mesh(sheetGeo, paperMat);
    shoji.add(sheet);

    const railSpecs: readonly [number, number, number, number, number, number][] = [
      [0, 2.15, 0, cfg.w + 0.14, 0.09, 0.08],
      [0, -2.15, 0, cfg.w + 0.14, 0.1, 0.08],
      [-cfg.w / 2, 0, 0, 0.08, 4.3, 0.08],
      [cfg.w / 2, 0, 0, 0.08, 4.3, 0.08],
      [0, 0.72, 0.015, cfg.w, 0.032, 0.04],
      [0, -0.72, 0.015, cfg.w, 0.032, 0.04],
      [-cfg.w * 0.25, 0, 0.015, 0.032, 4.3, 0.04],
      [0, 0, 0.015, 0.032, 4.3, 0.04],
      [cfg.w * 0.25, 0, 0.015, 0.032, 4.3, 0.04]
    ];

    for (const [bx, by, bz, sx, sy, sz] of railSpecs) {
      const m = new THREE.Mesh(barGeo, frameMat);
      m.position.set(bx, by, bz);
      m.scale.set(sx, sy, sz);
      shoji.add(m);
    }

    group.add(shoji);
  }

  // Minimalist Vermilion Torii-Inspired Kasagi Lintel Framing Top Horizon
  const kasagi = new THREE.Mesh(barGeo, vermilionLacquerMat);
  kasagi.position.set(0, 4.35, -5.05);
  kasagi.scale.set(10.8, 0.11, 0.18);
  group.add(kasagi);

  const nuki = new THREE.Mesh(barGeo, frameMat);
  nuki.position.set(0, 3.92, -5.05);
  nuki.scale.set(9.4, 0.075, 0.14);
  group.add(nuki);

  const pillarL = new THREE.Mesh(barGeo, vermilionLacquerMat);
  pillarL.position.set(-4.1, 1.9, -5.05);
  pillarL.scale.set(0.14, 4.7, 0.14);
  group.add(pillarL);

  const pillarR = new THREE.Mesh(barGeo, vermilionLacquerMat);
  pillarR.position.set(4.1, 1.9, -5.05);
  pillarR.scale.set(0.14, 4.7, 0.14);
  group.add(pillarR);

  // Subtle vertical Enso halo behind the McLaren silhouettes
  const sunEnsoGeo = new THREE.RingGeometry(2.38, 2.52, 80);
  const sunEnsoMat = new THREE.MeshBasicMaterial({
    color: 0xb83b2a,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide
  });
  const sunEnso = new THREE.Mesh(sunEnsoGeo, sunEnsoMat);
  sunEnso.position.set(0, 2.25, -4.65);
  group.add(sunEnso);
  disposeables.geometries.push(sunEnsoGeo);
  disposeables.materials.push(sunEnsoMat);

  return group;
}

function buildSakuraPetalGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.055, 0.03, 0.07, 0.1, 0.02, 0.135);
  shape.lineTo(0, 0.115);
  shape.lineTo(-0.02, 0.135);
  shape.bezierCurveTo(-0.07, 0.1, -0.055, 0.03, 0, 0);
  return new THREE.ShapeGeometry(shape, 5);
}

export function MclarenWashiStage({
  stageBridgeRef,
  onLoadProgress,
  onModelReady,
  onLoadError
}: MclarenWashiStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const callbacksRef = useRef({ onLoadProgress, onModelReady, onLoadError });

  useEffect(() => {
    callbacksRef.current = { onLoadProgress, onModelReady, onLoadError };
  }, [onLoadProgress, onModelReady, onLoadError]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "high-performance",
        alpha: false
      });
    } catch {
      callbacksRef.current.onLoadError();
      return;
    }

    let cancelled = false;
    let rafId = 0;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4efe3);
    scene.fog = new THREE.FogExp2(0xf4efe3, 0.044);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      80
    );

    const disposeables = {
      geometries: [] as THREE.BufferGeometry[],
      materials: [] as THREE.Material[],
      textures: [] as THREE.Texture[]
    };

    // Warm Kozo Washi Daylight + Crimson Rim Atelier Lighting
    const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xd8cab6, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    keyLight.position.set(5.2, 6.8, 5.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const vermilionRim = new THREE.DirectionalLight(0xd95642, 1.15);
    vermilionRim.position.set(-5.8, 3.2, -4.6);
    scene.add(vermilionRim);

    const washiFill = new THREE.DirectionalLight(0xfff8ed, 0.95);
    washiFill.position.set(-4.0, 2.6, 5.2);
    scene.add(washiFill);

    const shojiGroup = buildShojiBackdropGroup(disposeables);
    scene.add(shojiGroup);

    const carPivot = new THREE.Group();
    scene.add(carPivot);

    // Instanced drifting Japanese sakura / vermilion petals around plinth
    const petalGeo = buildSakuraPetalGeometry();
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    });
    const petalsMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
    petalsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const petals: PetalParticle[] = [];
    const tintPalette = [
      new THREE.Color(0xd85c4a),
      new THREE.Color(0xe6a8a2),
      new THREE.Color(0xfaf3e6),
      new THREE.Color(0xb83b2a)
    ];
    for (let i = 0; i < PETAL_COUNT; i++) {
      petals.push({
        baseAngle: (i / PETAL_COUNT) * Math.PI * 2 + (i % 7) * 0.13,
        radius: 2.3 + ((i * 37) % 100) / 28,
        speed: 0.08 + ((i * 19) % 100) / 600,
        y: ((i * 29) % 100) / 24,
        vy: 0.12 + ((i * 23) % 100) / 420,
        swayFreq: 0.7 + ((i * 13) % 10) * 0.08,
        phase: i * 0.71,
        scale: 0.55 + ((i * 17) % 10) * 0.075,
        rotSpeedX: 0.4 + ((i * 11) % 7) * 0.14,
        rotSpeedZ: 0.3 + ((i * 5) % 9) * 0.12
      });
      petalsMesh.setColorAt(i, tintPalette[i % tintPalette.length]);
    }
    if (petalsMesh.instanceColor) petalsMesh.instanceColor.needsUpdate = true;
    scene.add(petalsMesh);
    disposeables.geometries.push(petalGeo);
    disposeables.materials.push(petalMat);

    // Load McLaren P1 GTR 2015 GLTF asynchronously with progress reporting
    const loader = new GLTFLoader();
    let loadedRoot: THREE.Group | null = null;
    let entryReveal = 0;

    loader.load(
      MCLAREN_MODEL_ATTRIBUTION.gltfPath,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const maxExtent = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 4.35 / maxExtent;
        root.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(root);
        const center = scaledBox.getCenter(new THREE.Vector3());
        root.position.set(-center.x, -scaledBox.min.y + 0.006, -center.z);

        root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            disposeables.geometries.push(obj.geometry);
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const mat of mats) {
              disposeables.materials.push(mat);
              if (mat instanceof THREE.MeshStandardMaterial) {
                mat.envMapIntensity = Math.max(mat.envMapIntensity ?? 1, 1.35);
                if (mat.map) disposeables.textures.push(mat.map);
              }
            }
          }
        });

        loadedRoot = root;
        carPivot.scale.setScalar(0.92);
        carPivot.add(root);
        callbacksRef.current.onLoadProgress(100);
        callbacksRef.current.onModelReady();
      },
      (progressEvent) => {
        if (cancelled) return;
        if (progressEvent.total > 0) {
          const pct = Math.min(99, Math.round((progressEvent.loaded / progressEvent.total) * 100));
          callbacksRef.current.onLoadProgress(pct);
        }
      },
      () => {
        if (!cancelled) callbacksRef.current.onLoadError();
      }
    );

    const handleResize = () => {
      if (cancelled) return;
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", handleResize);

    // Camera smoothed state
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
        bridge.targetTheta += dt * (bridge.soloInspect ? 0.24 : 0.14);
      }

      // Smoothly couple scroll depth & framing so the car sits squarely inside the upper showcase window
      const scrollParallaxTheta = bridge.soloInspect ? 0 : bridge.scrollProgress * 0.9;
      const desiredRadius = bridge.soloInspect
        ? bridge.targetRadius * 0.98
        : bridge.targetRadius + bridge.scrollProgress * 0.55;

      const lerpAlpha = 1 - Math.exp(-7.5 * dt);
      curTheta += (bridge.targetTheta + scrollParallaxTheta - curTheta) * lerpAlpha;
      curPhi += (bridge.targetPhi - curPhi) * lerpAlpha;
      curRadius += (desiredRadius - curRadius) * lerpAlpha;

      // In portrait viewport, step back cleanly so the entire McLaren nose-to-wing silhouette fits
      const aspectBoost = camera.aspect < 0.72 ? 1.56 : camera.aspect < 1.0 ? 1.24 : 1.02;
      const r = curRadius * aspectBoost;

      // Lower lookAt Y shifts the car HIGHER on screen right into the top exhibition window;
      // scrolling brings it comfortably toward middle backdrop behind the frosted Washi cards.
      const lookY = bridge.soloInspect
        ? 0.42
        : -0.78 + bridge.scrollProgress * 1.15;
      camera.position.set(
        r * Math.sin(curPhi) * Math.sin(curTheta),
        0.55 + r * Math.cos(curPhi),
        r * Math.sin(curPhi) * Math.cos(curTheta)
      );
      camera.lookAt(0, lookY, 0);

      if (loadedRoot && entryReveal < 1) {
        entryReveal = Math.min(1, entryReveal + dt * 1.9);
        const easedScale = 0.92 + 0.08 * (1 - Math.pow(1 - entryReveal, 3));
        carPivot.scale.setScalar(easedScale);
      }

      // Update floating Washi/Sakura petals in a single GPU buffer upload
      for (let i = 0; i < PETAL_COUNT; i++) {
        const p = petals[i];
        p.y -= p.vy * dt * 0.45;
        if (p.y < -0.1) p.y = 4.2;
        const a = p.baseAngle + elapsed * p.speed;
        const radialWobble = Math.sin(elapsed * p.swayFreq + p.phase) * 0.22;
        dummy.position.set(
          Math.cos(a) * (p.radius + radialWobble),
          p.y,
          Math.sin(a) * (p.radius + radialWobble)
        );
        dummy.rotation.set(
          elapsed * p.rotSpeedX + p.phase,
          a * 0.6,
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
      window.removeEventListener("resize", handleResize);
      envTarget.dispose();
      for (const tex of disposeables.textures) tex.dispose();
      for (const mat of disposeables.materials) mat.dispose();
      for (const geo of disposeables.geometries) geo.dispose();
      renderer.dispose();
    };
  }, [stageBridgeRef]);

  return (
    <div className="cu-washi-stage-backdrop" aria-hidden="true">
      <canvas ref={canvasRef} className="cu-washi-stage-canvas" />
      <div className="cu-washi-paper-grain" />
    </div>
  );
}
