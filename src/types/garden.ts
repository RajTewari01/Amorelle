export type SpeciesKey = "rose" | "lotus" | "sunflower" | "lily" | "sakura" | "bouquet";

export type PaletteKey =
  | "rose"
  | "crimson"
  | "blush"
  | "peach"
  | "ivory"
  | "gold"
  | "emerald"
  | "sapphire"
  | "violet";

export type AtmosphereKey = "obsidian" | "velvetNight" | "botanicalMoss" | "roseMist";

export type BubbleThemeKey =
  | "washi"
  | "pink_bow"
  | "green_butterflies"
  | "purple_floral"
  | "sketch_quote";

export type LanguageEntry = readonly [language: string, phrase: string];

export interface PaletteConfig {
  readonly label: string;
  readonly baseDark: string;
  readonly midTone: string;
  readonly tipTone: string;
  readonly textMain: string;
  readonly textBright: string;
  readonly edgeGlow: string;
  readonly uiAccent: string;
  readonly uiGlow: string;
  readonly keyLight: number;
  readonly rimLight: number;
  readonly fillLight: number;
  readonly bg: string;
}

export interface SpeciesMetaConfig {
  readonly name: string;
  readonly defaultPalette: PaletteKey;
  readonly headTiltX: number;
  readonly defaultRadiusDesktop: number;
  readonly defaultRadiusMobile: number;
  readonly headY: number;
}

export interface GiftPayload {
  /** Recipient / lover name (1..40 chars) */
  to: string;
  /** Optional sender name (0..40 chars) */
  from: string;
  /** Optional personal note (0..140 chars) */
  note: string;
  /** Initial 3D species shown on open */
  species: SpeciesKey;
  /** Initial color palette */
  palette: PaletteKey;
  /** Animated custom message bubble visual theme */
  bubbleTheme?: BubbleThemeKey;
}

export interface GardenSettings {
  autoRotate: boolean;
  closeUp: boolean;
  bloom: number;
  species: SpeciesKey;
  palette: PaletteKey | null;
  atmosphere: AtmosphereKey;
  customBg: string | null;
  featuredLanguage: string | null;
  showWords: boolean;
  hideColor: boolean;
}

export interface ReelSceneSegment {
  readonly start: number;
  readonly end: number;
  readonly species: SpeciesKey;
  readonly palette: PaletteKey;
  readonly label: string;
  readonly r0: number;
  readonly r1: number;
  readonly phi0: number;
  readonly phi1: number;
  readonly bloom0: number;
  readonly bloom1: number;
  readonly y: number;
  readonly spin: number;
}
