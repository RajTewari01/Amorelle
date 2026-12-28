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
}

const ATMOSPHERE_KEYS: readonly AtmosphereKey[] = ["washi", "shoji", "sand", "sumi"];

export function SettingsView({ giftToken }: SettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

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
  const bgInfo = ATMOSPHERE_BACKGROUNDS[settings.atmosphere] ?? ATMOSPHERE_BACKGROUNDS.washi;
  const isDarkPaper = Boolean(bgInfo.darkSurface);

  const update = (patch: Partial<typeof settings>) => {
    saveGardenSettings({ ...settings, ...patch });
  };

  return (
    <main
      className={`settings-page${isDarkPaper ? " sumi-mode" : ""}`}
      style={{ background: bgInfo.bg }}
    >
      <div className="settings-shell">
        <header className="settings-topbar">
          <Link href={backHref} className="settings-back-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Back to Garden</span>
          </Link>

          <button
            type="button"
            className="ctrl-btn"
            onClick={() => saveGardenSettings(DEFAULT_GARDEN_SETTINGS)}
          >
            Reset Defaults
          </button>
        </header>

        <section className="settings-hero">
          <div className="header-eyebrow">WASHI GARDEN ATELIER</div>
          <h1 className="settings-title">Camera, Color &amp; 120 Languages</h1>
          <p className="settings-subtitle">
            Configure Auto-Spin, Close-Up macro view, paper surface, all 9 botanical color palettes,
            and browse or pin any of the 120 languages.
          </p>
        </section>

        <section className="settings-grid">
          <div className="settings-panel">
            <div className="settings-panel-title">Camera &amp; Motion</div>

            <div className="settings-toggle-row">
              <div>
                <div className="settings-item-label">Auto-Spin</div>
                <div className="settings-item-desc">
                  Gently rotate the 3D bloom on a continuous turntable.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoRotate}
                className={`toggle-switch${settings.autoRotate ? " on" : ""}`}
                onClick={() => update({ autoRotate: !settings.autoRotate })}
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="settings-toggle-row">
              <div>
                <div className="settings-item-label">Close-Up Macro View</div>
                <div className="settings-item-desc">
                  Move camera closer to read the inscribed 120-language petal typography.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.closeUp}
                className={`toggle-switch${settings.closeUp ? " on" : ""}`}
                onClick={() => update({ closeUp: !settings.closeUp })}
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="settings-slider-row">
              <div className="settings-slider-head">
                <span className="settings-item-label">Bloom Openness</span>
                <span className="settings-slider-val">{bloomPct}%</span>
              </div>
              <input
                type="range"
                min={0.18}
                max={1}
                step={0.01}
                value={settings.bloom}
                aria-label="Default bloom openness"
                className="settings-range"
                onChange={(e) => update({ bloom: parseFloat(e.target.value) })}
              />
            </div>
          </div>

          <div className="settings-panel">
            <div className="settings-panel-title">Washi Paper Surface</div>
            <div className="atmosphere-grid">
              {ATMOSPHERE_KEYS.map((key) => {
                const item = ATMOSPHERE_BACKGROUNDS[key];
                const isActive = settings.atmosphere === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`atmosphere-card${isActive ? " active" : ""}`}
                    onClick={() => update({ atmosphere: key })}
                  >
                    <span className="atmosphere-preview" style={{ background: item.bg }} />
                    <span className="atmosphere-label">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="settings-panel settings-colors-panel">
          <div className="settings-panel-head-row">
            <div>
              <div className="settings-panel-title">
                Botanical Color Themes ({PALETTE_SWATCH_STYLES.length} Palettes)
              </div>
              <div className="settings-item-desc">
                Select a multi-stop pigment palette for the 3D petals.
              </div>
            </div>
            <button
              type="button"
              className={`ctrl-btn${settings.palette === null ? " active" : ""}`}
              onClick={() => update({ palette: null })}
            >
              Auto per Flower
            </button>
          </div>

          <div className="palette-card-grid">
            {PALETTE_SWATCH_STYLES.map((sw) => {
              const cfg = PALETTES[sw.key];
              const isSelected = settings.palette === sw.key;
              return (
                <button
                  key={sw.key}
                  type="button"
                  className={`palette-card${isSelected ? " active" : ""}`}
                  onClick={() => update({ palette: sw.key as PaletteKey })}
                >
                  <span className="palette-orb" style={{ background: sw.gradient }} />
                  <span className="palette-card-copy">
                    <span className="palette-card-name">{sw.label}</span>
                    <span className="palette-card-note">{sw.toneNote}</span>
                    <span className="palette-stops" aria-hidden="true">
                      <i style={{ background: cfg.baseDark }} />
                      <i style={{ background: cfg.midTone }} />
                      <i style={{ background: cfg.tipTone }} />
                      <i style={{ background: cfg.edgeGlow }} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="settings-panel settings-languages-panel">
          <div className="settings-panel-head-row">
            <div>
              <div className="settings-panel-title">120 Ways to Say “I Love You”</div>
              <div className="settings-item-desc">
                Browse all {LANGUAGES.length} languages or pin one to spotlight in the top-right box.
              </div>
            </div>
            <button
              type="button"
              className={`ctrl-btn${settings.featuredLanguage === null ? " active" : ""}`}
              onClick={() => update({ featuredLanguage: null })}
            >
              Auto-Cycle All 120
            </button>
          </div>

          <input
            type="search"
            className="drawer-search"
            value={langQuery}
            onChange={(e) => setLangQuery(e.target.value)}
            placeholder="Search any of the 120 languages or phrases..."
            aria-label="Search 120 languages"
          />

          <div className="settings-lang-grid">
            {filteredLanguages.map(([lang, phrase]) => {
              const isPinned = settings.featuredLanguage === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  className={`settings-lang-card${isPinned ? " active" : ""}`}
                  onClick={() => update({ featuredLanguage: isPinned ? null : lang })}
                >
                  <span className="settings-lang-name">{lang}</span>
                  <span className="settings-lang-phrase">{phrase}</span>
                </button>
              );
            })}
          </div>
        </section>

        <footer className="settings-footer">
          <Link href={backHref} className="ctrl-btn reel-btn" style={{ textDecoration: "none" }}>
            Apply &amp; Open Garden
          </Link>
        </footer>
      </div>
    </main>
  );
}
