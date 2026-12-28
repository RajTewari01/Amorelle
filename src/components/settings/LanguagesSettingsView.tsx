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
import type { SpeciesKey } from "@/types/garden";

interface LanguagesSettingsViewProps {
  readonly giftToken: string | null;
  readonly species?: SpeciesKey | null;
  readonly scriptClassName?: string;
}

export function LanguagesSettingsView({
  giftToken,
  species = null,
  scriptClassName = ""
}: LanguagesSettingsViewProps) {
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

  const backHref = buildSettingsHref("/settings", giftToken, species);

  return (
    <SettingsShell
      title="Languages"
      backHref={backHref}
      backLabel="Back to Settings"
      scriptClassName={scriptClassName}
    >
      <div className="cu-section-label">120 WAYS TO SAY &ldquo;I LOVE YOU&rdquo;</div>
      <section className="cu-card cu-list-card" aria-label="120 languages archive">
        <div className="cu-list-row cu-row-static">
          <span className="cu-icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
            </svg>
          </span>
          <span className="cu-row-title">Auto-Cycle All 120</span>
          <button
            type="button"
            role="switch"
            aria-label="Auto-Cycle All 120 Languages"
            aria-checked={settings.featuredLanguage === null}
            className={`cu-switch${settings.featuredLanguage === null ? " on" : ""}`}
            onClick={() =>
              saveGardenSettings({
                ...settings,
                featuredLanguage:
                  settings.featuredLanguage === null ? LANGUAGES[0][0] : null
              })
            }
          >
            <span className="cu-switch-knob" />
          </button>
        </div>

        <div className="cu-search-row">
          <input
            type="search"
            className="cu-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any of 120 languages or phrases..."
            aria-label="Search 120 languages"
          />
        </div>

        <div className="cu-lang-scroll">
          {filteredLanguages.map(([lang, phrase]) => {
            const isSelected = settings.featuredLanguage === lang;
            return (
              <button
                key={lang}
                type="button"
                className={`cu-lang-row${isSelected ? " active" : ""}`}
                onClick={() =>
                  saveGardenSettings({
                    ...settings,
                    featuredLanguage: isSelected ? null : lang
                  })
                }
              >
                <span className="cu-lang-left">{lang}</span>
                <span className="cu-lang-right">{phrase}</span>
              </button>
            );
          })}
        </div>
      </section>
    </SettingsShell>
  );
}
