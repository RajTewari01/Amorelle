import type { AtmosphereKey, PaletteConfig, PaletteKey } from "@/types/garden";

export const PALETTES: Record<PaletteKey, PaletteConfig> = {
  rose: {
    label: "Magenta Rose",
    baseDark: "#14020a",
    midTone: "#4d0b2c",
    tipTone: "#7a1647",
    textMain: "#ffd1e8",
    textBright: "#fff0f8",
    edgeGlow: "#ff9ed0",
    uiAccent: "#f472b6",
    uiGlow: "rgba(244, 114, 182, 0.55)",
    keyLight: 0xffd9eb,
    rimLight: 0xff5fa8,
    fillLight: 0x9e1f5e,
    bg: "radial-gradient(circle at 50% 45%, #16040f 0%, #070105 58%, #020002 100%)"
  },
  crimson: {
    label: "Velvet Crimson",
    baseDark: "#160104",
    midTone: "#590616",
    tipTone: "#8f1126",
    textMain: "#ffc6cf",
    textBright: "#fff0f2",
    edgeGlow: "#ff7a90",
    uiAccent: "#fb7185",
    uiGlow: "rgba(251, 113, 133, 0.55)",
    keyLight: 0xffdce0,
    rimLight: 0xff3b5c,
    fillLight: 0x8f1126,
    bg: "radial-gradient(circle at 50% 45%, #190306 0%, #080102 58%, #020001 100%)"
  },
  blush: {
    label: "Blush Pearl",
    baseDark: "#380d22",
    midTone: "#913b60",
    tipTone: "#cf7499",
    textMain: "#fff3f8",
    textBright: "#ffffff",
    edgeGlow: "#ffe3f0",
    uiAccent: "#f9a8d4",
    uiGlow: "rgba(249, 168, 212, 0.55)",
    keyLight: 0xfff5fa,
    rimLight: 0xffb8d9,
    fillLight: 0xb85c82,
    bg: "radial-gradient(circle at 50% 45%, #1b0a12 0%, #090306 58%, #030102 100%)"
  },
  peach: {
    label: "Champagne Peach",
    baseDark: "#33110c",
    midTone: "#9c3b2c",
    tipTone: "#e07a5f",
    textMain: "#ffe8dc",
    textBright: "#fff7f2",
    edgeGlow: "#ffb59e",
    uiAccent: "#fb923c",
    uiGlow: "rgba(251, 146, 60, 0.52)",
    keyLight: 0xffeedd,
    rimLight: 0xff8c69,
    fillLight: 0x9c3b2c,
    bg: "radial-gradient(circle at 50% 45%, #1f0c09 0%, #0a0403 58%, #030101 100%)"
  },
  ivory: {
    label: "Moonlight Ivory",
    baseDark: "#29221d",
    midTone: "#7a6f64",
    tipTone: "#cfc5b7",
    textMain: "#faf5ec",
    textBright: "#ffffff",
    edgeGlow: "#fff8ee",
    uiAccent: "#e7dccb",
    uiGlow: "rgba(231, 220, 203, 0.45)",
    keyLight: 0xfffaf2,
    rimLight: 0xf5ebd8,
    fillLight: 0x8a7d6f,
    bg: "radial-gradient(circle at 50% 45%, #171412 0%, #090807 58%, #020202 100%)"
  },
  gold: {
    label: "Golden Sun",
    baseDark: "#3d1602",
    midTone: "#a85704",
    tipTone: "#e09c08",
    textMain: "#fef08a",
    textBright: "#fffbeb",
    edgeGlow: "#fde047",
    uiAccent: "#facc15",
    uiGlow: "rgba(250, 204, 21, 0.55)",
    keyLight: 0xfff6d6,
    rimLight: 0xfacc15,
    fillLight: 0xb45309,
    bg: "radial-gradient(circle at 50% 45%, #1a1003 0%, #080501 58%, #020100 100%)"
  },
  emerald: {
    label: "Celadon Jade",
    baseDark: "#03221c",
    midTone: "#0c5c4c",
    tipTone: "#14997e",
    textMain: "#ccfbf1",
    textBright: "#f0fdfa",
    edgeGlow: "#5eead4",
    uiAccent: "#2dd4bf",
    uiGlow: "rgba(45, 212, 191, 0.52)",
    keyLight: 0xe2fcf6,
    rimLight: 0x2dd4bf,
    fillLight: 0x0f766e,
    bg: "radial-gradient(circle at 50% 45%, #041b17 0%, #020b09 58%, #010403 100%)"
  },
  sapphire: {
    label: "Blue Morpho",
    baseDark: "#061130",
    midTone: "#1b3f8f",
    tipTone: "#2b6be0",
    textMain: "#dbeafe",
    textBright: "#eff6ff",
    edgeGlow: "#93c5fd",
    uiAccent: "#60a5fa",
    uiGlow: "rgba(96, 165, 250, 0.52)",
    keyLight: 0xe6f0ff,
    rimLight: 0x3b82f6,
    fillLight: 0x1d4ed8,
    bg: "radial-gradient(circle at 50% 45%, #071129 0%, #030714 58%, #010207 100%)"
  },
  violet: {
    label: "Midnight Orchid",
    baseDark: "#0e0318",
    midTone: "#3b1066",
    tipTone: "#6824a8",
    textMain: "#e9d5ff",
    textBright: "#faf5ff",
    edgeGlow: "#c084fc",
    uiAccent: "#c084fc",
    uiGlow: "rgba(192, 132, 252, 0.55)",
    keyLight: 0xf0e0ff,
    rimLight: 0xa855f7,
    fillLight: 0x6b21a8,
    bg: "radial-gradient(circle at 50% 45%, #12051f 0%, #06010c 58%, #020004 100%)"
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
    toneNote: "Velvet fuchsia & rosewater ink",
    gradient: "radial-gradient(circle at 30% 30%, #ff9ed0, #7a1647 68%, #14020a)"
  },
  {
    key: "crimson",
    label: "Velvet Crimson",
    toneNote: "Deep burgundy & ruby petal rim",
    gradient: "radial-gradient(circle at 30% 30%, #ff7a90, #8f1126 68%, #160104)"
  },
  {
    key: "blush",
    label: "Blush Pearl",
    toneNote: "Silk blush & pearlescent frost",
    gradient: "radial-gradient(circle at 30% 30%, #ffffff, #cf7499 68%, #380d22)"
  },
  {
    key: "peach",
    label: "Champagne Peach",
    toneNote: "Warm sunset coral & apricot sheen",
    gradient: "radial-gradient(circle at 30% 30%, #ffd2c2, #b84a39 68%, #33110c)"
  },
  {
    key: "ivory",
    label: "Moonlight Ivory",
    toneNote: "Alabaster silk & champagne cream",
    gradient: "radial-gradient(circle at 30% 30%, #fffaf2, #9e9183 68%, #29221d)"
  },
  {
    key: "gold",
    label: "Golden Sun",
    toneNote: "Marigold amber & honey gold",
    gradient: "radial-gradient(circle at 30% 30%, #fef08a, #d97706 68%, #3d1602)"
  },
  {
    key: "emerald",
    label: "Celadon Jade",
    toneNote: "Nocturnal jade & seafoam glow",
    gradient: "radial-gradient(circle at 30% 30%, #99f6e4, #0f766e 68%, #03221c)"
  },
  {
    key: "sapphire",
    label: "Blue Morpho",
    toneNote: "Velvet cobalt & starlight blue",
    gradient: "radial-gradient(circle at 30% 30%, #bfdbfe, #1d4ed8 68%, #061130)"
  },
  {
    key: "violet",
    label: "Midnight Orchid",
    toneNote: "Imperial amethyst & lavender mist",
    gradient: "radial-gradient(circle at 30% 30%, #e9d5ff, #6824a8 68%, #0e0318)"
  }
];

export const PALETTE_SWATCH_BY_KEY: ReadonlyMap<
  PaletteKey,
  (typeof PALETTE_SWATCH_STYLES)[number]
> = new Map(PALETTE_SWATCH_STYLES.map((item) => [item.key, item]));

export const ATMOSPHERE_BACKGROUNDS: Record<
  AtmosphereKey,
  { readonly label: string; readonly bg: string }
> = {
  obsidian: {
    label: "Palette Match",
    bg: ""
  },
  velvetNight: {
    label: "Starlit Obsidian",
    bg: "radial-gradient(circle at 50% 42%, #13111c 0%, #07060b 58%, #020204 100%)"
  },
  botanicalMoss: {
    label: "Nocturnal Moss",
    bg: "radial-gradient(circle at 50% 42%, #071912 0%, #030a07 58%, #010403 100%)"
  },
  roseMist: {
    label: "Deep Rosewater",
    bg: "radial-gradient(circle at 50% 42%, #240917 0%, #0d0308 58%, #040103 100%)"
  }
};
