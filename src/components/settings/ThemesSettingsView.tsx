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
import type { PaletteKey, SpeciesKey } from "@/types/garden";

interface ThemesSettingsViewProps {
  readonly giftToken: string | null;
  readonly species?: SpeciesKey | null;
  readonly scriptClassName?: string;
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

export function ThemesSettingsView({
  giftToken,
  species = null,
  scriptClassName = ""
}: ThemesSettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const backHref = buildSettingsHref("/settings", giftToken, species);
  const activePalKey: PaletteKey = settings.palette ?? "rose";
  const activePal = PALETTES[activePalKey];

  const selectPalette = (palette: PaletteKey | null) => {
    saveGardenSettings({ ...settings, palette });
  };

  return (
    <SettingsShell
      title="Flower Color Theme"
      backHref={backHref}
      backLabel="Back to Settings"
      scriptClassName={scriptClassName}
    >
      <div className="cu-section-label">COLOR MODE</div>
      <section className="cu-card cu-list-card" aria-label="Theme color mode">
        <div className="cu-list-row cu-row-static">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3.5c3.8 4.4 6 7.8 6 10.7a6 6 0 11-12 0c0-2.9 2.2-6.3 6-10.7z"
              />
            </svg>
          </span>
          <span className="cu-row-title">Active Color Tint</span>
          <span className="cu-row-meta">
            <span
              className="cu-solid-dot"
              style={{ background: settings.palette ? activePal.uiAccent : "#141a17" }}
            />
            <ColorWheelTrioIcon />
          </span>
        </div>

        <div className="cu-list-row cu-row-static">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 12h2l2-5 3 10 2.5-7 2 4 2-2h4.5"
              />
            </svg>
          </span>
          <span className="cu-row-title">Auto per Flower</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Auto Theme per Flower"
            aria-checked={settings.palette === null}
            className={`cu-switch${settings.palette === null ? " on" : ""}`}
            onClick={() =>
              selectPalette(settings.palette === null ? "rose" : null)
            }
          >
            <span className="cu-switch-knob" />
          </button>
        </div>
      </section>

      <div className="cu-section-label">CURATED PALETTES (9)</div>
      <section className="cu-card cu-list-card" aria-label="Flower palettes">
        {PALETTE_SWATCH_STYLES.map((sw) => {
          const cfg = PALETTES[sw.key];
          const isSelected = settings.palette === sw.key;
          return (
            <button
              key={sw.key}
              type="button"
              className={`cu-list-row cu-theme-pick-row${isSelected ? " active" : ""}`}
              onClick={() => selectPalette(sw.key)}
            >
              <span
                className="cu-theme-orb-lg"
                style={{ background: sw.gradient }}
                aria-hidden="true"
              />
              <span className="cu-theme-copy">
                <strong>{sw.label}</strong>
                <small>{sw.toneNote}</small>
                <span className="cu-theme-stops" aria-hidden="true">
                  <i style={{ background: cfg.baseDark }} />
                  <i style={{ background: cfg.midTone }} />
                  <i style={{ background: cfg.tipTone }} />
                  <i style={{ background: cfg.edgeGlow }} />
                </span>
              </span>
              <span className={`cu-theme-status${isSelected ? " active" : ""}`}>
                {isSelected ? "Active" : "Select"}
              </span>
            </button>
          );
        })}
      </section>
    </SettingsShell>
  );
}
