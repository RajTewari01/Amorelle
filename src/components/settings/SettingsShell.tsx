"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface SettingsShellProps {
  readonly title: string;
  readonly backHref: string;
  readonly backLabel: string;
  readonly scriptClassName?: string;
  readonly children: ReactNode;
}

export function SettingsShell({
  title,
  backHref,
  backLabel,
  scriptClassName = "",
  children
}: SettingsShellProps) {
  return (
    <main className="mint-settings-page">
      <div className="mint-shell">
        <header className="mint-topbar">
          <Link href={backHref} className="mint-back-btn" aria-label={backLabel}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>

          <h1 className={`mint-script-title ${scriptClassName}`.trim()}>{title}</h1>

          <span className="mint-topbar-spacer" aria-hidden="true" />
        </header>

        {children}

        <footer className="mint-credit-footer">
          <span className="mint-credit-badge">
            Made by Alypion • Biswadeep Tewari@2026
          </span>
        </footer>
      </div>
    </main>
  );
}
