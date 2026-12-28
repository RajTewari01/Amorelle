"use client";

import { useMemo, useState } from "react";
import { LANGUAGES } from "@/data/languages";

interface LanguageDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onSelectLanguage: (language: string, phrase: string) => void;
}

export function LanguageDrawer({ open, onClose, onSelectLanguage }: LanguageDrawerProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      ([lang, phrase]) =>
        lang.toLowerCase().includes(q) || phrase.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <aside className={`lang-drawer${open ? " open" : ""}`} aria-hidden={!open}>
      <div className="drawer-header">
        <div className="drawer-title">120 Ways to Say “I Love You”</div>
        <button
          type="button"
          className="drawer-close"
          onClick={onClose}
          aria-label="Close languages"
        >
          ✕
        </button>
      </div>
      <div className="drawer-search-wrap">
        <input
          type="search"
          className="drawer-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search language or phrase..."
          aria-label="Search languages"
        />
      </div>
      <div className="lang-list">
        {filtered.map(([lang, phrase]) => (
          <button
            key={lang}
            type="button"
            className="lang-item"
            onClick={() => onSelectLanguage(lang, phrase)}
          >
            <span className="lang-item-name">{lang}</span>
            <span className="lang-item-phrase">{phrase}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
