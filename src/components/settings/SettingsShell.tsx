"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface SettingsShellProps {
  readonly title: string;
  readonly backHref: string;
  readonly backText: string;
  readonly showFooter?: boolean;
  readonly children: ReactNode;
}

export function SettingsShell({
  title,
  backHref,
  backText,
  showFooter = false,
  children
}: SettingsShellProps) {
  return (
    <main className="ios-settings-page">
      <div className="ios-shell">
        <header className="ios-navbar">
          <Link href={backHref} className="ios-back-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>{backText}</span>
          </Link>

          <h1 className="ios-nav-title">{title}</h1>

          <span className="ios-nav-spacer" aria-hidden="true" />
        </header>

        {children}

        {showFooter ? (
          <footer className="ios-credit-footer">
            <span className="ios-credit-badge">
              Made by Alypion • Biswadeep Tewari@2026
            </span>
          </footer>
        ) : null}
      </div>
    </main>
  );
}
