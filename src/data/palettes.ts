import type { PaletteConfig, PaletteKey } from "@/types/garden";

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
  readonly gradient: string;
}> = [
  { key: "rose", label: "Magenta Rose", gradient: "radial-gradient(circle at 30% 30%, #ff7ec3, #7a1647)" },
  { key: "crimson", label: "Velvet Crimson", gradient: "radial-gradient(circle at 30% 30%, #ff5e78, #6b0819)" },
  { key: "blush", label: "Blush Pearl", gradient: "radial-gradient(circle at 30% 30%, #fff0f7, #cf7499)" },
  { key: "gold", label: "Golden Sun", gradient: "radial-gradient(circle at 30% 30%, #fef08a, #b45309)" },
  { key: "violet", label: "Midnight Orchid", gradient: "radial-gradient(circle at 30% 30%, #e9d5ff, #581c87)" }
];
