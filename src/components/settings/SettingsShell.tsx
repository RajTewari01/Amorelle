"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface SettingsShellProps {
  readonly title: string;
  readonly backHref: string;
  readonly backLabel: string;
  readonly scriptClassName?: string;
  readonly pageClassName?: string;
  readonly shellClassName?: string;
  readonly backdrop?: ReactNode;
  readonly showFooter?: boolean;
  readonly children: ReactNode;
}

export function SettingsShell({
  title,
  backHref,
  backLabel,
  scriptClassName = "",
  pageClassName = "",
  shellClassName = "",
  backdrop,
  showFooter = false,
  children
}: SettingsShellProps) {
  return (
    <main className={`cu-settings-page ${pageClassName}`.trim()}>
      {backdrop}
      <div className={`cu-shell ${shellClassName}`.trim()}>
        <header className="cu-topbar">
          <Link href={backHref} className="cu-back-btn" aria-label={backLabel}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>

          <h1 className={`cu-script-title ${scriptClassName}`.trim()}>{title}</h1>

          <span className="cu-topbar-spacer" aria-hidden="true" />
        </header>

        {children}

        {showFooter ? (
          <footer className="cu-credit-footer">
            <span className="cu-credit-badge">
              Made by Alypion • Biswadeep Tewari@2026
            </span>
          </footer>
        ) : null}
      </div>
    </main>
  );
}
