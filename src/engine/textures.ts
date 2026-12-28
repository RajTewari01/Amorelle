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

export function createPetalTextureSet(
  palette: PaletteConfig,
  variantIndex: number,
  speciesKey: SpeciesKey
): TextureWithCount {
  const size = 1024;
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

  const numCols =
    speciesKey === "lily" ? 54 : speciesKey === "sakura" ? 56 : speciesKey === "sunflower" ? 30 : 42;
  const fontSizeBase =
    speciesKey === "lily" ? 13 : speciesKey === "sakura" ? 13 : speciesKey === "sunflower" ? 16 : 15;
  const colStep = size / numCols;

  ctx.textBaseline = "middle";
  bctx.textBaseline = "middle";

  let langCursor = (variantIndex * 23) % LANGUAGES.length;
  let phraseCount = 0;

  for (let c = 0; c < numCols; c++) {
    const x = (c + 0.5) * colStep;
    const fontSize = fontSizeBase + (c % 3 === 0 ? 1.5 : 0);
    const fontStr = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", sans-serif`;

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
      langCursor = (langCursor + 1) % LANGUAGES.length;
      const token = `${phrase}  ·  `;
      const w = ctx.measureText(token).width;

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

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap, phraseCount };
}

export function createSunflowerDiscTexture(): TextureWithCount {
  const size = 1024;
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
  let langIdx = 0;

  for (let r = 26; r < size * 0.485; r += 18) {
    const fontSize = r < 140 ? 10 : 12;
    ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    bctx.font = ctx.font;

    let angle = (r * 0.13) % (Math.PI * 2);
    const startAngle = angle;
    while (angle - startAngle < Math.PI * 2 - 0.12) {
      const phrase = LANGUAGES[langIdx % LANGUAGES.length][1];
      langIdx++;
      const w = ctx.measureText(`${phrase} · `).width;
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

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap, phraseCount };
}

export function createGreenTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0, "#051f10");
  grad.addColorStop(0.5, "#0d4a26");
  grad.addColorStop(1, "#166534");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const cols = 22;
  const step = size / cols;
  ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textBaseline = "middle";

  let idx = 0;
  for (let c = 0; c < cols; c++) {
    ctx.save();
    ctx.translate((c + 0.5) * step, size - 4);
    ctx.rotate(-Math.PI / 2);
    let y = 0;
    while (y < size) {
      const token = `${LANGUAGES[idx % LANGUAGES.length][1]} · `;
      idx++;
      ctx.fillStyle = c % 2 === 0 ? "#4ade80" : "#86efac";
      ctx.globalAlpha = 0.72;
      ctx.fillText(token, y, 0);
      y += ctx.measureText(token).width;
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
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

export function createFloristPaperTexture(maxAnisotropy = 4): {
  readonly map: THREE.CanvasTexture;
  readonly bumpMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 512;
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d")!;

  const b = document.createElement("canvas");
  b.width = width;
  b.height = height;
  const bctx = b.getContext("2d")!;

  // Rich velvet matte obsidian-charcoal paper (luminous under lights, never flat #000)
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0.0, "#2b232a");
  bg.addColorStop(0.45, "#1f1820");
  bg.addColorStop(0.85, "#161017");
  bg.addColorStop(1.0, "#100b11");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, width, height);

  // Subtle woven linen cloth texture + vertical silk pleat sheen across seamless 360-deg UV
  const rng = mulberry32(88421);
  ctx.strokeStyle = "rgba(255, 240, 232, 0.025)";
  bctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1;
  bctx.lineWidth = 1;
  for (let y = 0; y < height; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();

    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(width, y);
    bctx.stroke();
  }

  for (let x = 0; x < width; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? "rgba(255,235,225,0.018)" : "rgba(0,0,0,0.06)";
    ctx.fillRect(x, 0, 2, height);
    bctx.fillStyle = "rgba(220, 220, 220, 0.10)";
    bctx.fillRect(x, 0, 2, height);
  }

  // Fine matte tactile paper grain
  for (let i = 0; i < 900; i++) {
    const gx = rng() * width;
    const gy = rng() * height;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,245,238,0.028)" : "rgba(0,0,0,0.12)";
    ctx.fillRect(gx, gy, 1.5, 1.5);
  }

  // Seamless champagne-gold foil double border hugging the top rim smoothly (v near 0 -> top edge)
  const foilGrad = ctx.createLinearGradient(0, 0, width, 0);
  foilGrad.addColorStop(0.0, "#d4ae64");
  foilGrad.addColorStop(0.25, "#f5dfa4");
  foilGrad.addColorStop(0.5, "#caa155");
  foilGrad.addColorStop(0.75, "#f5dfa4");
  foilGrad.addColorStop(1.0, "#d4ae64");

  ctx.fillStyle = foilGrad;
  ctx.fillRect(0, 4, width, 7);
  ctx.fillStyle = "rgba(232, 196, 122, 0.58)";
  ctx.fillRect(0, 17, width, 2);

  // Delicate repeating golden micro-beads just beneath the inner hairline
  ctx.fillStyle = "rgba(244, 217, 155, 0.45)";
  for (let x = 8; x < width; x += 24) {
    ctx.beginPath();
    ctx.arc(x, 26, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Matching slight raised bump along foil trim
  bctx.fillStyle = "#e6e6e6";
  bctx.fillRect(0, 4, width, 8);

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = Math.min(8, maxAnisotropy);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(4, maxAnisotropy);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export function createInnerTissueTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0.0, "#fff6f8");
  grad.addColorStop(0.45, "#f3dde2");
  grad.addColorStop(1.0, "#b88a96");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const rng = mulberry32(91573);
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  for (let i = 0; i < 220; i++) {
    ctx.beginPath();
    ctx.arc(rng() * width, rng() * height, 1 + rng() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Thin warm champagne trim along the upper tissue edge
  ctx.fillStyle = "rgba(220, 184, 118, 0.65)";
  ctx.fillRect(0, 5, width, 3);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.colorSpace = THREE.SRGBColorSpace;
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
