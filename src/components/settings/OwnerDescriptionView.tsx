"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import {
  MclarenWashiStage,
  type CameraPresetKey,
  type MclarenStageBridge
} from "@/components/settings/MclarenWashiStage";
import styles from "@/components/settings/OwnerDescription.module.css";
import {
  MCLAREN_MODEL_ATTRIBUTION,
  OWNER_CREDENTIALS,
  OWNER_MORE_REPOS,
  OWNER_PRIMARY_LINKS,
  OWNER_PROFILE,
  OWNER_PROJECTS,
  OWNER_SKILL_GROUPS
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
  hero: { theta: 0.68, phi: 1.24, radius: 5.85, label: "Front" },
  profile: { theta: Math.PI / 2 - 0.05, phi: 1.31, radius: 6.05, label: "Side" },
  rear: { theta: -2.42, phi: 1.22, radius: 5.9, label: "Rear" }
};

function SectionHeader({ index, label }: { readonly index: string; readonly label: string }) {
  return (
    <div className={styles.sectionHeader}>
      <span className={styles.sectionNum}>{index}</span>
      <h2 className={styles.sectionTitle}>{label}</h2>
    </div>
  );
}

const TICKER_TEXT =
  "BISWADEEP TEWARI · ALYPION · @RAJTEWARI01 · McLAREN P1 GTR 2015 · SYSTEMS & AI ARCHITECT · NEXT.JS 16 + WASM + FLUTTER · ";

export function OwnerDescriptionView({
  giftToken,
  species = null,
  backPath = "/settings"
}: OwnerDescriptionViewProps) {
  const backHref = buildSettingsHref(backPath, giftToken, species);
  const backLabel = backPath === "/" ? "Garden" : "Settings";

  const stageBridgeRef = useRef<MclarenStageBridge>({
    targetTheta: CAMERA_PRESETS.hero.theta,
    targetPhi: CAMERA_PRESETS.hero.phi,
    targetRadius: CAMERA_PRESETS.hero.radius,
    autoSpin: true
  });

  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0
  });

  const [loadProgress, setLoadProgress] = useState(0);
  const [modelReady, setModelReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>("hero");
  const [autoSpin, setAutoSpin] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const selectPreset = useCallback((key: CameraPresetKey) => {
    const preset = CAMERA_PRESETS[key];
    setActivePreset(key);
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

  const retryLoad = useCallback(() => {
    setLoadFailed(false);
    setModelReady(false);
    setLoadProgress(0);
    setReloadNonce((n) => n + 1);
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    stageBridgeRef.current.targetTheta -= dx * 0.0085;
    stageBridgeRef.current.targetPhi = Math.max(
      0.58,
      Math.min(1.44, stageBridgeRef.current.targetPhi - dy * 0.0045)
    );
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLElement>) => {
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already cleared
    }
  }, []);

  const renderVitrineControls = (isModal: boolean) => (
    <div className={isModal ? styles.vitrineDock : styles.vitrineBar}>
      <div className={styles.presetGroup}>
        {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`${styles.dockBtn}${activePreset === key ? ` ${styles.dockBtnActive}` : ""}`}
            onClick={() => selectPreset(key)}
          >
            {CAMERA_PRESETS[key].label}
          </button>
        ))}
        <button
          type="button"
          className={`${styles.dockBtn}${autoSpin ? ` ${styles.dockBtnActive}` : ""}`}
          onClick={toggleSpin}
        >
          {autoSpin ? "Spin On" : "Paused"}
        </button>
      </div>
      <button
        type="button"
        className={`${styles.dockBtn} ${styles.dockBtnRed}`}
        onClick={() => setFullscreen((v) => !v)}
      >
        {isModal ? "Close ✕" : "Fullscreen ↗"}
      </button>
    </div>
  );

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        {/* Top Neo-Brutalist Bar */}
        <header className={styles.topbar}>
          <Link href={backHref} className={styles.backBtn} aria-label={`Back to ${backLabel}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>{backLabel}</span>
          </Link>
          <span className={styles.editionMark}>AMORELLE // OWNER.INFO // 2026</span>
          <span className={styles.topbarSeal} aria-hidden="true">
            作
          </span>
        </header>

        {/* Dedicated Top 3D Box: Live Crimson-Striped McLaren P1 GTR 2015 */}
        {!fullscreen ? (
          <div className={styles.vitrineShell}>
            <section
              className={styles.vitrine}
              aria-label="Live 3D McLaren P1 GTR 2015 Showcase"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              {!modelReady && !loadFailed ? (
                <div className={styles.loadingRail} aria-hidden="true">
                  <div className={styles.loadingFill} style={{ width: `${Math.max(loadProgress, 8)}%` }} />
                </div>
              ) : null}

              <MclarenWashiStage
                stageBridgeRef={stageBridgeRef}
                reloadNonce={reloadNonce}
                onLoadProgress={setLoadProgress}
                onModelReady={() => setModelReady(true)}
                onLoadError={() => setLoadFailed(true)}
              />

              <div className={styles.vitrineTop}>
                <span className={styles.carBadge}>
                  <span className={styles.carBadgeDot} aria-hidden="true" />
                  McLAREN P1 GTR · 2015
                </span>
                <span className={styles.statusBadge}>
                  {modelReady ? "Drag 360°" : loadFailed ? "Retry" : `Load ${loadProgress}%`}
                </span>
              </div>

              {loadFailed ? (
                <div className={styles.errorBox}>
                  <span>Could not load the 3D McLaren P1 GTR model.</span>
                  <button type="button" className={styles.retryBtn} onClick={retryLoad}>
                    Retry 3D Load
                  </button>
                </div>
              ) : null}
            </section>
            {renderVitrineControls(false)}
          </div>
        ) : (
          <div className={styles.vitrineShell}>
            <div className={styles.vitrine} aria-hidden="true" />
          </div>
        )}

        {/* Neo-Brutalist Ticker Ribbon */}
        <div className={styles.ticker} aria-hidden="true">
          <div className={styles.tickerTrack}>
            {TICKER_TEXT}
            {TICKER_TEXT}
          </div>
        </div>

        {/* Bold Neo-Brutalist Nameplate Hero Card */}
        <section className={styles.heroCard} aria-label="Owner profile and quick links">
          <div className={styles.heroTop}>
            <div className={styles.heroLeft}>
              <div className={styles.stickerRow}>
                <span className={styles.stickerRed}>{OWNER_PROFILE.alias} · {OWNER_PROFILE.handle}</span>
                <span className={styles.stickerYellow}>Open to Relocation</span>
                <span className={styles.stickerMint}>Durgapur, IN</span>
              </div>
              <h1 className={styles.name}>{OWNER_PROFILE.name}</h1>
              <p className={styles.tagline}>{OWNER_PROFILE.tagline}</p>
              <p className={styles.eduBox}>
                {OWNER_PROFILE.education} · {OWNER_PROFILE.graduation}
              </p>
            </div>
            <span className={styles.hankoStamp} aria-hidden="true">
              作印
            </span>
          </div>

          <nav className={styles.quickLinks} aria-label="Primary owner links">
            {OWNER_PRIMARY_LINKS.map((link, idx) => {
              const isMailto = link.href.startsWith("mailto:");
              return (
                <a
                  key={link.id}
                  href={link.href}
                  target={isMailto ? undefined : "_blank"}
                  rel={isMailto ? undefined : "noopener noreferrer"}
                  className={`${styles.quickBtn}${idx === 0 ? ` ${styles.quickBtnPrimary}` : ""}`}
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              );
            })}
          </nav>
        </section>

        {/* 01 · All Verified Links Grid */}
        <section aria-label="All verified links directory">
          <SectionHeader index="01" label="Links & Channels" />
          <div className={styles.linksGrid}>
            {OWNER_PRIMARY_LINKS.map((link) => {
              const isMailto = link.href.startsWith("mailto:");
              return (
                <a
                  key={link.id}
                  href={link.href}
                  target={isMailto ? undefined : "_blank"}
                  rel={isMailto ? undefined : "noopener noreferrer"}
                  className={styles.linkCard}
                >
                  <div className={styles.linkLeft}>
                    <span className={styles.linkTag}>{link.jpTag} {"//"} {link.kind}</span>
                    <strong className={styles.linkTitle}>{link.label}</strong>
                    <span className={styles.linkSub}>{link.sublabel}</span>
                  </div>
                  <span className={styles.linkArrow} aria-hidden="true">
                    ↗
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        {/* 02 · Selected Portfolio (Zero APK links inside owner-description) */}
        <section aria-label="Selected engineering portfolio">
          <SectionHeader index="02" label="Selected Portfolio" />
          <div className={styles.workGrid}>
            {OWNER_PROJECTS.map((project, idx) => (
              <article key={project.id} className={styles.projectCard}>
                <div className={styles.projectTop}>
                  <div className={styles.projectTitleWrap}>
                    <span className={styles.numSquare} aria-hidden="true">
                      0{idx + 1}
                    </span>
                    <div>
                      <span className={styles.projectIdx}>{project.indexLabel}</span>
                      <h3 className={styles.projectTitle}>{project.title}</h3>
                    </div>
                  </div>
                  <span className={styles.periodTag}>{project.period}</span>
                </div>

                <p className={styles.projectRole}>{project.role}</p>
                <p className={styles.metricBar}>{project.highlightMetric}</p>
                <p className={styles.projectDesc}>{project.summary}</p>

                <div className={styles.chips}>
                  {project.stack.map((tech) => (
                    <span key={tech} className={styles.chip}>
                      {tech}
                    </span>
                  ))}
                </div>

                <div className={styles.projectActions}>
                  {project.links.map((item) => (
                    <a
                      key={item.href + item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.actionBtn}
                    >
                      {item.label} ↗
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className={styles.archiveStrip}>
            <span className={styles.archiveLabel}>MORE REPOSITORIES // OPEN SOURCE</span>
            <div className={styles.chips}>
              {OWNER_MORE_REPOS.map((repo) => (
                <a
                  key={repo.href}
                  href={repo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.archiveBtn}
                >
                  {repo.label} ↗
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 03 · Stack & Credentials Split */}
        <section aria-label="Technical stack and credentials">
          <SectionHeader index="03" label="Stack & Credentials" />
          <div className={styles.metaSplit}>
            <div className={styles.panel}>
              {OWNER_SKILL_GROUPS.map((group) => (
                <div key={group.category} className={styles.skillGroup}>
                  <div className={styles.skillLabel}>{group.category}</div>
                  <div className={styles.chips}>
                    {group.items.map((skill) => (
                      <span key={skill} className={styles.chip}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.panel}>
              {OWNER_CREDENTIALS.map((cred) => (
                <div key={cred.title} className={styles.credItem}>
                  <div className={styles.credTop}>
                    <strong>{cred.title}</strong>
                    <span className={styles.periodTag}>{cred.period}</span>
                  </div>
                  <p className={styles.credDesc}>{cred.detail}</p>
                  {cred.href ? (
                    <a
                      href={cred.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.credLink}
                    >
                      Verify IBM SkillsBuild Credly ↗
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Brutalist Colophon Footer */}
        <footer className={styles.colophon}>
          <span className={styles.colophonMain}>
            MADE BY ALYPION · BISWADEEP TEWARI @ 2026
          </span>
          <p className={styles.colophonAttr}>
            3D Centerpiece:{" "}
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
            ) · Crimson stripe lacquer recolor
          </p>
        </footer>
      </div>

      {/* Fullscreen 3D Modal Lightbox */}
      {fullscreen ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen 3D McLaren P1 GTR Viewer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullscreen(false);
          }}
        >
          <div
            className={styles.modalFrame}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <MclarenWashiStage
              stageBridgeRef={stageBridgeRef}
              reloadNonce={reloadNonce}
              onLoadProgress={setLoadProgress}
              onModelReady={() => setModelReady(true)}
              onLoadError={() => setLoadFailed(true)}
            />
            <div className={styles.vitrineTop}>
              <span className={styles.carBadge}>
                <span className={styles.carBadgeDot} aria-hidden="true" />
                McLAREN P1 GTR · 2015 · RED
              </span>
              <span className={styles.statusBadge}>Drag 360°</span>
            </div>
            {renderVitrineControls(true)}
          </div>
        </div>
      ) : null}
    </main>
  );
}
