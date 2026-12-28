import * as THREE from "three";
import {
  createBotanicalSepalGeometry,
  createReceptacleGeometry
} from "@/engine/geometries";
import type { SpeciesKey } from "@/types/garden";

export const GOLDEN_ANGLE = 2.399963229728653;

export interface PetalAnimEntry {
  mesh: THREE.Mesh | null;
  tiltPivot: THREE.Group;
  budTilt: number;
  fullTilt: number;
  budPosZ?: number;
  fullPosZ?: number;
  openStart: number;
  openEnd: number;
  t: number;
  phase: number;
}

export interface FlowerSharedAssets {
  readonly greenMat: THREE.MeshStandardMaterial;
  readonly greenFoliageMat: THREE.MeshStandardMaterial;
  readonly barkMat: THREE.MeshStandardMaterial;
  readonly sakuraCalyxMat: THREE.MeshStandardMaterial;
  readonly thornMat: THREE.MeshStandardMaterial;
  readonly roseLeafletGeo: THREE.BufferGeometry;
  readonly lotusPadGeo: THREE.BufferGeometry;
  readonly sunflowerLeafGeo: THREE.BufferGeometry;
  readonly lilyLeafGeo: THREE.BufferGeometry;
  readonly sakuraLeafGeo: THREE.BufferGeometry;
}

export class FlowerResourceTracker {
  readonly geometries: THREE.BufferGeometry[] = [];
  readonly materials: THREE.Material[] = [];
  readonly textures: THREE.Texture[] = [];
  petalMaterials: THREE.MeshStandardMaterial[] = [];
  petalEntries: PetalAnimEntry[] = [];

  disposeFlower(): void {
    for (const p of this.petalEntries) {
      if (p.mesh && p.mesh.geometry) {
        p.mesh.geometry.dispose();
      }
    }
    this.petalEntries = [];

    for (const m of this.petalMaterials) {
      if (m.map && !m.map.userData?.cachedTex) m.map.dispose();
      if (m.bumpMap && !m.bumpMap.userData?.cachedTex) m.bumpMap.dispose();
      m.dispose();
    }
    this.petalMaterials = [];

    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;

    for (const m of this.materials) m.dispose();
    this.materials.length = 0;

    for (const t of this.textures) {
      if (!t.userData?.cachedTex) t.dispose();
    }
    this.textures.length = 0;
  }
}

export interface SepalRingConfig {
  readonly count: number;
  readonly width: number;
  readonly length: number;
  readonly hugOut: number;
  readonly tipReflex: number;
  readonly yAttach: number;
  readonly rAttach: number;
  readonly budTilt?: number;
  readonly tilt: number;
  readonly angleOffset?: number;
}

export interface UndersideConfig {
  readonly topRadius: number;
  readonly neckRadius: number;
  readonly height: number;
  readonly profileType: "urn" | "bowl" | "disc" | "trumpet";
  readonly topY?: number;
  readonly recMat?: THREE.Material;
  readonly sepalRings?: readonly SepalRingConfig[];
}

export function addBotanicalUnderside(
  targetGroup: THREE.Group,
  config: UndersideConfig,
  shared: FlowerSharedAssets,
  tracker: FlowerResourceTracker
): number {
  const {
    topRadius,
    neckRadius,
    height,
    profileType,
    topY = -0.1,
    sepalRings
  } = config;

  const recGeo = createReceptacleGeometry(topRadius, neckRadius, height, profileType, topY);
  tracker.geometries.push(recGeo);
  const recMesh = new THREE.Mesh(recGeo, config.recMat || shared.greenMat);
  targetGroup.add(recMesh);

  for (const ring of sepalRings || []) {
    const sGeo = createBotanicalSepalGeometry(
      ring.width,
      ring.length,
      ring.hugOut,
      ring.tipReflex
    );
    tracker.geometries.push(sGeo);
    for (let s = 0; s < ring.count; s++) {
      const azPivot = new THREE.Group();
      azPivot.rotation.y = (s / ring.count) * Math.PI * 2 + (ring.angleOffset || 0);
      const tiltPivot = new THREE.Group();
      tiltPivot.position.set(0, ring.yAttach, -ring.rAttach);
      const sepal = new THREE.Mesh(sGeo, shared.greenFoliageMat);
      tiltPivot.add(sepal);
      azPivot.add(tiltPivot);
      targetGroup.add(azPivot);

      const fullTilt = ring.tilt;
      const budTilt = ring.budTilt !== undefined ? ring.budTilt : ring.tilt + 0.55;
      tiltPivot.rotation.x = fullTilt;
      tracker.petalEntries.push({
        mesh: null,
        tiltPivot,
        budTilt,
        fullTilt,
        openStart: 0.0,
        openEnd: 0.62,
        t: 0.9,
        phase: s * 1.3
      });
    }
  }

  return Math.abs(topY - 0.03) + height;
}

export function buildSeamlessSoloStem(
  bloomHead: THREE.Group,
  soloStemGroup: THREE.Group,
  speciesKey: SpeciesKey,
  neckDepth: number,
  neckRadius: number,
  shared: FlowerSharedAssets,
  tracker: FlowerResourceTracker
): void {
  bloomHead.updateMatrix();
  const neckLocal = new THREE.Vector3(0, -neckDepth, 0);
  const neckInRoot = neckLocal.clone().applyMatrix4(bloomHead.matrix);
  const downLocal = new THREE.Vector3(0, -1, 0).applyEuler(bloomHead.rotation).normalize();
  const p0 = neckInRoot.clone().addScaledVector(downLocal, -0.08);

  const buildSmoothStemCurve = (
    len1: number,
    dx2: number,
    dy2: number,
    dz2: number,
    dx3: number,
    dy3: number,
    dz3: number,
    dx4: number,
    dy4: number,
    dz4: number
  ): THREE.CatmullRomCurve3 => {
    const p1 = neckInRoot.clone().addScaledVector(downLocal, len1);
    const p2 = new THREE.Vector3(p1.x + dx2, p1.y - dy2, p1.z + dz2);
    const p3 = new THREE.Vector3(p1.x + dx3, p1.y - dy3, p1.z + dz3);
    const p4 = new THREE.Vector3(p1.x + dx4, p1.y - dy4, p1.z + dz4);
    return new THREE.CatmullRomCurve3([p0, p1, p2, p3, p4], false, "centripetal", 0.5);
  };

  if (speciesKey === "rose") {
    const curve = buildSmoothStemCurve(0.46, 0.06, 0.92, -0.1, -0.04, 2.02, -0.12, 0.02, 3.18, -0.06);
    const stemGeo = new THREE.TubeGeometry(curve, 40, neckRadius, 16, false);
    tracker.geometries.push(stemGeo);
    soloStemGroup.add(new THREE.Mesh(stemGeo, shared.greenMat));

    const thornGeo = new THREE.ConeGeometry(0.04, 0.15, 8);
    tracker.geometries.push(thornGeo);
    [0.28, 0.48, 0.68, 0.85].forEach((tt, idx) => {
      const pt = curve.getPoint(tt);
      const thorn = new THREE.Mesh(thornGeo, shared.thornMat);
      const side = idx % 2 === 0 ? 1 : -1;
      thorn.position.set(pt.x + side * (neckRadius * 0.85), pt.y, pt.z + 0.02);
      thorn.rotation.set(0.18, 0, -side * 1.95);
      soloStemGroup.add(thorn);
    });

    [
      { t: 0.42, rotY: 0.65, scale: 0.9 },
      { t: 0.66, rotY: -2.42, scale: 0.82 }
    ].forEach((node) => {
      const pt = curve.getPoint(node.t);
      const comp = new THREE.Group();
      comp.position.copy(pt);
      comp.rotation.set(0.16, node.rotY, -0.86);
      comp.scale.setScalar(node.scale);

      const petGeo = new THREE.CylinderGeometry(0.018, 0.024, 0.88, 8);
      tracker.geometries.push(petGeo);
      const pet = new THREE.Mesh(petGeo, shared.greenMat);
      pet.position.set(0, 0.44, 0);
      comp.add(pet);

      const term = new THREE.Mesh(shared.roseLeafletGeo, shared.greenFoliageMat);
      term.position.set(0, 0.85, 0);
      comp.add(term);

      [-1, 1].forEach((s) => {
        const lat = new THREE.Mesh(shared.roseLeafletGeo, shared.greenFoliageMat);
        lat.scale.setScalar(0.76);
        lat.position.set(s * 0.04, 0.48, 0);
        lat.rotation.set(0.08, 0, -s * 1.12);
        comp.add(lat);
      });
      soloStemGroup.add(comp);
    });
  } else if (speciesKey === "lotus") {
    const curve = buildSmoothStemCurve(0.5, -0.1, 0.96, -0.08, -0.05, 2.1, -0.08, 0.04, 3.28, -0.02);
    const stemGeo = new THREE.TubeGeometry(curve, 40, neckRadius, 16, false);
    tracker.geometries.push(stemGeo);
    soloStemGroup.add(new THREE.Mesh(stemGeo, shared.greenMat));

    const padOrigin = curve.getPoint(0.8);
    const padCenter = new THREE.Vector3(1.56, padOrigin.y + 1.25, padOrigin.z - 0.16);
    const padStemCurve = new THREE.CatmullRomCurve3(
      [
        padOrigin,
        new THREE.Vector3(padOrigin.x + 0.62, padOrigin.y + 0.42, padOrigin.z - 0.06),
        new THREE.Vector3(padCenter.x - 0.18, padCenter.y - 0.42, padCenter.z + 0.02),
        padCenter
      ],
      false,
      "centripetal",
      0.5
    );
    const psGeo = new THREE.TubeGeometry(padStemCurve, 26, 0.066, 12, false);
    tracker.geometries.push(psGeo);
    soloStemGroup.add(new THREE.Mesh(psGeo, shared.greenMat));

    const padMesh = new THREE.Mesh(shared.lotusPadGeo, shared.greenFoliageMat);
    padMesh.position.copy(padCenter);
    padMesh.rotation.set(0.22, 0.4, -0.24);
    soloStemGroup.add(padMesh);

    const dewGeo = new THREE.SphereGeometry(0.095, 16, 14);
    const dewMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.05,
      metalness: 0.25,
      transparent: true,
      opacity: 0.82
    });
    tracker.geometries.push(dewGeo);
    tracker.materials.push(dewMat);
    const dew = new THREE.Mesh(dewGeo, dewMat);
    dew.position.set(padCenter.x - 0.02, padCenter.y + 0.08, padCenter.z + 0.02);
    dew.scale.set(1.15, 0.72, 1.15);
    soloStemGroup.add(dew);

    const pad2Origin = curve.getPoint(0.88);
    const pad2Center = new THREE.Vector3(-1.42, pad2Origin.y + 0.95, pad2Origin.z - 0.1);
    const pad2Curve = new THREE.CatmullRomCurve3(
      [
        pad2Origin,
        new THREE.Vector3(pad2Origin.x - 0.58, pad2Origin.y + 0.34, pad2Origin.z - 0.04),
        new THREE.Vector3(pad2Center.x + 0.16, pad2Center.y - 0.32, pad2Center.z + 0.02),
        pad2Center
      ],
      false,
      "centripetal",
      0.5
    );
    const ps2Geo = new THREE.TubeGeometry(pad2Curve, 22, 0.054, 10, false);
    tracker.geometries.push(ps2Geo);
    soloStemGroup.add(new THREE.Mesh(ps2Geo, shared.greenMat));

    const pad2Mesh = new THREE.Mesh(shared.lotusPadGeo, shared.greenFoliageMat);
    pad2Mesh.position.copy(pad2Center);
    pad2Mesh.scale.setScalar(0.72);
    pad2Mesh.rotation.set(0.18, -0.6, 0.26);
    soloStemGroup.add(pad2Mesh);
  } else if (speciesKey === "sunflower") {
    const curve = buildSmoothStemCurve(0.52, 0.03, 0.94, -0.14, 0.01, 2.12, -0.18, -0.02, 3.35, -0.12);
    const stemGeo = new THREE.TubeGeometry(curve, 40, neckRadius * 1.12, 18, false);
    tracker.geometries.push(stemGeo);
    soloStemGroup.add(new THREE.Mesh(stemGeo, shared.greenMat));

    [
      { t: 0.42, rotY: 0.45, rotZ: -0.96, scale: 0.94 },
      { t: 0.68, rotY: -2.65, rotZ: -0.9, scale: 0.86 }
    ].forEach((lf) => {
      const pt = curve.getPoint(lf.t);
      const group = new THREE.Group();
      group.position.copy(pt);
      group.rotation.set(0.16, lf.rotY, lf.rotZ);
      group.scale.setScalar(lf.scale);

      const petGeo = new THREE.CylinderGeometry(0.036, 0.048, 0.52, 8);
      tracker.geometries.push(petGeo);
      const pet = new THREE.Mesh(petGeo, shared.greenMat);
      pet.position.set(0, 0.24, 0);
      group.add(pet);

      const leaf = new THREE.Mesh(shared.sunflowerLeafGeo, shared.greenFoliageMat);
      leaf.position.set(0, 0.48, 0);
      group.add(leaf);
      soloStemGroup.add(group);
    });
  } else if (speciesKey === "lily") {
    const curve = buildSmoothStemCurve(0.54, 0.02, 0.9, -0.14, -0.02, 2.08, -0.16, 0.0, 3.28, -0.12);
    const stemGeo = new THREE.TubeGeometry(curve, 40, neckRadius, 16, false);
    tracker.geometries.push(stemGeo);
    soloStemGroup.add(new THREE.Mesh(stemGeo, shared.greenMat));

    for (let k = 0; k < 6; k++) {
      const tt = 0.36 + k * 0.102;
      const pt = curve.getPoint(tt);
      const leafGroup = new THREE.Group();
      leafGroup.position.copy(pt);
      leafGroup.rotation.set(0.12, k * GOLDEN_ANGLE, -0.72 - (k % 2) * 0.14);
      const leaf = new THREE.Mesh(shared.lilyLeafGeo, shared.greenFoliageMat);
      leaf.scale.setScalar(0.8 - k * 0.04);
      leafGroup.add(leaf);
      soloStemGroup.add(leafGroup);
    }
  } else if (speciesKey === "sakura") {
    const p1 = neckInRoot.clone().addScaledVector(downLocal, 0.46);
    const p2 = new THREE.Vector3(p1.x - 0.06, p1.y - 0.62, p1.z - 0.1);
    const branchNode = new THREE.Vector3(p1.x - 0.14, p1.y - 1.24, p1.z - 0.14);
    const pedCurve = new THREE.CatmullRomCurve3([p0, p1, p2, branchNode], false, "centripetal", 0.5);
    const pedGeo = new THREE.TubeGeometry(pedCurve, 24, 0.048, 10, false);
    tracker.geometries.push(pedGeo);
    soloStemGroup.add(new THREE.Mesh(pedGeo, shared.sakuraCalyxMat));

    const twigCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(branchNode.x - 2.3, branchNode.y - 0.92, branchNode.z - 0.18),
        new THREE.Vector3(branchNode.x - 1.12, branchNode.y - 0.36, branchNode.z - 0.06),
        branchNode,
        new THREE.Vector3(branchNode.x + 1.15, branchNode.y + 0.12, branchNode.z - 0.12),
        new THREE.Vector3(branchNode.x + 2.15, branchNode.y + 0.04, branchNode.z - 0.28)
      ],
      false,
      "centripetal",
      0.5
    );
    const twigGeo = new THREE.TubeGeometry(twigCurve, 36, 0.108, 12, false);
    tracker.geometries.push(twigGeo);
    soloStemGroup.add(new THREE.Mesh(twigGeo, shared.barkMat));

    const budBase = twigCurve.getPoint(0.78);
    const budPedCurve = new THREE.CatmullRomCurve3(
      [
        budBase,
        budBase.clone().add(new THREE.Vector3(0.24, 0.18, 0.08)),
        budBase.clone().add(new THREE.Vector3(0.46, 0.42, 0.16))
      ],
      false,
      "centripetal",
      0.5
    );
    const bpGeo = new THREE.TubeGeometry(budPedCurve, 12, 0.03, 8, false);
    const budGeo = new THREE.SphereGeometry(0.17, 12, 12);
    const budMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.45 });
    tracker.geometries.push(bpGeo, budGeo);
    tracker.materials.push(budMat);
    soloStemGroup.add(new THREE.Mesh(bpGeo, shared.sakuraCalyxMat));

    const budTip = budPedCurve.getPoint(1);
    const budMesh = new THREE.Mesh(budGeo, budMat);
    budMesh.position.copy(budTip);
    budMesh.scale.set(0.85, 1.35, 0.85);
    budMesh.rotation.set(0.32, 0, -0.52);
    soloStemGroup.add(budMesh);

    [
      { t: 0.32, rotY: 0.45, rotZ: -1.18, scale: 0.86 },
      { t: 0.46, rotY: -2.05, rotZ: -1.12, scale: 0.78 },
      { t: 0.86, rotY: 0.82, rotZ: -1.08, scale: 0.72 }
    ].forEach((lf) => {
      const pt = twigCurve.getPoint(lf.t);
      const group = new THREE.Group();
      group.position.copy(pt);
      group.rotation.set(0.18, lf.rotY, lf.rotZ);
      group.scale.setScalar(lf.scale);
      const leaf = new THREE.Mesh(shared.sakuraLeafGeo, shared.greenFoliageMat);
      group.add(leaf);
      soloStemGroup.add(group);
    });
  }
}
