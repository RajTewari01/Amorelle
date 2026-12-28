"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GiftModal } from "@/components/GiftModal";
import { LanguageDrawer } from "@/components/LanguageDrawer";
import { ReelStudioModal } from "@/components/ReelStudioModal";
import { LANGUAGES } from "@/data/languages";
import { PALETTES, PALETTE_SWATCH_STYLES } from "@/data/palettes";
import { SPECIES_META, SPECIES_ORDER } from "@/data/speciesMeta";
import { GardenViewport } from "@/engine/gardenViewport";
import { ReelEngine } from "@/engine/reelEngine";
import { initFlowerWasm } from "@/engine/wasmBridge";
import type { GiftPayload, PaletteKey, SpeciesKey } from "@/types/garden";

interface LoveGardenAppProps {
  readonly initialGift: GiftPayload | null;
}

export function LoveGardenApp({ initialGift }: LoveGardenAppProps) {
  const initialSpecies: SpeciesKey = initialGift?.species ?? "rose";
  const initialPalette: PaletteKey = initialGift?.palette ?? SPECIES_META[initialSpecies].defaultPalette;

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
  const [phraseCount, setPhraseCount] = useState(21709);
  const [autoRotate, setAutoRotate] = useState(true);
  const [closeUp, setCloseUp] = useState(false);
  const [bloom, setBloom] = useState(1.0);
  const [scrubbing, setScrubbing] = useState(false);
  const [hideHint, setHideHint] = useState(false);
  const [toastIndex, setToastIndex] = useState(1);
  const [manualToast, setManualToast] = useState<{ lang: string; phrase: string } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  // Reel modal UI state
  const [reelOpen, setReelOpen] = useState(false);
  const [reelRecording, setReelRecording] = useState(false);
  const [reelTimer, setReelTimer] = useState("00:00 / 01:00");
  const [reelStatus, setReelStatus] = useState("Preview looping (1m) · Click Record & Export Video to save.");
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

  // Boot WASM kernel + Three.js viewport
  useEffect(() => {
    let cancelled = false;
    const mountEl = containerRef.current;
    if (!mountEl) return;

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
          initialSpecies,
          initialPalette,
          activeGiftRef.current,
          {
            onFlowerBuilt: (count, builtSpecies, builtPalette) => {
              setPhraseCount(count);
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
          }
        );
        viewportRef.current = vp;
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
  }, [initialSpecies, initialPalette]);

  // Language toast cycler
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (drawerOpen) return;
      setManualToast(null);
      setToastIndex((prev) => (prev + 1) % LANGUAGES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [drawerOpen]);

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
    const defPalette = SPECIES_META[sp].defaultPalette;
    vp.buildFlower(sp, defPalette);
    vp.syncCameraForSpecies(sp, false);
    vp.camState.bloom = Math.min(vp.camState.targetBloom, 0.35);
    setSpecies(sp);
    setPalette(defPalette);
  };

  const handleSelectPalette = (key: PaletteKey) => {
    const vp = viewportRef.current;
    if (!vp) return;
    setPalette(key);
    vp.swapSoloPalette(key);
  };

  const handleToggleAutoRotate = () => {
    const vp = viewportRef.current;
    if (!vp) return;
    const next = !autoRotate;
    vp.camState.autoRotate = next;
    setAutoRotate(next);
  };

  const handleToggleCloseUp = () => {
    const vp = viewportRef.current;
    if (!vp) return;
    const next = !closeUp;
    vp.camState.closeUp = next;
    setCloseUp(next);
    if (next) {
      vp.camState.targetRadius = species === "bouquet" ? 4.8 : 3.2;
      vp.camState.targetPhi = 1.38;
      vp.camState.targetY = species === "bouquet" ? 1.15 : 0.65;
    } else {
      vp.syncCameraForSpecies(species, false);
      vp.camState.targetPhi = 1.54;
    }
  };

  const handleBloomChange = (val: number) => {
    setBloom(val);
    if (viewportRef.current) {
      viewportRef.current.camState.targetBloom = val;
    }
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
  };

  const currentLang = manualToast ?? {
    lang: LANGUAGES[toastIndex][0],
    phrase: LANGUAGES[toastIndex][1]
  };
  const bloomPct = Math.round(((bloom - 0.18) / (1.0 - 0.18)) * 100);

  return (
    <main>
      <div ref={containerRef} id="canvas-container" />

      {!wasmReady && !wasmError ? (
        <div className="wasm-loading">Sculpting 22,000 blooms…</div>
      ) : null}

      {wasmError ? <div className="wasm-loading error">{wasmError}</div> : null}

      <header className="hero-stats">
        {activeGift ? (
          <div className="dedication-badge">
            <span className="dedication-for">For {activeGift.to}</span>
            {activeGift.from ? <span className="dedication-from">from {activeGift.from}</span> : null}
          </div>
        ) : null}
        <div className="hero-count">{phraseCount.toLocaleString()}</div>
        <div className="hero-sub">
          times <strong>“I love you”</strong>
          <br />
          120 languages · <span>{SPECIES_META[species].name}</span>
        </div>
        {activeGift?.note ? <p className="dedication-note">{activeGift.note}</p> : null}
      </header>

      <div className="phrase-toast" aria-live="polite">
        <div className="toast-lang">{currentLang.lang}</div>
        <div className="toast-text">{currentLang.phrase}</div>
      </div>

      <section className="bottom-stack" aria-label="Flower controls">
        <div className="hint-caption" style={{ opacity: hideHint ? 0 : 1 }}>
          Drag to rotate · Scroll or pinch to zoom
        </div>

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
          <button
            type="button"
            className={`ctrl-btn${autoRotate ? " active" : ""}`}
            onClick={handleToggleAutoRotate}
          >
            Auto-Spin
          </button>

          <button
            type="button"
            className={`ctrl-btn${closeUp ? " active" : ""}`}
            onClick={handleToggleCloseUp}
          >
            Close-Up
          </button>

          <div className="divider" />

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
          setManualToast({ lang, phrase });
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
