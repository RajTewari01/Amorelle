import { LANGUAGES } from "@/data/languages";
import type { GardenViewport } from "@/engine/gardenViewport";
import { computeTimelineBarLayout, findIntervalIndex } from "@/lib/searchIndex";
import type { GiftPayload, PaletteKey, ReelSceneSegment, SpeciesKey } from "@/types/garden";
import { easeOutCubic, mulberry32 } from "@/utils/prng";

export const REEL_DURATION = 60.0;

// Calibrated for 9:16 portrait framing & front-only sweeping hero angles (never orbiting behind blooms):
export const REEL_TIMELINE: readonly ReelSceneSegment[] = [
  { start: 0.0, end: 10.0, species: "rose", palette: "rose", label: "Rose", r0: 13.4, r1: 11.4, phi0: 1.46, phi1: 1.3, bloom0: 0.18, bloom1: 1.0, y: -0.68, spin: 0.34 },
  { start: 10.0, end: 17.0, species: "rose", palette: "crimson", label: "Crimson Macro", r0: 10.4, r1: 7.4, phi0: 1.24, phi1: 1.06, bloom0: 1.0, bloom1: 1.0, y: 0.22, spin: 0.28 },
  { start: 17.0, end: 25.0, species: "lotus", palette: "rose", label: "Lotus", r0: 13.4, r1: 11.6, phi0: 1.26, phi1: 1.1, bloom0: 0.24, bloom1: 1.0, y: -0.62, spin: 0.34 },
  { start: 25.0, end: 33.0, species: "sunflower", palette: "gold", label: "Sunflower", r0: 14.0, r1: 12.0, phi0: 1.46, phi1: 1.32, bloom0: 0.24, bloom1: 1.0, y: -0.62, spin: 0.32 },
  { start: 33.0, end: 41.0, species: "lily", palette: "crimson", label: "Lily", r0: 13.6, r1: 11.8, phi0: 1.36, phi1: 1.2, bloom0: 0.24, bloom1: 1.0, y: -0.66, spin: 0.34 },
  { start: 41.0, end: 49.0, species: "sakura", palette: "blush", label: "Sakura", r0: 12.4, r1: 10.6, phi0: 1.44, phi1: 1.28, bloom0: 0.24, bloom1: 1.0, y: -0.58, spin: 0.34 },
  { start: 49.0, end: 60.0, species: "bouquet", palette: "rose", label: "Bouquet", r0: 18.0, r1: 15.6, phi0: 1.34, phi1: 1.18, bloom0: 0.22, bloom1: 1.0, y: -0.52, spin: 0.36 }
];

const SECONDS_PER_HERO_LANGUAGE = REEL_DURATION / LANGUAGES.length; // 0.50s -> cycles sequentially 001..120 across 60s
const MARQUEE_SEPARATOR = "   ·   ";

interface WebAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export function formatClock(sec: number): string {
  const whole = Math.max(0, Math.floor(sec));
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function formatReelTimer(elapsedSec: number, totalSec: number = REEL_DURATION): string {
  const clamped = Math.max(0, Math.min(totalSec, elapsedSec));
  return `${formatClock(clamped)} / ${formatClock(totalSec)}`;
}

export interface ReelSavedState {
  readonly species: SpeciesKey;
  readonly palette: PaletteKey;
  readonly paletteOverride: PaletteKey | null;
  readonly autoRotate: boolean;
  readonly closeUp: boolean;
  readonly theta: number;
  readonly phi: number;
  readonly bloom: number;
  readonly radius: number;
  readonly currentY: number;
}

export interface ReelEngineCallbacks {
  onStatusChange: (status: string) => void;
  onRecordingChange: (recording: boolean, timerText?: string) => void;
  onExportReady: (url: string, filename: string) => void;
}

export class ReelEngine {
  active = false;
  recording = false;
  musicEnabled = true;
  savedState: ReelSavedState | null = null;

  private startTime = 0;
  private currentSceneIdx = -1;
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private blobUrl: string | null = null;
  private audioCtx: AudioContext | null = null;
  private audioDest: MediaStreamAudioDestinationNode | null = null;
  private paperCanvas: HTMLCanvasElement | null = null;
  private marqueeStrip: HTMLCanvasElement | null = null;
  private marqueeWidth = 0;
  private timelineBarLayout: ReturnType<typeof computeTimelineBarLayout> | null = null;
  private timelineBarWidth = 0;

  private ensurePaperLayer(width: number, height: number): HTMLCanvasElement | null {
    if (
      this.paperCanvas &&
      this.paperCanvas.width === width &&
      this.paperCanvas.height === height
    ) {
      return this.paperCanvas;
    }
    if (typeof document === "undefined") return null;

    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const ctx = c.getContext("2d");
    if (!ctx) return null;

    // Flat matte Japanese Sumi-Black Washi paper (zero neon/radial gradients)
    ctx.fillStyle = "#0B0B0D";
    ctx.fillRect(0, 0, width, height);

    // Subtle tactile mulberry / kozo paper fibers on black sumi surface
    const rng = mulberry32(7201280);
    ctx.lineWidth = 0.85;
    for (let i = 0; i < 420; i++) {
      const fx = rng() * width;
      const fy = rng() * height;
      const len = 8 + rng() * 24;
      const ang = rng() * Math.PI * 2;
      ctx.strokeStyle =
        i % 3 === 0 ? "rgba(245, 242, 235, 0.032)" : "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
      ctx.stroke();
    }

    // Whisper-thin editorial letterpress mat frame
    ctx.strokeStyle = "rgba(245, 242, 235, 0.11)";
    ctx.lineWidth = 1;
    ctx.strokeRect(24.5, 24.5, width - 49, height - 49);

    this.paperCanvas = c;
    return c;
  }

  private ensureMarqueeStrip(): { canvas: HTMLCanvasElement; width: number } | null {
    if (this.marqueeStrip && this.marqueeWidth > 0) {
      return { canvas: this.marqueeStrip, width: this.marqueeWidth };
    }
    if (typeof document === "undefined") return null;

    const items = LANGUAGES.map(
      ([lang, phrase], i) => `${String(i + 1).padStart(3, "0")} ${lang} · ${phrase}`
    );
    const fullLine = `${items.join(MARQUEE_SEPARATOR)}${MARQUEE_SEPARATOR}`;

    const measureCanvas = document.createElement("canvas");
    const mctx = measureCanvas.getContext("2d");
    if (!mctx) return null;

    const font = '500 13px Georgia, "Times New Roman", serif';
    mctx.font = font;
    const totalW = Math.ceil(mctx.measureText(fullLine).width);
    const stripH = 28;

    const strip = document.createElement("canvas");
    strip.width = totalW;
    strip.height = stripH;
    const sctx = strip.getContext("2d");
    if (!sctx) return null;

    sctx.font = font;
    sctx.textBaseline = "middle";
    sctx.fillStyle = "#9C968B";
    sctx.fillText(fullLine, 0, stripH * 0.5);

    this.marqueeStrip = strip;
    this.marqueeWidth = totalW;
    return { canvas: strip, width: totalW };
  }

  stopAudio(): void {
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
      this.audioDest = null;
    }
  }

  private startSoundtrack(): MediaStream | null {
    this.stopAudio();
    if (!this.musicEnabled) return null;

    const w = window as WebAudioWindow;
    const AudioCtx = window.AudioContext || w.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.28, ctx.currentTime);
    master.connect(ctx.destination);

    const dest = ctx.createMediaStreamDestination();
    master.connect(dest);

    this.audioCtx = ctx;
    this.audioDest = dest;

    const chords = [
      [174.61, 220.0, 261.63, 329.63, 440.0],
      [196.0, 246.94, 293.66, 329.63, 493.88],
      [164.81, 196.0, 246.94, 293.66, 392.0],
      [220.0, 261.63, 329.63, 392.0, 493.88]
    ];

    const playNote = (
      freq: number,
      startOffset: number,
      dur: number,
      gainPeak: number,
      type: OscillatorType
    ) => {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    };

    const barCount = Math.round(REEL_DURATION / 4.0);
    for (let bar = 0; bar < barCount; bar++) {
      const ch = chords[bar % chords.length];
      const tBar = bar * 4.0;
      const isBridge = bar >= 8 && bar <= 11;
      ch.slice(0, 4).forEach((f) => playNote(f * 0.5, tBar, 4.1, 0.08, "triangle"));
      const arp = [ch[0], ch[1], ch[2], ch[3], ch[4], ch[3], ch[2], ch[4]];
      arp.forEach((f, idx) => {
        const pitch = isBridge && idx % 2 === 1 ? f * 1.5 : f;
        playNote(pitch, tBar + idx * 0.48, 1.85, 0.11, "sine");
      });
    }

    return dest.stream;
  }

  startRun(
    shouldRecord: boolean,
    reelCanvas: HTMLCanvasElement,
    callbacks: ReelEngineCallbacks
  ): void {
    if (this.recording && this.recorder && this.recorder.state === "recording") {
      this.recorder.stop();
    }

    this.active = true;
    this.recording = shouldRecord;
    this.startTime = performance.now();
    this.currentSceneIdx = -1;

    const audioStream = this.startSoundtrack();

    if (!shouldRecord) {
      callbacks.onRecordingChange(false);
      callbacks.onStatusChange("Playing live 1-minute Washi Reel preview · Click Record & Export to save");
      return;
    }

    if (typeof MediaRecorder === "undefined" || typeof reelCanvas.captureStream !== "function") {
      this.recording = false;
      callbacks.onRecordingChange(false);
      callbacks.onStatusChange(
        "Your browser does not support in-page video recording; enjoy the live preview!"
      );
      return;
    }

    const videoStream = reelCanvas.captureStream(30);
    const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
    if (audioStream) {
      tracks.push(...audioStream.getAudioTracks());
    }
    const combined = new MediaStream(tracks);

    const mimeCandidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    const isMp4 = mimeType.includes("mp4");

    this.chunks = [];
    try {
      this.recorder = new MediaRecorder(
        combined,
        mimeType
          ? { mimeType, videoBitsPerSecond: 6_000_000 }
          : { videoBitsPerSecond: 6_000_000 }
      );
    } catch {
      this.recorder = new MediaRecorder(combined);
    }

    this.recorder.ondataavailable = (e: BlobEvent) => {
      if (e.data && e.data.size > 0) this.chunks.push(e.data);
    };

    this.recorder.onstop = () => {
      this.recording = false;
      this.stopAudio();

      const blob = new Blob(this.chunks, { type: mimeType || "video/webm" });
      if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
      this.blobUrl = URL.createObjectURL(blob);

      callbacks.onRecordingChange(false);
      callbacks.onExportReady(
        this.blobUrl,
        isMp4 ? "love-flower-reel.mp4" : "love-flower-reel.webm"
      );
      callbacks.onStatusChange("1-minute video recorded! Watch above or click Download Video.");
    };

    this.recorder.start(200);
    callbacks.onRecordingChange(true, formatReelTimer(0));
    callbacks.onStatusChange("Recording 1-minute (60s) 9:16 Washi Reel directly from 3D flowers...");
  }

  stopAll(): void {
    this.active = false;
    this.recording = false;
    this.stopAudio();
    if (this.recorder && this.recorder.state === "recording") {
      try {
        this.recorder.stop();
      } catch {
        // Ignore stop race on unmount
      }
    }
  }

  dispose(): void {
    this.stopAll();
    this.paperCanvas = null;
    this.marqueeStrip = null;
    this.marqueeWidth = 0;
    this.timelineBarLayout = null;
    this.timelineBarWidth = 0;
    if (this.blobUrl) {
      URL.revokeObjectURL(this.blobUrl);
      this.blobUrl = null;
    }
  }

  updateChoreography(viewport: GardenViewport, callbacks: ReelEngineCallbacks): void {
    const tSec = (performance.now() - this.startTime) / 1000;
    if (tSec >= REEL_DURATION) {
      if (this.recording && this.recorder && this.recorder.state === "recording") {
        this.recorder.stop();
        this.active = false;
        return;
      }
      this.startTime = performance.now();
      this.currentSceneIdx = -1;
      this.startSoundtrack();
      return;
    }

    if (this.recording) {
      callbacks.onRecordingChange(true, formatReelTimer(tSec));
    }

    const idx = findIntervalIndex(REEL_TIMELINE, tSec);

    const seg = REEL_TIMELINE[idx];
    const localT = (tSec - seg.start) / Math.max(0.01, seg.end - seg.start);
    const e = easeOutCubic(localT);

    if (idx !== this.currentSceneIdx) {
      this.currentSceneIdx = idx;
      if (viewport.currentSpecies !== seg.species || viewport.currentPaletteKey !== seg.palette) {
        viewport.paletteOverrideInBouquet = null;
        if (viewport.currentSpecies === seg.species && seg.species !== "bouquet") {
          viewport.swapSoloPalette(seg.palette);
        } else {
          viewport.buildFlower(seg.species, seg.palette);
        }
      }
    }

    const cam = viewport.camState;
    const panDir = idx % 2 === 0 ? 1 : -1;
    const panEase = 0.5 - 0.5 * Math.cos(Math.PI * localT);
    cam.radius = cam.targetRadius = seg.r0 + (seg.r1 - seg.r0) * e;
    cam.phi = cam.targetPhi = seg.phi0 + (seg.phi1 - seg.phi0) * e;
    cam.currentY = cam.targetY = seg.y;
    // Gentle front-facing arc (kept strictly within ±20° around +Z hero face, never orbiting behind blooms)
    cam.theta = cam.targetTheta = panDir * seg.spin * (panEase * 2 - 1);
    cam.bloom = cam.targetBloom = seg.bloom0 + (seg.bloom1 - seg.bloom0) * e;

    const sinPhi = Math.sin(cam.phi);
    viewport.camera.position.set(
      cam.radius * sinPhi * Math.sin(cam.theta),
      cam.currentY + cam.radius * Math.cos(cam.phi),
      cam.radius * sinPhi * Math.cos(cam.theta)
    );
    viewport.camera.lookAt(0, cam.currentY, 0);

    const reelNormBloom = Math.max(0, Math.min(1, (cam.bloom - 0.18) / (1.0 - 0.18)));
    viewport.applyReelBloom(reelNormBloom, tSec);
  }

  compositeFrame(
    reelCanvas: HTMLCanvasElement,
    viewport: GardenViewport,
    gift: GiftPayload | null
  ): void {
    const reelCtx = reelCanvas.getContext("2d");
    if (!reelCtx) return;

    const W = reelCanvas.width;
    const H = reelCanvas.height;
    const tSec = Math.min(REEL_DURATION, (performance.now() - this.startTime) / 1000);

    // 1. Flat Matte Japanese Sumi-Black Washi Canvas (zero gradients)
    const paperLayer = this.ensurePaperLayer(W, H);
    if (paperLayer) {
      reelCtx.drawImage(paperLayer, 0, 0);
    } else {
      reelCtx.fillStyle = "#0B0B0D";
      reelCtx.fillRect(0, 0, W, H);
    }

    // 2. Full-bleed 9:16 3D Flower Render directly over the Washi sheet
    const glCanvas = viewport.renderer.domElement;
    const srcW = glCanvas.width;
    const srcH = glCanvas.height;
    if (srcW > 0 && srcH > 0) {
      const targetAspect = W / H;
      const srcAspect = srcW / srcH;
      if (Math.abs(srcAspect - targetAspect) < 0.02) {
        reelCtx.drawImage(glCanvas, 0, 0, W, H);
      } else {
        const drawH = H;
        const drawW = drawH * srcAspect;
        reelCtx.drawImage(glCanvas, (W - drawW) * 0.5, 0, drawW, drawH);
      }
    }

    // 3. Minimalist Top Editorial Bar (Vermilion Hanko Seal + Japanese Species Whisper)
    const activeSceneIdx = Math.max(0, this.currentSceneIdx);
    const activeSeg = REEL_TIMELINE[activeSceneIdx] ?? REEL_TIMELINE[0];
    const kanjiBySpecies: Record<SpeciesKey, string> = {
      rose: "薔薇",
      lotus: "蓮",
      sunflower: "向日葵",
      lily: "百合",
      sakura: "桜",
      bouquet: "花束"
    };
    const speciesKanji = kanjiBySpecies[viewport.currentSpecies] || "花";
    const chapterTitle = activeSeg.label.toUpperCase();

    const sealX = 48;
    const sealY = 52;
    reelCtx.fillStyle = "#C84331";
    reelCtx.beginPath();
    if (reelCtx.roundRect) reelCtx.roundRect(sealX, sealY, 30, 30, 4);
    else reelCtx.rect(sealX, sealY, 30, 30);
    reelCtx.fill();

    reelCtx.textAlign = "center";
    reelCtx.textBaseline = "middle";
    reelCtx.font = '700 17px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#FAF8F4";
    reelCtx.fillText("花", sealX + 15, sealY + 15);
    reelCtx.textBaseline = "alphabetic";

    const displayCount =
      tSec < 2.8
        ? Math.round(viewport.totalRenderedPhrases * easeOutCubic(tSec / 2.8))
        : viewport.totalRenderedPhrases;

    reelCtx.textAlign = "left";
    reelCtx.font = '700 11px "SF Mono", Consolas, monospace';
    reelCtx.fillStyle = "#DF5D4A";
    reelCtx.fillText(
      `0${activeSceneIdx + 1} / 0${REEL_TIMELINE.length} · ${chapterTitle} · ${speciesKanji}`,
      sealX + 42,
      sealY + 12
    );

    reelCtx.font = '500 11px "SF Mono", Consolas, monospace';
    reelCtx.fillStyle = "#9C968B";
    reelCtx.fillText(
      gift?.to
        ? `${displayCount.toLocaleString()} TIMES · FOR ${gift.to.toUpperCase()}`
        : `${displayCount.toLocaleString()} PETAL PHRASES`,
      sealX + 42,
      sealY + 28
    );

    // 4. Centerpiece Editorial Typography Spotlighting All 120 Languages (001 -> 120 sequentially)
    const langFloat = tSec / SECONDS_PER_HERO_LANGUAGE;
    const langIdx = Math.floor(langFloat) % LANGUAGES.length;
    const frac = langFloat - Math.floor(langFloat);
    const [langName, langPhrase] = LANGUAGES[langIdx];

    // Gentle optical cross-fade without harsh strobing
    const fadeIn = Math.min(1, frac / 0.16);
    const fadeOut = Math.min(1, (1 - frac) / 0.14);
    const phraseAlpha = 0.35 + 0.65 * Math.min(fadeIn, fadeOut);
    const glideOffset = (1 - easeOutCubic(fadeIn)) * 5;

    reelCtx.save();
    reelCtx.textAlign = "center";

    reelCtx.globalAlpha = 0.94;
    reelCtx.font = '700 11.5px "SF Mono", Consolas, monospace';
    reelCtx.fillStyle = "#DF5D4A";
    reelCtx.fillText(
      `${String(langIdx + 1).padStart(3, "0")} / ${LANGUAGES.length}  ·  ${langName.toUpperCase()}`,
      W * 0.5,
      978
    );

    // Auto-scale serif font so every single script fits cleanly within safe Instagram margins
    reelCtx.globalAlpha = phraseAlpha;
    let phrasePx = 44;
    reelCtx.font = `600 ${phrasePx}px Georgia, "Times New Roman", serif`;
    const measuredW = reelCtx.measureText(langPhrase).width;
    if (measuredW > W - 112) {
      phrasePx = Math.max(24, Math.floor(phrasePx * ((W - 112) / measuredW)));
      reelCtx.font = `600 ${phrasePx}px Georgia, "Times New Roman", serif`;
    }
    reelCtx.fillStyle = "#F5F2EB";
    reelCtx.fillText(langPhrase, W * 0.5, 1038 + glideOffset);

    reelCtx.globalAlpha = 0.88;
    reelCtx.font = 'italic 18px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#A39D92";
    const subLine = gift?.note
      ? `For ${gift.to} — “${gift.note.slice(0, 42)}”`
      : gift?.to
        ? `For ${gift.to} — every petal speaks your name`
        : '22,000 times “I love you” across 120 tongues';
    reelCtx.fillText(subLine, W * 0.5, 1084);
    reelCtx.restore();

    // 5. Continuous Washi Archive Ticker Scrolling All 120 Languages
    const tickerTop = 1126;
    const marginX = 48;
    reelCtx.strokeStyle = "#222125";
    reelCtx.lineWidth = 1;
    reelCtx.beginPath();
    reelCtx.moveTo(marginX, tickerTop);
    reelCtx.lineTo(W - marginX, tickerTop);
    reelCtx.stroke();

    const stripInfo = this.ensureMarqueeStrip();
    if (stripInfo) {
      const clipW = W - marginX * 2;
      const scrollPx = ((tSec / REEL_DURATION) * stripInfo.width * 0.45) % stripInfo.width;
      reelCtx.save();
      reelCtx.beginPath();
      reelCtx.rect(marginX, tickerTop + 10, clipW, 30);
      reelCtx.clip();

      const drawX = marginX - scrollPx;
      reelCtx.drawImage(stripInfo.canvas, drawX, tickerTop + 11);
      if (drawX + stripInfo.width < marginX + clipW) {
        reelCtx.drawImage(stripInfo.canvas, drawX + stripInfo.width, tickerTop + 11);
      }
      reelCtx.restore();
    }

    // 6. Clean 7-Chapter Instagram Washi Progress Hairline (precomputed O(n) layout, zero O(n^2) loops)
    const barY = H - 46;
    const barLeft = marginX;
    const barRight = W - marginX;
    if (!this.timelineBarLayout || this.timelineBarWidth !== W) {
      this.timelineBarLayout = computeTimelineBarLayout(
        REEL_TIMELINE,
        REEL_DURATION,
        barLeft,
        barRight,
        6
      );
      this.timelineBarWidth = W;
    }

    for (let idx = 0; idx < this.timelineBarLayout.length; idx++) {
      const seg = this.timelineBarLayout[idx];
      const segW = seg.width;
      const segStartX = seg.startX;

      reelCtx.fillStyle = "#242327";
      reelCtx.beginPath();
      if (reelCtx.roundRect) reelCtx.roundRect(segStartX, barY, segW, 3, 1.5);
      else reelCtx.rect(segStartX, barY, segW, 3);
      reelCtx.fill();

      const fillRatio =
        tSec >= seg.end ? 1 : tSec <= seg.start ? 0 : (tSec - seg.start) / (seg.end - seg.start);
      if (fillRatio > 0) {
        reelCtx.fillStyle = "#C84331";
        reelCtx.beginPath();
        if (reelCtx.roundRect) reelCtx.roundRect(segStartX, barY, segW * fillRatio, 3, 1.5);
        else reelCtx.rect(segStartX, barY, segW * fillRatio, 3);
        reelCtx.fill();
      }
    }
  }
}
