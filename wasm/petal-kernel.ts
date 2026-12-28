// Hardened WebAssembly Botanical Surface Geometry Kernel (AssemblyScript)
// Compiled with: asc --optimizeLevel 3 --shrinkLevel 2 --noAssert --runtime stub
// Input parameter block: PARAMS (16 x f64)
// Output vertex buffer: VERTEX_BUF (interleaved [x, y, z, u, v, r, g, b] x f32)

const MAX_PARAM_FLOATS: i32 = 16;
const MAX_VERTICES: i32 = 2560;
const VERTEX_STRIDE: i32 = 8;

const PARAM_BUF = new StaticArray<f64>(MAX_PARAM_FLOATS);
const VERTEX_BUF = new StaticArray<f32>(MAX_VERTICES * VERTEX_STRIDE);

export function kp(): usize {
  return changetype<usize>(PARAM_BUF);
}

export function vp(): usize {
  return changetype<usize>(VERTEX_BUF);
}

@inline
function p(idx: i32): f64 {
  return unchecked(PARAM_BUF[idx]);
}

@inline
function writeVertex(
  vi: i32,
  x: f64,
  y: f64,
  z: f64,
  u: f64,
  v: f64,
  r: f64,
  g: f64,
  b: f64
): void {
  const base = vi * VERTEX_STRIDE;
  unchecked((VERTEX_BUF[base] = <f32>x));
  unchecked((VERTEX_BUF[base + 1] = <f32>y));
  unchecked((VERTEX_BUF[base + 2] = <f32>z));
  unchecked((VERTEX_BUF[base + 3] = <f32>u));
  unchecked((VERTEX_BUF[base + 4] = <f32>v));
  unchecked((VERTEX_BUF[base + 5] = <f32>r));
  unchecked((VERTEX_BUF[base + 6] = <f32>g));
  unchecked((VERTEX_BUF[base + 7] = <f32>b));
}

function buildRosePetal(): i32 {
  const segU: i32 = 36;
  const segV: i32 = 32;
  const width = p(0);
  const length = p(1);
  const cupDepth = p(2);
  const archOut = p(3);
  const tipCurl = p(4);
  const lipReflex = p(5);
  const spiralTwist = p(6);
  const ruffleAmp = p(7);
  const ruffleFreq = p(8);
  const notchDepth = p(9);
  const seed = p(10);
  const innerFactor = p(11);

  const baseHalfW = width * 0.12;
  let vi: i32 = 0;

  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const smoothV = v * v * (3.0 - 2.0 * v);
    const upperWeight = smoothV * smoothV;
    const bodyWidth =
      Math.pow(Math.max(0.0, Math.sin(v * Math.PI * 0.66)), 0.76) * (1.0 - 0.12 * v * v);
    const cupProfile = Math.sin(v * Math.PI * 0.9);
    const zArch = -archOut * Math.pow(v, 1.85);
    const tipZone = Math.max(0.0, (v - 0.56) / 0.44);
    const smoothTip = tipZone * tipZone * (3.0 - 2.0 * tipZone);
    const zTip = tipCurl * smoothTip;
    const lipZone = Math.max(0.0, (v - 0.74) / 0.26);
    const smoothLip = lipZone * lipZone * (3.0 - 2.0 * lipZone);
    const vSin = Math.sin(v * Math.PI);
    const vWave = Math.pow(v, 2.25);

    const baseShade = 0.24 + 0.76 * Math.pow(v, 0.48);
    const layerShade = 0.48 + 0.52 * Math.pow(innerFactor, 0.55);
    const rimLift = 1.0 + 0.16 * Math.pow(v, 2.8) + 0.08 * smoothLip;
    const lum = Math.min(1.18, baseShade * layerShade * rimLift);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;
      const phi = u * Math.PI * 0.5;

      const softHeart = -notchDepth * Math.exp(-u * u * 7.5) * upperWeight;
      const xEdge = width * 0.5 * Math.sin(phi);
      let x = u * baseHalfW * (1.0 - v) + xEdge * bodyWidth;

      const yCrown = 0.4 * v + 0.6 * Math.pow(v, 0.95) * Math.cos(phi * 0.86);
      let y = length * (yCrown + softHeart);

      // Gentle cylindrical spoon cupping biased outward (-0.30..+0.55) so edges hug center without piercing opposite petals
      const zCup = cupDepth * (u * u * 0.85 - 0.32) * cupProfile;
      const zLip = -lipReflex * smoothLip * (0.45 + 0.55 * Math.cos(phi * 0.84));
      y -= Math.abs(zLip) * 0.22;

      const ruffle =
        ruffleAmp * Math.sin(u * Math.PI * ruffleFreq + seed) * vWave * (1.0 - 0.2 * u * u);
      const vein = 0.0025 * Math.cos(u * Math.PI * 5.0) * vSin;
      let z = zCup + zArch + zTip + zLip + ruffle + vein;

      if (spiralTwist !== 0.0) {
        const ang = spiralTwist * Math.pow(v, 1.35);
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const rx = x * ca - z * sa;
        const rz = x * sa + z * ca;
        x = rx;
        z = rz;
      }

      writeVertex(vi++, x, y, z, uNorm, v, lum, lum * 0.95, lum * 0.99);
    }
  }
  return vi;
}

function buildLotusPetal(): i32 {
  const segU: i32 = 24;
  const segV: i32 = 26;
  const width = p(0);
  const length = p(1);
  const cupDepth = p(2);
  const archOut = p(3);
  const innerFactor = p(4);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const sinV = Math.sin(Math.pow(v, 0.9) * Math.PI);
    const envelope = Math.pow(Math.max(0.0, sinV), 0.72);
    const tipPinch = 1.0 - 0.28 * Math.pow(Math.max(0.0, (v - 0.82) / 0.18), 1.8);
    const halfW = width * 0.5 * (envelope * tipPinch + 0.09 * Math.pow(1.0 - v, 4.2));
    const vSin = Math.sin(v * Math.PI);
    const keelArch = -archOut * Math.sin(v * Math.PI * 0.82) + 0.19 * Math.pow(v, 2.8);
    const baseShade = 0.42 + 0.58 * Math.pow(v, 0.48);
    const layerShade = 0.66 + 0.34 * innerFactor;
    const tipGlow = 1.0 + 0.18 * Math.pow(v, 2.4);
    const lum = Math.min(1.24, baseShade * layerShade * tipGlow);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      const y = length * (v - 0.035 * (u * u) * vSin);
      const boatCup =
        cupDepth * (Math.pow(Math.abs(u), 1.75) - 0.58) * Math.sin(v * Math.PI * 0.94);
      const pleats =
        0.016 * Math.cos(u * Math.PI * 9.0) * vSin * (0.4 + 0.6 * (1.0 - u * u));

      writeVertex(vi++, x, y, boatCup + keelArch + pleats, uNorm, v, lum, lum * 0.96, lum * 0.99);
    }
  }
  return vi;
}

function buildSunflowerPetal(): i32 {
  const segU: i32 = 22;
  const segV: i32 = 28;
  const width = p(0);
  const length = p(1);
  const archOut = p(2);
  const twist = p(3);
  const seed = p(4);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    // Authentic Helianthus lanceolate ray floret: tapered collar -> graceful blade widest near 44% -> smooth soft-acute tip
    const body = Math.pow(Math.max(0.0, Math.sin(Math.pow(v, 0.72) * Math.PI)), 0.74);
    const collar = 0.22 * Math.pow(1.0 - v, 4.0);
    const smoothTip = 1.0 - 0.16 * Math.pow(Math.max(0.0, (v - 0.84) / 0.16), 2.0);
    const halfW = width * 0.5 * (body * smoothTip + collar);

    const vSin = Math.sin(v * Math.PI);
    const liftThenDroop = 0.06 * Math.sin(v * Math.PI * 0.55) - archOut * Math.pow(v, 2.15);
    const gentleSway = 0.018 * Math.sin(v * Math.PI * 1.4 + seed) * v;
    const ang = twist * Math.sin(v * Math.PI * 0.6);
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const lum = 0.44 + 0.66 * Math.pow(v, 0.46);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      // Soft rounded tip crown across width
      const y = length * (v - 0.028 * (u * u) * Math.pow(v, 2.5));
      // Characteristic twin shallow botanical pleats along real sunflower ray blades
      const twinPleats = 0.022 * Math.cos(u * Math.PI * 2.0) * vSin * (1.0 - 0.25 * u * u);
      const subtleCup = 0.02 * (u * u - 0.33) * vSin;
      const z = twinPleats + subtleCup + liftThenDroop + gentleSway;

      writeVertex(
        vi++,
        x * cosA - z * sinA,
        y,
        x * sinA + z * cosA,
        uNorm,
        v,
        lum,
        lum * 0.96,
        lum * 0.86
      );
    }
  }
  return vi;
}

function buildLilyPetal(): i32 {
  const segU: i32 = 22;
  const segV: i32 = 26;
  const width = p(0);
  const length = p(1);
  const recurve = p(2);
  const ruffleAmp = p(3);
  const seed = p(4);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const envelope = Math.pow(Math.max(0.0, Math.sin(Math.pow(v, 0.88) * Math.PI)), 0.76);
    const halfW = width * 0.5 * (envelope + 0.12 * Math.pow(1.0 - v, 3.5));
    const vSin9 = Math.sin(v * Math.PI * 0.9);
    const vSin75 = Math.sin(v * Math.PI * 0.75);
    const vSin = Math.sin(v * Math.PI);
    const zRecurve = -recurve * Math.pow(v, 2.35);
    const baseShade = 0.35 + 0.65 * Math.pow(v, 0.45);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      const y = length * v;
      const midrib = -0.14 * Math.exp(-u * u * 7.0) * vSin9;
      const cup = 0.12 * (u * u) * vSin75;
      const edgeRuffle =
        ruffleAmp * Math.sin(v * Math.PI * 6.0 + seed) * Math.pow(Math.abs(u), 2.0) * vSin;

      const marginGlow = 1.0 + 0.22 * Math.pow(Math.abs(u), 2.2);
      const lum = Math.min(1.22, baseShade * marginGlow);

      writeVertex(vi++, x, y, midrib + cup + zRecurve + edgeRuffle, uNorm, v, lum, lum * 0.96, lum * 0.99);
    }
  }
  return vi;
}

function buildSakuraPetal(): i32 {
  const segU: i32 = 24;
  const segV: i32 = 22;
  const width = p(0);
  const length = p(1);
  const cupDepth = p(2);
  const seed = p(3);

  const baseHalfW = width * 0.08;
  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const sideFlare = Math.pow(v, 0.72);
    const cupV = Math.sin(v * Math.PI * 0.92);
    const zArch = -0.14 * Math.pow(v, 1.8);
    const vPow2 = Math.pow(v, 2.0);
    const vPow26 = Math.pow(v, 2.6);
    const lum = Math.min(1.22, 0.36 + 0.78 * Math.pow(v, 0.42));

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;
      const phi = u * Math.PI * 0.5;

      const x = u * baseHalfW * (1.0 - v) + width * 0.5 * Math.sin(phi) * sideFlare;
      const cleft = 0.165 * Math.exp(-Math.abs(u) * 8.5) * vPow26;
      const yDome = 0.46 * v + 0.54 * Math.pow(v, 1.06) * Math.cos(phi);
      const y = length * (yDome - cleft);

      const zCup = cupDepth * (u * u - 0.5) * cupV;
      const wave = 0.018 * Math.sin(u * Math.PI * 2.0 + seed) * vPow2;

      writeVertex(vi++, x, y, zCup + zArch + wave, uNorm, v, lum, lum * 0.96, lum * 0.99);
    }
  }
  return vi;
}

function buildSepal(): i32 {
  const segU: i32 = 12;
  const segV: i32 = 18;
  const width = p(0);
  const length = p(1);
  const hugOut = p(2);
  const tipReflex = p(3);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const taper =
      Math.pow(1.0 - v, 0.78) * (0.38 + 0.62 * Math.sin(Math.pow(v, 0.42) * Math.PI));
    const halfW = width * 0.5 * Math.max(0.0, taper + 0.28 * Math.pow(1.0 - v, 3.2));
    const zCurve =
      -hugOut * Math.sin(v * Math.PI * 0.68) -
      tipReflex * Math.pow(Math.max(0.0, v - 0.35) / 0.65, 2.1);
    const vSin = Math.sin(v * Math.PI);
    const lum = 0.48 + 0.58 * Math.pow(v, 0.55);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      const y = length * (v - 0.08 * Math.pow(v, 2.8));
      const cup = 0.075 * (u * u - 0.4) * vSin;

      writeVertex(vi++, x, y, cup + zCurve, uNorm, v, lum * 0.88, lum, lum * 0.88);
    }
  }
  return vi;
}

function buildLeaf(): i32 {
  const segU: i32 = 14;
  const segV: i32 = 18;
  const width = p(0);
  const length = p(1);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const vSin = Math.sin(v * Math.PI);
    const env = Math.pow(Math.max(0.0, Math.sin(Math.pow(v, 0.82) * Math.PI)), 0.76);
    const serration = 1.0 + 0.045 * Math.sin(v * Math.PI * 10.0) * vSin;
    const halfW = width * 0.5 * env * serration;
    const droop = -0.24 * Math.pow(v, 1.9);
    const lum = 0.5 + 0.55 * Math.pow(v, 0.5);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      const y = length * v;
      const midFold = -0.055 * (1.0 - Math.abs(u)) * vSin;
      const vein = 0.01 * Math.sin((v * 8.0 - Math.abs(u) * 3.0) * Math.PI) * vSin;

      writeVertex(vi++, x, y, midFold + droop + vein, uNorm, v, lum * 0.85, lum, lum * 0.86);
    }
  }
  return vi;
}

function buildRoseLeaflet(): i32 {
  const segU: i32 = 12;
  const segV: i32 = 16;
  const width = p(0);
  const length = p(1);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const vSin = Math.sin(v * Math.PI);
    const env = Math.pow(Math.max(0.0, Math.sin(Math.pow(v, 0.86) * Math.PI)), 0.72);
    const teeth = 1.0 + 0.08 * Math.sin(v * Math.PI * 14.0) * vSin;
    const halfW = width * 0.5 * env * teeth;
    const arch = -0.16 * Math.pow(v, 2.0);
    const lum = 0.46 + 0.58 * Math.pow(v, 0.55);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      const y = length * v;
      const midV = -0.045 * (1.0 - Math.abs(u)) * vSin;

      writeVertex(vi++, x, y, midV + arch, uNorm, v, lum * 0.8, lum, lum * 0.82);
    }
  }
  return vi;
}

function buildLotusPad(): i32 {
  const segR: i32 = 14;
  const segA: i32 = 36;
  const radius = p(0);

  let vi: i32 = 0;
  for (let ir: i32 = 0; ir <= segR; ir++) {
    const rNorm = <f64>ir / <f64>segR;
    const lum = 0.44 + 0.58 * Math.pow(rNorm, 0.65);

    for (let ia: i32 = 0; ia <= segA; ia++) {
      const aNorm = <f64>ia / <f64>segA;
      const ang = aNorm * Math.PI * 2.0;
      const marginWave = 1.0 + 0.045 * Math.sin(ang * 9.0) * Math.pow(rNorm, 2.0);
      const r = radius * rNorm * marginWave;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const x = cosA * r;
      const z = sinA * r;
      const cupY =
        0.24 * Math.pow(rNorm, 1.7) + 0.045 * Math.sin(ang * 7.0) * Math.pow(rNorm, 2.5);
      const veins = 0.012 * Math.cos(ang * 16.0) * Math.sin(rNorm * Math.PI);

      writeVertex(
        vi++,
        x,
        cupY + veins,
        z,
        0.5 + 0.5 * cosA * rNorm,
        0.5 + 0.5 * sinA * rNorm,
        lum * 0.72,
        lum * 1.02,
        lum * 0.86
      );
    }
  }
  return vi;
}

function buildSunflowerLeaf(): i32 {
  const segU: i32 = 16;
  const segV: i32 = 18;
  const width = p(0);
  const length = p(1);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const vSin = Math.sin(v * Math.PI);
    const env = Math.pow(Math.max(0.0, Math.sin(Math.pow(v, 0.58) * Math.PI)), 0.78);
    const scallop = 1.0 + 0.055 * Math.sin(v * Math.PI * 11.0) * vSin;
    const halfW = width * 0.5 * env * scallop;
    const droop = -0.42 * Math.pow(v, 1.85);
    const lum = 0.45 + 0.56 * Math.pow(v, 0.5);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      const cordateLobe = -0.14 * length * Math.exp(-v * 6.5) * (u * u);
      const y = length * v + cordateLobe;
      const vCrease = -0.09 * (1.0 - Math.abs(u)) * vSin;
      const ribs = 0.018 * Math.sin((v * 7.0 - Math.abs(u) * 2.4) * Math.PI) * vSin;

      writeVertex(vi++, x, y, vCrease + droop + ribs, uNorm, v, lum * 0.88, lum, lum * 0.76);
    }
  }
  return vi;
}

function buildLilyLeaf(): i32 {
  const segU: i32 = 10;
  const segV: i32 = 18;
  const width = p(0);
  const length = p(1);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const vSin = Math.sin(v * Math.PI);
    const env = Math.pow(Math.max(0.0, Math.sin(Math.pow(v, 0.72) * Math.PI)), 0.82);
    const halfW = width * 0.5 * (env + 0.22 * Math.pow(1.0 - v, 3.0));
    const arch = -0.52 * Math.pow(v, 2.05);
    const lum = 0.48 + 0.56 * Math.pow(v, 0.45);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      const y = length * v;
      const channel = 0.04 * (u * u) * vSin;

      writeVertex(vi++, x, y, channel + arch, uNorm, v, lum * 0.78, lum * 1.04, lum * 0.82);
    }
  }
  return vi;
}

function buildSakuraLeaf(): i32 {
  const segU: i32 = 12;
  const segV: i32 = 16;
  const width = p(0);
  const length = p(1);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const vSin = Math.sin(v * Math.PI);
    const env = Math.pow(Math.max(0.0, Math.sin(Math.pow(v, 0.84) * Math.PI)), 0.8);
    const teeth = 1.0 + 0.065 * Math.sin(v * Math.PI * 16.0) * vSin;
    const halfW = width * 0.5 * env * teeth;
    const arch = -0.22 * Math.pow(v, 1.9);
    const lum = 0.46 + 0.56 * Math.pow(v, 0.5);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const u = uNorm * 2.0 - 1.0;

      const x = u * halfW;
      const y = length * v;
      const fold = -0.05 * (1.0 - Math.abs(u)) * vSin;

      writeVertex(vi++, x, y, fold + arch, uNorm, v, lum * 0.94, lum * 0.92, lum * 0.76);
    }
  }
  return vi;
}

function buildPaperSheet(): i32 {
  const segX: i32 = 14;
  const segY: i32 = 16;
  const topWidth = p(0);
  const bottomWidth = p(1);
  const height = p(2);
  const flareDepth = p(3);
  const curlBack = p(4);
  const dirY = p(5) === 0.0 ? 1.0 : p(5);

  let vi: i32 = 0;
  for (let iy: i32 = 0; iy <= segY; iy++) {
    const v = <f64>iy / <f64>segY;
    const topCrown = v > 0.72 ? 1.0 - Math.pow((v - 0.72) / 0.28, 1.5) * 0.46 : 1.0;
    const widthAtV =
      (bottomWidth + (topWidth - bottomWidth) * Math.pow(v, 0.85)) * topCrown;
    const vSin = Math.sin(v * Math.PI);

    for (let ix: i32 = 0; ix <= segX; ix++) {
      const uNorm = <f64>ix / <f64>segX;
      const ux = uNorm * 2.0 - 1.0;
      const absX = Math.abs(ux);

      const x = ux * widthAtV * 0.5;
      const y = dirY * v * height;
      const waistHug = -0.15 * ux * ux * (1.0 - 0.35 * v);
      const crease = (1.0 - absX) * 0.1 * vSin;
      const flare = Math.pow(v, 1.15) * flareDepth + Math.pow(v, 2.1) * curlBack * absX;
      const z = flare + waistHug + crease;

      writeVertex(vi++, x, y, z, uNorm, v, 1.0, 1.0, 1.0);
    }
  }
  return vi;
}

function buildBouquetCone(): i32 {
  const segU: i32 = 72;
  const segV: i32 = 24;
  const rWaist = p(0);
  const rRim = p(1);
  const hBase = p(2);
  const backLift = p(3);
  const pleatAmp = p(4);
  const pleatFreq = p(5);
  const dirY = p(6) === 0.0 ? 1.0 : p(6);

  let vi: i32 = 0;
  for (let iv: i32 = 0; iv <= segV; iv++) {
    const v = <f64>iv / <f64>segV;
    const flareCurve = Math.pow(v, 0.82);
    const vSin = Math.sin(v * Math.PI * 0.88);
    const vRim = Math.pow(v, 1.35);
    const lum = 0.68 + 0.38 * Math.pow(v, 0.55);

    for (let iu: i32 = 0; iu <= segU; iu++) {
      const uNorm = <f64>iu / <f64>segU;
      const theta = uNorm * Math.PI * 2.0;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Smooth periodic asymmetry: 0 at front (+Z), 1 at back (-Z)
      const backFactor = 0.5 * (1.0 - cosT);
      // 5 soft couture overlapping sheet crests around the upper rim (periodic across seam)
      const crestWave =
        dirY > 0.0
          ? 0.14 * Math.pow(Math.abs(Math.sin(theta * 2.5 + 0.25)), 1.35) * vRim
          : 0.03 * Math.abs(Math.sin(theta * 3.5)) * vRim;

      const pleat = pleatAmp * Math.sin(theta * pleatFreq) * vSin;
      const baseRadius = rWaist + (rRim - rWaist) * flareCurve;
      const radius = baseRadius + (dirY > 0.0 ? 0.2 * backFactor * v : 0.0) + pleat;

      const heightTotal =
        dirY > 0.0
          ? hBase + backLift * Math.pow(backFactor, 1.12) + crestWave
          : hBase + crestWave;

      const x = radius * sinT;
      const y = dirY * v * heightTotal;
      const z = radius * cosT;

      // v=1 maps to canvas top (champagne-gold foil rim via Three.js flipY), v=0 maps to shadowed waist
      writeVertex(vi++, x, y, z, uNorm, v, lum, lum, lum);
    }
  }
  return vi;
}

// Single numeric dispatch entrypoint so internal botanical formulas stay opaque inside WASM binary
export function run(kind: i32): i32 {
  switch (kind) {
    case 0: return buildRosePetal();
    case 1: return buildLotusPetal();
    case 2: return buildSunflowerPetal();
    case 3: return buildLilyPetal();
    case 4: return buildSakuraPetal();
    case 5: return buildSepal();
    case 6: return buildLeaf();
    case 7: return buildRoseLeaflet();
    case 8: return buildLotusPad();
    case 9: return buildSunflowerLeaf();
    case 10: return buildLilyLeaf();
    case 11: return buildSakuraLeaf();
    case 12: return buildPaperSheet();
    case 13: return buildBouquetCone();
    default: return 0;
  }
}
