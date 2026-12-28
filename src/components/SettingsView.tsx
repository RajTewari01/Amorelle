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
  const languagesHref = buildSettingsHref("/settings/languages", giftToken);

  const activeThemeLabel = settings.palette
    ? PALETTE_SWATCH_STYLES.find((s) => s.key === settings.palette)?.label ?? "Rose"
    : "Auto";
  const bgDisplayLabel = settings.customBg
    ? "Custom"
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
      showFooter
    >
      {/* Asymmetrical 2-Column Cupertino Bento Grid (zero colors shown, zero heartbeat/Bloom) */}
      <div className="cu-bento-grid">
        <Link href={backHref} className="cu-card cu-bento-tall">
          <div className="cu-bento-top">
            <span className="cu-icon-tile" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="12" cy="12" r="2.6" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3.5c1.8 2 1.8 4.4 0 5.9-1.8-1.5-1.8-3.9 0-5.9zm0 17c1.8-2 1.8-4.4 0-5.9-1.8 1.5-1.8 3.9 0 5.9zm8.5-8.5c-2-1.8-4.4-1.8-5.9 0 1.5 1.8 3.9 1.8 5.9 0zm-17 0c2-1.8 4.4-1.8 5.9 0-1.5 1.8-3.9 1.8-5.9 0z"
                />
              </svg>
            </span>
            <span className="cu-bento-big">6</span>
          </div>
          <div className="cu-bento-foot">
            <div className="cu-bento-name">Garden</div>
            <div className="cu-bento-sub">22,000 petal phrases</div>
          </div>
        </Link>

        <Link href={themesHref} className="cu-card cu-bento-mini">
          <span className="cu-mini-label">Theme</span>
          <span className="cu-mini-right">
            <span className="cu-mini-val">{activeThemeLabel}</span>
            <span className="cu-chev" aria-hidden="true">›</span>
          </span>
        </Link>

        {/* Non-clickable static counter pill showing numbers only */}
        <div className="cu-card cu-bento-mini cu-bento-static">
          <span className="cu-mini-label">Langs</span>
          <span className="cu-mini-num">120</span>
        </div>
      </div>

      {/* Section 1: Appearance (Color dots intentionally omitted from main /settings overview) */}
      <div className="cu-section-label">APPEARANCE</div>
      <section className="cu-card cu-list-card" aria-label="Appearance settings">
        <Link href={themesHref} className="cu-list-row">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3.5c3.8 4.4 6 7.8 6 10.7a6 6 0 11-12 0c0-2.9 2.2-6.3 6-10.7z"
              />
            </svg>
          </span>
          <span className="cu-row-title">Flower Color Theme</span>
          <span className="cu-row-meta">
            <span>{activeThemeLabel}</span>
            <span className="cu-chev" aria-hidden="true">›</span>
          </span>
        </Link>

        <Link href={backgroundHref} className="cu-list-row">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
              />
            </svg>
          </span>
          <span className="cu-row-title">Background Color</span>
          <span className="cu-row-meta">
            <span>{bgDisplayLabel}</span>
            <span className="cu-chev" aria-hidden="true">›</span>
          </span>
        </Link>
      </section>

      {/* Section 2: Preferences (Languages + Toggles + Reset) */}
      <div className="cu-section-label">PREFERENCES</div>
      <section className="cu-card cu-list-card" aria-label="Garden preferences">
        <Link href={languagesHref} className="cu-list-row">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
            </svg>
          </span>
          <span className="cu-row-title">Languages</span>
          <span className="cu-row-meta">
            <span>{settings.featuredLanguage ?? "All 120"}</span>
            <span className="cu-chev" aria-hidden="true">⇅</span>
          </span>
        </Link>

        <div className="cu-list-row cu-row-static">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 12a8 8 0 0113.657-5.657L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.657 5.657L4 15.5M4 20v-4.5h4.5"
              />
            </svg>
          </span>
          <span className="cu-row-title">Auto-Spin</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Auto-Spin"
            aria-checked={settings.autoRotate}
            className={`cu-switch${settings.autoRotate ? " on" : ""}`}
            onClick={() => update({ autoRotate: !settings.autoRotate })}
          >
            <span className="cu-switch-knob" />
          </button>
        </div>

        <div className="cu-list-row cu-row-static">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="6.5" />
              <path strokeLinecap="round" d="M16 16l4 4M11 8.5v5M8.5 11h5" />
            </svg>
          </span>
          <span className="cu-row-title">Close-Up View</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Close-Up View"
            aria-checked={settings.closeUp}
            className={`cu-switch cu-switch-indigo${settings.closeUp ? " on" : ""}`}
            onClick={() => update({ closeUp: !settings.closeUp })}
          >
            <span className="cu-switch-knob" />
          </button>
        </div>

        <button
          type="button"
          className="cu-list-row"
          onClick={() => saveGardenSettings(DEFAULT_GARDEN_SETTINGS)}
        >
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5"
              />
            </svg>
          </span>
          <span className="cu-row-title">Reset Defaults</span>
          <span className="cu-row-meta">
            <span className="cu-chev" aria-hidden="true">›</span>
          </span>
        </button>
      </section>
    </SettingsShell>
  );
}
