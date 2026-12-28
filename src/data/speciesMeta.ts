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
    headTiltX: 0.88,
    defaultRadiusDesktop: 8.1,
    defaultRadiusMobile: 9.8,
    headY: 0.24
  },
  lotus: {
    name: "Lotus",
    defaultPalette: "rose",
    headTiltX: 0.62,
    defaultRadiusDesktop: 8.3,
    defaultRadiusMobile: 10.0,
    headY: 0.22
  },
  sunflower: {
    name: "Sunflower",
    defaultPalette: "gold",
    headTiltX: 0.96,
    defaultRadiusDesktop: 8.6,
    defaultRadiusMobile: 10.4,
    headY: 0.28
  },
  lily: {
    name: "Lily",
    defaultPalette: "crimson",
    headTiltX: 0.78,
    defaultRadiusDesktop: 8.4,
    defaultRadiusMobile: 10.2,
    headY: 0.16
  },
  sakura: {
    name: "Sakura",
    defaultPalette: "blush",
    headTiltX: 0.94,
    defaultRadiusDesktop: 7.4,
    defaultRadiusMobile: 9.0,
    headY: 0.3
  },
  bouquet: {
    name: "Bouquet",
    defaultPalette: "rose",
    headTiltX: 0.24,
    defaultRadiusDesktop: 12.2,
    defaultRadiusMobile: 15.2,
    headY: 0.42
  }
};
