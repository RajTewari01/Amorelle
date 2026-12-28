"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { SettingsShell } from "@/components/settings/SettingsShell";
import { LANGUAGES } from "@/data/languages";
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  saveGardenSettings,
  subscribeGardenSettings
} from "@/lib/gardenSettings";
import { buildSettingsHref } from "@/lib/settingsPageHelpers";

interface LanguagesSettingsViewProps {
  readonly giftToken: string | null;
}

function CheckmarkSvg() {
  return (
    <svg viewBox="0 0 24 24" className="ios-check-icon" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function LanguagesSettingsView({ giftToken }: LanguagesSettingsViewProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const [query, setQuery] = useState("");
  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      ([lang, phrase]) =>
        lang.toLowerCase().includes(q) || phrase.toLowerCase().includes(q)
    );
  }, [query]);

  const backHref = buildSettingsHref("/settings", giftToken);

  return (
    <SettingsShell title="Languages" backHref={backHref} backText="Settings">
      <div className="ios-search-wrap">
        <svg viewBox="0 0 24 24" className="ios-search-icon" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
        </svg>
        <input
          type="search"
          className="ios-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 120 languages or phrases"
          aria-label="Search 120 languages"
        />
      </div>

      <section className="ios-card ios-group" aria-label="Language cycling">
        <div className="ios-row">
          <span className="ios-row-label">Auto-Cycle All 120</span>
          <button
            type="button"
            role="switch"
            aria-label="Auto-Cycle All 120 Languages"
            aria-checked={settings.featuredLanguage === null}
            className={`ios-switch${settings.featuredLanguage === null ? " on" : ""}`}
            onClick={() =>
              saveGardenSettings({
                ...settings,
                featuredLanguage:
                  settings.featuredLanguage === null ? LANGUAGES[0][0] : null
              })
            }
          >
            <span className="ios-switch-knob" />
          </button>
        </div>
      </section>

      <div className="ios-section-header">ALL 120 LANGUAGES</div>
      <section className="ios-card ios-group ios-lang-group" aria-label="Languages list">
        {filteredLanguages.map(([lang, phrase]) => {
          const isSelected = settings.featuredLanguage === lang;
          return (
            <button
              key={lang}
              type="button"
              className={`ios-row ios-row-link ios-lang-item-row${isSelected ? " active" : ""}`}
              onClick={() =>
                saveGardenSettings({
                  ...settings,
                  featuredLanguage: isSelected ? null : lang
                })
              }
            >
              <span className="ios-lang-stack">
                <span className="ios-row-label">{lang}</span>
                <span className="ios-lang-phrase">{phrase}</span>
              </span>
              {isSelected ? <CheckmarkSvg /> : null}
            </button>
          );
        })}
      </section>
    </SettingsShell>
  );
}
