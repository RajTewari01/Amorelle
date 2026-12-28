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
import type { AtmosphereKey, SpeciesKey } from "@/types/garden";

interface BackgroundSettingsViewProps {
  readonly giftToken: string | null;
  readonly species?: SpeciesKey | null;
  readonly scriptClassName?: string;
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

function ColorWheelTrioIcon() {
  return (
    <svg viewBox="0 0 24 24" className="cu-trio-icon" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="8.5" r="4.2" />
      <circle cx="9.2" cy="14" r="4.2" />
      <circle cx="14.8" cy="14" r="4.2" />
    </svg>
  );
}

export function BackgroundSettingsView({
  giftToken,
  species = null,
  scriptClassName = ""
}: BackgroundSettingsViewProps) {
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

  const backHref = buildSettingsHref("/settings", giftToken, species);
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
    <SettingsShell
      title="Background Color"
      backHref={backHref}
      backLabel="Back to Settings"
      scriptClassName={scriptClassName}
    >
      <div className="cu-section-label">MAKE YOUR OWN GRADIENT</div>
      <section className="cu-card cu-bg-builder-card" aria-label="Custom gradient builder">
        <div className="cu-bg-preview" style={{ background: livePreviewCss }}>
          <span className="cu-bg-preview-tag">
            {settings.customBg === livePreviewCss || appliedToast
              ? "Active on Garden"
              : "Preview"}
          </span>
        </div>

        <div className="cu-list-row cu-row-static cu-row-inline">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3.5c3.8 4.4 6 7.8 6 10.7a6 6 0 11-12 0c0-2.9 2.2-6.3 6-10.7z"
              />
            </svg>
          </span>
          <span className="cu-row-title">Primary Color</span>
          <label className="cu-color-meta">
            <input
              type="color"
              value={colorOne}
              onChange={(e) => setColorOne(e.target.value)}
              aria-label="Primary gradient color"
            />
            <ColorWheelTrioIcon />
          </label>
        </div>

        <div className="cu-list-row cu-row-static cu-row-inline">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 12h2l2-5 3 10 2.5-7 2 4 2-2h4.5"
              />
            </svg>
          </span>
          <span className="cu-row-title">Edge Color</span>
          <label className="cu-color-meta">
            <input
              type="color"
              value={colorTwo}
              onChange={(e) => setColorTwo(e.target.value)}
              aria-label="Secondary gradient color"
            />
            <ColorWheelTrioIcon />
          </label>
        </div>

        <div className="cu-grad-mode-row" role="group" aria-label="Gradient direction">
          {(
            [
              { id: "radial", label: "Radial Glow" },
              { id: "vertical", label: "Linear" },
              { id: "diagonal", label: "Diagonal" }
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`cu-atmo-chip${gradientStyle === mode.id ? " active" : ""}`}
              onClick={() => setGradientStyle(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="cu-primary-apply-btn"
          onClick={() => applyCustomGradient(livePreviewCss)}
        >
          {appliedToast ? "Applied to Garden ✓" : "Use Custom Gradient"}
        </button>
      </section>

      <div className="cu-section-label">CHOOSE COLOR BY THEME</div>
      <section className="cu-card cu-bg-themes-card" aria-label="Theme color backgrounds">
        <div className="cu-theme-color-grid">
          {PALETTE_SWATCH_STYLES.map((sw) => {
            const pal = PALETTES[sw.key];
            const themeGradient = buildGradientCss(pal.midTone, pal.baseDark, "radial");
            const isActive = settings.customBg === themeGradient;
            return (
              <button
                key={sw.key}
                type="button"
                className={`cu-palette-chip${isActive ? " active" : ""}`}
                onClick={() => {
                  setColorOne(pal.midTone);
                  setColorTwo(pal.baseDark);
                  setGradientStyle("radial");
                  applyCustomGradient(themeGradient);
                }}
              >
                <span className="cu-palette-dot" style={{ background: themeGradient }} />
                <span className="cu-palette-name">{sw.label}</span>
              </button>
            );
          })}
        </div>

        <div className="cu-calib-divider" />

        <div className="cu-atmo-strip cu-atmo-strip-flush">
          {ATMOSPHERE_KEYS.map((key) => {
            const item = ATMOSPHERE_BACKGROUNDS[key];
            const isSelected = !settings.customBg && settings.atmosphere === key;
            return (
              <button
                key={key}
                type="button"
                className={`cu-atmo-chip${isSelected ? " active" : ""}`}
                onClick={() => chooseAtmosphere(key)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>
    </SettingsShell>
  );
}
