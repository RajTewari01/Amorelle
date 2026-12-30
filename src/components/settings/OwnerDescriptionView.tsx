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
  hero: { theta: 0.68, phi: 1.24, radius: 5.9, label: "Front" },
  profile: { theta: Math.PI / 2 - 0.05, phi: 1.31, radius: 6.1, label: "Side" },
  rear: { theta: -2.42, phi: 1.22, radius: 5.95, label: "Rear" }
};

function SectionHeader({ kanji, label }: { readonly kanji: string; readonly label: string }) {
  return (
    <div className={styles.sectionHead}>
      <span className={styles.kanjiNum}>{kanji}</span>
      <h2 className={styles.sectionTitle}>{label}</h2>
      <span className={styles.sectionRule} aria-hidden="true" />
      <span className={styles.sectionDiamond} aria-hidden="true" />
    </div>
  );
}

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
    <div className={styles.vitrineDock}>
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
        {/* Minimalist Top Atelier Header */}
        <header className={styles.topbar}>
          <Link href={backHref} className={styles.backBtn} aria-label={`Back to ${backLabel}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>{backLabel}</span>
          </Link>
          <span className={styles.editionMark}>AMORELLE · 作家紹介 · 2026</span>
          <span className={styles.topbarSeal} aria-hidden="true">
            作
          </span>
        </header>

        {/* Dedicated Top 3D Vitrine Box: Live Red-Striped McLaren P1 GTR 2015 */}
        {!fullscreen ? (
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
                <div className={styles.loadingFill} style={{ width: `${Math.max(loadProgress, 6)}%` }} />
              </div>
            ) : null}

            <MclarenWashiStage
              stageBridgeRef={stageBridgeRef}
              reloadNonce={reloadNonce}
              onLoadProgress={setLoadProgress}
              onModelReady={() => setModelReady(true)}
              onLoadError={() => setLoadFailed(true)}
            />

            <span className={`${styles.cornerMark} ${styles.tl}`} aria-hidden="true" />
            <span className={`${styles.cornerMark} ${styles.tr}`} aria-hidden="true" />
            <span className={`${styles.cornerMark} ${styles.bl}`} aria-hidden="true" />
            <span className={`${styles.cornerMark} ${styles.br}`} aria-hidden="true" />

            <div className={styles.vitrineTop}>
              <span className={styles.carBadge}>
                <span className={styles.carBadgeDot} aria-hidden="true" />
                McLAREN P1 GTR · 2015
              </span>
              <span className={styles.statusBadge}>
                {modelReady ? "Drag 360°" : loadFailed ? "Unavailable" : `Loading ${loadProgress}%`}
              </span>
            </div>

            <aside className={styles.vitrineVertical} aria-hidden="true">
              赤線名車・和紙展示
            </aside>

            {loadFailed ? (
              <div className={styles.errorBox}>
                <span>Could not load the 3D McLaren P1 GTR model in this browser.</span>
                <button type="button" className={styles.retryBtn} onClick={retryLoad}>
                  Retry 3D Load
                </button>
              </div>
            ) : null}

            {renderVitrineControls(false)}
          </section>
        ) : (
          <div className={styles.vitrine} aria-hidden="true" />
        )}

        {/* Editorial Washi Nameplate Masthead */}
        <section className={styles.masthead} aria-label="Owner identity and quick links">
          <div className={styles.mastheadTop}>
            <div className={styles.mastheadLeft}>
              <p className={styles.eyebrow}>
                <span className={styles.eyebrowRule} aria-hidden="true" />
                {OWNER_PROFILE.alias.toUpperCase()} · {OWNER_PROFILE.handle} · DURGAPUR, IN
              </p>
              <h1 className={styles.name}>{OWNER_PROFILE.name}</h1>
              <p className={styles.jpName}>ビスワディープ・テワリ</p>
              <p className={styles.tagline}>{OWNER_PROFILE.tagline}</p>
              <p className={styles.eduLine}>
                {OWNER_PROFILE.education} · {OWNER_PROFILE.graduation} · Open to Relocation
              </p>
            </div>

            <aside className={styles.mastheadRight} aria-hidden="true">
              <span className={styles.hankoBig}>作印</span>
              <span className={styles.epigraph}>和紙名車・設計の美</span>
            </aside>
          </div>

          <nav className={styles.linkRibbon} aria-label="Primary owner links">
            {OWNER_PRIMARY_LINKS.map((link) => {
              const isMailto = link.href.startsWith("mailto:");
              return (
                <a
                  key={link.id}
                  href={link.href}
                  target={isMailto ? undefined : "_blank"}
                  rel={isMailto ? undefined : "noopener noreferrer"}
                  className={styles.ribbonLink}
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              );
            })}
          </nav>
        </section>

        {/* 〇一 · All Verified Links & Channels */}
        <section aria-label="All verified links directory">
          <SectionHeader kanji="〇一" label="Channels & Links Directory" />
          <div className={styles.channelsGrid}>
            {OWNER_PRIMARY_LINKS.map((link) => {
              const isMailto = link.href.startsWith("mailto:");
              return (
                <a
                  key={link.id}
                  href={link.href}
                  target={isMailto ? undefined : "_blank"}
                  rel={isMailto ? undefined : "noopener noreferrer"}
                  className={styles.channelRow}
                >
                  <div className={styles.channelLeft}>
                    <span className={styles.channelTag}>{link.jpTag}</span>
                    <strong className={styles.channelTitle}>{link.label}</strong>
                    <span className={styles.channelSub}>{link.sublabel}</span>
                  </div>
                  <span className={styles.channelArrow} aria-hidden="true">
                    ↗
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        {/* 〇二 · Selected Engineering Portfolio (Zero APK links inside owner-description) */}
        <section aria-label="Selected engineering portfolio">
          <SectionHeader kanji="〇二" label="Selected Portfolio" />
          <div className={styles.workGrid}>
            {OWNER_PROJECTS.map((project) => (
              <article key={project.id} className={styles.projectCard}>
                <div className={styles.projectTop}>
                  <div className={styles.projectTitleWrap}>
                    <span className={styles.kanjiStamp} aria-hidden="true">
                      {project.kanjiNumeral}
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
            <span className={styles.archiveLabel}>蔵書 · ADDITIONAL REPOSITORIES</span>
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

        {/* 〇三 · Technical Stack & Credentials Split */}
        <section aria-label="Technical stack and credentials">
          <SectionHeader kanji="〇三" label="Stack & Credentials" />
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
                      Verify IBM SkillsBuild Credly Badge ↗
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Clean Washi Colophon & CC-BY-4.0 Attribution */}
        <footer className={styles.colophon}>
          <span className={styles.colophonMain}>
            Made by Alypion · Biswadeep Tewari @ 2026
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
            ) · Red-stripe lacquer recolor
          </p>
        </footer>
      </div>

      {/* Optional Fullscreen Modal Lightbox for Inspecting the Live 3D McLaren */}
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
                McLAREN P1 GTR · 2015 · RED EDITION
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
