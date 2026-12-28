import type { AtmosphereKey, PaletteConfig, PaletteKey } from "@/types/garden";

export const PALETTES: Record<PaletteKey, PaletteConfig> = {
  rose: {
    label: "Magenta Rose",
    baseDark: "#3b0820",
    midTone: "#7a1647",
    tipTone: "#a82462",
    textMain: "#ffd6eb",
    textBright: "#fff5fa",
    edgeGlow: "#ffb8dc",
    uiAccent: "#b83b2a",
    uiGlow: "rgba(184, 59, 42, 0.14)",
    keyLight: 0xfff8f5,
    rimLight: 0xffd1e8,
    fillLight: 0x9e2a5e,
    bg: "#FAF8F4"
  },
  crimson: {
    label: "Velvet Crimson",
    baseDark: "#33050c",
    midTone: "#780c1f",
    tipTone: "#ad1b33",
    textMain: "#ffd2d9",
    textBright: "#fff2f4",
    edgeGlow: "#ff99aa",
    uiAccent: "#b83b2a",
    uiGlow: "rgba(184, 59, 42, 0.14)",
    keyLight: 0xfff8f5,
    rimLight: 0xffc2cc,
    fillLight: 0x8f1126,
    bg: "#FAF8F4"
  },
  blush: {
    label: "Blush Pearl",
    baseDark: "#5e1c38",
    midTone: "#a6456c",
    tipTone: "#d67ca0",
    textMain: "#fff0f6",
    textBright: "#ffffff",
    edgeGlow: "#ffd6e8",
    uiAccent: "#a6456c",
    uiGlow: "rgba(166, 69, 108, 0.14)",
    keyLight: 0xfffaf6,
    rimLight: 0xffe4ef,
    fillLight: 0xb85c82,
    bg: "#FAF8F4"
  },
  peach: {
    label: "Champagne Peach",
    baseDark: "#4f1c12",
    midTone: "#ab4633",
    tipTone: "#db785b",
    textMain: "#ffebe0",
    textBright: "#fff8f4",
    edgeGlow: "#ffc2ad",
    uiAccent: "#b84a39",
    uiGlow: "rgba(184, 74, 57, 0.14)",
    keyLight: 0xfff9f3,
    rimLight: 0xffdfd2,
    fillLight: 0x9c3b2c,
    bg: "#FAF8F4"
  },
  ivory: {
    label: "Moonlight Ivory",
    baseDark: "#42372e",
    midTone: "#7a6c5e",
    tipTone: "#b8aa98",
    textMain: "#fbf7f0",
    textBright: "#ffffff",
    edgeGlow: "#ebe2d5",
    uiAccent: "#6e5f50",
    uiGlow: "rgba(110, 95, 80, 0.14)",
    keyLight: 0xfffbf5,
    rimLight: 0xf5efe6,
    fillLight: 0x8a7d6f,
    bg: "#FAF8F4"
  },
  gold: {
    label: "Golden Sun",
    baseDark: "#542103",
    midTone: "#b45f06",
    tipTone: "#e09c08",
    textMain: "#fef3a6",
    textBright: "#fffbeb",
    edgeGlow: "#fde668",
    uiAccent: "#b45309",
    uiGlow: "rgba(180, 83, 9, 0.14)",
    keyLight: 0xfffaf0,
    rimLight: 0xfef08a,
    fillLight: 0xb45309,
    bg: "#FAF8F4"
  },
  emerald: {
    label: "Celadon Jade",
    baseDark: "#062e26",
    midTone: "#116655",
    tipTone: "#1e9980",
    textMain: "#d1faf0",
    textBright: "#f2fdfa",
    edgeGlow: "#86efdc",
    uiAccent: "#0f766e",
    uiGlow: "rgba(15, 118, 110, 0.14)",
    keyLight: 0xf7fffc,
    rimLight: 0xbbf7ec,
    fillLight: 0x0f766e,
    bg: "#FAF8F4"
  },
  sapphire: {
    label: "Blue Morpho",
    baseDark: "#0c1c45",
    midTone: "#1f47a3",
    tipTone: "#3572db",
    textMain: "#e0ecff",
    textBright: "#f2f7ff",
    edgeGlow: "#adcfff",
    uiAccent: "#1d4ed8",
    uiGlow: "rgba(29, 78, 216, 0.14)",
    keyLight: 0xf7faff,
    rimLight: 0xcbdfff,
    fillLight: 0x1d4ed8,
    bg: "#FAF8F4"
  },
  violet: {
    label: "Midnight Orchid",
    baseDark: "#240a3d",
    midTone: "#4f1c80",
    tipTone: "#7a3ab8",
    textMain: "#ede0ff",
    textBright: "#faf5ff",
    edgeGlow: "#d4b0ff",
    uiAccent: "#6b21a8",
    uiGlow: "rgba(107, 33, 168, 0.14)",
    keyLight: 0xfbf7ff,
    rimLight: 0xe9d5ff,
    fillLight: 0x6b21a8,
    bg: "#FAF8F4"
  }
};

export const PALETTE_SWATCH_STYLES: ReadonlyArray<{
  readonly key: PaletteKey;
  readonly label: string;
  readonly toneNote: string;
  readonly gradient: string;
}> = [
  {
    key: "rose",
    label: "Magenta Rose",
    toneNote: "Deep magenta velvet & rosewater ink",
    gradient: "linear-gradient(135deg, #a82462 0%, #3b0820 100%)"
  },
  {
    key: "crimson",
    label: "Velvet Crimson",
    toneNote: "Carmine lacquer & ruby tip wash",
    gradient: "linear-gradient(135deg, #ad1b33 0%, #33050c 100%)"
  },
  {
    key: "blush",
    label: "Blush Pearl",
    toneNote: "Sakura silk & tea-rose tint",
    gradient: "linear-gradient(135deg, #d67ca0 0%, #5e1c38 100%)"
  },
  {
    key: "peach",
    label: "Champagne Peach",
    toneNote: "Terracotta coral & warm apricot",
    gradient: "linear-gradient(135deg, #db785b 0%, #4f1c12 100%)"
  },
  {
    key: "ivory",
    label: "Moonlight Ivory",
    toneNote: "Warm parchment cream & sepia shade",
    gradient: "linear-gradient(135deg, #b8aa98 0%, #42372e 100%)"
  },
  {
    key: "gold",
    label: "Golden Sun",
    toneNote: "Saffron marigold & honey amber",
    gradient: "linear-gradient(135deg, #e09c08 0%, #542103 100%)"
  },
  {
    key: "emerald",
    label: "Celadon Jade",
    toneNote: "Kyoto celadon & mineral patina",
    gradient: "linear-gradient(135deg, #1e9980 0%, #062e26 100%)"
  },
  {
    key: "sapphire",
    label: "Blue Morpho",
    toneNote: "Aizome indigo & cobalt pigment",
    gradient: "linear-gradient(135deg, #3572db 0%, #0c1c45 100%)"
  },
  {
    key: "violet",
    label: "Midnight Orchid",
    toneNote: "Iris violet & sumi mulberry",
    gradient: "linear-gradient(135deg, #7a3ab8 0%, #240a3d 100%)"
  }
];

export const ATMOSPHERE_BACKGROUNDS: Record<
  AtmosphereKey,
  { readonly label: string; readonly bg: string; readonly darkSurface?: boolean }
> = {
  washi: {
    label: "Warm Washi",
    bg: "#FAF8F4"
  },
  shoji: {
    label: "Rice Paper",
    bg: "#FFFFFF"
  },
  sand: {
    label: "Kyoto Sand",
    bg: "#F2EFE8"
  },
  sumi: {
    label: "Sumi Charcoal",
    bg: "#161514",
    darkSurface: true
  }
};
