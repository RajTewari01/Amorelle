import { LANGUAGES } from "@/data/languages";
import { PALETTES } from "@/data/palettes";
import { SPECIES_META } from "@/data/speciesMeta";
import type { GardenViewport } from "@/engine/gardenViewport";
import type { GiftPayload, PaletteKey, ReelSceneSegment, SpeciesKey } from "@/types/garden";
import { easeOutCubic } from "@/utils/prng";

export const REEL_DURATION = 60.0;

export const REEL_TIMELINE: readonly ReelSceneSegment[] = [
  { start: 0.0, end: 10.0, species: "rose", palette: "rose", label: "Rose Unfold", r0: 9.0, r1: 7.4, phi0: 1.56, phi1: 1.48, bloom0: 0.18, bloom1: 1.0, y: 0.18, spin: 0.5 },
  { start: 10.0, end: 17.0, species: "rose", palette: "crimson", label: "Crimson Macro", r0: 7.4, r1: 3.3, phi0: 1.48, phi1: 1.34, bloom0: 1.0, bloom1: 1.0, y: 0.56, spin: 0.44 },
  { start: 17.0, end: 25.0, species: "lotus", palette: "rose", label: "Lotus", r0: 8.6, r1: 7.7, phi0: 1.42, phi1: 1.32, bloom0: 0.25, bloom1: 1.0, y: 0.18, spin: 0.52 },
  { start: 25.0, end: 33.0, species: "sunflower", palette: "gold", label: "Sunflower", r0: 9.2, r1: 8.2, phi0: 1.5, phi1: 1.44, bloom0: 0.25, bloom1: 1.0, y: 0.22, spin: 0.52 },
  { start: 33.0, end: 41.0, species: "lily", palette: "crimson", label: "Lily", r0: 8.9, r1: 7.9, phi0: 1.44, phi1: 1.34, bloom0: 0.25, bloom1: 1.0, y: 0.14, spin: 0.52 },
  { start: 41.0, end: 49.0, species: "sakura", palette: "blush", label: "Sakura", r0: 7.8, r1: 6.9, phi0: 1.52, phi1: 1.44, bloom0: 0.25, bloom1: 1.0, y: 0.26, spin: 0.52 },
  { start: 49.0, end: 60.0, species: "bouquet", palette: "rose", label: "Bouquet Finale", r0: 13.6, r1: 11.0, phi0: 1.46, phi1: 1.34, bloom0: 0.22, bloom1: 1.0, y: 0.18, spin: 0.62 }
];

const REEL_VERSES: ReadonlyArray<readonly [string, string]> = [
  ["EN", "I love you"],
  ["FR", "Je t'aime"],
  ["JP", "愛してる"],
  ["KR", "사랑해"],
  ["BN", "আমি তোমায় ভালোবাসি"],
  ["IT", "Ti amo"],
  ["HI", "मैं तुमसे प्यार करता हूँ"]
];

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

    // 15 x 4.0s bars = full 60-second dreamy progression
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
      callbacks.onStatusChange("Playing live 1-minute Reel preview · Click Record & Export to save");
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
    callbacks.onStatusChange("Recording 1-minute (60s) 9:16 Reel directly from 3D flowers...");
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

    let idx = REEL_TIMELINE.length - 1;
    for (let i = 0; i < REEL_TIMELINE.length; i++) {
      if (tSec >= REEL_TIMELINE[i].start && tSec < REEL_TIMELINE[i].end) {
        idx = i;
        break;
      }
    }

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
    cam.radius = cam.targetRadius = seg.r0 + (seg.r1 - seg.r0) * e;
    cam.phi = cam.targetPhi = seg.phi0 + (seg.phi1 - seg.phi0) * e;
    cam.currentY = cam.targetY = seg.y;
    cam.theta = cam.targetTheta = tSec * seg.spin - 0.35;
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
    const pal = PALETTES[viewport.currentPaletteKey] || PALETTES.rose;

    // 1. Rich deep studio radial backdrop + soft luminous halo synced to active palette
    const bg = reelCtx.createRadialGradient(W * 0.5, H * 0.43, 30, W * 0.5, H * 0.43, W * 0.96);
    bg.addColorStop(0, pal.midTone);
    bg.addColorStop(0.28, pal.baseDark);
    bg.addColorStop(0.7, "#060105");
    bg.addColorStop(1, "#020002");
    reelCtx.fillStyle = bg;
    reelCtx.fillRect(0, 0, W, H);

    // Subtle rising ambient stardust bokeh motes behind the bloom
    for (let i = 0; i < 22; i++) {
      const seedX = ((i * 197 + 43) % 100) / 100;
      const seedY = ((i * 313 + 71) % 100) / 100;
      const bx = W * (0.08 + 0.84 * seedX) + Math.sin(tSec * 0.55 + i) * 14;
      const by = H * (((1.0 + seedY - tSec * (0.015 + (i % 4) * 0.004)) % 1.0 + 1.0) % 1.0);
      const br = 1.4 + (i % 3) * 1.1;
      reelCtx.beginPath();
      reelCtx.arc(bx, by, br, 0, Math.PI * 2);
      reelCtx.fillStyle = i % 3 === 0 ? pal.edgeGlow : "#ffe6f3";
      reelCtx.globalAlpha = 0.16 + 0.16 * Math.sin(tSec * 1.4 + i);
      reelCtx.fill();
    }
    reelCtx.globalAlpha = 1.0;

    // 2. Centered WebGL 3D flower render (fuller vertical sweep with seamless vignette blending)
    const glCanvas = viewport.renderer.domElement;
    const srcW = glCanvas.width;
    const srcH = glCanvas.height;
    const drawH = H * 0.78;
    const drawW = drawH * (srcW / Math.max(1, srcH));
    const dx = (W - drawW) * 0.5;
    const dy = H * 0.055;
    reelCtx.drawImage(glCanvas, dx, dy, drawW, drawH);

    // Seamless feathered studio vignettes (no harsh horizontal line bands)
    const topVig = reelCtx.createLinearGradient(0, 0, 0, 260);
    topVig.addColorStop(0, "rgba(3,0,2,0.92)");
    topVig.addColorStop(0.5, "rgba(3,0,2,0.45)");
    topVig.addColorStop(1, "rgba(3,0,2,0)");
    reelCtx.fillStyle = topVig;
    reelCtx.fillRect(0, 0, W, 260);

    const botVig = reelCtx.createLinearGradient(0, H * 0.62, 0, H);
    botVig.addColorStop(0, "rgba(3,0,2,0)");
    botVig.addColorStop(0.35, "rgba(3,0,2,0.65)");
    botVig.addColorStop(0.7, "rgba(3,0,2,0.94)");
    botVig.addColorStop(1, "rgba(2,0,1,0.99)");
    reelCtx.fillStyle = botVig;
    reelCtx.fillRect(0, H * 0.62, W, H * 0.38);

    // Subtle cinema hairline border + micro corner ticks
    const inset = 18;
    reelCtx.strokeStyle = "rgba(255, 224, 240, 0.12)";
    reelCtx.lineWidth = 1;
    reelCtx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);

    const tick = 14;
    reelCtx.strokeStyle = pal.uiAccent;
    reelCtx.lineWidth = 1.6;
    reelCtx.globalAlpha = 0.65;
    // Top-left, top-right, bottom-left, bottom-right registration corners
    reelCtx.beginPath();
    reelCtx.moveTo(inset, inset + tick);
    reelCtx.lineTo(inset, inset);
    reelCtx.lineTo(inset + tick, inset);
    reelCtx.moveTo(W - inset - tick, inset);
    reelCtx.lineTo(W - inset, inset);
    reelCtx.lineTo(W - inset, inset + tick);
    reelCtx.moveTo(inset, H - inset - tick);
    reelCtx.lineTo(inset, H - inset);
    reelCtx.lineTo(inset + tick, H - inset);
    reelCtx.moveTo(W - inset - tick, H - inset);
    reelCtx.lineTo(W - inset, H - inset);
    reelCtx.lineTo(W - inset, H - inset - tick);
    reelCtx.stroke();
    reelCtx.globalAlpha = 1.0;

    // 3. Top editorial glass pill ("IN FULL BLOOM · 120 LANGUAGES" or personalized recipient)
    const topLabel = gift?.to
      ? `FOR ${gift.to.toUpperCase()}  ·  120 LANGUAGES`
      : "IN FULL BLOOM  ·  120 LANGUAGES";
    reelCtx.font = '600 13px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    const labelW = Math.min(W - 90, reelCtx.measureText(topLabel).width + 38);
    const pillX = (W - labelW) * 0.5;
    const pillY = 34;
    reelCtx.fillStyle = "rgba(255, 255, 255, 0.08)";
    reelCtx.strokeStyle = "rgba(255, 215, 235, 0.22)";
    reelCtx.lineWidth = 1;
    reelCtx.beginPath();
    if (reelCtx.roundRect) reelCtx.roundRect(pillX, pillY, labelW, 30, 999);
    else reelCtx.rect(pillX, pillY, labelW, 30);
    reelCtx.fill();
    reelCtx.stroke();

    reelCtx.fillStyle = "rgba(255, 235, 245, 0.88)";
    reelCtx.textAlign = "center";
    reelCtx.fillText(topLabel, W * 0.5, pillY + 19);

    // 4. Top-left count + active species chapter tag
    const activeSceneIdx = Math.max(0, this.currentSceneIdx);
    const activeSeg = REEL_TIMELINE[activeSceneIdx] ?? REEL_TIMELINE[0];
    reelCtx.textAlign = "left";
    const displayCount =
      tSec < 3.0
        ? Math.round(viewport.totalRenderedPhrases * easeOutCubic(tSec / 3.0))
        : viewport.totalRenderedPhrases;
    reelCtx.font = '700 60px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#fff5fa";
    reelCtx.fillText(displayCount.toLocaleString(), 36, 134);

    reelCtx.font = '500 14px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    reelCtx.fillStyle = pal.uiAccent;
    reelCtx.fillText(
      `0${activeSceneIdx + 1} · ${activeSeg.label.toUpperCase()}`,
      38,
      160
    );

    // 5. Top-right frosted compact glass card matching main garden HUD (Language -> Phrase)
    const langFloat = tSec * 2.0;
    const langIdx = Math.floor(langFloat) % LANGUAGES.length;
    const [langName, langPhrase] = LANGUAGES[langIdx];
    const langAge = langFloat - Math.floor(langFloat);
    const langFade = langAge < 0.14 ? langAge / 0.14 : 1.0;

    reelCtx.font = '600 12px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    const langTitleW = reelCtx.measureText(langName.toUpperCase()).width;
    reelCtx.font = '500 22px Georgia, "Times New Roman", serif';
    const phraseW = reelCtx.measureText(langPhrase).width;
    const boxW = Math.min(300, Math.max(154, Math.max(langTitleW, phraseW) + 36));
    const boxH = 74;
    const boxX = W - 36 - boxW;
    const boxY = 86;

    reelCtx.fillStyle = "rgba(20, 10, 16, 0.48)";
    reelCtx.strokeStyle = "rgba(255, 220, 238, 0.16)";
    reelCtx.lineWidth = 1;
    reelCtx.beginPath();
    if (reelCtx.roundRect) reelCtx.roundRect(boxX, boxY, boxW, boxH, 16);
    else reelCtx.rect(boxX, boxY, boxW, boxH);
    reelCtx.fill();
    reelCtx.stroke();

    reelCtx.globalAlpha = langFade;
    reelCtx.textAlign = "right";
    reelCtx.font = '600 12px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    reelCtx.fillStyle = pal.uiAccent;
    reelCtx.fillText(langName.toUpperCase(), W - 52, boxY + 26);
    reelCtx.font = '500 22px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#ffffff";
    reelCtx.fillText(langPhrase, W - 52, boxY + 55);
    reelCtx.globalAlpha = 1.0;

    // 6. Editorial Hero Poster Headline above lower card
    reelCtx.textAlign = "center";
    reelCtx.font = '700 40px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#fff5fa";
    reelCtx.fillText(
      gift?.to ? `For ${gift.to}` : '22,000 Times “I Love You”',
      W * 0.5,
      H * 0.722
    );
    reelCtx.font = 'italic 24px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "rgba(255, 224, 240, 0.86)";
    reelCtx.fillText(
      gift?.note
        ? `“${gift.note.slice(0, 48)}”`
        : "twenty-two thousand ways across 120 tongues",
      W * 0.5,
      H * 0.758
    );

    // 7. Frosted Cinema Tribute Card (Zero developer code — sleek two-column multilingual gallery)
    const cardX = 36;
    const cardY = H * 0.788;
    const cardW = W - 72;
    const cardH = 204;

    const cardGrad = reelCtx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
    cardGrad.addColorStop(0, "rgba(26, 10, 20, 0.84)");
    cardGrad.addColorStop(1, "rgba(10, 3, 8, 0.92)");
    reelCtx.fillStyle = cardGrad;
    reelCtx.strokeStyle = "rgba(255, 200, 228, 0.24)";
    reelCtx.lineWidth = 1.25;
    reelCtx.beginPath();
    if (reelCtx.roundRect) reelCtx.roundRect(cardX, cardY, cardW, cardH, 20);
    else reelCtx.rect(cardX, cardY, cardW, cardH);
    reelCtx.fill();
    reelCtx.stroke();

    // Inner Header Bar
    reelCtx.textAlign = "left";
    reelCtx.font = '600 13px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    reelCtx.fillStyle = pal.uiAccent;
    const cardTitle = gift?.to
      ? `FOR ${gift.to.toUpperCase()}${gift.from ? `  ·  FROM ${gift.from.toUpperCase()}` : ""}`
      : `CHAPTER 0${activeSceneIdx + 1} · ${SPECIES_META[viewport.currentSpecies].name.toUpperCase()}`;
    reelCtx.fillText(cardTitle.slice(0, 42), cardX + 22, cardY + 29);

    reelCtx.textAlign = "right";
    reelCtx.fillStyle = "rgba(255, 226, 240, 0.62)";
    reelCtx.fillText(formatReelTimer(tSec), cardX + cardW - 22, cardY + 29);

    reelCtx.beginPath();
    reelCtx.moveTo(cardX + 20, cardY + 41);
    reelCtx.lineTo(cardX + cardW - 20, cardY + 41);
    reelCtx.strokeStyle = "rgba(255, 200, 228, 0.14)";
    reelCtx.stroke();

    // Smooth typing multilingual verses inside sleek 2-column showcase
    const totalChars = REEL_VERSES.reduce((acc, l) => acc + l[1].length, 0);
    const visibleChars = Math.floor((tSec * 14) % (totalChars + 26));
    let charCursor = 0;

    reelCtx.textAlign = "left";
    REEL_VERSES.forEach(([tag, verse], i) => {
      const col = i < 4 ? 0 : 1;
      const row = i < 4 ? i : i - 4;
      const baseX = cardX + 24 + col * 316;
      const y = cardY + 72 + row * 34;

      reelCtx.font = '600 12px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      reelCtx.fillStyle = pal.uiAccent;
      reelCtx.fillText(tag, baseX, y);

      const remain = Math.max(0, visibleChars - charCursor);
      const shown = verse.slice(0, remain);
      reelCtx.font = '500 18px Georgia, "Times New Roman", serif';
      reelCtx.fillStyle = "#fff1f8";
      reelCtx.fillText(shown, baseX + 34, y);

      if (remain > 0 && remain < verse.length) {
        const w = reelCtx.measureText(shown).width;
        reelCtx.fillStyle = pal.uiAccent;
        reelCtx.fillRect(baseX + 36 + w, y - 14, 2, 17);
      }
      charCursor += verse.length;
    });

    // 8. 7-Chapter Cinematic Progress Scrubber Bar
    const barY = H - 30;
    const barLeft = 36;
    const barRight = W - 36;
    const gap = 6;
    const totalSegW = barRight - barLeft - gap * (REEL_TIMELINE.length - 1);

    REEL_TIMELINE.forEach((seg, idx) => {
      const durFrac = (seg.end - seg.start) / REEL_DURATION;
      const segW = totalSegW * durFrac;
      let segStartX = barLeft;
      for (let j = 0; j < idx; j++) {
        segStartX += totalSegW * ((REEL_TIMELINE[j].end - REEL_TIMELINE[j].start) / REEL_DURATION) + gap;
      }

      reelCtx.fillStyle = "rgba(255, 255, 255, 0.16)";
      reelCtx.beginPath();
      if (reelCtx.roundRect) reelCtx.roundRect(segStartX, barY, segW, 4, 2);
      else reelCtx.rect(segStartX, barY, segW, 4);
      reelCtx.fill();

      const fillRatio =
        tSec >= seg.end ? 1 : tSec <= seg.start ? 0 : (tSec - seg.start) / (seg.end - seg.start);
      if (fillRatio > 0) {
        reelCtx.fillStyle = pal.uiAccent;
        reelCtx.beginPath();
        if (reelCtx.roundRect) reelCtx.roundRect(segStartX, barY, segW * fillRatio, 4, 2);
        else reelCtx.rect(segStartX, barY, segW * fillRatio, 4);
        reelCtx.fill();
      }
    });
  }
}
