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
  readonly scriptClassName?: string;
}

export function ThemesSettingsView({
  giftToken,
  scriptClassName = ""
}: ThemesSettingsViewProps) {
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
    <SettingsShell
      title="Color Themes"
      backHref={backHref}
      backLabel="Back to Settings"
      scriptClassName={scriptClassName}
    >
      <div className="mint-section-label">DEFAULT FLOWER COLOR</div>
      <section className="mint-card mint-list-card" aria-label="Auto theme option">
        <div className="mint-list-row mint-row-static">
          <span className="mint-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3.5c3.8 4.4 6 7.8 6 10.7a6 6 0 11-12 0c0-2.9 2.2-6.3 6-10.7z"
              />
            </svg>
          </span>
          <span className="mint-row-title">Auto Theme per Flower</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle auto palette per flower"
            aria-checked={settings.palette === null}
            className={`mint-switch${settings.palette === null ? " on" : ""}`}
            onClick={() =>
              selectPalette(settings.palette === null ? "rose" : null)
            }
          >
            <span className="mint-switch-knob" />
          </button>
        </div>
      </section>

      <div className="mint-section-label">CURATED BOTANICAL PALETTES (9)</div>
      <section className="mint-card mint-list-card" aria-label="Botanical themes list">
        {PALETTE_SWATCH_STYLES.map((sw) => {
          const cfg = PALETTES[sw.key];
          const isSelected = settings.palette === sw.key;
          return (
            <button
              key={sw.key}
              type="button"
              className={`mint-list-row mint-theme-pick-row${isSelected ? " active" : ""}`}
              onClick={() => selectPalette(sw.key)}
            >
              <span
                className="mint-theme-orb-lg"
                style={{ background: sw.gradient }}
                aria-hidden="true"
              />
              <span className="mint-theme-copy">
                <strong>{sw.label}</strong>
                <small>{sw.toneNote}</small>
                <span className="mint-theme-stops" aria-hidden="true">
                  <i style={{ background: cfg.baseDark }} />
                  <i style={{ background: cfg.midTone }} />
                  <i style={{ background: cfg.tipTone }} />
                  <i style={{ background: cfg.edgeGlow }} />
                </span>
              </span>
              <span className={`mint-theme-status${isSelected ? " active" : ""}`}>
                {isSelected ? "Active" : "Select"}
              </span>
            </button>
          );
        })}
      </section>
    </SettingsShell>
  );
}
