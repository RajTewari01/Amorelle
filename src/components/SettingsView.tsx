"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SettingsShell } from "@/components/settings/SettingsShell";
import {
  AMORELLE_APK_DOWNLOAD_PATH,
  AMORELLE_APK_FILENAME
} from "@/data/ownerPortfolio";
import { ATMOSPHERE_BACKGROUNDS, PALETTE_SWATCH_BY_KEY } from "@/data/palettes";
import {
  DEFAULT_GARDEN_SETTINGS,
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  saveGardenSettings,
  subscribeGardenSettings
} from "@/lib/gardenSettings";
import { buildSettingsHref } from "@/lib/settingsPageHelpers";

import type { SpeciesKey } from "@/types/garden";

interface SettingsViewProps {
  readonly giftToken: string | null;
  readonly species?: SpeciesKey | null;
  readonly scriptClassName?: string;
}

export function SettingsView({
  giftToken,
  species = null,
  scriptClassName = ""
}: SettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const backHref = buildSettingsHref("/", giftToken, species ?? settings.species);
  const themesHref = buildSettingsHref("/settings/themes", giftToken, species ?? settings.species);
  const backgroundHref = buildSettingsHref("/settings/background", giftToken, species ?? settings.species);
  const languagesHref = buildSettingsHref("/settings/languages", giftToken, species ?? settings.species);
  const ownerHref = buildSettingsHref("/settings/owner-description", giftToken, species ?? settings.species);

  const activeThemeLabel = settings.palette
    ? PALETTE_SWATCH_BY_KEY.get(settings.palette)?.label ?? "Rose"
    : "Auto";
  const bgDisplayLabel = settings.customBg
    ? "Custom"
    : ATMOSPHERE_BACKGROUNDS[settings.atmosphere].label;

  const update = (patch: Partial<typeof settings>) => {
    saveGardenSettings({ ...settings, ...patch });
  };

  const hbWavePath =
    "M0,86 L34,86 Q42,78 49,86 L62,86 L70,96 L82,22 L94,112 L106,65 L116,86 Q128,76 138,86 L154,86 L164,74 L175,86 L220,86";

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
              <radialGradient id="cuHbAura" cx="0.16" cy="0.24" r="0.62">
                <stop offset="0%" stopColor="rgba(244, 63, 94, 0.16)" />
                <stop offset="100%" stopColor="rgba(244, 63, 94, 0)" />
              </radialGradient>
              <linearGradient id="cuHbArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(225, 29, 72, 0.28)" />
                <stop offset="65%" stopColor="rgba(225, 29, 72, 0.08)" />
                <stop offset="100%" stopColor="rgba(225, 29, 72, 0.0)" />
              </linearGradient>
              <linearGradient id="cuHbBeam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="52%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#fda4af" />
              </linearGradient>
              <linearGradient id="cuHbHeart" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fda4af" />
                <stop offset="45%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#be123c" />
              </linearGradient>
              <filter id="cuHbGlow" x="-15%" y="-20%" width="130%" height="140%">
                <feGaussianBlur stdDeviation="2.6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Ambient blush aura & subtle clinical EKG hairline grid */}
            <rect x="0" y="0" width="220" height="128" fill="url(#cuHbAura)" />
            <g className="cu-hb-grid">
              <path d="M0,26 H220 M0,54 H220 M0,86 H220 M0,112 H220 M44,0 V128 M88,0 V128 M132,0 V128 M176,0 V128" />
            </g>

            {/* Rich gradient wash beneath ECG trace */}
            <path d={`${hbWavePath} L220,128 L0,128 Z`} fill="url(#cuHbArea)" />

            {/* Subtle resting reference EKG track */}
            <path
              d={hbWavePath}
              fill="none"
              stroke="rgba(159, 18, 57, 0.14)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Soft outer luminous sweep */}
            <path
              className="cu-hb-trace-glow"
              pathLength={100}
              d={hbWavePath}
              fill="none"
              stroke="rgba(244, 63, 94, 0.45)"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#cuHbGlow)"
            />

            {/* Razor-sharp animated ruby pulse beam */}
            <path
              className="cu-hb-trace"
              pathLength={100}
              d={hbWavePath}
              fill="none"
              stroke="url(#cuHbBeam)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Traveling neon photon bead riding along the PQRST spikes */}
            <g>
              <circle r="7.5" fill="rgba(244, 63, 94, 0.28)" />
              <circle r="3.4" fill="#fff1f2" stroke="#e11d48" strokeWidth="1.2" />
              <animateMotion dur="1.85s" repeatCount="indefinite" path={hbWavePath} />
            </g>

            {/* Concentric sonar ripples radiating from the heart */}
            <circle cx="30" cy="30" r="10" className="cu-hb-ring" />
            <circle cx="30" cy="30" r="10" className="cu-hb-ring cu-hb-ring-2" />

            {/* Glossy sculpted ruby heart synced to double lub-dub beat */}
            <g className="cu-hb-heart">
              <path
                d="M30,43 C28.5,43 17,35.2 17,27 C17,22.4 20.3,18.8 24.6,18.8 C27.1,18.8 29.1,20.1 30,21.8 C30.9,20.1 32.9,18.8 35.4,18.8 C39.7,18.8 43,22.4 43,27 C43,35.2 31.5,43 30,43 Z"
                fill="url(#cuHbHeart)"
              />
              <ellipse
                cx="24.2"
                cy="24.2"
                rx="3.1"
                ry="1.7"
                transform="rotate(-26 24.2 24.2)"
                fill="rgba(255, 255, 255, 0.45)"
              />
            </g>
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
                d="M12 3.5c3.8 4.4 6 7.8 6 10.7a6 6 0 11-12 0c0-2.9 2.2-6.3 6-10.7z"
              />
              <path strokeLinecap="round" d="M4 4l16 16" />
            </svg>
          </span>
          <span className="cu-row-title">Hide Color</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Hide Color"
            aria-checked={settings.hideColor}
            className={`cu-switch${settings.hideColor ? " on" : ""}`}
            onClick={() => update({ hideColor: !settings.hideColor })}
          >
            <span className="cu-switch-knob" />
          </button>
        </div>

        <div className="cu-list-row cu-row-static">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"
              />
              <path strokeLinecap="round" d="M3 3l18 18" />
            </svg>
          </span>
          <span className="cu-row-title">Hide Languages</span>
          <button
            type="button"
            role="switch"
            aria-label="Toggle Hide Languages"
            aria-checked={!settings.showWords}
            className={`cu-switch${!settings.showWords ? " on" : ""}`}
            onClick={() => update({ showWords: !settings.showWords })}
          >
            <span className="cu-switch-knob" />
          </button>
        </div>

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

      {/* Section 3: Android APK Download & Owner Portfolio */}
      <div className="cu-section-label">APP &amp; CREATOR</div>
      <section className="cu-card cu-list-card" aria-label="Android APK download and owner description">
        <a
          href={AMORELLE_APK_DOWNLOAD_PATH}
          download={AMORELLE_APK_FILENAME}
          className="cu-list-row"
        >
          <span className="cu-icon-tile cu-icon-tile-emerald" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v11m0 0l-4-4m4 4l4-4" />
              <path strokeLinecap="round" d="M5 17v1.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V17" />
            </svg>
          </span>
          <span className="cu-row-title">Download APK</span>
          <span className="cu-row-meta">
            <span className="cu-apk-pill">APK</span>
            <span className="cu-chev" aria-hidden="true">›</span>
          </span>
        </a>

        <Link href={ownerHref} className="cu-list-row">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8.5" r="3.5" />
              <path strokeLinecap="round" d="M5 19.5c.8-3.4 3.5-5 7-5s6.2 1.6 7 5" />
            </svg>
          </span>
          <span className="cu-row-title">Owner Description</span>
          <span className="cu-row-meta">
            <span>Portfolio &amp; Links</span>
            <span className="cu-chev" aria-hidden="true">›</span>
          </span>
        </Link>
      </section>
    </SettingsShell>
  );
}
