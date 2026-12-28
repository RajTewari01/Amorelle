import * as THREE from "three";
import { PALETTES } from "@/data/palettes";
import {
  createFlatRibbonGeometry,
  createFoldedPaperSheetGeo,
  createLilyPetalGeometry,
  createLotusPetalGeometry,
  createRoundedRosePetalGeometry,
  createSakuraPetalGeometry,
  createSunflowerPetalGeometry
} from "@/engine/geometries";
import {
  addBotanicalUnderside,
  type FlowerResourceTracker,
  type FlowerSharedAssets,
  GOLDEN_ANGLE
} from "@/engine/stemsAndUnderside";
import {
  createFloristPaperTexture,
  createGiftTagTexture,
  createPetalTextureSet,
  createSunflowerDiscTexture
} from "@/engine/textures";
import { attachBotanicalWaveShader, type BotanicalWaveUniforms } from "@/engine/waveShader";
import type { GiftPayload, PaletteKey, SpeciesKey } from "@/types/garden";
import { mulberry32 } from "@/utils/prng";

export function createMaterialsFor(
  paletteKey: PaletteKey,
  speciesKey: SpeciesKey,
  variantCount: number,
  tracker: FlowerResourceTracker,
  showWords = true,
  waveUniforms?: BotanicalWaveUniforms
): { mats: THREE.MeshStandardMaterial[]; avgPhrases: number } {
  const pal = PALETTES[paletteKey];
  const mats: THREE.MeshStandardMaterial[] = [];
  let avgPhrases = 0;
  for (let i = 0; i < variantCount; i++) {
    const set = createPetalTextureSet(pal, i, speciesKey, showWords);
    avgPhrases += set.phraseCount;
    const mat = new THREE.MeshStandardMaterial({
      map: set.map,
      bumpMap: set.bumpMap,
      bumpScale: speciesKey === "rose" || speciesKey === "sunflower" ? 0.013 : 0.02,
      roughness: speciesKey === "rose" ? 0.6 : speciesKey === "sakura" ? 0.48 : 0.54,
      metalness: speciesKey === "rose" || speciesKey === "sunflower" ? 0.03 : 0.07,
      vertexColors: true,
      side: THREE.DoubleSide
    });
    if (waveUniforms) {
      attachBotanicalWaveShader(mat, waveUniforms);
    }
    mats.push(mat);
    tracker.petalMaterials.push(mat);
  }
  return { mats, avgPhrases: avgPhrases / variantCount };
}

export function mountSingleSpecies(
  targetGroup: THREE.Group,
  speciesKey: Exclude<SpeciesKey, "bouquet">,
  paletteKey: PaletteKey,
  variantCount: number,
  petalScaleFactor: number,
  rng: () => number,
  shared: FlowerSharedAssets,
  tracker: FlowerResourceTracker,
  showWords = true,
  waveUniforms?: BotanicalWaveUniforms
): { phraseSum: number; neckDepth: number; neckRadius: number } {
  const { mats, avgPhrases } = createMaterialsFor(
    paletteKey,
    speciesKey,
    variantCount,
    tracker,
    showWords,
    waveUniforms
  );
  let phraseSum = 0;
  let neckDepth = 0.64;
  let neckRadius = 0.11;

  if (speciesKey === "rose") {
    neckDepth = addBotanicalUnderside(
      targetGroup,
      {
        topRadius: 0.4,
        neckRadius: 0.105,
        height: 0.58,
        profileType: "urn",
        topY: -0.15,
        sepalRings: [
          {
            count: 5,
            width: 0.46,
            length: 1.12,
            hugOut: 0.18,
            tipReflex: 0.52,
            yAttach: -0.2,
            rAttach: 0.36,
            budTilt: -0.78,
            tilt: -1.78,
            angleOffset: 0.25
          },
          {
            count: 5,
            width: 0.34,
            length: 0.96,
            hugOut: 0.14,
            tipReflex: 0.64,
            yAttach: -0.26,
            rAttach: 0.32,
            budTilt: -0.95,
            tilt: -2.02,
            angleOffset: 0.88
          }
        ]
      },
      shared,
      tracker
    );
    neckRadius = 0.11;

    const coreGeo = new THREE.SphereGeometry(0.075, 12, 10);
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x52122a, roughness: 0.78 });
    const rFilGeo = new THREE.CylinderGeometry(0.005, 0.007, 0.22, 5);
    const rFilMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 });
    const rAnthGeo = new THREE.SphereGeometry(0.015, 6, 6);
    const rAnthMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.35,
      roughness: 0.4
    });
    tracker.geometries.push(coreGeo, rFilGeo, rAnthGeo);
    tracker.materials.push(coreMat, rFilMat, rAnthMat);

    const coreDome = new THREE.Mesh(coreGeo, coreMat);
    coreDome.position.set(0, 0.14, 0);
    targetGroup.add(coreDome);

    const stamenCount = Math.round(16 * petalScaleFactor);
    for (let k = 0; k < stamenCount; k++) {
      const a = k * GOLDEN_ANGLE;
      const r = 0.03 + (k / Math.max(1, stamenCount)) * 0.055;
      const stG = new THREE.Group();
      stG.rotation.y = a;
      const fil = new THREE.Mesh(rFilGeo, rFilMat);
      fil.position.set(0, 0.24, -r);
      fil.rotation.x = -0.14 - (k % 3) * 0.06;
      const anth = new THREE.Mesh(rAnthGeo, rAnthMat);
      anth.position.set(0, 0.34, -(r + 0.025));
      stG.add(fil, anth);
      targetGroup.add(stG);
    }

    // Strictly monotonic non-intersecting spiral rose shell (every outer petal wraps outside inner layers)
    const PETAL_COUNT = Math.max(24, Math.round(52 * petalScaleFactor));
    for (let i = 0; i < PETAL_COUNT; i++) {
      const t = i / (PETAL_COUNT - 1);
      const angle = i * GOLDEN_ANGLE;

      const width = 0.34 + 1.38 * Math.pow(t, 0.72) + (rng() - 0.5) * 0.02;
      const length = 0.56 + 1.32 * Math.pow(t, 0.68) + (rng() - 0.5) * 0.02;
      const cupDepth = 0.16 + 0.08 * Math.sin(t * Math.PI * 0.85);
      const archOut = 0.05 + 0.24 * Math.pow(t, 1.2);
      const tipCurl = t < 0.25 ? 0.06 : t < 0.45 ? 0.02 : -0.16 * Math.pow(t, 1.2);
      const lipReflex = t > 0.35 ? 0.1 + 0.18 * ((t - 0.35) / 0.65) : 0.0;
      const spiralTwist = t < 0.32 ? 0.09 * (1.0 - t / 0.32) : 0.0;

      const geom = createRoundedRosePetalGeometry({
        width,
        length,
        cupDepth,
        archOut,
        tipCurl,
        lipReflex,
        spiralTwist,
        ruffleAmp: 0.005 + 0.012 * t,
        ruffleFreq: 1.3 + rng() * 0.5,
        notchDepth: t > 0.55 ? 0.012 + rng() * 0.008 : 0.002,
        seed: rng() * Math.PI * 2,
        innerFactor: t
      });

      const mesh = new THREE.Mesh(geom, mats[i % mats.length]);
      mesh.rotation.z = (rng() - 0.5) * 0.03;
      const azPivot = new THREE.Group();
      azPivot.rotation.y = angle;
      const tiltPivot = new THREE.Group();

      // Strictly increasing radial spacing per petal safely outside core radius prevents interpenetration & clipping
      const radialFull = 0.18 + 0.52 * Math.pow(t, 0.88);
      const radialBud = 0.14 + 0.34 * Math.pow(t, 0.9);
      const yOffset = 0.22 * (1.0 - Math.pow(t, 0.85)) - 0.1;
      tiltPivot.position.set(0, yOffset, -radialFull);
      tiltPivot.add(mesh);
      azPivot.add(tiltPivot);
      targetGroup.add(azPivot);

      const openStart = (1.0 - t) * 0.32;
      const openEnd = 0.68 + (1.0 - t) * 0.32;
      tracker.petalEntries.push({
        mesh,
        tiltPivot,
        budTilt: -(0.08 + 0.3 * Math.pow(t, 0.9)),
        fullTilt: -(0.22 + 1.16 * Math.pow(t, 0.84)),
        budPosZ: -radialBud,
        fullPosZ: -radialFull,
        openStart,
        openEnd,
        t,
        phase: rng() * Math.PI * 2
      });
    }
    phraseSum = Math.round(avgPhrases * PETAL_COUNT);
  } else if (speciesKey === "lotus") {
    neckDepth = addBotanicalUnderside(
      targetGroup,
      {
        topRadius: 0.58,
        neckRadius: 0.115,
        height: 0.62,
        profileType: "bowl",
        topY: -0.15,
        sepalRings: [
          {
            count: 6,
            width: 0.58,
            length: 1.22,
            hugOut: 0.22,
            tipReflex: 0.32,
            yAttach: -0.2,
            rAttach: 0.54,
            budTilt: -0.72,
            tilt: -1.66,
            angleOffset: 0.35
          }
        ]
      },
      shared,
      tracker
    );
    neckRadius = 0.12;

    const podPts = [
      new THREE.Vector2(0.001, 0.5),
      new THREE.Vector2(0.42, 0.5),
      new THREE.Vector2(0.48, 0.515),
      new THREE.Vector2(0.5, 0.48),
      new THREE.Vector2(0.44, 0.34),
      new THREE.Vector2(0.32, 0.16),
      new THREE.Vector2(0.2, 0.02)
    ];
    const podGeo = new THREE.LatheGeometry(podPts, 32);
    const podMat = new THREE.MeshStandardMaterial({
      color: 0xd9c326,
      emissive: 0x3b3004,
      emissiveIntensity: 0.18,
      roughness: 0.58,
      metalness: 0.05
    });
    const socketGeo = new THREE.CylinderGeometry(0.044, 0.036, 0.025, 10);
    const socketMat = new THREE.MeshStandardMaterial({ color: 0x422006, roughness: 0.88 });
    const seedGeo = new THREE.SphereGeometry(0.03, 8, 8);
    const seedMat = new THREE.MeshStandardMaterial({
      color: 0x84cc16,
      roughness: 0.35,
      metalness: 0.08
    });
    tracker.geometries.push(podGeo, socketGeo, seedGeo);
    tracker.materials.push(podMat, socketMat, seedMat);

    targetGroup.add(new THREE.Mesh(podGeo, podMat));

    for (let s = 0; s < 19; s++) {
      const r = s === 0 ? 0 : Math.sqrt(s / 19) * 0.38;
      const a = s * GOLDEN_ANGLE;
      const sx = Math.cos(a) * r;
      const sz = Math.sin(a) * r;
      const sock = new THREE.Mesh(socketGeo, socketMat);
      sock.position.set(sx, 0.495, sz);
      const seed = new THREE.Mesh(seedGeo, seedMat);
      seed.position.set(sx, 0.512, sz);
      seed.scale.set(0.85, 1.25, 0.85);
      targetGroup.add(sock, seed);
    }

    const filGeo = new THREE.CylinderGeometry(0.007, 0.01, 0.56, 5);
    const filMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.42 });
    const anthGeo = new THREE.CylinderGeometry(0.015, 0.013, 0.17, 6);
    const anthMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0x92400e,
      emissiveIntensity: 0.35,
      roughness: 0.38
    });
    const tipGeo = new THREE.SphereGeometry(0.014, 6, 6);
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.35 });
    tracker.geometries.push(filGeo, anthGeo, tipGeo);
    tracker.materials.push(filMat, anthMat, tipMat);

    const stamenRows = [
      { count: Math.round(24 * petalScaleFactor), r: 0.36, y: 0.16, hScale: 0.96, budT: -0.14, fullT: -0.34 },
      { count: Math.round(30 * petalScaleFactor), r: 0.43, y: 0.12, hScale: 1.06, budT: -0.22, fullT: -0.54 },
      { count: Math.round(34 * petalScaleFactor), r: 0.49, y: 0.08, hScale: 0.92, budT: -0.3, fullT: -0.74 }
    ];
    stamenRows.forEach((row, ri) => {
      for (let k = 0; k < row.count; k++) {
        const a = (k / row.count) * Math.PI * 2 + ri * 0.19;
        const az = new THREE.Group();
        az.rotation.y = a;
        const stPivot = new THREE.Group();
        stPivot.position.set(0, row.y, -row.r);

        const fil = new THREE.Mesh(filGeo, filMat);
        fil.scale.y = row.hScale;
        fil.position.set(0, 0.28 * row.hScale, 0);
        const anth = new THREE.Mesh(anthGeo, anthMat);
        anth.position.set(0, 0.62 * row.hScale, 0);
        const tip = new THREE.Mesh(tipGeo, tipMat);
        tip.position.set(0, 0.72 * row.hScale, 0);
        tip.scale.set(0.9, 1.5, 0.9);

        stPivot.add(fil, anth, tip);
        az.add(stPivot);
        targetGroup.add(az);

        tracker.petalEntries.push({
          mesh: null,
          tiltPivot: stPivot,
          budTilt: row.budT,
          fullTilt: row.fullT,
          openStart: 0.15,
          openEnd: 0.95,
          t: 0.25 + ri * 0.15,
          phase: k * 0.7
        });
      }
    });

    const lotusTiers = [
      { count: Math.max(6, Math.round(8 * petalScaleFactor)), rFull: 0.5, rBud: 0.4, y: 0.06, w: 0.64, l: 1.38, cup: 0.34, budT: -0.06, fullT: -0.3, t: 0.12, aOff: 0.0 },
      { count: Math.max(7, Math.round(10 * petalScaleFactor)), rFull: 0.58, rBud: 0.46, y: 0.02, w: 0.8, l: 1.66, cup: 0.3, budT: -0.14, fullT: -0.58, t: 0.34, aOff: 0.31 },
      { count: Math.max(8, Math.round(10 * petalScaleFactor)), rFull: 0.66, rBud: 0.52, y: -0.02, w: 0.96, l: 1.9, cup: 0.26, budT: -0.22, fullT: -0.88, t: 0.58, aOff: 0.12 },
      { count: Math.max(8, Math.round(10 * petalScaleFactor)), rFull: 0.74, rBud: 0.58, y: -0.06, w: 1.1, l: 2.08, cup: 0.21, budT: -0.3, fullT: -1.16, t: 0.8, aOff: 0.42 },
      { count: Math.max(8, Math.round(10 * petalScaleFactor)), rFull: 0.82, rBud: 0.64, y: -0.1, w: 1.2, l: 2.22, cup: 0.16, budT: -0.38, fullT: -1.42, t: 1.0, aOff: 0.22 }
    ];
    let lotusCount = 0;
    for (const tier of lotusTiers) {
      for (let i = 0; i < tier.count; i++) {
        const angle = (i / tier.count) * Math.PI * 2 + tier.aOff;
        const geom = createLotusPetalGeometry({
          width: tier.w + (rng() - 0.5) * 0.045,
          length: tier.l + (rng() - 0.5) * 0.05,
          cupDepth: tier.cup,
          archOut: 0.09 + 0.22 * tier.t,
          innerFactor: tier.t
        });
        const mesh = new THREE.Mesh(geom, mats[lotusCount % mats.length]);
        const azPivot = new THREE.Group();
        azPivot.rotation.y = angle;
        const tiltPivot = new THREE.Group();
        tiltPivot.position.set(0, tier.y, -tier.rFull);
        tiltPivot.add(mesh);
        azPivot.add(tiltPivot);
        targetGroup.add(azPivot);

        const openStart = (1.0 - tier.t) * 0.34;
        const openEnd = 0.66 + (1.0 - tier.t) * 0.34;
        tracker.petalEntries.push({
          mesh,
          tiltPivot,
          budTilt: tier.budT,
          fullTilt: tier.fullT,
          budPosZ: -tier.rBud,
          fullPosZ: -tier.rFull,
          openStart,
          openEnd,
          t: tier.t,
          phase: rng() * Math.PI * 2
        });
        lotusCount++;
      }
    }
    phraseSum = Math.round(avgPhrases * lotusCount);
  } else if (speciesKey === "sunflower") {
    neckDepth = addBotanicalUnderside(
      targetGroup,
      {
        topRadius: 0.94,
        neckRadius: 0.135,
        height: 0.58,
        profileType: "disc",
        topY: -0.1,
        sepalRings: [
          { count: 14, width: 0.44, length: 0.88, hugOut: 0.16, tipReflex: 0.34, yAttach: -0.14, rAttach: 0.88, budTilt: -1.18, tilt: -1.82, angleOffset: 0.15 },
          { count: 12, width: 0.42, length: 0.78, hugOut: 0.14, tipReflex: 0.48, yAttach: -0.22, rAttach: 0.74, budTilt: -1.42, tilt: -2.06, angleOffset: 0.42 }
        ]
      },
      shared,
      tracker
    );
    neckRadius = 0.14;

    const discSet = createSunflowerDiscTexture(showWords);
    tracker.textures.push(discSet.map, discSet.bumpMap);

    const discGeo = new THREE.SphereGeometry(1.06, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.45);
    const posAttr = discGeo.attributes.position;
    const uvAttr = discGeo.attributes.uv;
    for (let vi = 0; vi < posAttr.count; vi++) {
      uvAttr.setXY(vi, 0.5 + posAttr.getX(vi) / 2.12, 0.5 + posAttr.getZ(vi) / 2.12);
    }
    uvAttr.needsUpdate = true;

    const discMat = new THREE.MeshStandardMaterial({
      map: discSet.map,
      bumpMap: discSet.bumpMap,
      bumpScale: 0.035,
      roughness: 0.72,
      metalness: 0.06
    });
    if (waveUniforms) {
      attachBotanicalWaveShader(discMat, waveUniforms);
    }
    tracker.geometries.push(discGeo);
    tracker.materials.push(discMat);

    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.scale.set(1.02, 0.28, 1.02);
    discMesh.position.set(0, -0.02, 0);
    targetGroup.add(discMesh);

    // Dense Vogel Fibonacci spiral of micro seed-florets cradling the sunlit perimeter of the disc
    const seedBudGeo = new THREE.ConeGeometry(0.022, 0.085, 6);
    const pollenCapGeo = new THREE.SphereGeometry(0.021, 6, 5);
    const innerBudMat = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      emissive: 0x451a03,
      emissiveIntensity: 0.22,
      roughness: 0.72
    });
    const outerPollenMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x854d0e,
      emissiveIntensity: 0.3,
      roughness: 0.5
    });
    tracker.geometries.push(seedBudGeo, pollenCapGeo);
    tracker.materials.push(innerBudMat, outerPollenMat);

    const floretCount = Math.round(140 * petalScaleFactor);
    for (let f = 0; f < floretCount; f++) {
      const frac = f / Math.max(1, floretCount - 1);
      const r = 0.56 + 0.43 * Math.sqrt(frac);
      const a = f * GOLDEN_ANGLE;
      const yBase = 0.28 * Math.sqrt(Math.max(0.02, 1.0 - (r / 1.08) * (r / 1.08)));

      const fg = new THREE.Group();
      fg.rotation.y = a;
      const isOuterPollen = frac > 0.42;

      const bud = new THREE.Mesh(seedBudGeo, isOuterPollen ? outerPollenMat : innerBudMat);
      bud.position.set(0, yBase + 0.02, -r);
      bud.rotation.x = -(0.22 + frac * 0.42);

      fg.add(bud);
      if (isOuterPollen) {
        const cap = new THREE.Mesh(pollenCapGeo, outerPollenMat);
        cap.position.set(0, yBase + 0.055, -(r + 0.015));
        fg.add(cap);
      }
      targetGroup.add(fg);
    }

    // 3 lush, smooth staggered Helianthus ray-petal whorls (72 silky ray blades on solo)
    const sunRings = [
      { count: Math.max(14, Math.round(22 * petalScaleFactor)), rFull: 0.94, rBud: 0.88, y: 0.08, w: 0.34, l: 1.38, arch: 0.14, budT: -0.22, fullT: -1.24, t: 0.3, aOff: 0.0 },
      { count: Math.max(16, Math.round(24 * petalScaleFactor)), rFull: 0.99, rBud: 0.94, y: 0.04, w: 0.4, l: 1.58, arch: 0.22, budT: -0.34, fullT: -1.44, t: 0.65, aOff: 0.14 },
      { count: Math.max(16, Math.round(26 * petalScaleFactor)), rFull: 1.05, rBud: 0.99, y: -0.01, w: 0.42, l: 1.72, arch: 0.32, budT: -0.48, fullT: -1.6, t: 1.0, aOff: 0.27 }
    ];
    let sunCount = 0;
    for (const ring of sunRings) {
      for (let i = 0; i < ring.count; i++) {
        const angle = (i / ring.count) * Math.PI * 2 + ring.aOff + (rng() - 0.5) * 0.035;
        const geom = createSunflowerPetalGeometry({
          width: ring.w + (rng() - 0.5) * 0.04,
          length: ring.l + (rng() - 0.5) * 0.07,
          archOut: ring.arch,
          twist: (rng() - 0.5) * 0.18,
          seed: rng() * Math.PI * 2
        });
        const mesh = new THREE.Mesh(geom, mats[sunCount % mats.length]);
        const azPivot = new THREE.Group();
        azPivot.rotation.y = angle;
        const tiltPivot = new THREE.Group();
        tiltPivot.position.set(0, ring.y, -ring.rFull);
        tiltPivot.add(mesh);
        azPivot.add(tiltPivot);
        targetGroup.add(azPivot);

        const openStart = (1.0 - ring.t) * 0.28;
        const openEnd = 0.72 + (1.0 - ring.t) * 0.28;
        tracker.petalEntries.push({
          mesh,
          tiltPivot,
          budTilt: ring.budT,
          fullTilt: ring.fullT,
          budPosZ: -ring.rBud,
          fullPosZ: -ring.rFull,
          openStart,
          openEnd,
          t: ring.t,
          phase: rng() * Math.PI * 2
        });
        sunCount++;
      }
    }
    phraseSum = Math.round(avgPhrases * sunCount + discSet.phraseCount);
  } else if (speciesKey === "lily") {
    neckDepth = addBotanicalUnderside(
      targetGroup,
      { topRadius: 0.22, neckRadius: 0.095, height: 0.68, profileType: "trumpet", topY: -0.1, sepalRings: [] },
      shared,
      tracker
    );
    neckRadius = 0.095;
    const baseGeo = new THREE.CylinderGeometry(0.18, 0.11, 0.22, 16);
    const filMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
    const anthMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.55, metalness: 0.08 });
    const pistilMat = new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.5 });
    const pGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.0, 0),
        new THREE.Vector3(0.05, 0.85, 0.04),
        new THREE.Vector3(0.12, 1.65, 0.1)
      ]),
      16,
      0.036,
      10,
      false
    );
    const stigmaGeo = new THREE.SphereGeometry(0.085, 10, 10);
    const anthGeo = new THREE.SphereGeometry(0.065, 10, 10);
    tracker.geometries.push(baseGeo, pGeo, stigmaGeo, anthGeo);
    tracker.materials.push(filMat, anthMat, pistilMat);

    const baseTube = new THREE.Mesh(baseGeo, shared.greenMat);
    baseTube.position.set(0, -0.18, 0);
    const pistil = new THREE.Mesh(pGeo, pistilMat);
    const stigma = new THREE.Mesh(stigmaGeo, pistilMat);
    stigma.position.set(0.12, 1.68, 0.1);
    stigma.scale.set(1.2, 0.85, 1.2);
    targetGroup.add(baseTube, pistil, stigma);

    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2 + 0.25;
      const stGroup = new THREE.Group();
      stGroup.rotation.y = a;
      const sGeo = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.02, -0.06),
          new THREE.Vector3(0, 0.65, -0.26),
          new THREE.Vector3(0, 1.32, -0.58)
        ]),
        14,
        0.022,
        8,
        false
      );
      tracker.geometries.push(sGeo);
      const fil = new THREE.Mesh(sGeo, filMat);
      const anth = new THREE.Mesh(anthGeo, anthMat);
      anth.position.set(0, 1.36, -0.61);
      anth.scale.set(2.5, 0.72, 0.78);
      anth.rotation.z = 0.22;
      stGroup.add(fil, anth);
      targetGroup.add(stGroup);
    }

    const PETAL_COUNT = 6;
    for (let i = 0; i < PETAL_COUNT; i++) {
      const isOuter = i >= 3;
      const idx = i % 3;
      const angle = (idx / 3) * Math.PI * 2 + (isOuter ? Math.PI / 3 : 0);
      const geom = createLilyPetalGeometry({
        width: isOuter ? 1.18 : 1.38,
        length: isOuter ? 2.55 : 2.65,
        recurve: isOuter ? 0.92 : 0.82,
        ruffleAmp: 0.085,
        seed: i * 1.7
      });
      const mesh = new THREE.Mesh(geom, mats[i % mats.length]);
      const azPivot = new THREE.Group();
      azPivot.rotation.y = angle;
      const tiltPivot = new THREE.Group();
      tiltPivot.position.set(0, isOuter ? -0.06 : 0.0, -(isOuter ? 0.14 : 0.09));
      tiltPivot.add(mesh);
      azPivot.add(tiltPivot);
      targetGroup.add(azPivot);

      const rFull = isOuter ? 0.16 : 0.1;
      const rBud = isOuter ? 0.13 : 0.07;
      tracker.petalEntries.push({
        mesh,
        tiltPivot,
        budTilt: -(0.14 + (isOuter ? 0.08 : 0)),
        fullTilt: -(0.86 + (isOuter ? 0.18 : 0)),
        budPosZ: -rBud,
        fullPosZ: -rFull,
        openStart: isOuter ? 0.0 : 0.18,
        openEnd: isOuter ? 0.8 : 1.0,
        t: isOuter ? 0.95 : 0.55,
        phase: i * 1.1
      });
    }
    phraseSum = Math.round(avgPhrases * PETAL_COUNT);
  } else if (speciesKey === "sakura") {
    neckDepth = addBotanicalUnderside(
      targetGroup,
      {
        topRadius: 0.24,
        neckRadius: 0.072,
        height: 0.48,
        profileType: "urn",
        topY: -0.08,
        recMat: shared.sakuraCalyxMat,
        sepalRings: [
          {
            count: 5,
            width: 0.26,
            length: 0.72,
            hugOut: 0.12,
            tipReflex: 0.36,
            yAttach: -0.1,
            rAttach: 0.22,
            budTilt: -0.82,
            tilt: -1.68,
            angleOffset: 0.54
          }
        ]
      },
      shared,
      tracker
    );
    neckRadius = 0.075;

    const heartGeo = new THREE.SphereGeometry(0.24, 16, 12);
    const heartMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.55 });
    const filGeo = new THREE.CylinderGeometry(0.009, 0.012, 0.72, 6);
    const filMat = new THREE.MeshStandardMaterial({ color: 0xffd1e6, roughness: 0.4 });
    const anthGeo = new THREE.SphereGeometry(0.03, 8, 8);
    const anthMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x854d0e,
      emissiveIntensity: 0.35,
      roughness: 0.4
    });
    tracker.geometries.push(heartGeo, filGeo, anthGeo);
    tracker.materials.push(heartMat, filMat, anthMat);

    const heart = new THREE.Mesh(heartGeo, heartMat);
    heart.scale.set(1, 0.45, 1);
    heart.position.set(0, 0.04, 0);
    targetGroup.add(heart);

    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2 + (k % 2) * 0.08;
      const tilt = 0.25 + (k % 3) * 0.24;
      const len = 0.64 + (k % 3) * 0.12;
      const stGroup = new THREE.Group();
      stGroup.rotation.y = a;
      const fil = new THREE.Mesh(filGeo, filMat);
      fil.scale.y = len / 0.72;
      fil.position.set(0, Math.cos(tilt) * (len * 0.5), -Math.sin(tilt) * (len * 0.5));
      fil.rotation.x = -tilt;
      const anth = new THREE.Mesh(anthGeo, anthMat);
      anth.position.set(0, Math.cos(tilt) * len, -Math.sin(tilt) * len);
      stGroup.add(fil, anth);
      targetGroup.add(stGroup);
    }

    const sakuraLayers = [
      { count: 5, w: 1.78, l: 2.04, cup: 0.22, rFull: 0.16, rBud: 0.12, y: 0.0, budT: -0.28, fullT: -1.26, aOff: 0.18, oStart: 0.0, oEnd: 0.8, t: 0.95 },
      { count: 5, w: 1.38, l: 1.62, cup: 0.28, rFull: 0.11, rBud: 0.08, y: 0.05, budT: -0.16, fullT: -0.96, aOff: 0.18 + Math.PI / 5, oStart: 0.2, oEnd: 1.0, t: 0.55 }
    ];
    let sakuraCount = 0;
    for (const layer of sakuraLayers) {
      for (let i = 0; i < layer.count; i++) {
        const angle = (i / layer.count) * Math.PI * 2 + layer.aOff;
        const geom = createSakuraPetalGeometry({
          width: layer.w,
          length: layer.l,
          cupDepth: layer.cup,
          seed: sakuraCount * 1.4
        });
        const mesh = new THREE.Mesh(geom, mats[sakuraCount % mats.length]);
        const azPivot = new THREE.Group();
        azPivot.rotation.y = angle;
        const tiltPivot = new THREE.Group();
        tiltPivot.position.set(0, layer.y, -layer.rFull);
        tiltPivot.add(mesh);
        azPivot.add(tiltPivot);
        targetGroup.add(azPivot);

        tracker.petalEntries.push({
          mesh,
          tiltPivot,
          budTilt: layer.budT,
          fullTilt: layer.fullT,
          budPosZ: -layer.rBud,
          fullPosZ: -layer.rFull,
          openStart: layer.oStart,
          openEnd: layer.oEnd,
          t: layer.t,
          phase: sakuraCount * 1.25
        });
        sakuraCount++;
      }
    }
    phraseSum = Math.round(avgPhrases * sakuraCount);
  }

  return { phraseSum, neckDepth, neckRadius };
}

export function buildBouquet(
  bloomHead: THREE.Group,
  overridePaletteKey: PaletteKey | null,
  maxAnisotropy: number,
  shared: FlowerSharedAssets,
  tracker: FlowerResourceTracker,
  gift: GiftPayload | null,
  showWords = true,
  waveUniforms?: BotanicalWaveUniforms
): number {
  const rng = mulberry32(20261225);
  let phraseTotal = 0;

  // Airy 7-bloom luxury florist dome matching the original reference arrangement
  const arrangement: ReadonlyArray<{
    species: Exclude<SpeciesKey, "bouquet">;
    palette: PaletteKey;
    pos: readonly [number, number, number];
    scale: number;
  }> = [
    { species: "rose", palette: "rose", pos: [0.0, 2.02, 0.16], scale: 0.52 },
    { species: "sakura", palette: "blush", pos: [-1.32, 1.06, 1.24], scale: 0.45 },
    { species: "sunflower", palette: "gold", pos: [1.32, 1.06, 1.24], scale: 0.45 },
    { species: "lily", palette: "crimson", pos: [1.92, 1.32, -0.18], scale: 0.46 },
    { species: "sakura", palette: "blush", pos: [1.02, 1.56, -1.46], scale: 0.45 },
    { species: "rose", palette: "crimson", pos: [-1.02, 1.56, -1.46], scale: 0.46 },
    { species: "lotus", palette: "violet", pos: [-1.92, 1.32, -0.18], scale: 0.46 }
  ];

  const domeOrigin = new THREE.Vector3(0, -0.35, -0.18);
  const gatherPoint = new THREE.Vector3(0, -1.26, 0);
  const upAxis = new THREE.Vector3(0, 1, 0);

  arrangement.forEach((slot, idx) => {
    const palKey = overridePaletteKey || slot.palette;
    const headGroup = new THREE.Group();
    headGroup.position.set(slot.pos[0], slot.pos[1], slot.pos[2]);

    const outDir = headGroup.position.clone().sub(domeOrigin).normalize();
    if (idx === 0) {
      outDir.set(0, 0.92, 0.39).normalize();
    }
    headGroup.quaternion.setFromUnitVectors(upAxis, outDir);
    headGroup.scale.setScalar(slot.scale);
    bloomHead.add(headGroup);

    const res = mountSingleSpecies(
      headGroup,
      slot.species,
      palKey,
      2,
      0.62,
      rng,
      shared,
      tracker,
      showWords,
      waveUniforms
    );
    phraseTotal += res.phraseSum;

    headGroup.updateMatrix();
    const neckLocal = new THREE.Vector3(0, -res.neckDepth, 0);
    const neckInBouquet = neckLocal.clone().applyMatrix4(headGroup.matrix);
    const downDir = new THREE.Vector3(0, -1, 0).applyQuaternion(headGroup.quaternion).normalize();

    const start = neckInBouquet.clone().addScaledVector(downDir, -0.05);
    const outNeck = neckInBouquet.clone().addScaledVector(downDir, 0.36);
    const mid = new THREE.Vector3(slot.pos[0] * 0.18, -0.6, slot.pos[2] * 0.18);
    const spreadAngle = (idx / arrangement.length) * Math.PI * 2;
    const bottom = new THREE.Vector3(
      Math.cos(spreadAngle) * 0.21,
      -2.76 - (idx % 3) * 0.08,
      Math.sin(spreadAngle) * 0.19
    );
    const curve = new THREE.CatmullRomCurve3([start, outNeck, mid, gatherPoint, bottom]);
    const sGeo = new THREE.TubeGeometry(curve, 24, Math.max(0.048, res.neckRadius * slot.scale), 10, false);
    tracker.geometries.push(sGeo);
    bloomHead.add(new THREE.Mesh(sGeo, shared.greenMat));
  });

  // Multi-sheet layered luxury atelier florist paper wrap (textured matte dark charcoal-linen + gold-foil trim)
  const paperTex = createFloristPaperTexture(maxAnisotropy);
  tracker.textures.push(paperTex);
  const paperMat = new THREE.MeshStandardMaterial({
    map: paperTex,
    roughness: 0.86,
    metalness: 0.08,
    side: THREE.DoubleSide
  });
  tracker.materials.push(paperMat);

  // 8 bilaterally symmetric upper wrap sheets with smooth height/flare progression (balanced left & right)
  const sheetCount = 8;
  for (let s = 0; s < sheetCount; s++) {
    const angle = (s / sheetCount) * Math.PI * 2;
    // Continuous smooth transition: 0 at front bow (+Z), 1 at tall back crown (-Z)
    const backBlend = 0.5 * (1.0 - Math.cos(angle));
    const sheetH = 1.64 + backBlend * 0.94;
    const sheetW = 1.78 + backBlend * 0.42;
    const flare = 1.18 + backBlend * 0.24;
    const cupCurl = 0.26 + backBlend * 0.08;
    const sheetGeo = createFoldedPaperSheetGeo(sheetW, 0.52, sheetH, flare, cupCurl, 1);
    tracker.geometries.push(sheetGeo);

    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const sheetMesh = new THREE.Mesh(sheetGeo, paperMat);
    const radialOffset = 0.28 + (s % 2) * 0.025;
    sheetMesh.position.set(0, -1.3, radialOffset);
    pivot.add(sheetMesh);
    bloomHead.add(pivot);
  }

  // 8 matching symmetric lower handle skirt folds cleanly below the ribbon
  for (let k = 0; k < sheetCount; k++) {
    const a = (k / sheetCount) * Math.PI * 2;
    const skirtGeo = createFoldedPaperSheetGeo(0.74, 0.44, 0.84, 0.22, 0.08, -1);
    tracker.geometries.push(skirtGeo);

    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    const skirtMesh = new THREE.Mesh(skirtGeo, paperMat);
    skirtMesh.position.set(0, -1.26, 0.285 + (k % 2) * 0.018);
    pivot.add(skirtMesh);
    bloomHead.add(pivot);
  }

  const pockets: ReadonlyArray<readonly [number, number, number]> = [
    [0.0, 1.02, 1.1],
    [1.24, 1.18, 0.52],
    [1.18, 1.4, -0.76],
    [0.0, 1.54, -1.14],
    [-1.18, 1.4, -0.76],
    [-1.24, 1.18, 0.52]
  ];

  const eucLeafGeo = new THREE.SphereGeometry(0.16, 10, 8);
  eucLeafGeo.scale(1.18, 0.16, 1.32);
  tracker.geometries.push(eucLeafGeo);

  const eucMat = new THREE.MeshStandardMaterial({
    color: 0x3b624c,
    roughness: 0.72,
    metalness: 0.04,
    side: THREE.DoubleSide
  });
  const gypsoMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf2,
    emissive: 0x3a2f2a,
    emissiveIntensity: 0.25,
    roughness: 0.45,
    metalness: 0.02
  });
  const gypsoCenterMat = new THREE.MeshStandardMaterial({
    color: 0xf4d58d,
    roughness: 0.5,
    metalness: 0.05
  });
  tracker.materials.push(eucMat, gypsoMat, gypsoCenterMat);

  const gypsoFloretGeo = new THREE.IcosahedronGeometry(0.052, 1);
  const gypsoCoreGeo = new THREE.SphereGeometry(0.022, 6, 6);
  tracker.geometries.push(gypsoFloretGeo, gypsoCoreGeo);

  pockets.forEach((pk, pIdx) => {
    const pocketPos = new THREE.Vector3(pk[0], pk[1], pk[2]);
    const outDir = pocketPos.clone().sub(domeOrigin).normalize();

    const sprigStart = pocketPos.clone().addScaledVector(outDir, -0.18);
    const sprigMid = new THREE.Vector3(pk[0] * 0.28, -0.45, pk[2] * 0.28);
    const sprigCurve = new THREE.CatmullRomCurve3([sprigStart, sprigMid, gatherPoint]);
    const sprigGeo = new THREE.TubeGeometry(sprigCurve, 12, 0.018, 6, false);
    tracker.geometries.push(sprigGeo);
    bloomHead.add(new THREE.Mesh(sprigGeo, shared.greenMat));

    const pocketGroup = new THREE.Group();
    pocketGroup.position.copy(pocketPos);
    pocketGroup.quaternion.setFromUnitVectors(upAxis, outDir);
    bloomHead.add(pocketGroup);

    for (let el = 0; el < 5; el++) {
      const ea = (el / 5) * Math.PI * 2 + pIdx * 0.55;
      const eLeaf = new THREE.Mesh(eucLeafGeo, eucMat);
      const er = 0.16 + (el % 2) * 0.1;
      eLeaf.position.set(Math.cos(ea) * er, -0.14 + (el % 2) * 0.05, Math.sin(ea) * er);
      eLeaf.rotation.set(0.28 * Math.sin(ea), ea, -0.28 * Math.cos(ea));
      eLeaf.scale.setScalar(0.85 + (el % 3) * 0.14);
      pocketGroup.add(eLeaf);
    }

    for (let g = 0; g < 9; g++) {
      const ga = (g / 9) * Math.PI * 2 + pIdx * 0.7;
      const gr = g === 0 ? 0.03 : 0.14 + (g % 3) * 0.095;
      const gy = 0.06 + (g % 3) * 0.075;
      const gx = Math.cos(ga) * gr;
      const gz = Math.sin(ga) * gr;

      const twigCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.18, 0),
        new THREE.Vector3(gx * 0.55, gy * 0.35 - 0.06, gz * 0.55),
        new THREE.Vector3(gx, gy, gz)
      ]);
      const twigGeo = new THREE.TubeGeometry(twigCurve, 6, 0.008, 4, false);
      tracker.geometries.push(twigGeo);
      pocketGroup.add(new THREE.Mesh(twigGeo, shared.greenMat));

      const floret = new THREE.Mesh(gypsoFloretGeo, gypsoMat);
      floret.position.set(gx, gy, gz);
      const fs = 0.82 + ((g + pIdx) % 3) * 0.18;
      floret.scale.set(fs, fs * 0.78, fs);
      pocketGroup.add(floret);

      const fCore = new THREE.Mesh(gypsoCoreGeo, gypsoCenterMat);
      fCore.position.set(gx, gy + 0.025 * fs, gz);
      pocketGroup.add(fCore);
    }
  });

  // Crisp florist foliage collar nestled gently inside the paper rim so leaves never poke out of the sheets
  const collarGeos = [shared.roseLeafletGeo, shared.sakuraLeafGeo];
  for (let lf = 0; lf < 10; lf++) {
    const a = (lf / 10) * Math.PI * 2 + 0.22;
    const leafPivot = new THREE.Group();
    leafPivot.rotation.y = a;
    const geo = collarGeos[lf % collarGeos.length];
    const leaf = new THREE.Mesh(geo, shared.greenFoliageMat);
    const sc = lf % 2 === 0 ? 0.92 : 0.78;
    leaf.scale.setScalar(sc);
    leaf.position.set(0, 0.44, -0.96);
    leaf.rotation.x = -0.58 - (lf % 2) * 0.08;
    leafPivot.add(leaf);
    bloomHead.add(leafPivot);
  }

  // Sculpted wide flat-strip champagne-gold satin silk ribbon band + butterfly bow & flowing tails
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xe6c37a,
    roughness: 0.28,
    metalness: 0.36,
    side: THREE.DoubleSide
  });
  tracker.materials.push(ribbonMat);

  const wrapGeo = new THREE.CylinderGeometry(0.37, 0.35, 0.36, 36, 1, true);
  tracker.geometries.push(wrapGeo);
  const wrapMesh = new THREE.Mesh(wrapGeo, ribbonMat);
  wrapMesh.position.set(0, -1.28, 0);
  bloomHead.add(wrapMesh);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, -1.28, 0.38);
  bloomHead.add(bowGroup);

  const knotGeo = new THREE.SphereGeometry(0.14, 18, 14);
  tracker.geometries.push(knotGeo);
  const knotMesh = new THREE.Mesh(knotGeo, ribbonMat);
  knotMesh.scale.set(1.22, 0.98, 0.62);
  bowGroup.add(knotMesh);

  [-1, 1].forEach((dir) => {
    const loopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0.02),
      new THREE.Vector3(dir * 0.3, 0.24, 0.14),
      new THREE.Vector3(dir * 0.62, 0.08, 0.1),
      new THREE.Vector3(dir * 0.54, -0.16, 0.08),
      new THREE.Vector3(dir * 0.22, -0.14, 0.06),
      new THREE.Vector3(0, -0.02, 0.01)
    ]);
    const loopGeo = createFlatRibbonGeometry(loopCurve, 0.135, 32, false);
    tracker.geometries.push(loopGeo);
    bowGroup.add(new THREE.Mesh(loopGeo, ribbonMat));

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.04, -0.06, 0.02),
      new THREE.Vector3(dir * 0.22, -0.52, 0.1),
      new THREE.Vector3(dir * 0.34, -1.02, 0.06),
      new THREE.Vector3(dir * 0.42, -1.48, 0.0)
    ]);
    const tailGeo = createFlatRibbonGeometry(tailCurve, 0.115, 24, true);
    tracker.geometries.push(tailGeo);
    bowGroup.add(new THREE.Mesh(tailGeo, ribbonMat));
  });

  // Keepsake Florist Dedication Card attached beside the satin knot when personalized
  if (gift?.to) {
    const tagTex = createGiftTagTexture(gift);
    tracker.textures.push(tagTex);
    const tagMat = new THREE.MeshStandardMaterial({
      map: tagTex,
      roughness: 0.55,
      metalness: 0.06,
      side: THREE.DoubleSide
    });
    const tagGeo = new THREE.PlaneGeometry(0.95, 0.6);
    tracker.materials.push(tagMat);
    tracker.geometries.push(tagGeo);
    const tagMesh = new THREE.Mesh(tagGeo, tagMat);
    tagMesh.position.set(0.56, -0.52, 0.32);
    tagMesh.rotation.set(-0.18, 0.22, -0.24);
    bowGroup.add(tagMesh);
  }

  return phraseTotal;
}
