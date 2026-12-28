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

export function BackgroundSettingsView({
  giftToken,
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
    <SettingsShell
      title="Background"
      backHref={backHref}
      backLabel="Back to Settings"
      scriptClassName={scriptClassName}
    >
      {/* Part 1: Make Your Own Custom Gradient */}
      <div className="mint-section-label">MAKE YOUR OWN GRADIENT</div>
      <section className="mint-card mint-bg-builder-card" aria-label="Custom gradient builder">
        <div
          className="mint-bg-preview"
          style={{ background: livePreviewCss }}
        >
          <span className="mint-bg-preview-tag">
            {settings.customBg === livePreviewCss || appliedToast
              ? "Active on Garden"
              : "Live Preview"}
          </span>
        </div>

        <div className="mint-color-pickers">
          <label className="mint-color-well">
            <span className="mint-color-well-label">Center / Top</span>
            <span className="mint-color-well-input-row">
              <input
                type="color"
                value={colorOne}
                onChange={(e) => setColorOne(e.target.value)}
                aria-label="Primary gradient color"
              />
              <code>{colorOne.toUpperCase()}</code>
            </span>
          </label>

          <label className="mint-color-well">
            <span className="mint-color-well-label">Outer / Bottom</span>
            <span className="mint-color-well-input-row">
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

        <div className="mint-grad-mode-row" role="group" aria-label="Gradient direction">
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
              className={`mint-atmo-chip${gradientStyle === mode.id ? " active" : ""}`}
              onClick={() => setGradientStyle(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="mint-bg-builder-actions">
          <button
            type="button"
            className="mint-primary-apply-btn"
            onClick={() => applyCustomGradient(livePreviewCss)}
          >
            {appliedToast ? "Applied to Garden ✓" : "Use This Gradient"}
          </button>
        </div>
      </section>

      {/* Part 2: Choose Background Color by Theme */}
      <div className="mint-section-label">CHOOSE COLOR BY THEME</div>
      <section className="mint-card mint-bg-themes-card" aria-label="Theme color backgrounds">
        <div className="mint-theme-color-grid">
          {PALETTE_SWATCH_STYLES.map((sw) => {
            const pal = PALETTES[sw.key];
            const themeGradient = buildGradientCss(pal.midTone, pal.baseDark, "radial");
            const isActive = settings.customBg === themeGradient;
            return (
              <button
                key={sw.key}
                type="button"
                className={`mint-palette-chip${isActive ? " active" : ""}`}
                onClick={() => {
                  setColorOne(pal.midTone);
                  setColorTwo(pal.baseDark);
                  setGradientStyle("radial");
                  applyCustomGradient(themeGradient);
                }}
              >
                <span
                  className="mint-palette-dot"
                  style={{ background: themeGradient }}
                />
                <span className="mint-palette-name">{sw.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mint-calib-divider" />

        <div className="mint-atmo-strip mint-atmo-strip-flush">
          {ATMOSPHERE_KEYS.map((key) => {
            const item = ATMOSPHERE_BACKGROUNDS[key];
            const isSelected = !settings.customBg && settings.atmosphere === key;
            return (
              <button
                key={key}
                type="button"
                className={`mint-atmo-chip${isSelected ? " active" : ""}`}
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
