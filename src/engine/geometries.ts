import * as THREE from "three";
import { KernelKind, runKernelToRawBuffers } from "@/engine/wasmBridge";

function buildGeometryFromKernel(
  kind: KernelKind,
  segU: number,
  segV: number,
  params: readonly number[]
): THREE.BufferGeometry {
  const { positions, uvs, colors, indices } = runKernelToRawBuffers(kind, segU, segV, params);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export function createRoundedRosePetalGeometry(opts: {
  width: number;
  length: number;
  cupDepth: number;
  archOut: number;
  tipCurl: number;
  lipReflex?: number;
  spiralTwist?: number;
  ruffleAmp: number;
  ruffleFreq: number;
  notchDepth: number;
  seed: number;
  innerFactor: number;
}): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.RosePetal, 36, 32, [
    opts.width,
    opts.length,
    opts.cupDepth,
    opts.archOut,
    opts.tipCurl,
    opts.lipReflex ?? 0,
    opts.spiralTwist ?? 0,
    opts.ruffleAmp,
    opts.ruffleFreq,
    opts.notchDepth,
    opts.seed,
    opts.innerFactor
  ]);
}

export function createLotusPetalGeometry(opts: {
  width: number;
  length: number;
  cupDepth: number;
  archOut: number;
  innerFactor: number;
}): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.LotusPetal, 24, 26, [
    opts.width,
    opts.length,
    opts.cupDepth,
    opts.archOut,
    opts.innerFactor
  ]);
}

export function createSunflowerPetalGeometry(opts: {
  width: number;
  length: number;
  archOut: number;
  twist: number;
  seed: number;
}): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.SunflowerPetal, 22, 28, [
    opts.width,
    opts.length,
    opts.archOut,
    opts.twist,
    opts.seed
  ]);
}

export function createLilyPetalGeometry(opts: {
  width: number;
  length: number;
  recurve: number;
  ruffleAmp: number;
  seed: number;
}): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.LilyPetal, 22, 26, [
    opts.width,
    opts.length,
    opts.recurve,
    opts.ruffleAmp,
    opts.seed
  ]);
}

export function createSakuraPetalGeometry(opts: {
  width: number;
  length: number;
  cupDepth: number;
  seed: number;
}): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.SakuraPetal, 24, 22, [
    opts.width,
    opts.length,
    opts.cupDepth,
    opts.seed
  ]);
}

export function createBotanicalSepalGeometry(
  width: number,
  length: number,
  hugOut: number,
  tipReflex: number
): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.Sepal, 12, 18, [
    width,
    length,
    hugOut,
    tipReflex
  ]);
}

export function createLeafGeometry(width: number, length: number): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.Leaf, 14, 18, [width, length]);
}

export function createRoseLeafletGeometry(width: number, length: number): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.RoseLeaflet, 12, 16, [width, length]);
}

export function createLotusPadGeometry(radius: number): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.LotusPad, 36, 14, [radius]);
}

export function createSunflowerLeafGeometry(width: number, length: number): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.SunflowerLeaf, 16, 18, [width, length]);
}

export function createLilyLeafGeometry(width: number, length: number): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.LilyLeaf, 10, 18, [width, length]);
}

export function createSakuraLeafGeometry(width: number, length: number): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.SakuraLeaf, 12, 16, [width, length]);
}

export function createFoldedPaperSheetGeo(
  topWidth: number,
  bottomWidth: number,
  height: number,
  flareDepth: number,
  curlBack: number,
  dirY = 1
): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.PaperSheet, 14, 16, [
    topWidth,
    bottomWidth,
    height,
    flareDepth,
    curlBack,
    dirY
  ]);
}

export function createBouquetConeGeo(
  rWaist: number,
  rRim: number,
  hBase: number,
  backLift: number,
  pleatAmp: number,
  pleatFreq: number,
  dirY = 1
): THREE.BufferGeometry {
  return buildGeometryFromKernel(KernelKind.BouquetCone, 72, 24, [
    rWaist,
    rRim,
    hBase,
    backLift,
    pleatAmp,
    pleatFreq,
    dirY
  ]);
}

export function createReceptacleGeometry(
  topRadius: number,
  neckRadius: number,
  height: number,
  profileType: "urn" | "bowl" | "disc" | "trumpet",
  topY = -0.1
): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 18;
  pts.push(new THREE.Vector2(0.001, topY - 0.01));
  pts.push(new THREE.Vector2(topRadius * 0.65, topY));
  pts.push(new THREE.Vector2(topRadius, topY - 0.03));

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    let r: number;
    if (profileType === "urn") {
      const bulge = Math.sin(t * Math.PI) * (topRadius * 0.12) * (1 - t * 0.55);
      r = topRadius * Math.pow(1 - t, 0.74) + neckRadius * Math.pow(t, 0.74) + bulge;
    } else if (profileType === "disc") {
      r = topRadius * Math.pow(1 - t, 0.55) + neckRadius * Math.pow(t, 1.35);
    } else if (profileType === "trumpet") {
      r = topRadius * Math.pow(1 - t, 1.25) + neckRadius * (1 - Math.pow(1 - t, 1.25));
    } else {
      r = topRadius * Math.pow(Math.cos(t * Math.PI * 0.48), 0.78) + neckRadius * Math.pow(t, 1.1);
    }
    r = Math.max(neckRadius, r);
    const y = topY - 0.03 - t * height;
    pts.push(new THREE.Vector2(r, y));
  }
  pts.push(new THREE.Vector2(neckRadius * 0.96, topY - 0.03 - height - 0.12));

  const geom = new THREE.LatheGeometry(pts, 28);
  geom.computeVertexNormals();
  return geom;
}

export function createFlatRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  halfWidth: number,
  segments: number,
  taperEnd: boolean
): THREE.BufferGeometry {
  const pts = curve.getSpacedPoints(segments);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const upRef = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(segments, i + 1)];
    const tangent = next.clone().sub(prev).normalize();

    let side = new THREE.Vector3().crossVectors(tangent, upRef);
    if (side.lengthSq() < 0.001) {
      side = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(1, 0, 0));
    }
    side.normalize();

    const pinchStart = Math.min(1, 0.48 + t * 2.6);
    const pinchEnd = taperEnd
      ? 1.0 - 0.12 * Math.pow(t, 2)
      : Math.min(1, 0.48 + (1 - t) * 2.6);
    const w = halfWidth * Math.min(pinchStart, pinchEnd);

    const left = p.clone().addScaledVector(side, -w);
    const right = p.clone().addScaledVector(side, w);
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    uvs.push(0, t, 1, t);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
