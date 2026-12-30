"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MclarenWashiStage,
  type CameraPresetKey,
  type MclarenStageBridge
} from "@/components/settings/MclarenWashiStage";
import { SettingsShell } from "@/components/settings/SettingsShell";
import {
  MCLAREN_MODEL_ATTRIBUTION,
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

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { readonly theta: number; readonly phi: number; readonly radius: number; readonly label: string }
> = {
  hero: { theta: 0.68, phi: 1.28, radius: 6.3, label: "Front 3/4" },
  profile: { theta: Math.PI / 2 - 0.08, phi: 1.36, radius: 6.6, label: "Side" },
  rear: { theta: -2.42, phi: 1.24, radius: 6.35, label: "Rear Aero" }
};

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

  const stageBridgeRef = useRef<MclarenStageBridge>({
    targetTheta: CAMERA_PRESETS.hero.theta,
    targetPhi: CAMERA_PRESETS.hero.phi,
    targetRadius: CAMERA_PRESETS.hero.radius,
    scrollProgress: 0,
    autoSpin: true,
    soloInspect: false
  });

  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0
  });

  const [loadProgress, setLoadProgress] = useState(0);
  const [modelReady, setModelReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>("hero");
  const [autoSpin, setAutoSpin] = useState(true);
  const [soloInspect, setSoloInspect] = useState(false);

  // Sync page vertical scroll position into smooth 3D camera parallax
  useEffect(() => {
    const pageEl = document.querySelector(".cu-washi-owner-page");
    if (!pageEl) return;

    const handleScroll = () => {
      const maxScroll = Math.max(1, pageEl.scrollHeight - pageEl.clientHeight);
      stageBridgeRef.current.scrollProgress = Math.min(
        1,
        Math.max(0, pageEl.scrollTop / maxScroll)
      );
    };

    pageEl.addEventListener("scroll", handleScroll, { passive: true });
    return () => pageEl.removeEventListener("scroll", handleScroll);
  }, []);

  const selectPreset = useCallback((presetKey: CameraPresetKey) => {
    const preset = CAMERA_PRESETS[presetKey];
    setActivePreset(presetKey);
    stageBridgeRef.current.targetTheta = preset.theta;
    stageBridgeRef.current.targetPhi = preset.phi;
    stageBridgeRef.current.targetRadius = preset.radius;
  }, []);

  const toggleSpin = useCallback(() => {
    setAutoSpin((prev) => {
      const next = !prev;
      stageBridgeRef.current.autoSpin = next;
      return next;
    });
  }, []);

  const toggleSoloInspect = useCallback(() => {
    setSoloInspect((prev) => {
      const next = !prev;
      stageBridgeRef.current.soloInspect = next;
      return next;
    });
  }, []);

  const onStagePointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const onStagePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    stageBridgeRef.current.targetTheta -= dx * 0.0085;
    stageBridgeRef.current.targetPhi = Math.max(
      0.55,
      Math.min(1.48, stageBridgeRef.current.targetPhi - dy * 0.0045)
    );
  }, []);

  const onStagePointerUp = useCallback((e: React.PointerEvent<HTMLElement>) => {
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
  }, []);

  const onStageWheel = useCallback((e: React.WheelEvent<HTMLElement>) => {
    if (!stageBridgeRef.current.soloInspect) return;
    stageBridgeRef.current.targetRadius = Math.max(
      4.4,
      Math.min(9.2, stageBridgeRef.current.targetRadius + e.deltaY * 0.0035)
    );
  }, []);

  return (
    <SettingsShell
      title="Owner Description"
      backHref={backHref}
      backLabel={backLabel}
      scriptClassName={scriptClassName}
      pageClassName={`cu-washi-owner-page${soloInspect ? " is-solo-inspect" : ""}`}
      shellClassName="cu-washi-shell"
      showFooter={!soloInspect}
      backdrop={
        <MclarenWashiStage
          stageBridgeRef={stageBridgeRef}
          onLoadProgress={setLoadProgress}
          onModelReady={() => setModelReady(true)}
          onLoadError={() => setLoadFailed(true)}
        />
      }
    >
      {/* Fullscreen Stage Solo Interaction Layer when inspecting McLaren */}
      {soloInspect ? (
        <section
          className="cu-washi-solo-layer"
          aria-label="Full-screen McLaren P1 GTR 3D Washi Inspector"
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerCancel={onStagePointerUp}
          onWheel={onStageWheel}
        >
          <div className="cu-washi-solo-tophint">
            <span className="cu-washi-car-badge">和紙名車 · McLAREN P1 GTR 2015 · DRAG 360°</span>
            <button
              type="button"
              className="cu-washi-ctrl-pill is-vermilion"
              onClick={toggleSoloInspect}
            >
              作品に戻る · Portfolio ✕
            </button>
          </div>
          <div className="cu-washi-car-controls">
            {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`cu-washi-ctrl-pill${activePreset === key ? " is-active" : ""}`}
                onClick={() => selectPreset(key)}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            ))}
            <button
              type="button"
              className={`cu-washi-ctrl-pill${autoSpin ? " is-active" : ""}`}
              onClick={toggleSpin}
            >
              {autoSpin ? "Spin On" : "Paused"}
            </button>
          </div>
        </section>
      ) : null}

      {/* ── Unobstructed Interactive 3D McLaren P1 GTR × Japanese Washi Window ── */}
      {!soloInspect ? (
        <section
          className="cu-washi-car-window"
          aria-label="Interactive 3D McLaren P1 GTR Japanese Washi Stage"
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerCancel={onStagePointerUp}
        >
          <span className="cu-washi-frame-corner is-tl" aria-hidden="true" />
          <span className="cu-washi-frame-corner is-tr" aria-hidden="true" />
          <span className="cu-washi-frame-corner is-bl" aria-hidden="true" />
          <span className="cu-washi-frame-corner is-br" aria-hidden="true" />

          <div className="cu-washi-car-top">
            <span className="cu-washi-car-badge">
              和紙×名車 · McLAREN P1 GTR 2015
            </span>
            {!modelReady && !loadFailed ? (
              <span className="cu-washi-loading-pill">
                3D 読込中 {loadProgress}%
              </span>
            ) : (
              <span className="cu-washi-drag-hint">Drag 360°</span>
            )}
          </div>

          <aside className="cu-washi-car-tategaki" aria-hidden="true">
            京都和紙庭園・名車展示
          </aside>

          <div className="cu-washi-car-controls">
            {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`cu-washi-ctrl-pill${activePreset === key ? " is-active" : ""}`}
                onClick={() => selectPreset(key)}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            ))}
            <button
              type="button"
              className={`cu-washi-ctrl-pill${autoSpin ? " is-active" : ""}`}
              onClick={toggleSpin}
            >
              {autoSpin ? "回 Spin" : "Paused"}
            </button>
            <button
              type="button"
              className="cu-washi-ctrl-pill is-vermilion"
              onClick={toggleSoloInspect}
            >
              鑑賞 View 3D
            </button>
          </div>
        </section>
      ) : null}

      {/* ── Portfolio Content Stack Floating in Frosted Kozo Washi Over 3D Car ── */}
      {!soloInspect ? (
        <>
          {/* Tokonoma Kakejiku Scroll Identity Hero Card */}
          <section className="cu-washi-scroll" aria-label="Creator Washi Scroll Portfolio Summary">
            <span className="cu-washi-corner cu-washi-corner-tl" aria-hidden="true" />
            <span className="cu-washi-corner cu-washi-corner-tr" aria-hidden="true" />
            <span className="cu-washi-corner cu-washi-corner-bl" aria-hidden="true" />
            <span className="cu-washi-corner cu-washi-corner-br" aria-hidden="true" />

            <div className="cu-washi-scroll-inner">
              <div className="cu-washi-scroll-main">
                <p className="cu-washi-eyebrow">
                  {OWNER_PROFILE.alias.toUpperCase()} · {OWNER_PROFILE.handle} · KYOTO WASHI × P1 GTR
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

          {/* ── 〇一 · All Verified Links & Channels (Frosted Shoji Grid) ── */}
          <WashiMaDivider kanji="〇一" label="導線 · ALL VERIFIED LINKS" />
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

          {/* ── 〇二 · Stylish Washi Portfolio (Selected Engineering Works) ── */}
          <WashiMaDivider kanji="〇二" label="作品集 · SELECTED PORTFOLIO" />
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
                  {project.links.map((item) => (
                    <a
                      key={item.href + item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cu-washi-action-btn"
                    >
                      {item.label} ↗
                    </a>
                  ))}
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

          {/* ── 〇三 · Technical Stack & Credentials ── */}
          <WashiMaDivider kanji="〇三" label="体系 · STACK & CREDENTIALS" />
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

          {/* Creative Commons Attribution Colophon for McLaren P1 GTR 2015 GLTF */}
          <p className="cu-washi-attribution">
            3D Exhibition Centerpiece:{" "}
            <a href={MCLAREN_MODEL_ATTRIBUTION.modelUrl} target="_blank" rel="noopener noreferrer">
              {MCLAREN_MODEL_ATTRIBUTION.modelTitle}
            </a>{" "}
            by{" "}
            <a href={MCLAREN_MODEL_ATTRIBUTION.authorUrl} target="_blank" rel="noopener noreferrer">
              {MCLAREN_MODEL_ATTRIBUTION.authorName}
            </a>{" "}
            (
            <a href={MCLAREN_MODEL_ATTRIBUTION.licenseUrl} target="_blank" rel="noopener noreferrer">
              {MCLAREN_MODEL_ATTRIBUTION.licenseLabel}
            </a>
            )
          </p>
        </>
      ) : null}
    </SettingsShell>
  );
}
