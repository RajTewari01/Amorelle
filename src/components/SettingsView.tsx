"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SettingsShell } from "@/components/settings/SettingsShell";
import { ATMOSPHERE_BACKGROUNDS, PALETTE_SWATCH_STYLES } from "@/data/palettes";
import {
  DEFAULT_GARDEN_SETTINGS,
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  saveGardenSettings,
  subscribeGardenSettings
} from "@/lib/gardenSettings";
import { buildSettingsHref } from "@/lib/settingsPageHelpers";

interface SettingsViewProps {
  readonly giftToken: string | null;
}

function ChevronRightSvg() {
  return (
    <svg viewBox="0 0 24 24" className="ios-chevron" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function SettingsView({ giftToken }: SettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const backHref = buildSettingsHref("/", giftToken);
  const themesHref = buildSettingsHref("/settings/themes", giftToken);
  const backgroundHref = buildSettingsHref("/settings/background", giftToken);
  const languagesHref = buildSettingsHref("/settings/languages", giftToken);

  const activePalSwatch = settings.palette
    ? PALETTE_SWATCH_STYLES.find((s) => s.key === settings.palette)?.label ?? "Rose"
    : "Auto";
  const bgDisplayLabel = settings.customBg
    ? "Custom Gradient"
    : ATMOSPHERE_BACKGROUNDS[settings.atmosphere].label;

  const update = (patch: Partial<typeof settings>) => {
    saveGardenSettings({ ...settings, ...patch });
  };

  return (
    <SettingsShell title="Settings" backHref={backHref} backText="Garden" showFooter>
      {/* Compact 2-Pill Summary Row (Theme -> /settings/themes | static Langs 120 number badge) */}
      <div className="ios-bento-pair">
        <Link href={themesHref} className="ios-card ios-bento-pill">
          <span className="ios-bento-pill-label">Theme</span>
          <span className="ios-bento-pill-right">
            <span className="ios-muted-value">{activePalSwatch}</span>
            <ChevronRightSvg />
          </span>
        </Link>

        {/* Non-clickable static counter pill showing numbers only */}
        <div className="ios-card ios-bento-pill ios-bento-static">
          <span className="ios-bento-pill-label">Langs</span>
          <span className="ios-bento-number">120</span>
        </div>
      </div>

      {/* Section 1: Appearance (Zero colors rendered on main /settings overview) */}
      <div className="ios-section-header">APPEARANCE</div>
      <section className="ios-card ios-group" aria-label="Appearance settings">
        <Link href={themesHref} className="ios-row ios-row-link">
          <span className="ios-squircle ios-sq-rose" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3.5c3.8 4.4 6 7.8 6 10.7a6 6 0 11-12 0c0-2.9 2.2-6.3 6-10.7z"
              />
            </svg>
          </span>
          <span className="ios-row-label">Flower Color Theme</span>
          <span className="ios-row-right">
            <span className="ios-muted-value">{activePalSwatch}</span>
            <ChevronRightSvg />
          </span>
        </Link>

        <Link href={backgroundHref} className="ios-row ios-row-link">
          <span className="ios-squircle ios-sq-indigo" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
              />
            </svg>
          </span>
          <span className="ios-row-label">Background Color</span>
          <span className="ios-row-right">
            <span className="ios-muted-value">{bgDisplayLabel}</span>
            <ChevronRightSvg />
          </span>
        </Link>
      </section>

      {/* Section 2: Preferences (Includes Languages endpoint + Toggles) */}
      <div className="ios-section-header">PREFERENCES</div>
      <section className="ios-card ios-group" aria-label="Garden preferences">
        <Link href={languagesHref} className="ios-row ios-row-link">
          <span className="ios-squircle ios-sq-blue" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
            </svg>
          </span>
          <span className="ios-row-label">Languages</span>
          <span className="ios-row-right">
            <span className="ios-muted-value">
              {settings.featuredLanguage ?? "120 Languages"}
            </span>
            <ChevronRightSvg />
          </span>
        </Link>

        <div className="ios-row">
          <span className="ios-squircle ios-sq-green" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 12a8 8 0 0113.657-5.657L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.657 5.657L4 15.5M4 20v-4.5h4.5"
              />
            </svg>
          </span>
          <span className="ios-row-label">Auto-Spin</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Auto-Spin"
            aria-checked={settings.autoRotate}
            className={`ios-switch${settings.autoRotate ? " on" : ""}`}
            onClick={() => update({ autoRotate: !settings.autoRotate })}
          >
            <span className="ios-switch-knob" />
          </button>
        </div>

        <div className="ios-row">
          <span className="ios-squircle ios-sq-orange" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="6.5" />
              <path strokeLinecap="round" d="M16 16l4 4M11 8.5v5M8.5 11h5" />
            </svg>
          </span>
          <span className="ios-row-label">Close-Up View</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Close-Up View"
            aria-checked={settings.closeUp}
            className={`ios-switch${settings.closeUp ? " on" : ""}`}
            onClick={() => update({ closeUp: !settings.closeUp })}
          >
            <span className="ios-switch-knob" />
          </button>
        </div>
      </section>

      {/* Section 3: Apple-style Destructive / Reset Group */}
      <section className="ios-card ios-group" aria-label="Reset settings">
        <button
          type="button"
          className="ios-row ios-row-center ios-reset-btn"
          onClick={() => saveGardenSettings(DEFAULT_GARDEN_SETTINGS)}
        >
          Reset All Settings
        </button>
      </section>
    </SettingsShell>
  );
}
