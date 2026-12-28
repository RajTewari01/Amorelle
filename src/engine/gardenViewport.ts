import * as THREE from "three";
import { ATMOSPHERE_BACKGROUNDS, PALETTES } from "@/data/palettes";
import { SPECIES_META } from "@/data/speciesMeta";
import {
  createLilyLeafGeometry,
  createLotusPadGeometry,
  createRoseLeafletGeometry,
  createSakuraLeafGeometry,
  createSunflowerLeafGeometry
} from "@/engine/geometries";
import { buildBouquet, createMaterialsFor, mountSingleSpecies } from "@/engine/speciesAssembler";
import {
  buildSeamlessSoloStem,
  FlowerResourceTracker,
  type FlowerSharedAssets,
  type PetalAnimEntry
} from "@/engine/stemsAndUnderside";
import { createBarkTexture, createGreenTexture, type TextureWithCount } from "@/engine/textures";
import {
  attachBotanicalWaveShader,
  type BotanicalWaveUniforms,
  createWaveUniforms
} from "@/engine/waveShader";
import type { AtmosphereKey, GiftPayload, PaletteKey, SpeciesKey } from "@/types/garden";
import { mulberry32 } from "@/utils/prng";

export interface CameraState {
  theta: number;
  phi: number;
  radius: number;
  targetTheta: number;
  targetPhi: number;
  targetRadius: number;
  targetY: number;
  currentY: number;
  autoRotate: boolean;
  closeUp: boolean;
  bloom: number;
  targetBloom: number;
}

export interface InitialViewportOptions {
  readonly autoRotate?: boolean;
  readonly closeUp?: boolean;
  readonly bloom?: number;
  readonly atmosphere?: AtmosphereKey;
  readonly customBg?: string | null;
  readonly showWords?: boolean;
  readonly hideColor?: boolean;
}
export interface ViewportCallbacks {
  onFlowerBuilt?: (phraseCount: number, species: SpeciesKey, palette: PaletteKey) => void;
  onBackgroundChange?: (bgGradient: string, uiAccent: string, uiGlow: string) => void;
  onInteract?: () => void;
  onReelTick?: (elapsedSec: number) => void;
  onReelPostRender?: () => void;
}

function applyNaturalPetalBloom(p: PetalAnimEntry, normBloom: number, elapsed: number): void {
  const start = p.openStart !== undefined ? p.openStart : 0;
  const end = p.openEnd !== undefined ? p.openEnd : 1;
  const raw = Math.max(0, Math.min(1, (normBloom - start) / Math.max(0.001, end - start)));
  const localBloom = raw * raw * (3.0 - 2.0 * raw);
  const breath = Math.sin(elapsed * 0.9 + p.phase) * 0.01 * p.t * (0.35 + 0.65 * localBloom);
  p.tiltPivot.rotation.x = p.budTilt + (p.fullTilt - p.budTilt) * localBloom + breath;
  if (p.budPosZ !== undefined && p.fullPosZ !== undefined) {
    p.tiltPivot.position.z = p.budPosZ + (p.fullPosZ - p.budPosZ) * localBloom;
  }
}

export class GardenViewport {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly camState: CameraState = {
    theta: 0.0,
    phi: 1.54,
    radius: 8.1,
    targetTheta: 0.0,
    targetPhi: 1.54,
    targetRadius: 8.1,
    targetY: 0.08,
    currentY: 0.08,
    autoRotate: true,
    closeUp: false,
    bloom: 1.0,
    targetBloom: 1.0
  };

  currentSpecies: SpeciesKey = "rose";
  currentPaletteKey: PaletteKey = "rose";
  paletteOverrideInBouquet: PaletteKey | null = null;
  totalRenderedPhrases = 0;

  private readonly container: HTMLElement;
  private readonly callbacks: ViewportCallbacks;
  private readonly ambientLight: THREE.AmbientLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.PointLight;
  private readonly topGlow: THREE.PointLight;
  private readonly flowerRoot = new THREE.Group();
  private readonly bloomHead = new THREE.Group();
  private readonly soloStemGroup = new THREE.Group();
  private readonly dustGeo: THREE.BufferGeometry;
  private readonly dustMat: THREE.PointsMaterial;
  private readonly dustPoints: THREE.Points;
  private readonly shared: FlowerSharedAssets;
  private readonly greenTexWords: TextureWithCount;
  private readonly greenTexClean: TextureWithCount;
  private readonly waveUniforms: BotanicalWaveUniforms = createWaveUniforms();
  private readonly sharedDisposables: Array<{ dispose: () => void }> = [];
  private readonly tracker = new FlowerResourceTracker();
  private readonly clock = new THREE.Clock();

  private gift: GiftPayload | null;
  private atmosphere: AtmosphereKey;
  private customBg: string | null;
  private showWords: boolean;
  private hideColor: boolean;
  private ascentActive = false;
  private ascentElapsed = 0;
  private readonly ascentDuration = 4.4;
  private entryBloomActive = false;
  private entryStartBloom = 0.24;
  private entrySavedTargetBloom = 1.0;
  private lastElapsed = 0;
  private reelMode = false;
  private rafId: number | null = null;
  private isDragging = false;
  private lastX = 0;
  private lastY = 0;
  private readonly activePointers = new Map<number, { x: number; y: number }>();
  private prevPinchDist: number | null = null;

  constructor(
    container: HTMLElement,
    initialSpecies: SpeciesKey,
    initialPalette: PaletteKey,
    initialGift: GiftPayload | null,
    callbacks: ViewportCallbacks = {},
    options: InitialViewportOptions = {}
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.gift = initialGift;
    this.atmosphere = options.atmosphere ?? "obsidian";
    this.customBg = options.customBg ?? null;
    this.showWords = options.showWords ?? true;
    this.hideColor = options.hideColor ?? false;
    this.waveUniforms.uShowWords.value = this.showWords ? 1.0 : 0.0;
    this.waveUniforms.uHideColor.value = this.hideColor ? 1.0 : 0.0;

    if (typeof options.autoRotate === "boolean") {
      this.camState.autoRotate = options.autoRotate;
    }
    if (typeof options.closeUp === "boolean") {
      this.camState.closeUp = options.closeUp;
    }
    if (typeof options.bloom === "number" && Number.isFinite(options.bloom)) {
      const clamped = Math.max(0.18, Math.min(1.0, options.bloom));
      this.camState.bloom = clamped;
      this.camState.targetBloom = clamped;
    }

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(35, w / Math.max(1, h), 0.1, 100);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.14;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.ambientLight = new THREE.AmbientLight(0xffe0ef, 0.48);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(PALETTES[initialPalette].keyLight, 1.65);
    this.keyLight.position.set(4.5, 7.5, 6.5);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(PALETTES[initialPalette].rimLight, 1.4);
    this.rimLight.position.set(-5.0, 4.5, -5.5);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.PointLight(PALETTES[initialPalette].fillLight, 1.15, 26);
    this.fillLight.position.set(-3.5, -2.5, 5.0);
    this.scene.add(this.fillLight);

    this.topGlow = new THREE.PointLight(0xffb8db, 0.75, 18);
    this.topGlow.position.set(0.5, 5.5, 2.5);
    this.scene.add(this.topGlow);

    this.flowerRoot.position.set(0, 0.16, 0);
    this.flowerRoot.add(this.bloomHead);
    this.flowerRoot.add(this.soloStemGroup);
    this.scene.add(this.flowerRoot);

    this.greenTexWords = createGreenTexture(true);
    this.greenTexClean = createGreenTexture(false);
    const activeGreen = this.showWords ? this.greenTexWords : this.greenTexClean;
    const barkTex = createBarkTexture();
    const greenMat = new THREE.MeshStandardMaterial({
      map: activeGreen.map,
      bumpMap: activeGreen.bumpMap,
      bumpScale: 0.012,
      roughness: 0.58,
      metalness: 0.06,
      side: THREE.DoubleSide
    });
    const greenFoliageMat = new THREE.MeshStandardMaterial({
      map: activeGreen.map,
      bumpMap: activeGreen.bumpMap,
      bumpScale: 0.012,
      roughness: 0.56,
      metalness: 0.06,
      vertexColors: true,
      side: THREE.DoubleSide
    });
    const barkMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      roughness: 0.82,
      metalness: 0.04
    });
    const sakuraCalyxMat = new THREE.MeshStandardMaterial({
      map: activeGreen.map,
      bumpMap: activeGreen.bumpMap,
      bumpScale: 0.012,
      color: 0xb85d74,
      roughness: 0.55,
      metalness: 0.06,
      side: THREE.DoubleSide
    });
    attachBotanicalWaveShader(greenMat, this.waveUniforms);
    attachBotanicalWaveShader(greenFoliageMat, this.waveUniforms);
    attachBotanicalWaveShader(sakuraCalyxMat, this.waveUniforms);
    const thornMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.72 });
    attachBotanicalWaveShader(barkMat, this.waveUniforms);
    attachBotanicalWaveShader(thornMat, this.waveUniforms);

    const roseLeafletGeo = createRoseLeafletGeometry(0.46, 0.78);
    const lotusPadGeo = createLotusPadGeometry(0.92);
    const sunflowerLeafGeo = createSunflowerLeafGeometry(1.32, 1.62);
    const lilyLeafGeo = createLilyLeafGeometry(0.3, 1.72);
    const sakuraLeafGeo = createSakuraLeafGeometry(0.54, 1.24);

    this.shared = {
      greenMat,
      greenFoliageMat,
      barkMat,
      sakuraCalyxMat,
      thornMat,
      roseLeafletGeo,
      lotusPadGeo,
      sunflowerLeafGeo,
      lilyLeafGeo,
      sakuraLeafGeo
    };
    this.sharedDisposables.push(
      this.greenTexWords.map,
      this.greenTexWords.bumpMap,
      this.greenTexClean.map,
      this.greenTexClean.bumpMap,
      barkTex,
      greenMat,
      greenFoliageMat,
      barkMat,
      sakuraCalyxMat,
      thornMat,
      roseLeafletGeo,
      lotusPadGeo,
      sunflowerLeafGeo,
      lilyLeafGeo,
      sakuraLeafGeo
    );

    // Stardust motes
    const dustCount = 90;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustRng = mulberry32(99173);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (dustRng() - 0.5) * 16;
      dustPositions[i * 3 + 1] = (dustRng() - 0.5) * 14;
      dustPositions[i * 3 + 2] = (dustRng() - 0.5) * 12 - 1;
    }
    this.dustGeo = new THREE.BufferGeometry();
    this.dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: 0xffb3d9,
      size: 0.032,
      transparent: true,
      opacity: 0.35
    });
    this.dustPoints = new THREE.Points(this.dustGeo, this.dustMat);
    this.scene.add(this.dustPoints);

    this.bindEvents();
    this.buildFlower(initialSpecies, initialPalette);
    this.triggerWordAscent(true);
    if (this.camState.closeUp) {
      this.applyCloseUpImmediate(initialSpecies);
    } else {
      this.syncCameraForSpecies(initialSpecies, true);
    }
    this.startLoop();
  }

  private applyCloseUpImmediate(speciesKey: SpeciesKey): void {
    const r = speciesKey === "bouquet" ? 4.8 : 3.2;
    const y = speciesKey === "bouquet" ? 1.15 : 0.65;
    this.camState.radius = r;
    this.camState.targetRadius = r;
    this.camState.phi = 1.38;
    this.camState.targetPhi = 1.38;
    this.camState.currentY = y;
    this.camState.targetY = y;
  }

  applyPaletteTheme(paletteKey: PaletteKey): void {
    const pal = PALETTES[paletteKey];
    if (this.hideColor && !this.reelMode) {
      this.ambientLight.color.setHex(0xe2e8f0);
      this.keyLight.color.setHex(0xf1f5f9);
      this.rimLight.color.setHex(0xdbe4f0);
      this.fillLight.color.setHex(0x475569);
      this.topGlow.color.setHex(0xf1f5f9);
      this.dustMat.color.setHex(0xcbd5e1);
    } else {
      this.ambientLight.color.setHex(0xffe0ef);
      this.keyLight.color.setHex(pal.keyLight);
      this.rimLight.color.setHex(pal.rimLight);
      this.fillLight.color.setHex(pal.fillLight);
      this.topGlow.color.setHex(0xffb8db);
      this.dustMat.color.setHex(0xffb3d9);
    }
    document.documentElement.style.setProperty("--accent", pal.uiAccent);
    document.documentElement.style.setProperty("--accent-glow", pal.uiGlow);
    this.waveUniforms.uWaveGlowColor.value.set(pal.uiAccent);
    const atmoBg = ATMOSPHERE_BACKGROUNDS[this.atmosphere]?.bg;
    this.callbacks.onBackgroundChange?.(this.customBg || atmoBg || pal.bg, pal.uiAccent, pal.uiGlow);
  }

  setHideColor(hide: boolean): void {
    if (this.hideColor === hide) return;
    this.hideColor = hide;
    this.waveUniforms.uHideColor.value = hide ? 1.0 : 0.0;
    this.applyPaletteTheme(this.currentPaletteKey);
  }

  triggerWordAscent(animateBloom = false): void {
    this.ascentActive = true;
    this.ascentElapsed = 0;
    this.waveUniforms.uAscentY.value = -4.6;
    this.waveUniforms.uWaveRevealMix.value = 1.0;
    this.waveUniforms.uWavePulse.value = 1.0;
    if (animateBloom && !this.reelMode) {
      this.entrySavedTargetBloom = Math.max(0.24, this.camState.targetBloom);
      this.entryStartBloom = Math.min(this.entrySavedTargetBloom, 0.26);
      this.camState.bloom = this.entryStartBloom;
      this.entryBloomActive = true;
    } else {
      this.entryBloomActive = false;
    }
  }

  cancelEntryBloom(): void {
    this.entryBloomActive = false;
  }

  setShowWords(show: boolean): void {
    if (this.showWords === show) return;
    this.showWords = show;
    this.waveUniforms.uShowWords.value = show ? 1.0 : 0.0;
    const activeGreen = show ? this.greenTexWords : this.greenTexClean;
    for (const mat of [
      this.shared.greenMat,
      this.shared.greenFoliageMat,
      this.shared.sakuraCalyxMat
    ]) {
      mat.map = activeGreen.map;
      mat.bumpMap = activeGreen.bumpMap;
      mat.needsUpdate = true;
    }
    this.buildFlower(this.currentSpecies, this.currentPaletteKey);
    if (show) {
      this.triggerWordAscent(false);
    }
  }

  setGift(gift: GiftPayload | null): void {
    this.gift = gift;
    if (this.currentSpecies === "bouquet") {
      this.buildFlower("bouquet", this.currentPaletteKey);
    }
  }

  buildFlower(speciesKey: SpeciesKey, paletteKey: PaletteKey): void {
    while (this.bloomHead.children.length > 0) {
      this.bloomHead.remove(this.bloomHead.children[0]);
    }
    while (this.soloStemGroup.children.length > 0) {
      this.soloStemGroup.remove(this.soloStemGroup.children[0]);
    }
    this.tracker.disposeFlower();

    this.currentSpecies = speciesKey;
    this.currentPaletteKey = paletteKey;

    const meta = SPECIES_META[speciesKey];
    this.bloomHead.position.set(0, meta.headY, 0);
    this.bloomHead.rotation.x = meta.headTiltX;

    this.applyPaletteTheme(paletteKey);

    if (speciesKey === "bouquet") {
      const maxAniso = this.renderer.capabilities.getMaxAnisotropy
        ? this.renderer.capabilities.getMaxAnisotropy()
        : 4;
      this.totalRenderedPhrases = buildBouquet(
        this.bloomHead,
        this.paletteOverrideInBouquet,
        maxAniso,
        this.shared,
        this.tracker,
        this.gift,
        this.showWords,
        this.waveUniforms
      );
    } else {
      const rng = mulberry32(20261225);
      const res = mountSingleSpecies(
        this.bloomHead,
        speciesKey,
        paletteKey,
        6,
        1.0,
        rng,
        this.shared,
        this.tracker,
        this.showWords,
        this.waveUniforms
      );
      this.totalRenderedPhrases = res.phraseSum;
      buildSeamlessSoloStem(
        this.bloomHead,
        this.soloStemGroup,
        speciesKey,
        res.neckDepth,
        res.neckRadius,
        this.shared,
        this.tracker
      );
    }

    for (const mat of this.tracker.materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        attachBotanicalWaveShader(mat, this.waveUniforms);
      }
    }

    this.callbacks.onFlowerBuilt?.(this.totalRenderedPhrases, speciesKey, paletteKey);
  }

  swapSoloPalette(paletteKey: PaletteKey): void {
    if (this.currentSpecies === "bouquet") {
      this.paletteOverrideInBouquet =
        this.paletteOverrideInBouquet === paletteKey ? null : paletteKey;
      this.buildFlower("bouquet", paletteKey);
      return;
    }
    if (paletteKey === this.currentPaletteKey) return;
    this.currentPaletteKey = paletteKey;

    for (const m of this.tracker.petalMaterials) {
      if (m.map) m.map.dispose();
      if (m.bumpMap) m.bumpMap.dispose();
      m.dispose();
    }
    this.tracker.petalMaterials = [];

    const { mats } = createMaterialsFor(
      paletteKey,
      this.currentSpecies,
      6,
      this.tracker,
      this.showWords,
      this.waveUniforms
    );
    this.applyPaletteTheme(paletteKey);
    this.tracker.petalEntries.forEach((entry, idx) => {
      if (entry.mesh) entry.mesh.material = mats[idx % mats.length];
    });
    this.callbacks.onFlowerBuilt?.(this.totalRenderedPhrases, this.currentSpecies, paletteKey);
  }

  syncCameraForSpecies(speciesKey: SpeciesKey, immediate: boolean): void {
    const meta = SPECIES_META[speciesKey];
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const base = aspect < 0.85 ? meta.defaultRadiusMobile : meta.defaultRadiusDesktop;
    if (!this.camState.closeUp) {
      this.camState.targetRadius = base;
      this.camState.targetY = speciesKey === "bouquet" ? 0.02 : -0.05;
      if (immediate) {
        this.camState.radius = base;
        this.camState.currentY = this.camState.targetY;
      }
    }
  }

  setReelMode(active: boolean): void {
    this.reelMode = active;
    if (active) {
      this.waveUniforms.uHideColor.value = 0.0;
      this.dustPoints.visible = false;
      this.ambientLight.color.setHex(0xfff0f4);
      this.ambientLight.intensity = 0.56;
      this.topGlow.color.setHex(0xffe8ef);
      this.topGlow.intensity = 0.68;
      this.fillLight.intensity = 1.05;
      this.renderer.toneMappingExposure = 1.18;
      this.camera.aspect = 720 / 1280;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(720, 1280, false);
    } else {
      this.waveUniforms.uHideColor.value = this.hideColor ? 1.0 : 0.0;
      this.dustPoints.visible = true;
      this.ambientLight.intensity = 0.48;
      this.topGlow.intensity = 0.75;
      this.fillLight.intensity = 1.15;
      this.renderer.toneMappingExposure = 1.14;
      this.applyPaletteTheme(this.currentPaletteKey);
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / Math.max(1, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
    }
  }

  applyReelBloom(normBloom: number, tSec: number): void {
    for (let i = 0; i < this.tracker.petalEntries.length; i++) {
      applyNaturalPetalBloom(this.tracker.petalEntries[i], normBloom, tSec);
    }
  }

  private readonly onPointerDown = (e: PointerEvent): void => {
    this.container.setPointerCapture(e.pointerId);
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.activePointers.size === 1) {
      this.isDragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    } else {
      this.isDragging = false;
    }
    this.callbacks.onInteract?.();
  };

  private readonly onPointerMove = (e: PointerEvent): void => {
    if (!this.activePointers.has(e.pointerId)) return;
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (this.prevPinchDist !== null) {
        const delta = (this.prevPinchDist - dist) * 0.018;
        this.camState.targetRadius = Math.max(2.6, Math.min(18.0, this.camState.targetRadius + delta));
      }
      this.prevPinchDist = dist;
      return;
    }

    if (!this.isDragging) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    this.camState.targetTheta -= dx * 0.0075;
    this.camState.targetPhi = Math.max(0.32, Math.min(2.55, this.camState.targetPhi - dy * 0.0065));
  };

  private readonly onPointerEnd = (e: PointerEvent): void => {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) this.prevPinchDist = null;
    if (this.activePointers.size === 0) this.isDragging = false;
  };

  private readonly onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    this.callbacks.onInteract?.();
    this.camState.targetRadius = Math.max(
      2.6,
      Math.min(18.0, this.camState.targetRadius + e.deltaY * 0.0045)
    );
  };

  private readonly onResize = (): void => {
    if (this.reelMode) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.syncCameraForSpecies(this.currentSpecies, false);
  };

  private bindEvents(): void {
    this.container.addEventListener("pointerdown", this.onPointerDown);
    this.container.addEventListener("pointermove", this.onPointerMove);
    this.container.addEventListener("pointerup", this.onPointerEnd);
    this.container.addEventListener("pointercancel", this.onPointerEnd);
    this.container.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("resize", this.onResize);
  }

  private startLoop(): void {
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      const elapsed = this.clock.getElapsedTime();
      const dt = Math.min(0.05, Math.max(0.001, elapsed - this.lastElapsed));
      this.lastElapsed = elapsed;

      if (this.reelMode) {
        this.waveUniforms.uAscentY.value = 10.0;
        this.waveUniforms.uWaveRevealMix.value = 0.0;
        this.waveUniforms.uWavePulse.value = 0.0;
      } else {
        this.waveUniforms.uFlowTime.value = elapsed;
        if (this.ascentActive) {
          this.ascentElapsed += dt;
          const p = Math.min(1.0, this.ascentElapsed / this.ascentDuration);
          // Rise smoothly from pitch-black root stem (-4.6) -> leaves -> unfolding petals (+4.4)
          const easedY = p * p * (3.0 - 2.0 * p);
          this.waveUniforms.uAscentY.value = -4.6 + 9.0 * easedY;
          this.waveUniforms.uWaveRevealMix.value = p < 0.88 ? 1.0 : Math.max(0.0, 1.0 - (p - 0.88) / 0.12);
          const fadeOut = p < 0.8 ? 1.0 : Math.max(0.0, 1.0 - (p - 0.8) / 0.2);
          this.waveUniforms.uWavePulse.value = fadeOut;

          if (this.entryBloomActive) {
            if (p < 0.34) {
              this.camState.bloom = this.entryStartBloom;
            } else {
              const bloomT = Math.min(1.0, (p - 0.34) / 0.6);
              const smoothBloom = bloomT * bloomT * (3.0 - 2.0 * bloomT);
              this.camState.bloom =
                this.entryStartBloom + (this.entrySavedTargetBloom - this.entryStartBloom) * smoothBloom;
            }
          }

          if (p >= 1.0) {
            this.ascentActive = false;
            this.entryBloomActive = false;
            this.waveUniforms.uAscentY.value = 10.0;
            this.waveUniforms.uWaveRevealMix.value = 0.0;
            this.waveUniforms.uWavePulse.value = 0.0;
          }
        } else {
          this.waveUniforms.uAscentY.value = 10.0;
          this.waveUniforms.uWaveRevealMix.value = 0.0;
          this.waveUniforms.uWavePulse.value = 0.0;
        }
      }

      if (this.camState.autoRotate && !this.isDragging) {
        this.camState.targetTheta += 0.0028;
      }

      this.camState.theta += (this.camState.targetTheta - this.camState.theta) * 0.075;
      this.camState.phi += (this.camState.targetPhi - this.camState.phi) * 0.075;
      this.camState.radius += (this.camState.targetRadius - this.camState.radius) * 0.075;
      this.camState.currentY += (this.camState.targetY - this.camState.currentY) * 0.075;
      if (!this.entryBloomActive) {
        this.camState.bloom += (this.camState.targetBloom - this.camState.bloom) * 0.08;
      }

      const sinPhi = Math.sin(this.camState.phi);
      this.camera.position.set(
        this.camState.radius * sinPhi * Math.sin(this.camState.theta),
        this.camState.currentY + this.camState.radius * Math.cos(this.camState.phi),
        this.camState.radius * sinPhi * Math.cos(this.camState.theta)
      );
      this.camera.lookAt(0, this.camState.currentY, 0);

      const normBloom = Math.max(0, Math.min(1, (this.camState.bloom - 0.18) / (1.0 - 0.18)));
      for (let i = 0; i < this.tracker.petalEntries.length; i++) {
        applyNaturalPetalBloom(this.tracker.petalEntries[i], normBloom, elapsed);
      }

      this.flowerRoot.rotation.z = Math.sin(elapsed * 0.55) * 0.022;
      this.dustPoints.rotation.y = elapsed * 0.02;

      this.callbacks.onReelTick?.(elapsed);
      this.renderer.render(this.scene, this.camera);
      this.callbacks.onReelPostRender?.();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.container.removeEventListener("pointerdown", this.onPointerDown);
    this.container.removeEventListener("pointermove", this.onPointerMove);
    this.container.removeEventListener("pointerup", this.onPointerEnd);
    this.container.removeEventListener("pointercancel", this.onPointerEnd);
    this.container.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("resize", this.onResize);

    this.tracker.disposeFlower();
    for (const d of this.sharedDisposables) d.dispose();
    this.dustGeo.dispose();
    this.dustMat.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
