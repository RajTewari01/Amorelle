"use client";

import { useSyncExternalStore } from "react";
import { SettingsShell } from "@/components/settings/SettingsShell";
import { PALETTES, PALETTE_SWATCH_STYLES } from "@/data/palettes";
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  saveGardenSettings,
  subscribeGardenSettings
} from "@/lib/gardenSettings";
import { buildSettingsHref } from "@/lib/settingsPageHelpers";
import type { PaletteKey } from "@/types/garden";

interface ThemesSettingsViewProps {
  readonly giftToken: string | null;
}

function CheckmarkSvg() {
  return (
    <svg viewBox="0 0 24 24" className="ios-check-icon" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function ThemesSettingsView({ giftToken }: ThemesSettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const backHref = buildSettingsHref("/settings", giftToken);

  const selectPalette = (palette: PaletteKey | null) => {
    saveGardenSettings({ ...settings, palette });
  };

  return (
    <SettingsShell title="Flower Color Theme" backHref={backHref} backText="Settings">
      <section className="ios-card ios-group" aria-label="Auto theme option">
        <div className="ios-row">
          <span className="ios-row-label">Auto Theme per Flower</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Auto Theme per Flower"
            aria-checked={settings.palette === null}
            className={`ios-switch${settings.palette === null ? " on" : ""}`}
            onClick={() =>
              selectPalette(settings.palette === null ? "rose" : null)
            }
          >
            <span className="ios-switch-knob" />
          </button>
        </div>
      </section>

      <div className="ios-section-header">FLOWER COLOR PALETTES (9)</div>
      <section className="ios-card ios-group" aria-label="Flower color palettes">
        {PALETTE_SWATCH_STYLES.map((sw) => {
          const cfg = PALETTES[sw.key];
          const isSelected = settings.palette === sw.key;
          return (
            <button
              key={sw.key}
              type="button"
              className="ios-row ios-row-link ios-theme-row"
              onClick={() => selectPalette(sw.key)}
            >
              <span
                className="ios-palette-orb"
                style={{ background: sw.gradient }}
                aria-hidden="true"
              />
              <span className="ios-theme-meta">
                <span className="ios-row-label">{sw.label}</span>
                <span className="ios-theme-sub">{sw.toneNote}</span>
                <span className="ios-theme-stops" aria-hidden="true">
                  <i style={{ background: cfg.baseDark }} />
                  <i style={{ background: cfg.midTone }} />
                  <i style={{ background: cfg.tipTone }} />
                  <i style={{ background: cfg.edgeGlow }} />
                </span>
              </span>
              {isSelected ? <CheckmarkSvg /> : null}
            </button>
          );
        })}
      </section>
    </SettingsShell>
  );
}
