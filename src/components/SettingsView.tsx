"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { BeatingHeartArrowIcon } from "@/components/settings/BeatingHeartArrowIcon";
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
import type { PaletteKey } from "@/types/garden";

interface SettingsViewProps {
  readonly giftToken: string | null;
  readonly scriptClassName?: string;
}

export function SettingsView({ giftToken, scriptClassName = "" }: SettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const backHref = buildSettingsHref("/", giftToken);
  const themesHref = buildSettingsHref("/settings/themes", giftToken);
  const backgroundHref = buildSettingsHref("/settings/background", giftToken);
  const studioHref = buildSettingsHref("/settings/studio", giftToken);

  const bloomPct = Math.round(((settings.bloom - 0.18) / (1.0 - 0.18)) * 100);
  const activePalKey: PaletteKey = settings.palette ?? "rose";
  const activePal = PALETTES[activePalKey];
  const activePalSwatch =
    PALETTE_SWATCH_STYLES.find((s) => s.key === activePalKey) ?? PALETTE_SWATCH_STYLES[0];
  const bgDisplayLabel = settings.customBg
    ? "Custom Gradient"
    : ATMOSPHERE_BACKGROUNDS[settings.atmosphere].label;

  const update = (patch: Partial<typeof settings>) => {
    saveGardenSettings({ ...settings, ...patch });
  };

  return (
    <SettingsShell
      title="Settings"
      backHref={backHref}
      backLabel="Back to 3D Garden"
      scriptClassName={scriptClassName}
    >
      {/* Asymmetrical 2-Column Bento Telemetry Grid (no profile card) */}
      <div className="mint-bento-grid">
        <Link href={studioHref} className="mint-card mint-bento-tall">
          <div className="mint-bento-top">
            <span className="mint-heart-tile">
              <BeatingHeartArrowIcon />
            </span>
            <span className="mint-bento-big">{bloomPct}%</span>
          </div>
          <div className="mint-bento-foot">
            <div className="mint-bento-name">Bloom</div>
            <div className="mint-bento-sub">Tap to calibrate petals</div>
          </div>
        </Link>

        <Link href={themesHref} className="mint-card mint-bento-mini">
          <span className="mint-mini-label">Theme</span>
          <span className="mint-mini-right">
            <span className="mint-mini-val">
              {settings.palette ? activePalSwatch.label.split(" ")[0] : "Auto"}
            </span>
            <span
              className="mint-status-dot"
              style={{ background: activePal.uiAccent }}
            />
          </span>
        </Link>

        {/* Static non-interactive Languages count pill (numbers only, no icon, no redirect) */}
        <div className="mint-card mint-bento-mini mint-langs-static">
          <span className="mint-mini-label">Langs</span>
          <span className="mint-mini-num">120</span>
        </div>
      </div>

      {/* Section 1: Appearance -> dedicated endpoints */}
      <div className="mint-section-label">APPEARANCE</div>
      <section className="mint-card mint-list-card" aria-label="Appearance endpoints">
        <Link href={themesHref} className="mint-list-row">
          <span className="mint-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3.5c3.8 4.4 6 7.8 6 10.7a6 6 0 11-12 0c0-2.9 2.2-6.3 6-10.7z"
              />
            </svg>
          </span>
          <span className="mint-row-title">Color Theme</span>
          <span className="mint-row-meta">
            <span>{settings.palette ? activePalSwatch.label : "Auto per Flower"}</span>
            <span className="mint-swatch-dot" style={{ background: activePalSwatch.gradient }} />
            <span className="mint-chev" aria-hidden="true">›</span>
          </span>
        </Link>

        <Link href={backgroundHref} className="mint-list-row">
          <span className="mint-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
              />
            </svg>
          </span>
          <span className="mint-row-title">Background Color</span>
          <span className="mint-row-meta">
            <span>{bgDisplayLabel}</span>
            <span
              className="mint-swatch-dot"
              style={{
                background:
                  settings.customBg ||
                  ATMOSPHERE_BACKGROUNDS[settings.atmosphere].bg ||
                  activePalSwatch.gradient
              }}
            />
            <span className="mint-chev" aria-hidden="true">›</span>
          </span>
        </Link>
      </section>

      {/* Section 2: Preferences (Spotlight Language removed) */}
      <div className="mint-section-label">PREFERENCES</div>
      <section className="mint-card mint-list-card" aria-label="Garden preferences">
        <div className="mint-list-row mint-row-static">
          <span className="mint-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 12a8 8 0 0113.657-5.657L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.657 5.657L4 15.5M4 20v-4.5h4.5"
              />
            </svg>
          </span>
          <span className="mint-row-title">Auto-Spin</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Auto-Spin"
            aria-checked={settings.autoRotate}
            className={`mint-switch${settings.autoRotate ? " on" : ""}`}
            onClick={() => update({ autoRotate: !settings.autoRotate })}
          >
            <span className="mint-switch-knob" />
          </button>
        </div>

        <div className="mint-list-row mint-row-static">
          <span className="mint-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="6.5" />
              <path strokeLinecap="round" d="M16 16l4 4M11 8.5v5M8.5 11h5" />
            </svg>
          </span>
          <span className="mint-row-title">Close-Up View</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Close-Up Macro View"
            aria-checked={settings.closeUp}
            className={`mint-switch mint-switch-indigo${settings.closeUp ? " on" : ""}`}
            onClick={() => update({ closeUp: !settings.closeUp })}
          >
            <span className="mint-switch-knob" />
          </button>
        </div>

        <Link href={studioHref} className="mint-list-row">
          <span className="mint-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              <circle cx="9" cy="7" r="2" fill="currentColor" />
              <circle cx="15" cy="12" r="2" fill="currentColor" />
              <circle cx="10" cy="17" r="2" fill="currentColor" />
            </svg>
          </span>
          <span className="mint-row-title">Bloom Studio</span>
          <span className="mint-row-meta">
            <span>{bloomPct}%</span>
            <span className="mint-chev" aria-hidden="true">›</span>
          </span>
        </Link>
      </section>
    </SettingsShell>
  );
}
