import type { BubbleThemeKey } from "@/types/garden";

export interface BubbleThemeMeta {
  readonly key: BubbleThemeKey;
  readonly label: string;
  readonly imageSrc?: string;
  readonly aspectRatio?: string;
}

export const DEFAULT_GIFT_NOTE = '22,000 times "I love you" across every language.';

export const BUBBLE_THEMES: readonly BubbleThemeMeta[] = [
  {
    key: "washi",
    label: "Washi"
  },
  {
    key: "pink_bow",
    label: "Pink Bow",
    imageSrc: "/images/bubbles/bubble_1_pink_bow_tulips.png",
    aspectRatio: "717 / 487"
  },
  {
    key: "green_butterflies",
    label: "Butterflies",
    imageSrc: "/images/bubbles/bubble_2_green_butterflies.png",
    aspectRatio: "675 / 280"
  },
  {
    key: "purple_floral",
    label: "Floral",
    imageSrc: "/images/bubbles/bubble_3_purple_floral.png",
    aspectRatio: "672 / 419"
  },
  {
    key: "sketch_quote",
    label: "Sketch",
    imageSrc: "/images/bubbles/bubble_4_sketch_quote.png",
    aspectRatio: "500 / 333"
  }
];

export const BUBBLE_THEME_BY_KEY: ReadonlyMap<BubbleThemeKey, BubbleThemeMeta> = new Map(
  BUBBLE_THEMES.map((item) => [item.key, item])
);

export function getBubbleThemeMeta(key: BubbleThemeKey | undefined): BubbleThemeMeta {
  return (key ? BUBBLE_THEME_BY_KEY.get(key) : undefined) ?? BUBBLE_THEMES[0];
}
