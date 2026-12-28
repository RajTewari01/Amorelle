import type { SpeciesKey, SpeciesMetaConfig } from "@/types/garden";

export const SPECIES_ORDER: readonly SpeciesKey[] = [
  "rose",
  "lotus",
  "sunflower",
  "lily",
  "sakura",
  "bouquet"
];

export const SPECIES_META: Record<SpeciesKey, SpeciesMetaConfig> = {
  rose: {
    name: "Rose",
    defaultPalette: "rose",
    headTiltX: 0.84,
    defaultRadiusDesktop: 10.2,
    defaultRadiusMobile: 12.2,
    headY: 0.16
  },
  lotus: {
    name: "Lotus",
    defaultPalette: "rose",
    headTiltX: 0.6,
    defaultRadiusDesktop: 10.4,
    defaultRadiusMobile: 12.4,
    headY: 0.15
  },
  sunflower: {
    name: "Sunflower",
    defaultPalette: "gold",
    headTiltX: 0.92,
    defaultRadiusDesktop: 10.8,
    defaultRadiusMobile: 12.8,
    headY: 0.2
  },
  lily: {
    name: "Lily",
    defaultPalette: "crimson",
    headTiltX: 0.76,
    defaultRadiusDesktop: 10.6,
    defaultRadiusMobile: 12.6,
    headY: 0.12
  },
  sakura: {
    name: "Sakura",
    defaultPalette: "blush",
    headTiltX: 0.9,
    defaultRadiusDesktop: 9.5,
    defaultRadiusMobile: 11.4,
    headY: 0.22
  },
  bouquet: {
    name: "Bouquet",
    defaultPalette: "rose",
    headTiltX: 0.22,
    defaultRadiusDesktop: 14.6,
    defaultRadiusMobile: 17.6,
    headY: 0.34
  }
};
