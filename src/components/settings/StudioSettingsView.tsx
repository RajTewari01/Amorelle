"use client";

import { useSyncExternalStore } from "react";
import { BeatingHeartArrowIcon } from "@/components/settings/BeatingHeartArrowIcon";
import { SettingsShell } from "@/components/settings/SettingsShell";
import {
  DEFAULT_GARDEN_SETTINGS,
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  saveGardenSettings,
  subscribeGardenSettings
} from "@/lib/gardenSettings";
import { buildSettingsHref } from "@/lib/settingsPageHelpers";

interface StudioSettingsViewProps {
  readonly giftToken: string | null;
  readonly scriptClassName?: string;
}

export function StudioSettingsView({
  giftToken,
  scriptClassName = ""
}: StudioSettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const backHref = buildSettingsHref("/settings", giftToken);
  const bloomPct = Math.round(((settings.bloom - 0.18) / (1.0 - 0.18)) * 100);

  const update = (patch: Partial<typeof settings>) => {
    saveGardenSettings({ ...settings, ...patch });
  };

  return (
    <SettingsShell
      title="Bloom Studio"
      backHref={backHref}
      backLabel="Back to Settings"
      scriptClassName={scriptClassName}
    >
      <div className="mint-section-label">CALIBRATION</div>
      <section className="mint-card mint-calibration-card" aria-label="Bloom calibration">
        <div className="mint-calib-block">
          <div className="mint-calib-head">
            <span className="mint-heart-tile mint-heart-tile-sm">
              <BeatingHeartArrowIcon />
            </span>
            <span className="mint-row-title">Bloom Openness ({bloomPct}%)</span>
          </div>

          <div className="mint-calib-slider-row">
            <button
              type="button"
              className="mint-step-arrow"
              aria-label="Decrease bloom"
              onClick={() =>
                update({ bloom: Math.max(0.18, Number((settings.bloom - 0.08).toFixed(2))) })
              }
            >
              ↓
            </button>
            <input
              type="range"
              min={0.18}
              max={1}
              step={0.01}
              value={settings.bloom}
              aria-label="Bloom Openness"
              className="mint-calib-range"
              style={{
                background: `linear-gradient(to right, #9e1d43 0%, #9e1d43 ${bloomPct}%, #ead8de ${bloomPct}%, #ead8de 100%)`
              }}
              onChange={(e) => update({ bloom: parseFloat(e.target.value) })}
            />
            <button
              type="button"
              className="mint-step-arrow"
              aria-label="Increase bloom"
              onClick={() =>
                update({ bloom: Math.min(1, Number((settings.bloom + 0.08).toFixed(2))) })
              }
            >
              ↑
            </button>
          </div>
        </div>

        <div className="mint-calib-divider" />

        <div className="mint-calib-block">
          <div className="mint-calib-head">
            <span className="mint-icon-tile" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="6.5" />
                <path strokeLinecap="round" d="M16 16l4 4M11 8.5v5M8.5 11h5" />
              </svg>
            </span>
            <span className="mint-row-title">
              Close-Up Macro ({settings.closeUp ? "Macro" : "Full"})
            </span>
            <button
              type="button"
              role="switch"
              aria-label="Toggle Macro Zoom"
              aria-checked={settings.closeUp}
              className={`mint-switch mint-switch-indigo${settings.closeUp ? " on" : ""}`}
              onClick={() => update({ closeUp: !settings.closeUp })}
            >
              <span className="mint-switch-knob" />
            </button>
          </div>
        </div>

        <div className="mint-calib-divider" />

        <button
          type="button"
          className="mint-reset-link"
          onClick={() => saveGardenSettings(DEFAULT_GARDEN_SETTINGS)}
        >
          Reset All Defaults
        </button>
      </section>
    </SettingsShell>
  );
}
