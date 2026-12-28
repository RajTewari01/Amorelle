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
      {/* Asymmetrical 2-Column Cupertino Bento Grid */}
      <div className="cu-bento-grid">
        <Link
          href={backHref}
          className="cu-card cu-bento-tall cu-bento-heartbeat"
          aria-label="Back to 3D Garden"
        >
          <svg
            viewBox="0 0 220 128"
            className="cu-hb-svg"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cuHbArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(225, 29, 72, 0.22)" />
                <stop offset="100%" stopColor="rgba(225, 29, 72, 0.0)" />
              </linearGradient>
              <linearGradient id="cuHbHeart" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="55%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#9f1239" />
              </linearGradient>
            </defs>

            {/* Subtle area fill beneath continuous EKG heartbeat trace */}
            <path
              d="M0,84 L52,84 L62,74 L70,84 L82,84 L90,96 L102,26 L114,110 L124,68 L132,84 L152,84 L162,74 L172,84 L220,84 L220,128 L0,128 Z"
              fill="url(#cuHbArea)"
            />

            {/* Faint resting reference EKG track */}
            <path
              d="M0,84 L52,84 L62,74 L70,84 L82,84 L90,96 L102,26 L114,110 L124,68 L132,84 L152,84 L162,74 L172,84 L220,84"
              fill="none"
              stroke="rgba(159, 18, 57, 0.16)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Live animated crimson heartbeat pulse sweeping across the whole rectangle */}
            <path
              className="cu-hb-trace"
              pathLength={100}
              d="M0,84 L52,84 L62,74 L70,84 L82,84 L90,96 L102,26 L114,110 L124,68 L132,84 L152,84 L162,74 L172,84 L220,84"
              fill="none"
              stroke="#e11d48"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Gently pulsing heart nestled cleanly in the upper-left corner */}
            <path
              className="cu-hb-heart"
              d="M28,40 C26.6,40 16,32.6 16,25 C16,20.8 19,17.5 23,17.5 C25.3,17.5 27.2,18.7 28,20.2 C28.8,18.7 30.7,17.5 33,17.5 C37,17.5 40,20.8 40,25 C40,32.6 29.4,40 28,40 Z"
              fill="url(#cuHbHeart)"
            />
          </svg>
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
