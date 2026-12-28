import { LANGUAGES } from "@/data/languages";
import { PALETTES } from "@/data/palettes";
import type { AtmosphereKey, GardenSettings, PaletteKey, SpeciesKey } from "@/types/garden";

export const SETTINGS_STORAGE_KEY = "love_garden_settings_v1";
const SETTINGS_EVENT = "love-garden-settings-changed";

export const DEFAULT_GARDEN_SETTINGS: GardenSettings = {
  autoRotate: true,
  closeUp: false,
  bloom: 1.0,
  species: "rose",
  palette: null,
  atmosphere: "obsidian",
  customBg: null,
  featuredLanguage: null,
  showWords: true,
  hideColor: false
};

const VALID_CUSTOM_BG_RE =
  /^(?:#[0-9a-fA-F]{6}|(?:radial-gradient|linear-gradient)\([a-zA-Z0-9#%,.\s-]{4,140}\))$/;

const VALID_LANGUAGES: ReadonlySet<string> = new Set(LANGUAGES.map(([lang]) => lang));

const VALID_ATMOSPHERES: ReadonlySet<string> = new Set<AtmosphereKey>([
  "obsidian",
  "velvetNight",
  "botanicalMoss",
  "roseMist"
]);

const VALID_SPECIES: ReadonlySet<string> = new Set<SpeciesKey>([
  "rose",
  "lotus",
  "sunflower",
  "lily",
  "sakura",
  "bouquet"
]);

export function parseGardenSettings(raw: unknown): GardenSettings {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_GARDEN_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;
  const bloomNum = typeof obj.bloom === "number" && Number.isFinite(obj.bloom)
    ? Math.max(0.18, Math.min(1.0, obj.bloom))
    : DEFAULT_GARDEN_SETTINGS.bloom;

  const species: SpeciesKey =
    typeof obj.species === "string" && VALID_SPECIES.has(obj.species)
      ? (obj.species as SpeciesKey)
      : DEFAULT_GARDEN_SETTINGS.species;

  const paletteKey =
    typeof obj.palette === "string" && obj.palette in PALETTES
      ? (obj.palette as PaletteKey)
      : null;

  const atmosphere: AtmosphereKey =
    typeof obj.atmosphere === "string" && VALID_ATMOSPHERES.has(obj.atmosphere)
      ? (obj.atmosphere as AtmosphereKey)
      : "obsidian";

  const customBg =
    typeof obj.customBg === "string" && VALID_CUSTOM_BG_RE.test(obj.customBg.trim())
      ? obj.customBg.trim()
      : null;

  const featuredLanguage =
    typeof obj.featuredLanguage === "string" && VALID_LANGUAGES.has(obj.featuredLanguage)
      ? obj.featuredLanguage
      : null;

  return {
    autoRotate:
      typeof obj.autoRotate === "boolean" ? obj.autoRotate : DEFAULT_GARDEN_SETTINGS.autoRotate,
    closeUp:
      typeof obj.closeUp === "boolean" ? obj.closeUp : DEFAULT_GARDEN_SETTINGS.closeUp,
    bloom: bloomNum,
    species,
    palette: paletteKey,
    atmosphere,
    customBg,
    featuredLanguage,
    showWords:
      typeof obj.showWords === "boolean" ? obj.showWords : DEFAULT_GARDEN_SETTINGS.showWords,
    hideColor:
      typeof obj.hideColor === "boolean" ? obj.hideColor : DEFAULT_GARDEN_SETTINGS.hideColor
  };
}

let cachedJson: string | null = null;
let cachedSnapshot: GardenSettings = DEFAULT_GARDEN_SETTINGS;

export function getSettingsSnapshot(): GardenSettings {
  if (typeof window === "undefined") {
    return DEFAULT_GARDEN_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw === cachedJson) {
      return cachedSnapshot;
    }
    cachedJson = raw;
    if (!raw) {
      cachedSnapshot = DEFAULT_GARDEN_SETTINGS;
      return cachedSnapshot;
    }
    cachedSnapshot = parseGardenSettings(JSON.parse(raw));
    return cachedSnapshot;
  } catch {
    return DEFAULT_GARDEN_SETTINGS;
  }
}

export function getServerSettingsSnapshot(): GardenSettings {
  return DEFAULT_GARDEN_SETTINGS;
}

export function saveGardenSettings(next: GardenSettings): void {
  const sanitized = parseGardenSettings(next);
  const serialized = JSON.stringify(sanitized);
  cachedJson = serialized;
  cachedSnapshot = sanitized;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors in private browsing
    }
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  }
}

export function subscribeGardenSettings(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SETTINGS_STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SETTINGS_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SETTINGS_EVENT, listener);
  };
}
