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

type ExpandableSection = "bloom" | "colors" | "atmosphere" | "languages" | null;

const ATMOSPHERE_KEYS: readonly AtmosphereKey[] = [
  "obsidian",
  "velvetNight",
  "botanicalMoss",
  "roseMist"
];

export function SettingsView({ giftToken, scriptClassName = "" }: SettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const [openSection, setOpenSection] = useState<ExpandableSection>(null);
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
  const activePal = PALETTES[settings.palette ?? "rose"];
  const activePalSwatch =
    PALETTE_SWATCH_STYLES.find((s) => s.key === (settings.palette ?? "rose")) ??
    PALETTE_SWATCH_STYLES[0];
  const atmosphereLabel = ATMOSPHERE_BACKGROUNDS[settings.atmosphere].label;

  const update = (patch: Partial<typeof settings>) => {
    saveGardenSettings({ ...settings, ...patch });
  };

  const toggleSection = (section: Exclude<ExpandableSection, null>) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  return (
    <main
      className="settings-page"
      style={{
        ["--accent" as string]: activePal.uiAccent,
        ["--accent-glow" as string]: activePal.uiGlow
      }}
    >
      <div className="settings-backdrop-wash" aria-hidden="true" />

      <div className="settings-shell">
        <header className="settings-topbar">
          <Link href={backHref} className="settings-back-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Back</span>
          </Link>

          <h1 className={`settings-script-title ${scriptClassName}`.trim()}>Settings</h1>

          <span className="settings-topbar-spacer" aria-hidden="true" />
        </header>

        <section className="settings-card-sheet" aria-label="Garden settings menu">
          {/* Row 1: Auto-Spin */}
          <button
            type="button"
            className="settings-menu-row"
            role="switch"
            aria-checked={settings.autoRotate}
            onClick={() => update({ autoRotate: !settings.autoRotate })}
          >
            <span className="settings-row-icon icon-mint" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 12a8 8 0 0113.657-5.657L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.657 5.657L4 15.5M4 20v-4.5h4.5"
                />
              </svg>
            </span>
            <span className="settings-row-title">Auto-Spin</span>
            <span className="settings-row-right">
              <span className={`settings-dark-pill${settings.autoRotate ? " on" : ""}`}>
                {settings.autoRotate ? "ON" : "OFF"}
              </span>
              <span className="settings-chevron" aria-hidden="true">›</span>
            </span>
          </button>

          {/* Row 2: Close-Up View */}
          <button
            type="button"
            className="settings-menu-row"
            role="switch"
            aria-checked={settings.closeUp}
            onClick={() => update({ closeUp: !settings.closeUp })}
          >
            <span className="settings-row-icon icon-violet" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="6.5" />
                <path strokeLinecap="round" d="M16 16l4 4M11 8.5v5M8.5 11h5" />
              </svg>
            </span>
            <span className="settings-row-title">Close-Up View</span>
            <span className="settings-row-right">
              <span className={`settings-dark-pill${settings.closeUp ? " on" : ""}`}>
                {settings.closeUp ? "MACRO" : "FULL"}
              </span>
              <span className="settings-chevron" aria-hidden="true">›</span>
            </span>
          </button>

          {/* Row 3: Bloom Openness */}
          <button
            type="button"
            className="settings-menu-row"
            aria-expanded={openSection === "bloom"}
            onClick={() => toggleSection("bloom")}
          >
            <span className="settings-row-icon icon-amber" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3c2.5 3.2 4 6.2 4 9a4 4 0 11-8 0c0-2.8 1.5-5.8 4-9z"
                />
              </svg>
            </span>
            <span className="settings-row-title">Bloom Openness</span>
            <span className="settings-row-right">
              <span className="settings-dark-pill on">{bloomPct}%</span>
              <span className={`settings-chevron${openSection === "bloom" ? " rotated" : ""}`} aria-hidden="true">
                ›
              </span>
            </span>
          </button>

          {openSection === "bloom" ? (
            <div className="settings-subpanel">
              <div className="settings-subpanel-head">
                <span>Bud to Full Blossom</span>
                <strong>{bloomPct}%</strong>
              </div>
              <input
                type="range"
                min={0.18}
                max={1}
                step={0.01}
                value={settings.bloom}
                aria-label="Default bloom openness"
                className="settings-range-light"
                onChange={(e) => update({ bloom: parseFloat(e.target.value) })}
              />
            </div>
          ) : null}

          {/* Row 4: Color Themes */}
          <button
            type="button"
            className="settings-menu-row"
            aria-expanded={openSection === "colors"}
            onClick={() => toggleSection("colors")}
          >
            <span
              className="settings-row-avatar"
              style={{ background: activePalSwatch.gradient }}
              aria-hidden="true"
            />
            <span className="settings-row-title">Color Themes</span>
            <span className="settings-row-right">
              <span className="settings-dark-pill on">
                {settings.palette ? settings.palette.toUpperCase() : "AUTO"}
              </span>
              <span className={`settings-chevron${openSection === "colors" ? " rotated" : ""}`} aria-hidden="true">
                ›
              </span>
            </span>
          </button>

          {openSection === "colors" ? (
            <div className="settings-subpanel">
              <div className="settings-subpanel-head">
                <span>Select Botanical Color (9 Themes)</span>
                <button
                  type="button"
                  className={`settings-mini-chip${settings.palette === null ? " active" : ""}`}
                  onClick={() => update({ palette: null })}
                >
                  Auto
                </button>
              </div>
              <div className="settings-light-palette-grid">
                {PALETTE_SWATCH_STYLES.map((sw) => {
                  const cfg = PALETTES[sw.key];
                  const isSelected = settings.palette === sw.key;
                  return (
                    <button
                      key={sw.key}
                      type="button"
                      className={`settings-light-palette-item${isSelected ? " active" : ""}`}
                      onClick={() => update({ palette: sw.key as PaletteKey })}
                    >
                      <span
                        className="settings-light-swatch"
                        style={{ background: sw.gradient }}
                      />
                      <span className="settings-light-palette-copy">
                        <strong>{sw.label}</strong>
                        <small>{cfg.baseDark}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Row 5: Backdrop Atmosphere */}
          <button
            type="button"
            className="settings-menu-row"
            aria-expanded={openSection === "atmosphere"}
            onClick={() => toggleSection("atmosphere")}
          >
            <span className="settings-row-icon icon-rose" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
                />
              </svg>
            </span>
            <span className="settings-row-title">Atmosphere</span>
            <span className="settings-row-right">
              <span className="settings-dark-pill on">
                {atmosphereLabel.split(" ")[0].toUpperCase()}
              </span>
              <span
                className={`settings-chevron${openSection === "atmosphere" ? " rotated" : ""}`}
                aria-hidden="true"
              >
                ›
              </span>
            </span>
          </button>

          {openSection === "atmosphere" ? (
            <div className="settings-subpanel">
              <div className="settings-light-atmo-grid">
                {ATMOSPHERE_KEYS.map((key) => {
                  const item = ATMOSPHERE_BACKGROUNDS[key];
                  const isActive = settings.atmosphere === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`settings-light-atmo-btn${isActive ? " active" : ""}`}
                      onClick={() => update({ atmosphere: key })}
                    >
                      <span
                        className="settings-light-atmo-dot"
                        style={{
                          background:
                            item.bg ||
                            `radial-gradient(circle at 50% 45%, ${activePal.tipTone} 0%, ${activePal.baseDark} 85%)`
                        }}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Row 6: 120 Languages */}
          <button
            type="button"
            className="settings-menu-row"
            aria-expanded={openSection === "languages"}
            onClick={() => toggleSection("languages")}
          >
            <span className="settings-row-icon icon-sky" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.5 13.5a3.5 3.5 0 004.95 0l2.12-2.12a3.5 3.5 0 00-4.95-4.95l-1.41 1.41M13.5 10.5a3.5 3.5 0 00-4.95 0L6.43 12.62a3.5 3.5 0 004.95 4.95l1.41-1.41"
                />
              </svg>
            </span>
            <span className="settings-row-title">120 Languages</span>
            <span className="settings-row-right">
              <span className="settings-dark-pill on">
                {settings.featuredLanguage ? settings.featuredLanguage.slice(0, 10) : "120"}
              </span>
              <span
                className={`settings-chevron${openSection === "languages" ? " rotated" : ""}`}
                aria-hidden="true"
              >
                {openSection === "languages" ? "›" : "↗"}
              </span>
            </span>
          </button>

          {openSection === "languages" ? (
            <div className="settings-subpanel">
              <div className="settings-subpanel-head">
                <span>Spotlight in Top-Right Box</span>
                <button
                  type="button"
                  className={`settings-mini-chip${settings.featuredLanguage === null ? " active" : ""}`}
                  onClick={() => update({ featuredLanguage: null })}
                >
                  Auto-Cycle All
                </button>
              </div>
              <input
                type="search"
                className="settings-light-search"
                value={langQuery}
                onChange={(e) => setLangQuery(e.target.value)}
                placeholder="Search any of 120 languages..."
                aria-label="Search 120 languages"
              />
              <div className="settings-light-lang-list">
                {filteredLanguages.map(([lang, phrase]) => {
                  const isPinned = settings.featuredLanguage === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      className={`settings-light-lang-item${isPinned ? " active" : ""}`}
                      onClick={() => update({ featuredLanguage: isPinned ? null : lang })}
                    >
                      <span className="settings-light-lang-name">{lang}</span>
                      <span className="settings-light-lang-phrase">{phrase}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Row 7: Reset Defaults */}
          <button
            type="button"
            className="settings-menu-row"
            onClick={() => {
              saveGardenSettings(DEFAULT_GARDEN_SETTINGS);
              setOpenSection(null);
            }}
          >
            <span className="settings-row-icon icon-slate" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5"
                />
              </svg>
            </span>
            <span className="settings-row-title">Reset Defaults</span>
            <span className="settings-row-right">
              <span className="settings-chevron" aria-hidden="true">›</span>
            </span>
          </button>
        </section>

        <footer className="settings-credit-wrap">
          <Link href={backHref} className="settings-credit-pill">
            22,000 Times • 120 Languages • Hardened WASM
          </Link>
        </footer>
      </div>
    </main>
  );
}
