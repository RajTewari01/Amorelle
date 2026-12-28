"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { LANGUAGES } from "@/data/languages";
import {
  ATMOSPHERE_BACKGROUNDS,
  PALETTES,
  PALETTE_SWATCH_STYLES
} from "@/data/palettes";
import {
  DEFAULT_GARDEN_SETTINGS,
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  saveGardenSettings,
  subscribeGardenSettings
} from "@/lib/gardenSettings";
import type { AtmosphereKey, PaletteKey } from "@/types/garden";

interface SettingsViewProps {
  readonly giftToken: string | null;
  readonly scriptClassName?: string;
}

type SettingsSubView = "main" | "studio" | "languages";

const ATMOSPHERE_KEYS: readonly AtmosphereKey[] = [
  "obsidian",
  "velvetNight",
  "botanicalMoss",
  "roseMist"
];

function ColorWheelTrioIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mint-trio-icon" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="8.5" r="4.2" />
      <circle cx="9.2" cy="14" r="4.2" />
      <circle cx="14.8" cy="14" r="4.2" />
    </svg>
  );
}

export function SettingsView({ giftToken, scriptClassName = "" }: SettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const [subView, setSubView] = useState<SettingsSubView>("main");
  const [langQuery, setLangQuery] = useState("");
  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      ([lang, phrase]) =>
        lang.toLowerCase().includes(q) || phrase.toLowerCase().includes(q)
    );
  }, [langQuery]);

  const backHref = giftToken ? `/?g=${encodeURIComponent(giftToken)}` : "/";
  const bloomPct = Math.round(((settings.bloom - 0.18) / (1.0 - 0.18)) * 100);
  const activePalKey: PaletteKey = settings.palette ?? "rose";
  const activePal = PALETTES[activePalKey];
  const activePalSwatch =
    PALETTE_SWATCH_STYLES.find((s) => s.key === activePalKey) ?? PALETTE_SWATCH_STYLES[0];
  const atmosphereItem = ATMOSPHERE_BACKGROUNDS[settings.atmosphere];

  const update = (patch: Partial<typeof settings>) => {
    saveGardenSettings({ ...settings, ...patch });
  };

  return (
    <main className="mint-settings-page">
      <div className="mint-shell">
        <header className="mint-topbar">
          {subView === "main" ? (
            <Link href={backHref} className="mint-back-btn" aria-label="Back to 3D Garden">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
          ) : (
            <button
              type="button"
              className="mint-back-btn"
              aria-label="Back to Settings"
              onClick={() => setSubView("main")}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          <h1 className={`mint-script-title ${scriptClassName}`.trim()}>
            {subView === "main"
              ? "Settings"
              : subView === "studio"
                ? "Bloom Studio"
                : "120 Languages"}
          </h1>

          <span className="mint-topbar-spacer" aria-hidden="true" />
        </header>

        {subView === "main" ? (
          <>
            {/* Top Summary / Atelier Card */}
            <div className="mint-card mint-profile-card">
              <div className="mint-avatar-wrap">
                <span
                  className="mint-avatar-circle"
                  style={{ background: activePalSwatch.gradient }}
                >
                  花
                </span>
                <span className="mint-avatar-badge" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 4.5c2.2 2.4 3.4 4.8 3.4 7a3.4 3.4 0 11-6.8 0c0-2.2 1.2-4.6 3.4-7z"
                    />
                  </svg>
                </span>
              </div>

              <div className="mint-profile-copy">
                <div className="mint-profile-title">22,000 Times Garden</div>
                <div className="mint-profile-sub">120 languages · WASM geometry</div>
              </div>

              <Link href={backHref} className="mint-open-garden-btn" aria-label="Open 3D Garden">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 3h6v6M10 14L21 3M19 13v5a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5"
                  />
                </svg>
              </Link>
            </div>

            {/* Asymmetrical 2-Column Bento Telemetry Grid */}
            <div className="mint-bento-grid">
              <button
                type="button"
                className="mint-card mint-bento-tall"
                onClick={() => setSubView("studio")}
              >
                <div className="mint-bento-top">
                  <span className="mint-icon-tile" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 3c2.8 3.1 4.2 6.2 4.2 9a4.2 4.2 0 11-8.4 0c0-2.8 1.4-5.9 4.2-9z"
                      />
                    </svg>
                  </span>
                  <span className="mint-bento-big">{bloomPct}%</span>
                </div>
                <div className="mint-bento-foot">
                  <div className="mint-bento-name">Bloom</div>
                  <div className="mint-bento-sub">Tap to calibrate petals</div>
                </div>
              </button>

              <button
                type="button"
                className="mint-card mint-bento-mini"
                onClick={() => setSubView("studio")}
              >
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
              </button>

              <button
                type="button"
                className="mint-card mint-bento-mini"
                onClick={() => setSubView("languages")}
              >
                <span className="mint-mini-label">Langs</span>
                <span className="mint-mini-right">
                  <span className="mint-mini-val">120</span>
                  <span className="mint-globe-mini" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
                    </svg>
                  </span>
                </span>
              </button>
            </div>

            {/* Section 1: Studio & Appearance */}
            <div className="mint-section-label">APPEARANCE</div>
            <section className="mint-card mint-list-card" aria-label="Appearance settings">
              <button
                type="button"
                className="mint-list-row"
                onClick={() => setSubView("studio")}
              >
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
                </span>
              </button>

              <button
                type="button"
                className="mint-list-row"
                onClick={() => setSubView("studio")}
              >
                <span className="mint-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
                    />
                  </svg>
                </span>
                <span className="mint-row-title">Backdrop Atmosphere</span>
                <span className="mint-row-meta">
                  <span>{atmosphereItem.label}</span>
                  <span className="mint-chev" aria-hidden="true">›</span>
                </span>
              </button>

              <button
                type="button"
                className="mint-list-row"
                onClick={() => setSubView("languages")}
              >
                <span className="mint-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
                    <path strokeLinecap="round" d="M7.5 9.5h9M7.5 14h5.5" />
                  </svg>
                </span>
                <span className="mint-row-title">120 Languages</span>
                <span className="mint-row-meta">
                  <span>{settings.featuredLanguage ?? "All 120"}</span>
                  <span className="mint-chev" aria-hidden="true">›</span>
                </span>
              </button>
            </section>

            {/* Section 2: Preferences */}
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

              <button
                type="button"
                className="mint-list-row"
                onClick={() => setSubView("languages")}
              >
                <span className="mint-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
                  </svg>
                </span>
                <span className="mint-row-title">Spotlight Language</span>
                <span className="mint-row-meta">
                  <span>{settings.featuredLanguage ?? "Auto-Cycle"}</span>
                  <span className="mint-chev" aria-hidden="true">⇅</span>
                </span>
              </button>

              <button
                type="button"
                className="mint-list-row"
                onClick={() => setSubView("studio")}
              >
                <span className="mint-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 7h16M4 12h16M4 17h16"
                    />
                    <circle cx="9" cy="7" r="2" fill="currentColor" />
                    <circle cx="15" cy="12" r="2" fill="currentColor" />
                    <circle cx="10" cy="17" r="2" fill="currentColor" />
                  </svg>
                </span>
                <span className="mint-row-title">Bloom Studio</span>
                <span className="mint-row-meta">
                  <span className="mint-chev" aria-hidden="true">›</span>
                </span>
              </button>
            </section>
          </>
        ) : subView === "studio" ? (
          <>
            {/* Sub-view matching Screenshot 2 ("Island Studio" -> "Bloom Studio") */}
            <div className="mint-section-label">PETAL AESTHETICS</div>
            <section className="mint-card mint-list-card" aria-label="Petal aesthetics">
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
                <span className="mint-row-title">Petal Color Tint</span>
                <span className="mint-row-meta">
                  <button
                    type="button"
                    className={`mint-auto-badge${settings.palette === null ? " active" : ""}`}
                    onClick={() => update({ palette: null })}
                  >
                    Auto
                  </button>
                  <span
                    className="mint-solid-dot"
                    style={{ background: settings.palette ? activePal.uiAccent : "#141A17" }}
                  />
                  <ColorWheelTrioIcon />
                </span>
              </div>

              <div className="mint-swatch-strip" role="group" aria-label="Select 9 color themes">
                {PALETTE_SWATCH_STYLES.map((sw) => {
                  const isSelected = settings.palette === sw.key;
                  return (
                    <button
                      key={sw.key}
                      type="button"
                      title={sw.label}
                      aria-label={sw.label}
                      className={`mint-palette-chip${isSelected ? " active" : ""}`}
                      onClick={() => update({ palette: sw.key as PaletteKey })}
                    >
                      <span className="mint-palette-dot" style={{ background: sw.gradient }} />
                      <span className="mint-palette-name">{sw.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mint-list-row mint-row-static">
                <span className="mint-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 12h2l2-5 3 10 2.5-7 2 4 2-2h4.5"
                    />
                  </svg>
                </span>
                <span className="mint-row-title">Backdrop Atmosphere</span>
                <span className="mint-row-meta">
                  <span
                    className="mint-solid-dot"
                    style={{
                      background:
                        atmosphereItem.bg ||
                        `radial-gradient(circle, ${activePal.tipTone}, ${activePal.baseDark})`
                    }}
                  />
                  <ColorWheelTrioIcon />
                </span>
              </div>

              <div className="mint-atmo-strip" role="group" aria-label="Select backdrop atmosphere">
                {ATMOSPHERE_KEYS.map((key) => {
                  const item = ATMOSPHERE_BACKGROUNDS[key];
                  const isActive = settings.atmosphere === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`mint-atmo-chip${isActive ? " active" : ""}`}
                      onClick={() => update({ atmosphere: key })}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="mint-list-row mint-row-static">
                <span className="mint-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 12a8 8 0 0113.657-5.657L20 8.5M20 4v4.5h-4.5"
                    />
                  </svg>
                </span>
                <span className="mint-row-title">Show Auto-Spin Turntable</span>
                <button
                  type="button"
                  role="switch"
                  aria-label="Toggle Auto-Spin Turntable"
                  aria-checked={settings.autoRotate}
                  className={`mint-switch${settings.autoRotate ? " on" : ""}`}
                  onClick={() => update({ autoRotate: !settings.autoRotate })}
                >
                  <span className="mint-switch-knob" />
                </button>
              </div>
            </section>

            {/* Calibration Slider Card matching Screenshot 2 */}
            <div className="mint-section-label">CALIBRATION</div>
            <section className="mint-card mint-calibration-card" aria-label="Bloom calibration">
              <div className="mint-calib-block">
                <div className="mint-calib-head">
                  <span className="mint-icon-tile" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m0-16l-3.5 3.5M12 4l3.5 3.5m-7 9L12 20l3.5-3.5" />
                    </svg>
                  </span>
                  <span className="mint-row-title">Bloom Openness ({bloomPct}%)</span>
                </div>
                <div className="mint-calib-slider-row">
                  <button
                    type="button"
                    className="mint-step-arrow"
                    aria-label="Decrease bloom"
                    onClick={() => update({ bloom: Math.max(0.18, Number((settings.bloom - 0.08).toFixed(2))) })}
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
                      background: `linear-gradient(to right, #141a17 0%, #141a17 ${bloomPct}%, #d4ded8 ${bloomPct}%, #d4ded8 100%)`
                    }}
                    onChange={(e) => update({ bloom: parseFloat(e.target.value) })}
                  />
                  <button
                    type="button"
                    className="mint-step-arrow"
                    aria-label="Increase bloom"
                    onClick={() => update({ bloom: Math.min(1, Number((settings.bloom + 0.08).toFixed(2))) })}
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
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h16M4 12l3.5-3.5M4 12l3.5 3.5m9-7L20 12l-3.5 3.5" />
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
                    className={`mint-switch${settings.closeUp ? " on" : ""}`}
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
          </>
        ) : (
          <>
            {/* Sub-view: 120 Languages Directory */}
            <div className="mint-section-label">120 WAYS TO SAY &ldquo;I LOVE YOU&rdquo;</div>
            <section className="mint-card mint-list-card" aria-label="120 languages">
              <div className="mint-list-row mint-row-static">
                <span className="mint-icon-tile" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
                  </svg>
                </span>
                <span className="mint-row-title">Auto-Cycle All 120</span>
                <button
                  type="button"
                  role="switch"
                  aria-label="Auto-cycle all 120 languages"
                  aria-checked={settings.featuredLanguage === null}
                  className={`mint-switch${settings.featuredLanguage === null ? " on" : ""}`}
                  onClick={() =>
                    update({
                      featuredLanguage:
                        settings.featuredLanguage === null ? LANGUAGES[0][0] : null
                    })
                  }
                >
                  <span className="mint-switch-knob" />
                </button>
              </div>

              <div className="mint-search-row">
                <input
                  type="search"
                  className="mint-search-input"
                  value={langQuery}
                  onChange={(e) => setLangQuery(e.target.value)}
                  placeholder="Search any language or phrase..."
                  aria-label="Search 120 languages"
                />
              </div>

              <div className="mint-lang-scroll">
                {filteredLanguages.map(([lang, phrase]) => {
                  const isPinned = settings.featuredLanguage === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      className={`mint-lang-row${isPinned ? " active" : ""}`}
                      onClick={() => update({ featuredLanguage: isPinned ? null : lang })}
                    >
                      <span className="mint-lang-left">{lang}</span>
                      <span className="mint-lang-right">{phrase}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
