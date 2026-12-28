"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GiftModal } from "@/components/GiftModal";
import { LanguageDrawer } from "@/components/LanguageDrawer";
import { ReelStudioModal } from "@/components/ReelStudioModal";
import { PALETTES, PALETTE_SWATCH_STYLES } from "@/data/palettes";
import { SPECIES_META, SPECIES_ORDER } from "@/data/speciesMeta";
import { GardenViewport } from "@/engine/gardenViewport";
import { ReelEngine } from "@/engine/reelEngine";
import { initFlowerWasm } from "@/engine/wasmBridge";
import { encodeGiftPayload } from "@/lib/giftCodec";
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  saveGardenSettings,
  subscribeGardenSettings
} from "@/lib/gardenSettings";
import type { GiftPayload, PaletteKey, SpeciesKey } from "@/types/garden";

interface LoveGardenAppProps {
  readonly initialGift: GiftPayload | null;
}

export function LoveGardenApp({ initialGift }: LoveGardenAppProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const initialSpecies: SpeciesKey = initialGift?.species ?? "rose";
  const initialPalette: PaletteKey =
    settings.palette ?? initialGift?.palette ?? SPECIES_META[initialSpecies].defaultPalette;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<GardenViewport | null>(null);
  const reelEngineRef = useRef<ReelEngine>(new ReelEngine());
  const reelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const reelPlaybackRef = useRef<HTMLVideoElement | null>(null);
  const speciesBtnsRef = useRef<Partial<Record<SpeciesKey, HTMLButtonElement | null>>>({});
  const indicatorRef = useRef<HTMLDivElement | null>(null);

  const [wasmReady, setWasmReady] = useState(false);
  const [wasmError, setWasmError] = useState<string | null>(null);
  const [activeGift, setActiveGift] = useState<GiftPayload | null>(initialGift);
  const [species, setSpecies] = useState<SpeciesKey>(initialSpecies);
  const [palette, setPalette] = useState<PaletteKey>(initialPalette);
  const [bloom, setBloom] = useState(settings.bloom);
  const [scrubbing, setScrubbing] = useState(false);
  const [hideHint, setHideHint] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [selectedLangNote, setSelectedLangNote] = useState<{
    lang: string;
    phrase: string;
  } | null>(null);

  // Reel modal UI state
  const [reelOpen, setReelOpen] = useState(false);
  const [reelRecording, setReelRecording] = useState(false);
  const [reelTimer, setReelTimer] = useState("00:00 / 01:00");
  const [reelStatus, setReelStatus] = useState(
    "Preview looping (1m) · Click Record & Export Video to save."
  );
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exportFilename, setExportFilename] = useState("love-flower-reel.webm");

  const activeGiftRef = useRef<GiftPayload | null>(initialGift);
  useEffect(() => {
    activeGiftRef.current = activeGift;
  }, [activeGift]);

  const moveSpeciesIndicator = useCallback((targetSpecies: SpeciesKey, immediate: boolean) => {
    const ind = indicatorRef.current;
    const btn = speciesBtnsRef.current[targetSpecies];
    if (!ind || !btn) return;
    if (immediate) ind.classList.add("no-anim");
    else ind.classList.remove("no-anim");
    ind.style.width = `${btn.offsetWidth}px`;
    ind.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
    if (immediate) {
      void ind.offsetWidth;
      ind.classList.remove("no-anim");
    }
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => moveSpeciesIndicator(species, true));
    const onResize = () => moveSpeciesIndicator(species, true);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", onResize);
    };
  }, [species, moveSpeciesIndicator]);

  // Boot WASM kernel + Three.js viewport with latest persistent settings
  useEffect(() => {
    let cancelled = false;
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const latestSettings = getSettingsSnapshot();
    const bootSpecies: SpeciesKey = activeGiftRef.current?.species ?? "rose";
    const bootPalette: PaletteKey =
      latestSettings.palette ??
      activeGiftRef.current?.palette ??
      SPECIES_META[bootSpecies].defaultPalette;

    const reelEngine = reelEngineRef.current;
    const reelCallbacks = {
      onStatusChange: (msg: string) => setReelStatus(msg),
      onRecordingChange: (rec: boolean, timer?: string) => {
        setReelRecording(rec);
        if (timer) setReelTimer(timer);
      },
      onExportReady: (url: string, filename: string) => {
        setExportUrl(url);
        setExportFilename(filename);
      }
    };

    initFlowerWasm()
      .then(() => {
        if (cancelled || !containerRef.current) return;
        const vp = new GardenViewport(
          containerRef.current,
          bootSpecies,
          bootPalette,
          activeGiftRef.current,
          {
            onFlowerBuilt: (_count, builtSpecies, builtPalette) => {
              setSpecies(builtSpecies);
              setPalette(builtPalette);
            },
            onBackgroundChange: (bg) => {
              document.body.style.background = bg;
            },
            onInteract: () => setHideHint(true),
            onReelTick: () => {
              const currentVp = viewportRef.current;
              if (reelEngine.active && currentVp) {
                reelEngine.updateChoreography(currentVp, reelCallbacks);
              }
            },
            onReelPostRender: () => {
              const currentVp = viewportRef.current;
              const rc = reelCanvasRef.current;
              if (reelEngine.active && currentVp && rc) {
                reelEngine.compositeFrame(rc, currentVp, activeGiftRef.current);
              }
            }
          },
          {
            autoRotate: latestSettings.autoRotate,
            closeUp: latestSettings.closeUp,
            bloom: latestSettings.bloom,
            atmosphere: latestSettings.atmosphere
          }
        );
        viewportRef.current = vp;
        setBloom(latestSettings.bloom);
        setPalette(bootPalette);
        setWasmReady(true);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setWasmError(err instanceof Error ? err.message : "Failed to initialize 3D engine.");
        }
      });

    return () => {
      cancelled = true;
      reelEngine.dispose();
      if (viewportRef.current) {
        viewportRef.current.destroy();
        viewportRef.current = null;
      }
    };
  }, []);

  // Auto-hide bottom phrase highlight 4s after user picks one from LanguageDrawer
  useEffect(() => {
    if (!selectedLangNote) return;
    const t = window.setTimeout(() => setSelectedLangNote(null), 4200);
    return () => window.clearTimeout(t);
  }, [selectedLangNote]);

  const handleSelectSpecies = (sp: SpeciesKey) => {
    const vp = viewportRef.current;
    if (!vp || sp === species) return;
    moveSpeciesIndicator(sp, false);
    speciesBtnsRef.current[sp]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest"
    });
    vp.paletteOverrideInBouquet = null;
    const latest = getSettingsSnapshot();
    const nextPalette = latest.palette ?? SPECIES_META[sp].defaultPalette;
    vp.buildFlower(sp, nextPalette);
    vp.syncCameraForSpecies(sp, false);
    vp.camState.bloom = Math.min(vp.camState.targetBloom, 0.35);
    setSpecies(sp);
    setPalette(nextPalette);
  };

  const handleSelectPalette = (key: PaletteKey) => {
    const vp = viewportRef.current;
    if (!vp) return;
    setPalette(key);
    vp.swapSoloPalette(key);
    saveGardenSettings({ ...getSettingsSnapshot(), palette: key });
  };

  const handleBloomChange = (val: number) => {
    setBloom(val);
    if (viewportRef.current) {
      viewportRef.current.camState.targetBloom = val;
    }
    saveGardenSettings({ ...getSettingsSnapshot(), bloom: val });
  };

  const makeReelCallbacks = () => ({
    onStatusChange: (msg: string) => setReelStatus(msg),
    onRecordingChange: (rec: boolean, timer?: string) => {
      setReelRecording(rec);
      if (timer) setReelTimer(timer);
    },
    onExportReady: (url: string, filename: string) => {
      setExportUrl(url);
      setExportFilename(filename);
    }
  });

  const handleOpenReelStudio = () => {
    const vp = viewportRef.current;
    const rc = reelCanvasRef.current;
    if (!vp || !rc) return;

    const engine = reelEngineRef.current;
    engine.savedState = {
      species: vp.currentSpecies,
      palette: vp.currentPaletteKey,
      paletteOverride: vp.paletteOverrideInBouquet,
      autoRotate: vp.camState.autoRotate,
      closeUp: vp.camState.closeUp,
      theta: vp.camState.targetTheta,
      phi: vp.camState.targetPhi,
      bloom: vp.camState.targetBloom,
      radius: vp.camState.targetRadius,
      currentY: vp.camState.targetY
    };
    setExportUrl(null);
    setReelOpen(true);
    engine.startRun(false, rc, makeReelCallbacks());
  };

  const handleCloseReelStudio = () => {
    const vp = viewportRef.current;
    const engine = reelEngineRef.current;
    engine.stopAll();
    setReelOpen(false);
    setReelRecording(false);
    setExportUrl(null);
    if (vp && engine.savedState) {
      const s = engine.savedState;
      vp.paletteOverrideInBouquet = s.paletteOverride;
      if (vp.currentSpecies !== s.species || vp.currentPaletteKey !== s.palette) {
        vp.buildFlower(s.species, s.palette);
      }
      vp.camState.autoRotate = s.autoRotate;
      vp.camState.closeUp = s.closeUp;
      vp.camState.targetTheta = s.theta;
      vp.camState.targetPhi = s.phi;
      vp.camState.targetBloom = s.bloom;
      vp.camState.targetRadius = s.radius;
      vp.camState.targetY = s.currentY;
    }
  };

  const handleApplyGiftPreview = (gift: GiftPayload) => {
    setActiveGift(gift);
    activeGiftRef.current = gift;
    const vp = viewportRef.current;
    if (vp) {
      vp.setGift(gift);
      vp.paletteOverrideInBouquet = null;
      vp.buildFlower(gift.species, gift.palette);
      vp.syncCameraForSpecies(gift.species, false);
    }
    moveSpeciesIndicator(gift.species, false);
    setSpecies(gift.species);
    setPalette(gift.palette);
    saveGardenSettings({ ...getSettingsSnapshot(), palette: gift.palette });
  };

  const bloomPct = Math.round(((bloom - 0.18) / (1.0 - 0.18)) * 100);
  const settingsHref = activeGift
    ? `/settings?g=${encodeURIComponent(encodeGiftPayload(activeGift))}`
    : "/settings";

  return (
    <main>
      <div ref={containerRef} id="canvas-container" />

      {!wasmReady && !wasmError ? (
        <div className="wasm-loading">Sculpting 22,000 blooms…</div>
      ) : null}

      {wasmError ? <div className="wasm-loading error">{wasmError}</div> : null}

      {/* Top Blooming Editorial Header */}
      <header className="garden-header">
        <div className="bloom-crest-wrap" aria-hidden="true">
          <svg className="bloom-crest-svg" viewBox="0 0 64 64" fill="none">
            <g className="crest-outer-ring">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <path
                  key={deg}
                  d="M32 6 C37 14 38 22 32 30 C26 22 27 14 32 6 Z"
                  fill="currentColor"
                  fillOpacity="0.22"
                  stroke="currentColor"
                  strokeOpacity="0.72"
                  strokeWidth="1.15"
                  transform={`rotate(${deg} 32 32)`}
                />
              ))}
            </g>
            <g className="crest-inner-ring">
              {[22.5, 94.5, 166.5, 238.5, 310.5].map((deg) => (
                <path
                  key={deg}
                  d="M32 14 C35.5 20 35.5 26 32 31 C28.5 26 28.5 20 32 14 Z"
                  fill="#ffffff"
                  fillOpacity="0.28"
                  stroke="#ffe4f2"
                  strokeOpacity="0.82"
                  strokeWidth="1"
                  transform={`rotate(${deg} 32 32)`}
                />
              ))}
            </g>
            <circle cx="32" cy="32" r="4.2" fill="#fff5fa" />
            <circle cx="32" cy="32" r="2.1" fill="currentColor" />
          </svg>
        </div>

        <div className="header-titles">
          <div className="header-eyebrow">
            {activeGift
              ? `FOR ${activeGift.to.toUpperCase()}${activeGift.from ? ` · FROM ${activeGift.from.toUpperCase()}` : ""}`
              : "IN FULL BLOOM"}
          </div>
          <h1 className="header-headline">
            {activeGift ? `Blooming for ${activeGift.to}` : '22,000 Times “I Love You”'}
          </h1>
          {activeGift?.note ? <p className="header-note">“{activeGift.note}”</p> : null}
        </div>
      </header>

      {/* Top-Right Redirect Button to /settings */}
      <div className="top-right-actions">
        <Link href={settingsHref} className="settings-nav-btn" aria-label="Garden settings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>Settings</span>
        </Link>
      </div>

      {/* Bottom Controls Stack */}
      <section className="bottom-stack" aria-label="Flower controls">
        {selectedLangNote ? (
          <div className="selected-lang-chip" aria-live="polite">
            <span className="selected-lang-name">{selectedLangNote.lang}</span>
            <span className="selected-lang-phrase">{selectedLangNote.phrase}</span>
          </div>
        ) : (
          <div className="hint-caption" style={{ opacity: hideHint ? 0 : 1 }}>
            Drag to rotate · Scroll or pinch to zoom
          </div>
        )}

        <nav className="species-dock" role="tablist" aria-label="Flower species">
          <div ref={indicatorRef} className="species-indicator" aria-hidden="true" />
          {SPECIES_ORDER.map((sp) => (
            <button
              key={sp}
              ref={(el) => {
                speciesBtnsRef.current[sp] = el;
              }}
              type="button"
              role="tab"
              aria-selected={species === sp}
              className={`species-btn${species === sp ? " active" : ""}`}
              data-species={sp}
              onClick={() => handleSelectSpecies(sp)}
            >
              {SPECIES_META[sp].name}
            </button>
          ))}
        </nav>

        <div className="controls-dock">
          <div className={`bloom-pill${scrubbing ? " scrubbing" : ""}`}>
            <svg className="bloom-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2.5c-2.6 3-4 6.2-4 9.1 0 3.2 1.8 5.4 4 5.4s4-2.2 4-5.4c0-2.9-1.4-6.1-4-9.1zm-1.1 15.8v3.2h2.2v-3.2c-.7.1-1.5.1-2.2 0z" />
            </svg>
            <div className="premium-slider-track-wrap">
              <div className="premium-track-bg">
                <div className="premium-track-fill" style={{ width: `${bloomPct}%` }} />
                <div className="premium-track-ticks" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <div className="premium-thumb" style={{ left: `${bloomPct}%` }} />
              <input
                type="range"
                className="bloom-slider"
                min={0.18}
                max={1}
                step={0.005}
                value={bloom}
                aria-label="Bloom openness"
                onChange={(e) => handleBloomChange(parseFloat(e.target.value))}
                onPointerDown={() => setScrubbing(true)}
                onPointerUp={() => setScrubbing(false)}
                onPointerCancel={() => setScrubbing(false)}
              />
            </div>
            <svg
              className="bloom-icon open-icon"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2.5c-1.8 2.8-2.2 5.4-.8 7.5 1.1-2.1 2.2-4.3.8-7.5zm-7.4 5.6c.4 3.3 2.5 5.4 5.2 5.5-.5-2.6-2-4.5-5.2-5.5zm14.8 0c-3.2 1-4.7 2.9-5.2 5.5 2.7-.1 4.8-2.2 5.2-5.5zM6.5 15.5c2 2.2 4.3 2.8 5.5 2.5-1-1.9-2.8-2.8-5.5-2.5zm11 0c-2.7-.3-4.5.6-5.5 2.5 1.2.3 3.5-.3 5.5-2.5zM11 19.2V22h2v-2.8c-.7.1-1.3.1-2 0z" />
            </svg>
            <span className="bloom-value">{bloomPct}%</span>
          </div>

          <div className="divider" />

          <div className="palette-group" aria-label="Color palette">
            {PALETTE_SWATCH_STYLES.map((sw) => (
              <button
                key={sw.key}
                type="button"
                className={`swatch${palette === sw.key ? " active" : ""}`}
                style={{ background: sw.gradient }}
                title={sw.label}
                aria-label={sw.label}
                onClick={() => handleSelectPalette(sw.key)}
              />
            ))}
          </div>

          <div className="divider" />

          <button type="button" className="ctrl-btn" onClick={() => setDrawerOpen((v) => !v)}>
            120 Languages
          </button>

          <button
            type="button"
            className="ctrl-btn"
            onClick={() => setGiftModalOpen(true)}
            style={{ background: PALETTES[palette].uiGlow }}
          >
            {activeGift ? "Make Your Own" : "Send Gift"}
          </button>

          <button type="button" className="ctrl-btn reel-btn" onClick={handleOpenReelStudio}>
            Reel Video
          </button>
        </div>
      </section>

      <LanguageDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSelectLanguage={(lang, phrase) => {
          setSelectedLangNote({ lang, phrase });
          if (viewportRef.current) viewportRef.current.camState.targetTheta += 0.45;
          if (window.innerWidth < 640) setDrawerOpen(false);
        }}
      />

      <GiftModal
        open={giftModalOpen}
        initialSpecies={species}
        initialPalette={palette}
        activeGift={activeGift}
        onClose={() => setGiftModalOpen(false)}
        onApplyGiftPreview={handleApplyGiftPreview}
      />

      <ReelStudioModal
        open={reelOpen}
        canvasRef={reelCanvasRef}
        playbackRef={reelPlaybackRef}
        isRecording={reelRecording}
        timerText={reelTimer}
        statusText={reelStatus}
        musicEnabled={musicEnabled}
        downloadUrl={exportUrl}
        downloadFilename={exportFilename}
        onClose={handleCloseReelStudio}
        onReplay={() => {
          const rc = reelCanvasRef.current;
          if (!rc) return;
          setExportUrl(null);
          reelEngineRef.current.startRun(false, rc, makeReelCallbacks());
        }}
        onRecord={() => {
          const rc = reelCanvasRef.current;
          if (!rc) return;
          setExportUrl(null);
          reelEngineRef.current.startRun(true, rc, makeReelCallbacks());
        }}
        onToggleMusic={() => {
          const engine = reelEngineRef.current;
          const next = !musicEnabled;
          engine.musicEnabled = next;
          setMusicEnabled(next);
          if (!next) {
            engine.stopAudio();
          } else if (engine.active && !engine.recording && reelCanvasRef.current) {
            engine.startRun(false, reelCanvasRef.current, makeReelCallbacks());
          }
        }}
      />
    </main>
  );
}
