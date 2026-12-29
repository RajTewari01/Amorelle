import * as THREE from "three";
import { LANGUAGES } from "@/data/languages";
import { PALETTES } from "@/data/palettes";
import type { GiftPayload, PaletteConfig, SpeciesKey } from "@/types/garden";
import { mulberry32 } from "@/utils/prng";

export interface TextureWithCount {
  readonly map: THREE.CanvasTexture;
  readonly bumpMap: THREE.CanvasTexture;
  readonly phraseCount: number;
}

const PETAL_TEX_CACHE = new Map<string, TextureWithCount>();
const DISC_TEX_CACHE = new Map<string, TextureWithCount>();
const PHRASE_WIDTH_CACHE = new Map<string, Float64Array>();
const MAX_PETAL_TEX_CACHE = 42;

function getPhraseWidthTable(
  ctx: CanvasRenderingContext2D,
  fontStr: string,
  suffix: string
): Float64Array {
  const key = `${fontStr}|${suffix}`;
  const cached = PHRASE_WIDTH_CACHE.get(key);
  if (cached) return cached;

  const widths = new Float64Array(LANGUAGES.length);
  ctx.save();
  ctx.font = fontStr;
  for (let i = 0; i < LANGUAGES.length; i++) {
    widths[i] = ctx.measureText(`${LANGUAGES[i][1]}${suffix}`).width;
  }
  ctx.restore();
  PHRASE_WIDTH_CACHE.set(key, widths);
  return widths;
}

export function createPetalTextureSet(
  palette: PaletteConfig,
  variantIndex: number,
  speciesKey: SpeciesKey,
  showWords = true
): TextureWithCount {
  const cacheKey = `${speciesKey}|${palette.label}|${variantIndex}|${showWords ? 1 : 0}`;
  const cached = PETAL_TEX_CACHE.get(cacheKey);
  if (cached) {
    PETAL_TEX_CACHE.delete(cacheKey);
    PETAL_TEX_CACHE.set(cacheKey, cached);
    return cached;
  }
  const size = 640;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  if (speciesKey === "sakura") {
    grad.addColorStop(0.0, palette.baseDark);
    grad.addColorStop(0.18, palette.midTone);
    grad.addColorStop(0.55, palette.tipTone);
    grad.addColorStop(1.0, palette.edgeGlow);
  } else if (speciesKey === "lotus") {
    const isDefaultRose = palette === PALETTES.rose;
    grad.addColorStop(0.0, isDefaultRose ? "#5c3b28" : palette.baseDark);
    grad.addColorStop(0.16, isDefaultRose ? "#a86b7a" : palette.midTone);
    grad.addColorStop(0.56, isDefaultRose ? "#9c285e" : palette.midTone);
    grad.addColorStop(0.88, palette.tipTone);
    grad.addColorStop(1.0, palette.edgeGlow);
  } else if (speciesKey === "sunflower") {
    grad.addColorStop(0.0, palette.baseDark);
    grad.addColorStop(0.22, palette.midTone);
    grad.addColorStop(0.75, palette.tipTone);
    grad.addColorStop(1.0, palette.edgeGlow);
  } else {
    grad.addColorStop(0.0, palette.baseDark);
    grad.addColorStop(0.24, palette.midTone);
    grad.addColorStop(0.78, palette.tipTone);
    grad.addColorStop(1.0, palette.midTone);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = "#484848";
  bctx.fillRect(0, 0, size, size);

  const rng = mulberry32(104729 + variantIndex * 7919);
  if (speciesKey === "lily") {
    const stripe = ctx.createLinearGradient(size * 0.35, 0, size * 0.65, 0);
    stripe.addColorStop(0, "rgba(255,255,255,0)");
    stripe.addColorStop(0.5, "rgba(255, 160, 195, 0.28)");
    stripe.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = stripe;
    ctx.fillRect(size * 0.35, 0, size * 0.3, size);

    ctx.fillStyle = "rgba(45, 2, 16, 0.55)";
    for (let f = 0; f < 55; f++) {
      const fx = size * (0.28 + rng() * 0.44);
      const fy = size * (0.36 + rng() * 0.46);
      const fr = 3 + rng() * 6;
      ctx.beginPath();
      ctx.ellipse(fx, fy, fr * 0.7, fr * 1.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let phraseCount = 0;

  if (showWords) {
  const numCols =
    speciesKey === "lily" ? 36 : speciesKey === "sakura" ? 38 : speciesKey === "sunflower" ? 22 : 28;
  const fontSizeBase =
    speciesKey === "lily" ? 10 : speciesKey === "sakura" ? 10 : speciesKey === "sunflower" ? 12 : 11;
    const colStep = size / numCols;

    ctx.textBaseline = "middle";
    bctx.textBaseline = "middle";

    let langCursor = (variantIndex * 23) % LANGUAGES.length;
    const baseFontStr = `600 ${fontSizeBase}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", sans-serif`;
    const altFontStr = `600 ${fontSizeBase + 1.5}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", sans-serif`;
    const baseWidths = getPhraseWidthTable(ctx, baseFontStr, "  ·  ");
    const altWidths = getPhraseWidthTable(ctx, altFontStr, "  ·  ");

    for (let c = 0; c < numCols; c++) {
      const x = (c + 0.5) * colStep;
      const isAlt = c % 3 === 0;
      const fontStr = isAlt ? altFontStr : baseFontStr;
      const widthTable = isAlt ? altWidths : baseWidths;

      ctx.save();
      ctx.translate(x, size - 8);
      ctx.rotate(-Math.PI / 2);
      ctx.font = fontStr;

      bctx.save();
      bctx.translate(x, size - 8);
      bctx.rotate(-Math.PI / 2);
      bctx.font = fontStr;

      let cursorY = -(rng() * 55);
      const isHighlightCol = c % 4 === 0 || c % 7 === 0;

      while (cursorY < size - 14) {
        const phrase = LANGUAGES[langCursor][1];
        const token = `${phrase}  ·  `;
        const w = widthTable[langCursor];
        langCursor = (langCursor + 1) % LANGUAGES.length;

        const t = Math.max(0, Math.min(1, cursorY / size));
        const alpha = 0.34 + 0.64 * Math.pow(t, 0.52);

        ctx.fillStyle = isHighlightCol ? palette.textBright : palette.textMain;
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillText(token, cursorY, 0);

        bctx.fillStyle = "#e8e8e8";
        bctx.globalAlpha = 0.45 + 0.45 * t;
        bctx.fillText(token, cursorY, 0);

        cursorY += w;
        phraseCount++;
      }

      ctx.restore();
      bctx.restore();
    }
  } else {
    // Pure blank procedural petal texture with delicate longitudinal botanical micro-veins
    ctx.lineCap = "round";
    bctx.lineCap = "round";
    for (let v = 0; v < 26; v++) {
      const startX = size * (0.28 + (v / 25) * 0.44);
      const endX = size * (0.04 + (v / 25) * 0.92);
      const ctrlX = (startX + endX) * 0.5 + (rng() - 0.5) * 28;
      ctx.strokeStyle = palette.textBright;
      ctx.globalAlpha = 0.055 + rng() * 0.045;
      ctx.lineWidth = 1.4 + rng() * 1.4;
      ctx.beginPath();
      ctx.moveTo(startX, size);
      ctx.quadraticCurveTo(ctrlX, size * 0.48, endX, 8);
      ctx.stroke();

      bctx.strokeStyle = "#626262";
      bctx.globalAlpha = 0.25;
      bctx.lineWidth = 2.0;
      bctx.beginPath();
      bctx.moveTo(startX, size);
      bctx.quadraticCurveTo(ctrlX, size * 0.48, endX, 8);
      bctx.stroke();
    }
  }

  ctx.globalAlpha = 1.0;
  const topRim = ctx.createLinearGradient(0, 0, 0, 44);
  topRim.addColorStop(0.0, palette.edgeGlow);
  topRim.addColorStop(0.28, "rgba(255, 225, 240, 0.22)");
  topRim.addColorStop(1.0, "rgba(255, 225, 240, 0)");
  ctx.fillStyle = topRim;
  ctx.fillRect(0, 0, size, 44);

  const baseAO = ctx.createLinearGradient(0, size, 0, size * 0.58);
  baseAO.addColorStop(0.0, "rgba(6, 0, 4, 0.90)");
  baseAO.addColorStop(0.42, "rgba(18, 2, 10, 0.46)");
  baseAO.addColorStop(1.0, "rgba(18, 2, 10, 0)");
  ctx.fillStyle = baseAO;
  ctx.fillRect(0, size * 0.58, size, size * 0.42);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;
  map.userData.cachedTex = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;
  bumpMap.userData.cachedTex = true;

  const result: TextureWithCount = { map, bumpMap, phraseCount };
  if (PETAL_TEX_CACHE.size >= MAX_PETAL_TEX_CACHE) {
    const oldestKey = PETAL_TEX_CACHE.keys().next().value;
    if (oldestKey) {
      const oldest = PETAL_TEX_CACHE.get(oldestKey);
      if (oldest) {
        oldest.map.userData.cachedTex = false;
        oldest.bumpMap.userData.cachedTex = false;
      }
      PETAL_TEX_CACHE.delete(oldestKey);
    }
  }
  PETAL_TEX_CACHE.set(cacheKey, result);
  return result;
}

export function createSunflowerDiscTexture(showWords = true): TextureWithCount {
  const cacheKey = showWords ? "words" : "clean";
  const cached = DISC_TEX_CACHE.get(cacheKey);
  if (cached) return cached;
  const size = 640;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d")!;

  const cx = size / 2;
  const cy = size / 2;
  const radGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, size * 0.5);
  radGrad.addColorStop(0.0, "#140602");
  radGrad.addColorStop(0.42, "#240f04");
  radGrad.addColorStop(0.76, "#4a1e06");
  radGrad.addColorStop(0.92, "#78350f");
  radGrad.addColorStop(1.0, "#b45309");
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = "#333333";
  bctx.fillRect(0, 0, size, size);

  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  bctx.textBaseline = "middle";
  bctx.textAlign = "center";

  let phraseCount = 0;

  if (showWords) {
    let langIdx = 0;
    const innerDiscFont = '600 8.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const outerDiscFont = '600 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const innerWidths = getPhraseWidthTable(ctx, innerDiscFont, " · ");
    const outerWidths = getPhraseWidthTable(ctx, outerDiscFont, " · ");

    for (let r = 20; r < size * 0.485; r += 15) {
      const isInner = r < 95;
      ctx.font = isInner ? innerDiscFont : outerDiscFont;
      bctx.font = ctx.font;
      const widthTable = isInner ? innerWidths : outerWidths;

      let angle = (r * 0.13) % (Math.PI * 2);
      const startAngle = angle;
      while (angle - startAngle < Math.PI * 2 - 0.12) {
        const entryIdx = langIdx % LANGUAGES.length;
        const phrase = LANGUAGES[entryIdx][1];
        langIdx++;
        const w = widthTable[entryIdx];
        const dAngle = w / r;
        if (angle - startAngle + dAngle > Math.PI * 2) break;

        const midAngle = angle + dAngle * 0.5;
        const x = cx + Math.cos(midAngle) * r;
        const y = cy + Math.sin(midAngle) * r;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(midAngle + Math.PI / 2);
        ctx.fillStyle = r > size * 0.36 ? "#fbbf24" : "#d97706";
        ctx.globalAlpha = 0.55 + 0.4 * (r / (size * 0.5));
        ctx.fillText(phrase, 0, 0);
        ctx.restore();

        bctx.save();
        bctx.translate(x, y);
        bctx.rotate(midAngle + Math.PI / 2);
        bctx.fillStyle = "#dcdcdc";
        bctx.fillText(phrase, 0, 0);
        bctx.restore();

        angle += dAngle;
        phraseCount++;
      }
    }
  } else {
    // Fibonacci golden-angle phyllotaxis florets when words are hidden
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let n = 0; n < 420; n++) {
      const r = Math.sqrt(n / 420) * (size * 0.465);
      const theta = n * goldenAngle;
      const x = cx + Math.cos(theta) * r;
      const y = cy + Math.sin(theta) * r;
      const dotR = 2.6 + (r / size) * 4.2;

      ctx.fillStyle = r > size * 0.34 ? "rgba(217, 119, 6, 0.38)" : "rgba(146, 64, 14, 0.35)";
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = "#8a8a8a";
      bctx.beginPath();
      bctx.arc(x, y, dotR * 0.85, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.userData.cachedTex = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.userData.cachedTex = true;
  const res: TextureWithCount = { map, bumpMap, phraseCount };
  DISC_TEX_CACHE.set(cacheKey, res);
  return res;
}

export function createGreenTexture(showWords = true): TextureWithCount {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0, "#051f10");
  grad.addColorStop(0.5, "#0d4a26");
  grad.addColorStop(1, "#166534");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = "#484848";
  bctx.fillRect(0, 0, size, size);

  let phraseCount = 0;

  if (showWords) {
    const cols = 22;
    const step = size / cols;
    const fontStr = '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.font = fontStr;
    ctx.textBaseline = "middle";
    bctx.font = fontStr;
    bctx.textBaseline = "middle";

    let idx = 0;
    const stemWidths = getPhraseWidthTable(ctx, fontStr, " · ");
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * step;
      ctx.save();
      ctx.translate(x, size - 4);
      ctx.rotate(-Math.PI / 2);

      bctx.save();
      bctx.translate(x, size - 4);
      bctx.rotate(-Math.PI / 2);

      let y = 0;
      while (y < size) {
        const entryIdx = idx % LANGUAGES.length;
        const token = `${LANGUAGES[entryIdx][1]} · `;
        idx++;
        const w = stemWidths[entryIdx];

        ctx.fillStyle = c % 2 === 0 ? "#4ade80" : "#86efac";
        ctx.globalAlpha = 0.76;
        ctx.fillText(token, y, 0);

        bctx.fillStyle = "#e8e8e8";
        bctx.globalAlpha = 0.78;
        bctx.fillText(token, y, 0);

        y += w;
        phraseCount++;
      }
      ctx.restore();
      bctx.restore();
    }
  } else {
    // Clean botanical stem/leaf vascular veins when words are hidden
    for (let c = 0; c < 18; c++) {
      const x = ((c + 0.5) / 18) * size;
      ctx.strokeStyle = c === 9 ? "rgba(187, 247, 208, 0.22)" : "rgba(134, 239, 172, 0.11)";
      ctx.lineWidth = c === 9 ? 2.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(x, size);
      ctx.lineTo(x, 0);
      ctx.stroke();

      bctx.strokeStyle = c === 9 ? "#747474" : "#5a5a5a";
      bctx.lineWidth = c === 9 ? 2.6 : 1.2;
      bctx.beginPath();
      bctx.moveTo(x, size);
      bctx.lineTo(x, 0);
      bctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;
  return { map, bumpMap, phraseCount };
}

export function createBarkTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, "#261410");
  grad.addColorStop(0.5, "#3d221c");
  grad.addColorStop(1, "#21110d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const rng = mulberry32(44123);
  for (let i = 0; i < 65; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 14 + rng() * 34;
    ctx.fillStyle = i % 3 === 0 ? "rgba(180, 128, 112, 0.32)" : "rgba(18, 8, 6, 0.45)";
    ctx.fillRect(x, y, w, 2 + rng() * 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloristPaperTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0.0, "#2c242b");
  bg.addColorStop(0.45, "#231c23");
  bg.addColorStop(1.0, "#19131a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  const rng = mulberry32(88421);
  ctx.strokeStyle = "rgba(255, 240, 232, 0.032)";
  ctx.lineWidth = 1;
  for (let y = 0; y < 512; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (rng() - 0.5) * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255, 240, 232, 0.024)";
  for (let x = 0; x < 512; x += 5) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (rng() - 0.5) * 2, 512);
    ctx.stroke();
  }

  const pleats = [0.22, 0.5, 0.78];
  pleats.forEach((px) => {
    const g = ctx.createLinearGradient((px - 0.14) * 512, 0, (px + 0.14) * 512, 0);
    g.addColorStop(0.0, "rgba(0,0,0,0)");
    g.addColorStop(0.44, "rgba(0,0,0,0.22)");
    g.addColorStop(0.5, "rgba(255,235,220,0.09)");
    g.addColorStop(0.56, "rgba(0,0,0,0.16)");
    g.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  });

  ctx.strokeStyle = "#e8c47a";
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 492);
  ctx.strokeStyle = "rgba(244, 217, 155, 0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 464, 464);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createGiftTagTexture(gift: GiftPayload): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;

  // Cream atelier card stock with champagne-gold foil double frame
  ctx.fillStyle = "#faf6ee";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#d4af63";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.strokeStyle = "rgba(212, 175, 99, 0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  ctx.textAlign = "center";
  ctx.fillStyle = "#9d174d";
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("FOR", w / 2, 74);

  ctx.fillStyle = "#18181b";
  ctx.font = '700 50px Georgia, "Times New Roman", serif';
  ctx.fillText(gift.to.slice(0, 18), w / 2, 142);

  ctx.fillStyle = "#52525b";
  ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
  ctx.fillText('22,000 times "I love you"', w / 2, 198);

  if (gift.from) {
    ctx.fillStyle = "#831843";
    ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(`With love, ${gift.from.slice(0, 22)}`, w / 2, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
