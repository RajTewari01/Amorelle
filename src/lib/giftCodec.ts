import type { BubbleThemeKey, GiftPayload, PaletteKey, SpeciesKey } from "@/types/garden";

const VALID_SPECIES: ReadonlySet<string> = new Set<SpeciesKey>([
  "rose",
  "lotus",
  "sunflower",
  "lily",
  "sakura",
  "bouquet"
]);

const VALID_PALETTES: ReadonlySet<string> = new Set<PaletteKey>([
  "rose",
  "crimson",
  "blush",
  "peach",
  "ivory",
  "gold",
  "emerald",
  "sapphire",
  "violet"
]);

const VALID_BUBBLE_THEMES: ReadonlySet<string> = new Set<BubbleThemeKey>([
  "washi",
  "pink_bow",
  "green_butterflies",
  "purple_floral",
  "sketch_quote"
]);

export function sanitizeGiftText(input: unknown, maxLen: number): string {
  if (typeof input !== "string") return "";
  // Convert whitespace control chars (\t, \n, \r) to spaces, strip other control chars & < >
  const cleaned = input
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\u0000-\u001F\u007F-\u009F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.slice(0, maxLen);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): Uint8Array {
  const padded = encoded
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(encoded.length + ((4 - (encoded.length % 4)) % 4), "=");
  if (typeof atob === "function") {
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  }
  return new Uint8Array(Buffer.from(padded, "base64"));
}

export function normalizeGiftPayload(raw: Partial<GiftPayload>): GiftPayload | null {
  const to = sanitizeGiftText(raw.to, 40);
  if (!to) return null;
  const from = sanitizeGiftText(raw.from, 40);
  const note = sanitizeGiftText(raw.note, 140);
  const species: SpeciesKey =
    typeof raw.species === "string" && VALID_SPECIES.has(raw.species)
      ? (raw.species as SpeciesKey)
      : "bouquet";
  const palette: PaletteKey =
    typeof raw.palette === "string" && VALID_PALETTES.has(raw.palette)
      ? (raw.palette as PaletteKey)
      : "rose";
  const bubbleTheme =
    typeof raw.bubbleTheme === "string" && VALID_BUBBLE_THEMES.has(raw.bubbleTheme)
      ? (raw.bubbleTheme as BubbleThemeKey)
      : undefined;

  return {
    to,
    from,
    note,
    species,
    palette,
    ...(bubbleTheme ? { bubbleTheme } : {})
  };
}

export function encodeGiftPayload(payload: GiftPayload): string {
  const normalized = normalizeGiftPayload(payload);
  if (!normalized) {
    throw new Error("Recipient name is required to create a gift link.");
  }
  const compact = {
    t: normalized.to,
    ...(normalized.from ? { f: normalized.from } : {}),
    ...(normalized.note ? { n: normalized.note } : {}),
    s: normalized.species,
    p: normalized.palette,
    ...(normalized.bubbleTheme ? { b: normalized.bubbleTheme } : {})
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return toBase64Url(bytes);
}

export function decodeGiftPayload(token: string | string[] | null | undefined): GiftPayload | null {
  const rawToken = Array.isArray(token) ? token[0] : token;
  if (!rawToken || rawToken.length > 1024) return null;
  try {
    const bytes = fromBase64Url(rawToken.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;
    return normalizeGiftPayload({
      to: typeof parsed.t === "string" ? parsed.t : (parsed.to as string | undefined),
      from: typeof parsed.f === "string" ? parsed.f : (parsed.from as string | undefined),
      note: typeof parsed.n === "string" ? parsed.n : (parsed.note as string | undefined),
      species: (parsed.s ?? parsed.species) as SpeciesKey | undefined,
      palette: (parsed.p ?? parsed.palette) as PaletteKey | undefined,
      bubbleTheme: (parsed.b ?? parsed.bubbleTheme) as BubbleThemeKey | undefined
    });
  } catch {
    return null;
  }
}

export function buildGiftShareUrl(origin: string, payload: GiftPayload): string {
  const encoded = encodeGiftPayload(payload);
  const cleanOrigin = origin.replace(/\/+$/g, "");
  return `${cleanOrigin}/?g=${encoded}`;
}
