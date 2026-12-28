import { LANGUAGES } from "@/data/languages";
import { PALETTES } from "@/data/palettes";
import { SPECIES_META } from "@/data/speciesMeta";
import type { GardenViewport } from "@/engine/gardenViewport";
import type { GiftPayload, PaletteKey, ReelSceneSegment, SpeciesKey } from "@/types/garden";
import { easeOutCubic } from "@/utils/prng";

export const REEL_DURATION = 16.0;

export const REEL_TIMELINE: readonly ReelSceneSegment[] = [
  { start: 0.0, end: 3.8, species: "rose", palette: "rose", label: "Rose", r0: 8.8, r1: 7.4, phi0: 1.56, phi1: 1.48, bloom0: 0.18, bloom1: 1.0, y: 0.18, spin: 0.72 },
  { start: 3.8, end: 6.4, species: "rose", palette: "rose", label: "Macro", r0: 7.4, r1: 3.25, phi0: 1.48, phi1: 1.34, bloom0: 1.0, bloom1: 1.0, y: 0.56, spin: 0.55 },
  { start: 6.4, end: 7.8, species: "lotus", palette: "rose", label: "Lotus", r0: 8.6, r1: 7.8, phi0: 1.42, phi1: 1.32, bloom0: 0.25, bloom1: 1.0, y: 0.18, spin: 0.85 },
  { start: 7.8, end: 9.2, species: "sunflower", palette: "gold", label: "Sunflower", r0: 9.2, r1: 8.2, phi0: 1.5, phi1: 1.44, bloom0: 0.25, bloom1: 1.0, y: 0.22, spin: 0.85 },
  { start: 9.2, end: 10.6, species: "lily", palette: "crimson", label: "Lily", r0: 8.9, r1: 8.0, phi0: 1.44, phi1: 1.34, bloom0: 0.25, bloom1: 1.0, y: 0.14, spin: 0.85 },
  { start: 10.6, end: 11.8, species: "sakura", palette: "blush", label: "Sakura", r0: 7.8, r1: 7.0, phi0: 1.52, phi1: 1.44, bloom0: 0.25, bloom1: 1.0, y: 0.26, spin: 0.85 },
  { start: 11.8, end: 16.0, species: "bouquet", palette: "rose", label: "Bouquet", r0: 13.4, r1: 11.2, phi0: 1.46, phi1: 1.34, bloom0: 0.22, bloom1: 1.0, y: 0.18, spin: 1.1 }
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

    for (let bar = 0; bar < 4; bar++) {
      const ch = chords[bar];
      const tBar = bar * 4.0;
      ch.slice(0, 4).forEach((f) => playNote(f * 0.5, tBar, 4.1, 0.08, "triangle"));
      const arp = [ch[0], ch[1], ch[2], ch[3], ch[4], ch[3], ch[2], ch[4]];
      arp.forEach((f, idx) => playNote(f, tBar + idx * 0.48, 1.85, 0.11, "sine"));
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
      callbacks.onStatusChange("Playing live 16s Reel preview · Click Record & Export to save");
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
      callbacks.onStatusChange("Video recorded! Watch above or click Download Video to save.");
    };

    this.recorder.start(200);
    callbacks.onRecordingChange(true, "00:00 / 00:16");
    callbacks.onStatusChange("Recording 16-second 9:16 Reel directly from 3D flowers...");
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
      const s = String(Math.floor(tSec)).padStart(2, "0");
      callbacks.onRecordingChange(true, `00:${s} / 00:16`);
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
      if (viewport.currentSpecies !== seg.species) {
        viewport.paletteOverrideInBouquet = null;
        viewport.buildFlower(seg.species, seg.palette);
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
    const bg = reelCtx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.42, W * 0.95);
    bg.addColorStop(0, pal.baseDark);
    bg.addColorStop(0.65, "#070105");
    bg.addColorStop(1, "#020002");
    reelCtx.fillStyle = bg;
    reelCtx.fillRect(0, 0, W, H);

    const glCanvas = viewport.renderer.domElement;
    const srcW = glCanvas.width;
    const srcH = glCanvas.height;
    const drawH = H * 0.72;
    const drawW = drawH * (srcW / Math.max(1, srcH));
    const dx = (W - drawW) * 0.5;
    const dy = H * 0.08;
    reelCtx.drawImage(glCanvas, dx, dy, drawW, drawH);

    const topVig = reelCtx.createLinearGradient(0, 0, 0, 210);
    topVig.addColorStop(0, "rgba(4,1,3,0.85)");
    topVig.addColorStop(1, "rgba(4,1,3,0)");
    reelCtx.fillStyle = topVig;
    reelCtx.fillRect(0, 0, W, 210);

    const botVig = reelCtx.createLinearGradient(0, H * 0.66, 0, H);
    botVig.addColorStop(0, "rgba(4,1,3,0)");
    botVig.addColorStop(0.45, "rgba(4,1,3,0.88)");
    botVig.addColorStop(1, "rgba(3,0,2,0.98)");
    reelCtx.fillStyle = botVig;
    reelCtx.fillRect(0, H * 0.66, W, H * 0.34);

    // Minimal editorial header (zero developer / code leakage)
    reelCtx.font = '500 17px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    reelCtx.fillStyle = "rgba(255, 224, 240, 0.64)";
    reelCtx.textAlign = "center";
    reelCtx.fillText(
      gift?.to ? `for ${gift.to}  ·  120 languages` : "blooming in 120 languages",
      W * 0.5,
      46
    );

    reelCtx.textAlign = "left";
    const displayCount =
      tSec < 2.2
        ? Math.round(viewport.totalRenderedPhrases * easeOutCubic(tSec / 2.2))
        : viewport.totalRenderedPhrases;
    reelCtx.font = '700 58px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#ffe8f3";
    reelCtx.fillText(displayCount.toLocaleString(), 34, 128);

    reelCtx.font = '400 21px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    reelCtx.fillStyle = "rgba(253, 242, 248, 0.76)";
    reelCtx.fillText('times “I love you”', 36, 160);
    reelCtx.fillStyle = pal.uiAccent;
    reelCtx.fillText(`120 languages · ${SPECIES_META[viewport.currentSpecies].name}`, 36, 188);

    const langIdx = Math.floor(tSec * 2.2) % LANGUAGES.length;
    const [langName, langPhrase] = LANGUAGES[langIdx];
    reelCtx.textAlign = "right";
    reelCtx.font = '600 14px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    reelCtx.fillStyle = pal.uiAccent;
    reelCtx.fillText(langName.toUpperCase(), W - 36, 118);
    reelCtx.font = '500 26px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#ffffff";
    reelCtx.fillText(langPhrase, W - 36, 148);

    reelCtx.textAlign = "center";
    reelCtx.font = '700 38px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#fff5fa";
    reelCtx.fillText(
      gift?.to ? `For ${gift.to} — 22,000 Times` : '22,000 Times “I Love You”',
      W * 0.5,
      H * 0.745
    );
    reelCtx.font = '400 25px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "rgba(255, 224, 240, 0.82)";
    reelCtx.fillText(
      gift?.note ? gift.note.slice(0, 48) : "Every petal sculpted across 120 languages",
      W * 0.5,
      H * 0.785
    );

    // Keepsake glass Dedication Card (zero JS code snippets)
    const cardX = 34;
    const cardY = H * 0.815;
    const cardW = W - 68;
    const cardH = 198;
    reelCtx.fillStyle = "rgba(22, 6, 16, 0.82)";
    reelCtx.strokeStyle = "rgba(255, 190, 220, 0.22)";
    reelCtx.lineWidth = 1.5;
    reelCtx.beginPath();
    if (reelCtx.roundRect) {
      reelCtx.roundRect(cardX, cardY, cardW, cardH, 16);
    } else {
      reelCtx.rect(cardX, cardY, cardW, cardH);
    }
    reelCtx.fill();
    reelCtx.stroke();

    reelCtx.textAlign = "left";
    reelCtx.font = '600 15px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    reelCtx.fillStyle = pal.uiAccent;
    const cardHeader = gift?.to
      ? `FOR ${gift.to.toUpperCase()}${gift.from ? `  ·  FROM ${gift.from.toUpperCase()}` : ""}`
      : "120 WAYS TO SAY I LOVE YOU";
    reelCtx.fillText(cardHeader.slice(0, 46), cardX + 22, cardY + 29);

    reelCtx.beginPath();
    reelCtx.moveTo(cardX + 18, cardY + 40);
    reelCtx.lineTo(cardX + cardW - 18, cardY + 40);
    reelCtx.strokeStyle = "rgba(255, 190, 220, 0.14)";
    reelCtx.stroke();

    const totalChars = REEL_VERSES.reduce((acc, l) => acc + l[1].length, 0);
    const visibleChars = Math.floor((tSec * 18) % (totalChars + 24));
    let charCursor = 0;

    reelCtx.font = '500 17px Georgia, "Times New Roman", serif';
    REEL_VERSES.forEach(([tag, verse], i) => {
      const y = cardY + 65 + i * 20;
      reelCtx.fillStyle = "rgba(255, 200, 228, 0.45)";
      reelCtx.fillText(tag, cardX + 22, y);

      const remain = Math.max(0, visibleChars - charCursor);
      const shown = verse.slice(0, remain);
      reelCtx.fillStyle = "#fce7f3";
      reelCtx.fillText(shown, cardX + 64, y);

      if (remain > 0 && remain < verse.length) {
        const w = reelCtx.measureText(shown).width;
        reelCtx.fillStyle = pal.uiAccent;
        reelCtx.fillRect(cardX + 66 + w, y - 13, 2, 16);
      }
      charCursor += verse.length;
    });

    const prog = Math.min(1, tSec / REEL_DURATION);
    reelCtx.fillStyle = "rgba(255, 255, 255, 0.12)";
    reelCtx.fillRect(0, H - 6, W, 6);
    reelCtx.fillStyle = pal.uiAccent;
    reelCtx.fillRect(0, H - 6, W * prog, 6);
  }
}
