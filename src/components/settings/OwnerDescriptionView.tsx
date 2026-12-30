"use client";

import { SettingsShell } from "@/components/settings/SettingsShell";
import {
  AMORELLE_APK_DOWNLOAD_PATH,
  AMORELLE_APK_FILENAME,
  AMORELLE_APK_GITHUB_RAW_URL,
  OWNER_CREDENTIALS,
  OWNER_MORE_REPOS,
  OWNER_PRIMARY_LINKS,
  OWNER_PROFILE,
  OWNER_PROJECTS,
  OWNER_SKILL_GROUPS,
  type OwnerLinkItem
} from "@/data/ownerPortfolio";
import { buildSettingsHref } from "@/lib/settingsPageHelpers";
import type { SpeciesKey } from "@/types/garden";

interface OwnerDescriptionViewProps {
  readonly giftToken: string | null;
  readonly species?: SpeciesKey | null;
  readonly scriptClassName?: string;
  readonly backPath?: "/settings" | "/";
}

function LinkCategoryIcon({ kind }: { readonly kind: OwnerLinkItem["kind"] }) {
  switch (kind) {
    case "portfolio":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path strokeLinecap="round" d="M3 10h18M8 14h4" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 00-1.3-3.2 4.2 4.2 0 00-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 00-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 00-.1 3.2A4.6 4.6 0 004 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
          <path strokeLinecap="round" d="M8 10.5V16M8 7.8v.2M12 16v-3.4a2.2 2.2 0 014.4 0V16" />
        </svg>
      );
    case "email":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7l8 6 8-6" />
        </svg>
      );
    case "research":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 4h9l4 4v12H6a2 2 0 01-2-2V6a2 2 0 012-2z" />
          <path strokeLinecap="round" d="M9 12h6M9 16h4" />
        </svg>
      );
    case "linktree":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path strokeLinecap="round" d="M12 3v18M6.5 9.5L12 4l5.5 5.5M6.5 14.5h11" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 14a5 5 0 007.07 0l2.12-2.12a5 5 0 00-7.07-7.07l-1.06 1.06" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M14 10a5 5 0 00-7.07 0L4.8 12.12a5 5 0 107.07 7.07l1.06-1.06" />
        </svg>
      );
  }
}

function WashiMaDivider({
  kanji,
  label
}: {
  readonly kanji: string;
  readonly label: string;
}) {
  return (
    <div className="cu-washi-divider" role="heading" aria-level={2}>
      <span className="cu-washi-kanji-idx">{kanji}</span>
      <span className="cu-washi-divider-text">{label}</span>
      <span className="cu-washi-rule" aria-hidden="true" />
      <span className="cu-washi-diamond" aria-hidden="true" />
    </div>
  );
}

export function OwnerDescriptionView({
  giftToken,
  species = null,
  scriptClassName = "",
  backPath = "/settings"
}: OwnerDescriptionViewProps) {
  const backHref = buildSettingsHref(backPath, giftToken, species);
  const backLabel = backPath === "/" ? "Back to 3D Garden" : "Back to Settings";

  return (
    <SettingsShell
      title="Owner Description"
      backHref={backHref}
      backLabel={backLabel}
      scriptClassName={scriptClassName}
      pageClassName="cu-washi-owner-page"
      shellClassName="cu-washi-shell"
      showFooter
    >
      {/* ── Tokonoma Kakejiku Scroll Identity Hero Card ── */}
      <section className="cu-washi-scroll" aria-label="Creator Washi Scroll Portfolio Summary">
        {/* Decorative architectural Shoji / Kumiko subtle grid + Enso motif SVG */}
        <svg
          className="cu-washi-scroll-art"
          viewBox="0 0 420 220"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M350,152 A56,56 0 1,1 350,40 A54,54 0 1,0 350,152 Z"
            fill="none"
            stroke="rgba(216, 198, 174, 0.14)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M0,188 Q105,158 210,180 T420,172 L420,220 L0,220 Z"
            fill="rgba(184, 59, 42, 0.09)"
          />
          <path
            d="M0,198 Q120,174 250,194 T420,186 L420,220 L0,220 Z"
            fill="rgba(250, 248, 242, 0.04)"
          />
        </svg>

        <span className="cu-washi-corner cu-washi-corner-tl" aria-hidden="true" />
        <span className="cu-washi-corner cu-washi-corner-tr" aria-hidden="true" />
        <span className="cu-washi-corner cu-washi-corner-bl" aria-hidden="true" />
        <span className="cu-washi-corner cu-washi-corner-br" aria-hidden="true" />

        <div className="cu-washi-scroll-inner">
          <div className="cu-washi-scroll-main">
            <p className="cu-washi-eyebrow">
              {OWNER_PROFILE.alias.toUpperCase()} · {OWNER_PROFILE.handle} · KYOTO WASHI EDITION
            </p>
            <h2 className="cu-washi-name">{OWNER_PROFILE.name}</h2>
            <p className="cu-washi-jp-sub">ビスワディープ・テワリ — 建築とAIの職人</p>
            <p className="cu-washi-tagline">{OWNER_PROFILE.tagline}</p>

            <div className="cu-washi-edu">
              <span>{OWNER_PROFILE.education}</span>
              <span className="cu-washi-edu-meta">
                {OWNER_PROFILE.graduation} · {OWNER_PROFILE.location}
              </span>
            </div>
          </div>

          {/* Right Vertical Tategaki Calligraphic Inscription + Vermilion Hanko Seal */}
          <aside className="cu-washi-tategaki-col" aria-hidden="true">
            <span className="cu-washi-hanko">作印</span>
            <span className="cu-washi-tategaki">花言葉・二万二千回</span>
          </aside>
        </div>

        <div className="cu-washi-scroll-links" role="list" aria-label="Quick profile links">
          {OWNER_PRIMARY_LINKS.map((link) => {
            const isMailto = link.href.startsWith("mailto:");
            return (
              <a
                key={link.id}
                href={link.href}
                target={isMailto ? undefined : "_blank"}
                rel={isMailto ? undefined : "noopener noreferrer"}
                className="cu-washi-ink-pill"
                role="listitem"
              >
                <span className="cu-washi-pill-jp">{link.jpTag}</span>
                <span>{link.label}</span>
                <span aria-hidden="true">↗</span>
              </a>
            );
          })}
        </div>
      </section>

      {/* ── 〇一 · Native Android APK Release ── */}
      <WashiMaDivider kanji="〇一" label="版・配布 · ANDROID RAW APK" />
      <section className="cu-washi-card cu-washi-apk-panel" aria-label="Download raw Android APK">
        <a
          href={AMORELLE_APK_DOWNLOAD_PATH}
          download={AMORELLE_APK_FILENAME}
          className="cu-washi-row"
        >
          <span className="cu-washi-tile cu-washi-tile-vermilion" aria-hidden="true">
            版
          </span>
          <span className="cu-washi-row-copy">
            <strong>Download Amorelle Raw APK</strong>
            <small>Android v1.0 · 44.8 MB Signed Release Binary</small>
          </span>
          <span className="cu-washi-seal-btn">APK ↓</span>
        </a>

        <a
          href={AMORELLE_APK_GITHUB_RAW_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="cu-washi-row"
        >
          <span className="cu-washi-tile" aria-hidden="true">
            <LinkCategoryIcon kind="github" />
          </span>
          <span className="cu-washi-row-copy">
            <strong>GitHub Raw Release Mirror</strong>
            <small>github.com/RajTewari01/Amorelle/raw/.../amorelle.apk</small>
          </span>
          <span className="cu-washi-meta-arrow" aria-hidden="true">
            Raw ↗
          </span>
        </a>
      </section>

      {/* ── 〇二 · All Verified Links & Channels (Shoji Grid) ── */}
      <WashiMaDivider kanji="〇二" label="導線 · ALL VERIFIED LINKS" />
      <section className="cu-washi-link-grid" aria-label="Creator links directory">
        {OWNER_PRIMARY_LINKS.map((link) => {
          const isMailto = link.href.startsWith("mailto:");
          return (
            <a
              key={link.id}
              href={link.href}
              target={isMailto ? undefined : "_blank"}
              rel={isMailto ? undefined : "noopener noreferrer"}
              className="cu-washi-card cu-washi-link-tile"
            >
              <span className="cu-washi-tile" aria-hidden="true">
                <LinkCategoryIcon kind={link.kind} />
              </span>
              <span className="cu-washi-link-copy">
                <span className="cu-washi-link-jp">{link.jpTag}</span>
                <strong>{link.label}</strong>
                <small>{link.sublabel}</small>
              </span>
              <span className="cu-washi-meta-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          );
        })}
      </section>

      {/* ── 〇三 · Stylish Washi Portfolio (Selected Engineering Works) ── */}
      <WashiMaDivider kanji="〇三" label="作品集 · SELECTED PORTFOLIO" />
      <section className="cu-washi-portfolio" aria-label="Featured engineering projects">
        {OWNER_PROJECTS.map((project) => (
          <article key={project.id} className="cu-washi-card cu-washi-project">
            <div className="cu-washi-project-top">
              <div className="cu-washi-project-idwrap">
                <span className="cu-washi-num-stamp" aria-hidden="true">
                  {project.kanjiNumeral}
                </span>
                <div>
                  <span className="cu-washi-project-idx">{project.indexLabel}</span>
                  <h3 className="cu-washi-project-title">{project.title}</h3>
                </div>
              </div>
              <span className="cu-washi-period-tag">{project.period}</span>
            </div>

            <p className="cu-washi-project-role">{project.role}</p>
            <p className="cu-washi-metric-strip">{project.highlightMetric}</p>
            <p className="cu-washi-project-desc">{project.summary}</p>

            <div className="cu-washi-chips" aria-label={`${project.title} technology stack`}>
              {project.stack.map((tech) => (
                <span key={tech} className="cu-washi-chip">
                  {tech}
                </span>
              ))}
            </div>

            <div className="cu-washi-project-actions">
              {project.links.map((item) => {
                const isDownload = Boolean(item.download);
                return (
                  <a
                    key={item.href + item.label}
                    href={item.href}
                    download={item.download}
                    target={isDownload ? undefined : "_blank"}
                    rel={isDownload ? undefined : "noopener noreferrer"}
                    className={`cu-washi-action-btn${isDownload ? " is-vermilion" : ""}`}
                  >
                    {item.label} {isDownload ? "↓" : "↗"}
                  </a>
                );
              })}
            </div>
          </article>
        ))}

        <div className="cu-washi-card cu-washi-archive-strip">
          <div className="cu-washi-archive-title">蔵書 · ADDITIONAL REPOSITORIES</div>
          <div className="cu-washi-project-actions">
            {OWNER_MORE_REPOS.map((repo) => (
              <a
                key={repo.href}
                href={repo.href}
                target="_blank"
                rel="noopener noreferrer"
                className="cu-washi-action-btn is-subtle"
              >
                {repo.label} ↗
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── 〇四 · Technical Stack & Credentials ── */}
      <WashiMaDivider kanji="〇四" label="体系 · STACK & CREDENTIALS" />
      <section className="cu-washi-card cu-washi-stack-panel" aria-label="Technical skills overview">
        {OWNER_SKILL_GROUPS.map((group) => (
          <div key={group.category} className="cu-washi-skill-block">
            <div className="cu-washi-skill-label">{group.category}</div>
            <div className="cu-washi-chips">
              {group.items.map((skill) => (
                <span key={skill} className="cu-washi-chip">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="cu-washi-card cu-washi-cred-panel" aria-label="Experience and certifications">
        {OWNER_CREDENTIALS.map((cred) => (
          <div key={cred.title} className="cu-washi-cred-item">
            <div className="cu-washi-cred-top">
              <strong>{cred.title}</strong>
              <span className="cu-washi-period-tag">{cred.period}</span>
            </div>
            <p className="cu-washi-cred-desc">{cred.detail}</p>
            {cred.href ? (
              <a
                href={cred.href}
                target="_blank"
                rel="noopener noreferrer"
                className="cu-washi-cred-verify"
              >
                Verify IBM SkillsBuild Credly Badge ↗
              </a>
            ) : null}
          </div>
        ))}
      </section>
    </SettingsShell>
  );
}
