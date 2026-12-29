"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GiftMessageBubble } from "@/components/GiftMessageBubble";
import { GiftModal } from "@/components/GiftModal";
import { LanguageDrawer } from "@/components/LanguageDrawer";
import { ReelStudioModal } from "@/components/ReelStudioModal";
import { LANGUAGES, LANGUAGE_BY_NAME } from "@/data/languages";
import { PALETTES } from "@/data/palettes";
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
import { findNearestCenterSegment } from "@/lib/searchIndex";
import { buildSettingsHref } from "@/lib/settingsPageHelpers";
import type { GiftPayload, PaletteKey, SpeciesKey } from "@/types/garden";

interface LoveGardenAppProps {
  readonly initialGift: GiftPayload | null;
  readonly initialSpeciesParam?: SpeciesKey | null;
}

export function LoveGardenApp({
  initialGift,
  initialSpeciesParam = null
}: LoveGardenAppProps) {
  const settings = useSyncExternalStore(
    subscribeGardenSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const initialSpecies: SpeciesKey =
    initialSpeciesParam ?? initialGift?.species ?? settings.species ?? "rose";
  const initialPalette: PaletteKey =
    settings.palette ?? initialGift?.palette ?? SPECIES_META[initialSpecies].defaultPalette;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<GardenViewport | null>(null);
  const reelEngineRef = useRef<ReelEngine>(new ReelEngine());
  const reelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const reelPlaybackRef = useRef<HTMLVideoElement | null>(null);
  const speciesDockRef = useRef<HTMLElement | null>(null);
  const speciesBtnsRef = useRef<Partial<Record<SpeciesKey, HTMLButtonElement | null>>>({});
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const switchRafRef = useRef<number | null>(null);
  const speciesRef = useRef<SpeciesKey>(initialSpecies);
  const slideActiveRef = useRef(false);
  const slideStartXRef = useRef(0);
  const holdTimerRef = useRef<number | null>(null);
  const dragLastSpeciesRef = useRef<SpeciesKey>(initialSpecies);
  const suppressClickRef = useRef(false);
  const slideMetricsRef = useRef<{
    dockLeft: number;
    scrollLeft: number;
    tabs: Array<{ sp: SpeciesKey; left: number; width: number; center: number }>;
    centers: number[];
  } | null>(null);

  const [speciesSliding, setSpeciesSliding] = useState(false);

  const [wasmReady, setWasmReady] = useState(false);
  const [wasmError, setWasmError] = useState<string | null>(null);
  const [activeGift, setActiveGift] = useState<GiftPayload | null>(initialGift);
  const [species, setSpecies] = useState<SpeciesKey>(initialSpecies);
  const [palette, setPalette] = useState<PaletteKey>(initialPalette);
  const [phraseCount, setPhraseCount] = useState(21709);
  const [bloom, setBloom] = useState(settings.bloom);
  const [showWords, setShowWords] = useState(settings.showWords);
  const [scrubbing, setScrubbing] = useState(false);
  const [hideHint, setHideHint] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [giftBubbleVisible, setGiftBubbleVisible] = useState(Boolean(initialGift));
  const [giftLaunchBurst, setGiftLaunchBurst] = useState(Boolean(initialGift));
  const [toastIndex, setToastIndex] = useState(1);
  const [manualToast, setManualToast] = useState<{ lang: string; phrase: string } | null>(null);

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

  useEffect(() => {
    speciesRef.current = species;
  }, [species]);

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
    const id = requestAnimationFrame(() => moveSpeciesIndicator(speciesRef.current, true));
    const onResize = () => moveSpeciesIndicator(speciesRef.current, true);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", onResize);
    };
  }, [moveSpeciesIndicator]);

  // Boot WASM kernel + Three.js viewport with latest persistent settings
  useEffect(() => {
    let cancelled = false;
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const latestSettings = getSettingsSnapshot();
    const bootSpecies: SpeciesKey =
      initialSpeciesParam ?? activeGiftRef.current?.species ?? latestSettings.species ?? "rose";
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
          },
          {
            autoRotate: latestSettings.autoRotate,
            closeUp: latestSettings.closeUp,
            bloom: latestSettings.bloom,
            atmosphere: latestSettings.atmosphere,
            customBg: latestSettings.customBg,
            showWords: latestSettings.showWords,
            hideColor: latestSettings.hideColor
          }
        );
        viewportRef.current = vp;
        setBloom(latestSettings.bloom);
        setShowWords(latestSettings.showWords);
        setSpecies(bootSpecies);
        setPalette(bootPalette);
        requestAnimationFrame(() => moveSpeciesIndicator(bootSpecies, true));
        setWasmReady(true);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setWasmError(err instanceof Error ? err.message : "Failed to initialize 3D engine.");
        }
      });

    return () => {
      cancelled = true;
      if (switchRafRef.current !== null) cancelAnimationFrame(switchRafRef.current);
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
      reelEngine.dispose();
      if (viewportRef.current) {
        viewportRef.current.destroy();
        viewportRef.current = null;
      }
    };
  }, [initialSpeciesParam, moveSpeciesIndicator]);

  // Cycle "I love you" across all 120 languages unless pinned in /settings
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (drawerOpen || settings.featuredLanguage) return;
      setManualToast(null);
      setToastIndex((prev) => (prev + 1) % LANGUAGES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [drawerOpen, settings.featuredLanguage]);

  const handleSelectSpecies = useCallback(
    (sp: SpeciesKey, fromSlide = false) => {
      const vp = viewportRef.current;
      if (!vp || sp === speciesRef.current) return;

      // 1) Launch the 60fps CSS pill transition immediately on the click frame
      speciesRef.current = sp;
      if (!fromSlide) {
        moveSpeciesIndicator(sp, false);
      }
      const latest = getSettingsSnapshot();
      const nextPalette = latest.palette ?? SPECIES_META[sp].defaultPalette;
      setSpecies(sp);
      setPalette(nextPalette);
      saveGardenSettings({ ...latest, species: sp });

      // 2) Defer 3D mesh + canvas build by 2 painted frames so the indicator glides smoothly with zero stutter
      if (switchRafRef.current !== null) cancelAnimationFrame(switchRafRef.current);
      switchRafRef.current = requestAnimationFrame(() => {
        switchRafRef.current = requestAnimationFrame(() => {
          switchRafRef.current = null;
          const currentVp = viewportRef.current;
          if (!currentVp) return;
          currentVp.paletteOverrideInBouquet = null;
          currentVp.buildFlower(sp, nextPalette);
          currentVp.syncCameraForSpecies(sp, false);
          currentVp.triggerWordAscent(true);
          if (!fromSlide) {
            speciesBtnsRef.current[sp]?.scrollIntoView({
              behavior: "smooth",
              inline: "center",
              block: "nearest"
            });
          }
        });
      });
    },
    [moveSpeciesIndicator]
  );

  const captureSlideMetrics = useCallback(() => {
    const dock = speciesDockRef.current;
    if (!dock) return;
    const dockRect = dock.getBoundingClientRect();
    const tabs: Array<{ sp: SpeciesKey; left: number; width: number; center: number }> = [];
    const centers: number[] = [];
    for (const sp of SPECIES_ORDER) {
      const btn = speciesBtnsRef.current[sp];
      if (!btn) continue;
      const center = btn.offsetLeft + btn.offsetWidth * 0.5;
      tabs.push({ sp, left: btn.offsetLeft, width: btn.offsetWidth, center });
      centers.push(center);
    }
    slideMetricsRef.current = {
      dockLeft: dockRect.left,
      scrollLeft: dock.scrollLeft,
      tabs,
      centers
    };
  }, []);

  const trackSpeciesSlideAtX = useCallback(
    (clientX: number) => {
      const ind = indicatorRef.current;
      if (!slideMetricsRef.current) {
        captureSlideMetrics();
      }
      const metrics = slideMetricsRef.current;
      if (!ind || !metrics || metrics.tabs.length === 0) return;

      const relX = clientX - metrics.dockLeft + metrics.scrollLeft;
      const clampedX = Math.max(
        metrics.centers[0],
        Math.min(metrics.centers[metrics.centers.length - 1], relX)
      );

      // O(log n) binary search across cached tab centers (zero DOM reflow per frame)
      const { segIndex, nextIndex, t } = findNearestCenterSegment(metrics.centers, clampedX);
      const b0 = metrics.tabs[segIndex];
      const b1 = metrics.tabs[nextIndex];
      const interpLeft = b0.left + (b1.left - b0.left) * t;
      const interpWidth = b0.width + (b1.width - b0.width) * t;

      ind.classList.add("no-anim");
      ind.style.width = `${interpWidth}px`;
      ind.style.transform = `translate3d(${interpLeft}px, 0, 0)`;

      const activeTab = t >= 0.5 ? b1 : b0;
      if (activeTab.sp !== dragLastSpeciesRef.current) {
        dragLastSpeciesRef.current = activeTab.sp;
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(6);
          } catch {
            // Ignore unsupported haptic environments.
          }
        }
        handleSelectSpecies(activeTab.sp, true);
      }
    },
    [captureSlideMetrics, handleSelectSpecies]
  );

  const handleDockPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    slideActiveRef.current = false;
    suppressClickRef.current = false;
    slideStartXRef.current = e.clientX;
    dragLastSpeciesRef.current = speciesRef.current;
    captureSlideMetrics();

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
    }
    const target = e.currentTarget;
    const pointerId = e.pointerId;
    const startX = e.clientX;
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      slideActiveRef.current = true;
      suppressClickRef.current = true;
      setSpeciesSliding(true);
      try {
        target.setPointerCapture(pointerId);
      } catch {
        // Ignore if pointer already released.
      }
      trackSpeciesSlideAtX(startX);
    }, 95);
  };

  const handleDockPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!slideActiveRef.current && Math.abs(e.clientX - slideStartXRef.current) > 6) {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      slideActiveRef.current = true;
      suppressClickRef.current = true;
      setSpeciesSliding(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore unsupported capture state.
      }
    }
    if (slideActiveRef.current) {
      trackSpeciesSlideAtX(e.clientX);
    }
  };

  const endDockSlide = (e: React.PointerEvent<HTMLElement>) => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (slideActiveRef.current) {
      slideActiveRef.current = false;
      setSpeciesSliding(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors.
      }
      requestAnimationFrame(() => moveSpeciesIndicator(speciesRef.current, false));
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 40);
    }
  };

  const handleBloomChange = (val: number) => {
    setBloom(val);
    if (viewportRef.current) {
      viewportRef.current.cancelEntryBloom();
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
    vp.setReelMode(true);
    engine.startRun(false, rc, makeReelCallbacks());
  };

  const handleCloseReelStudio = () => {
    const vp = viewportRef.current;
    const engine = reelEngineRef.current;
    engine.stopAll();
    setReelOpen(false);
    setReelRecording(false);
    setExportUrl(null);
    if (vp) {
      vp.setReelMode(false);
    }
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
    setGiftBubbleVisible(true);
    setGiftLaunchBurst(true);
    const vp = viewportRef.current;
    if (vp) {
      vp.setGift(gift);
      vp.paletteOverrideInBouquet = null;
      vp.buildFlower(gift.species, gift.palette);
      vp.syncCameraForSpecies(gift.species, false);
      vp.triggerWordAscent(true);
    }
    moveSpeciesIndicator(gift.species, false);
    setSpecies(gift.species);
    setPalette(gift.palette);
    saveGardenSettings({ ...getSettingsSnapshot(), species: gift.species, palette: gift.palette });
  };

  const pinnedEntry = settings.featuredLanguage
    ? LANGUAGE_BY_NAME.get(settings.featuredLanguage) ?? null
    : null;
  const currentLang = manualToast ??
    (pinnedEntry
      ? { lang: pinnedEntry[0], phrase: pinnedEntry[1] }
      : { lang: LANGUAGES[toastIndex][0], phrase: LANGUAGES[toastIndex][1] });
  const bloomPct = Math.round(((bloom - 0.18) / (1.0 - 0.18)) * 100);
  const settingsHref = buildSettingsHref(
    "/settings",
    activeGift ? encodeGiftPayload(activeGift) : null,
    species
  );

  return (
    <main>
      <div ref={containerRef} id="canvas-container" />

      {!wasmReady && !wasmError ? (
        <div className="wasm-loading">Sculpting 22,000 blooms…</div>
      ) : null}

      {wasmError ? <div className="wasm-loading error">{wasmError}</div> : null}

      {/* Top-Left: Settings SVG Icon Button Only */}
      <div className="top-left-settings">
        <Link
          href={settingsHref}
          className="settings-icon-btn"
          aria-label="Open garden settings"
          title="Settings"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </Link>
      </div>

      {/* Top-Right: Single Compact Transparent Box (only when words are enabled) */}
      {showWords ? (
        <header className="top-right-stats" aria-live="polite">
          <div className="right-stat-box">
            <div className="toast-lang">{currentLang.lang}</div>
            <div className="right-count">{phraseCount.toLocaleString()}</div>
            <div className="toast-text">{currentLang.phrase}</div>
          </div>
        </header>
      ) : null}

      {/* Personalized Custom Message Bubble + Balloon Hearts */}
      {activeGift && !giftModalOpen && !reelOpen ? (
        <GiftMessageBubble
          to={activeGift.to}
          from={activeGift.from}
          note={activeGift.note}
          bubbleTheme={activeGift.bubbleTheme}
          mode="stage"
          visible={giftBubbleVisible}
          animateLaunch={giftLaunchBurst}
          onDismiss={() => {
            setGiftBubbleVisible(false);
            setGiftLaunchBurst(false);
          }}
          onOpen={() => {
            setGiftLaunchBurst(false);
            setGiftBubbleVisible(true);
          }}
        />
      ) : null}

      {/* Bottom Controls Stack */}
      <section className="bottom-stack" aria-label="Flower controls">
        <div className="hint-caption" style={{ opacity: hideHint ? 0 : 1 }}>
          Drag to rotate · Hold & slide pills to bloom
        </div>

        <nav
          ref={speciesDockRef}
          className={`species-dock${speciesSliding ? " sliding" : ""}`}
          role="tablist"
          aria-label="Flower species"
          onPointerDown={handleDockPointerDown}
          onPointerMove={handleDockPointerMove}
          onPointerUp={endDockSlide}
          onPointerCancel={endDockSlide}
        >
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
              onClick={() => {
                if (suppressClickRef.current) return;
                handleSelectSpecies(sp);
              }}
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

          <button
            type="button"
            className="ctrl-btn"
            aria-label="120 Languages"
            onClick={() => setDrawerOpen((v) => !v)}
          >
            120 Langs
          </button>

          <button
            type="button"
            className="ctrl-btn ctrl-btn-gift"
            onClick={() => setGiftModalOpen(true)}
            style={{ background: PALETTES[palette].uiGlow }}
          >
            {activeGift ? "Customize" : "Send Gift"}
          </button>

          <button
            type="button"
            className="ctrl-btn reel-btn"
            aria-label="Reel Video"
            onClick={handleOpenReelStudio}
          >
            Reel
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

      {giftModalOpen ? (
        <GiftModal
          open
          initialSpecies={species}
          initialPalette={palette}
          activeGift={activeGift}
          onClose={() => setGiftModalOpen(false)}
          onApplyGiftPreview={handleApplyGiftPreview}
        />
      ) : null}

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
