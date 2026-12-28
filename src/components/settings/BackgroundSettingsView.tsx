"use client";

import { useState, useSyncExternalStore } from "react";
import { SettingsShell } from "@/components/settings/SettingsShell";
import {
  ATMOSPHERE_BACKGROUNDS,
  PALETTES,
  PALETTE_SWATCH_STYLES
} from "@/data/palettes";
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  saveGardenSettings,
  subscribeGardenSettings
} from "@/lib/gardenSettings";
import { buildSettingsHref } from "@/lib/settingsPageHelpers";
import type { AtmosphereKey } from "@/types/garden";

interface BackgroundSettingsViewProps {
  readonly giftToken: string | null;
}

type GradientStyle = "radial" | "vertical" | "diagonal";

const ATMOSPHERE_KEYS: readonly AtmosphereKey[] = [
  "obsidian",
  "velvetNight",
  "botanicalMoss",
  "roseMist"
];

function extractGradientSeed(customBg: string | null): {
  c1: string;
  c2: string;
  style: GradientStyle;
} {
  if (!customBg) {
    return { c1: "#2a0918", c2: "#050106", style: "radial" };
  }
  const hexes = customBg.match(/#[0-9a-fA-F]{6}/g);
  const c1 = hexes?.[0] ?? "#2a0918";
  const c2 = hexes?.[1] ?? c1;
  const style: GradientStyle = customBg.startsWith("linear-gradient(145deg")
    ? "diagonal"
    : customBg.startsWith("linear-gradient")
      ? "vertical"
      : "radial";
  return { c1, c2, style };
}

function buildGradientCss(c1: string, c2: string, style: GradientStyle): string {
  if (style === "vertical") {
    return `linear-gradient(180deg, ${c1} 0%, ${c2} 100%)`;
  }
  if (style === "diagonal") {
    return `linear-gradient(145deg, ${c1} 0%, ${c2} 100%)`;
  }
  return `radial-gradient(circle at 50% 45%, ${c1} 0%, ${c2} 88%)`;
}

function CheckmarkSvg() {
  return (
    <svg viewBox="0 0 24 24" className="ios-check-icon" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function BackgroundSettingsView({ giftToken }: BackgroundSettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const [seed] = useState(() => extractGradientSeed(settings.customBg));
  const [colorOne, setColorOne] = useState(seed.c1);
  const [colorTwo, setColorTwo] = useState(seed.c2);
  const [gradientStyle, setGradientStyle] = useState<GradientStyle>(seed.style);
  const [appliedToast, setAppliedToast] = useState(false);

  const backHref = buildSettingsHref("/settings", giftToken);
  const livePreviewCss = buildGradientCss(colorOne, colorTwo, gradientStyle);

  const applyCustomGradient = (nextCss: string) => {
    saveGardenSettings({ ...settings, customBg: nextCss });
    setAppliedToast(true);
    window.setTimeout(() => setAppliedToast(false), 1800);
  };

  const chooseAtmosphere = (key: AtmosphereKey) => {
    saveGardenSettings({ ...settings, atmosphere: key, customBg: null });
    setAppliedToast(false);
  };

  return (
    <SettingsShell title="Background Color" backHref={backHref} backText="Settings">
      <div className="ios-section-header">MAKE YOUR OWN GRADIENT</div>
      <section className="ios-card ios-pad-card" aria-label="Custom gradient builder">
        <div className="ios-grad-preview" style={{ background: livePreviewCss }}>
          <span className="ios-grad-badge">
            {settings.customBg === livePreviewCss || appliedToast ? "Active" : "Preview"}
          </span>
        </div>

        <div className="ios-color-pair">
          <label className="ios-color-field">
            <span className="ios-color-caption">Color 1</span>
            <span className="ios-color-ctrl">
              <input
                type="color"
                value={colorOne}
                onChange={(e) => setColorOne(e.target.value)}
                aria-label="Primary gradient color"
              />
              <code>{colorOne.toUpperCase()}</code>
            </span>
          </label>

          <label className="ios-color-field">
            <span className="ios-color-caption">Color 2</span>
            <span className="ios-color-ctrl">
              <input
                type="color"
                value={colorTwo}
                onChange={(e) => setColorTwo(e.target.value)}
                aria-label="Secondary gradient color"
              />
              <code>{colorTwo.toUpperCase()}</code>
            </span>
          </label>
        </div>

        <div className="ios-segmented" role="group" aria-label="Gradient direction">
          {(
            [
              { id: "radial", label: "Radial" },
              { id: "vertical", label: "Linear" },
              { id: "diagonal", label: "Diagonal" }
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`ios-seg-btn${gradientStyle === mode.id ? " active" : ""}`}
              onClick={() => setGradientStyle(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="ios-primary-btn"
          onClick={() => applyCustomGradient(livePreviewCss)}
        >
          {appliedToast ? "Applied to Garden" : "Apply Custom Gradient"}
        </button>
      </section>

      <div className="ios-section-header">CHOOSE BY THEME COLOR</div>
      <section className="ios-card ios-group" aria-label="Theme color backgrounds">
        {PALETTE_SWATCH_STYLES.map((sw) => {
          const pal = PALETTES[sw.key];
          const themeGradient = buildGradientCss(pal.midTone, pal.baseDark, "radial");
          const isActive = settings.customBg === themeGradient;
          return (
            <button
              key={sw.key}
              type="button"
              className="ios-row ios-row-link ios-theme-row"
              onClick={() => {
                setColorOne(pal.midTone);
                setColorTwo(pal.baseDark);
                setGradientStyle("radial");
                applyCustomGradient(themeGradient);
              }}
            >
              <span
                className="ios-palette-orb ios-palette-orb-sm"
                style={{ background: themeGradient }}
                aria-hidden="true"
              />
              <span className="ios-row-label">{sw.label}</span>
              {isActive ? <CheckmarkSvg /> : null}
            </button>
          );
        })}
      </section>

      <div className="ios-section-header">PRESET MOODS</div>
      <section className="ios-card ios-group" aria-label="Mood presets">
        {ATMOSPHERE_KEYS.map((key) => {
          const item = ATMOSPHERE_BACKGROUNDS[key];
          const isSelected = !settings.customBg && settings.atmosphere === key;
          return (
            <button
              key={key}
              type="button"
              className="ios-row ios-row-link ios-theme-row"
              onClick={() => chooseAtmosphere(key)}
            >
              <span className="ios-row-label">{item.label}</span>
              {isSelected ? <CheckmarkSvg /> : null}
            </button>
          );
        })}
      </section>
    </SettingsShell>
  );
}
