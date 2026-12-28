import type { BubbleThemeKey } from "@/types/garden";

export interface BubbleThemeMeta {
  readonly key: BubbleThemeKey;
  readonly label: string;
  readonly subtitle: string;
  readonly swatchBg: string;
  readonly swatchAccent: string;
  readonly heartColors: readonly [string, string, string];
  readonly sealGlyph: string;
}

export const DEFAULT_GIFT_NOTE = '22,000 times "I love you" across every language.';

export const BUBBLE_THEMES: readonly BubbleThemeMeta[] = [
  {
    key: "washi",
    label: "Washi Seal",
    subtitle: "Kyoto paper & hanko",
    swatchBg: "linear-gradient(145deg, #fbf7f0, #f1e9db)",
    swatchAccent: "#b83b2a",
    heartColors: ["#c43225", "#e11d48", "#fb7185"],
    sealGlyph: "愛"
  },
  {
    key: "rose",
    label: "Rose Quartz",
    subtitle: "Blush frosted glass",
    swatchBg: "linear-gradient(145deg, #4b1232, #220617)",
    swatchAccent: "#f472b6",
    heartColors: ["#f472b6", "#fb7185", "#fbcfe8"],
    sealGlyph: "♥"
  },
  {
    key: "crimson",
    label: "Velvet Crimson",
    subtitle: "Burgundy silk & gold",
    swatchBg: "linear-gradient(145deg, #590a1d, #1c0208)",
    swatchAccent: "#fbbf24",
    heartColors: ["#fb7185", "#f43f5e", "#fde047"],
    sealGlyph: "♥"
  },
  {
    key: "midnight",
    label: "Midnight Gold",
    subtitle: "Noir satin & foil",
    swatchBg: "linear-gradient(145deg, #1b1b24, #09090d)",
    swatchAccent: "#e5c17b",
    heartColors: ["#e5c17b", "#fb7185", "#fde68a"],
    sealGlyph: "✦"
  }
];

export function getBubbleThemeMeta(key: BubbleThemeKey | undefined): BubbleThemeMeta {
  return BUBBLE_THEMES.find((item) => item.key === key) ?? BUBBLE_THEMES[0];
}
