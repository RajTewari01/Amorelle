import { LANGUAGES } from "@/data/languages";
import { SPECIES_META } from "@/data/speciesMeta";
import type { GardenViewport } from "@/engine/gardenViewport";
import type { GiftPayload, PaletteKey, ReelSceneSegment, SpeciesKey } from "@/types/garden";
import { easeOutCubic } from "@/utils/prng";

export const REEL_DURATION = 60.0;

export const REEL_TIMELINE: readonly ReelSceneSegment[] = [
  { start: 0.0, end: 10.0, species: "rose", palette: "rose", label: "Rose Unfold", r0: 9.8, r1: 8.2, phi0: 1.56, phi1: 1.48, bloom0: 0.18, bloom1: 1.0, y: 0.14, spin: 0.5 },
  { start: 10.0, end: 17.0, species: "rose", palette: "crimson", label: "Crimson Macro", r0: 8.2, r1: 4.2, phi0: 1.48, phi1: 1.34, bloom0: 1.0, bloom1: 1.0, y: 0.42, spin: 0.44 },
  { start: 17.0, end: 25.0, species: "lotus", palette: "rose", label: "Lotus", r0: 9.6, r1: 8.6, phi0: 1.42, phi1: 1.32, bloom0: 0.25, bloom1: 1.0, y: 0.14, spin: 0.52 },
  { start: 25.0, end: 33.0, species: "sunflower", palette: "gold", label: "Sunflower", r0: 10.2, r1: 9.0, phi0: 1.5, phi1: 1.44, bloom0: 0.25, bloom1: 1.0, y: 0.18, spin: 0.52 },
  { start: 33.0, end: 41.0, species: "lily", palette: "crimson", label: "Lily", r0: 9.8, r1: 8.8, phi0: 1.44, phi1: 1.34, bloom0: 0.25, bloom1: 1.0, y: 0.12, spin: 0.52 },
  { start: 41.0, end: 49.0, species: "sakura", palette: "blush", label: "Sakura", r0: 8.8, r1: 7.8, phi0: 1.52, phi1: 1.44, bloom0: 0.25, bloom1: 1.0, y: 0.2, spin: 0.52 },
  { start: 49.0, end: 60.0, species: "bouquet", palette: "rose", label: "Bouquet Finale", r0: 14.4, r1: 12.0, phi0: 1.46, phi1: 1.34, bloom0: 0.22, bloom1: 1.0, y: 0.12, spin: 0.62 }
];

const LANGUAGES_PER_CARD_PAGE = 8;
const SECONDS_PER_CARD_PAGE = REEL_DURATION / (LANGUAGES.length / LANGUAGES_PER_CARD_PAGE); // 4.0s -> 15 x 8 = all 120 languages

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

    // 1. Flat Warm Washi Paper Canvas (Zero neon / radial gradients)
    reelCtx.fillStyle = "#FAF8F4";
    reelCtx.fillRect(0, 0, W, H);

    // Inner framed rice-paper gallery sheet
    const inset = 16;
    reelCtx.fillStyle = "#FFFFFF";
    reelCtx.strokeStyle = "#D8D2C6";
    reelCtx.lineWidth = 1.5;
    reelCtx.beginPath();
    if (reelCtx.roundRect) reelCtx.roundRect(inset, inset, W - inset * 2, H - inset * 2, 12);
    else reelCtx.rect(inset, inset, W - inset * 2, H - inset * 2);
    reelCtx.fill();
    reelCtx.stroke();

    // Vermilion corner registration ticks
    const cInset = 24;
    const tick = 12;
    reelCtx.strokeStyle = "#B83B2A";
    reelCtx.lineWidth = 1.6;
    reelCtx.beginPath();
    reelCtx.moveTo(cInset, cInset + tick);
    reelCtx.lineTo(cInset, cInset);
    reelCtx.lineTo(cInset + tick, cInset);
    reelCtx.moveTo(W - cInset - tick, cInset);
    reelCtx.lineTo(W - cInset, cInset);
    reelCtx.lineTo(W - cInset, cInset + tick);
    reelCtx.moveTo(cInset, H - cInset - tick);
    reelCtx.lineTo(cInset, H - cInset);
    reelCtx.lineTo(cInset + tick, H - cInset);
    reelCtx.moveTo(W - cInset - tick, H - cInset);
    reelCtx.lineTo(W - cInset, H - cInset);
    reelCtx.lineTo(W - cInset, H - cInset - tick);
    reelCtx.stroke();

    // 2. Crisp centered 3D Three.js flower rendered directly onto flat Washi paper
    const glCanvas = viewport.renderer.domElement;
    const srcW = glCanvas.width;
    const srcH = glCanvas.height;
    const drawH = H * 0.66;
    const drawW = drawH * (srcW / Math.max(1, srcH));
    const dx = (W - drawW) * 0.5;
    const dy = H * 0.1;
    reelCtx.drawImage(glCanvas, dx, dy, drawW, drawH);

    // Subtle hairline separator beneath top header zone & above bottom card zone
    reelCtx.strokeStyle = "#ECE8DF";
    reelCtx.lineWidth = 1;
    reelCtx.beginPath();
    reelCtx.moveTo(36, 178);
    reelCtx.lineTo(W - 36, 178);
    reelCtx.stroke();

    // 3. Top-Left Vermilion Hanko Seal ("花") + Count + Active Chapter
    const sealX = 38;
    const sealY = 44;
    reelCtx.fillStyle = "#B83B2A";
    reelCtx.beginPath();
    if (reelCtx.roundRect) reelCtx.roundRect(sealX, sealY, 38, 38, 5);
    else reelCtx.rect(sealX, sealY, 38, 38);
    reelCtx.fill();

    reelCtx.textAlign = "center";
    reelCtx.font = '700 20px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#FAF8F4";
    reelCtx.fillText("花", sealX + 19, sealY + 26);

    const activeSceneIdx = Math.max(0, this.currentSceneIdx);
    const activeSeg = REEL_TIMELINE[activeSceneIdx] ?? REEL_TIMELINE[0];
    reelCtx.textAlign = "left";
    reelCtx.font = '700 12px "SF Mono", Consolas, monospace';
    reelCtx.fillStyle = "#B83B2A";
    reelCtx.fillText(
      `0${activeSceneIdx + 1} · ${activeSeg.label.toUpperCase()}`,
      sealX + 50,
      sealY + 14
    );

    const displayCount =
      tSec < 3.0
        ? Math.round(viewport.totalRenderedPhrases * easeOutCubic(tSec / 3.0))
        : viewport.totalRenderedPhrases;
    reelCtx.font = '700 54px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#141413";
    reelCtx.fillText(displayCount.toLocaleString(), 38, 146);

    reelCtx.font = '500 13px "SF Mono", Consolas, monospace';
    reelCtx.fillStyle = "#78736A";
    reelCtx.fillText(
      gift?.to ? `FOR ${gift.to.toUpperCase()} · ${SPECIES_META[viewport.currentSpecies].name.toUpperCase()}` : `120 LANGUAGES · ${SPECIES_META[viewport.currentSpecies].name.toUpperCase()}`,
      sealX + 50,
      sealY + 32
    );

    // 4. Top-Right Dynamic Washi Box (Language -> Phrase cycling through all 120)
    const langIdx = Math.floor(tSec * 2.0) % LANGUAGES.length;
    const [langName, langPhrase] = LANGUAGES[langIdx];
    reelCtx.font = '700 11px "SF Mono", Consolas, monospace';
    const langTitleW = reelCtx.measureText(langName.toUpperCase()).width;
    reelCtx.font = '500 21px Georgia, "Times New Roman", serif';
    const phraseW = reelCtx.measureText(langPhrase).width;
    const boxW = Math.min(304, Math.max(152, Math.max(langTitleW, phraseW) + 34));
    const boxH = 70;
    const boxX = W - 38 - boxW;
    const boxY = 44;

    reelCtx.fillStyle = "#FAF8F4";
    reelCtx.strokeStyle = "#D8D2C6";
    reelCtx.lineWidth = 1.2;
    reelCtx.beginPath();
    if (reelCtx.roundRect) reelCtx.roundRect(boxX, boxY, boxW, boxH, 10);
    else reelCtx.rect(boxX, boxY, boxW, boxH);
    reelCtx.fill();
    reelCtx.stroke();

    reelCtx.textAlign = "right";
    reelCtx.font = '700 11px "SF Mono", Consolas, monospace';
    reelCtx.fillStyle = "#B83B2A";
    reelCtx.fillText(langName.toUpperCase(), W - 54, boxY + 25);

    reelCtx.font = '500 21px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#141413";
    reelCtx.fillText(langPhrase, W - 54, boxY + 53);

    // 5. Editorial Serif Headline above Washi Directory Card
    reelCtx.textAlign = "center";
    reelCtx.font = '700 36px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#141413";
    reelCtx.fillText(
      gift?.to ? `For ${gift.to} — 22,000 Times` : '22,000 Times “I Love You”',
      W * 0.5,
      H * 0.715
    );
    reelCtx.font = 'italic 21px Georgia, "Times New Roman", serif';
    reelCtx.fillStyle = "#5E5B55";
    reelCtx.fillText(
      gift?.note ? `“${gift.note.slice(0, 48)}”` : "every petal written across 120 world languages",
      W * 0.5,
      H * 0.748
    );

    // 6. All-120-Languages Washi Directory Card (15 pages x 8 = all 120 without repeating same 7)
    const cardX = 38;
    const cardY = H * 0.775;
    const cardW = W - 76;
    const cardH = 224;

    reelCtx.fillStyle = "#FAF8F4";
    reelCtx.strokeStyle = "#D8D2C6";
    reelCtx.lineWidth = 1.25;
    reelCtx.beginPath();
    if (reelCtx.roundRect) reelCtx.roundRect(cardX, cardY, cardW, cardH, 12);
    else reelCtx.rect(cardX, cardY, cardW, cardH);
    reelCtx.fill();
    reelCtx.stroke();

    // Inner top plate header bar
    const totalPages = Math.ceil(LANGUAGES.length / LANGUAGES_PER_CARD_PAGE);
    const pageIdx = Math.floor(tSec / SECONDS_PER_CARD_PAGE) % totalPages;
    const pageItems = LANGUAGES.slice(
      pageIdx * LANGUAGES_PER_CARD_PAGE,
      (pageIdx + 1) * LANGUAGES_PER_CARD_PAGE
    );

    reelCtx.textAlign = "left";
    reelCtx.font = '700 12px "SF Mono", Consolas, monospace';
    reelCtx.fillStyle = "#B83B2A";
    const cardTitle = gift?.to
      ? `FOR ${gift.to.toUpperCase()}${gift.from ? ` · FROM ${gift.from.toUpperCase()}` : ""}`
      : "ALL 120 WORLD LANGUAGES · ARCHIVE";
    reelCtx.fillText(cardTitle.slice(0, 40), cardX + 20, cardY + 27);

    reelCtx.textAlign = "right";
    reelCtx.fillStyle = "#78736A";
    reelCtx.fillText(
      `SET ${String(pageIdx + 1).padStart(2, "0")}/${totalPages} · ${formatReelTimer(tSec)}`,
      cardX + cardW - 20,
      cardY + 27
    );

    reelCtx.strokeStyle = "#E2DDD3";
    reelCtx.lineWidth = 1;
    reelCtx.beginPath();
    reelCtx.moveTo(cardX + 18, cardY + 40);
    reelCtx.lineTo(cardX + cardW - 18, cardY + 40);
    reelCtx.stroke();

    // 2 columns x 4 rows rendering sequential slices of all 120 languages cleanly
    reelCtx.textAlign = "left";
    pageItems.forEach(([lName, lPhrase], i) => {
      const col = i < 4 ? 0 : 1;
      const row = i < 4 ? i : i - 4;
      const cellX = cardX + 20 + col * 308;
      const cellY = cardY + 70 + row * 38;
      const globalNum = pageIdx * LANGUAGES_PER_CARD_PAGE + i + 1;

      reelCtx.font = '700 10.5px "SF Mono", Consolas, monospace';
      reelCtx.fillStyle = "#B83B2A";
      reelCtx.fillText(`${String(globalNum).padStart(3, "0")} ${lName.toUpperCase().slice(0, 14)}`, cellX, cellY);

      reelCtx.font = '500 16px Georgia, "Times New Roman", serif';
      reelCtx.fillStyle = "#141413";
      reelCtx.fillText(lPhrase.slice(0, 22), cellX, cellY + 18);
    });

    // 7. Crisp 7-Chapter Washi Timeline Scrubber
    const barY = H - 34;
    const barLeft = 38;
    const barRight = W - 38;
    const gap = 6;
    const totalSegW = barRight - barLeft - gap * (REEL_TIMELINE.length - 1);

    REEL_TIMELINE.forEach((seg, idx) => {
      const durFrac = (seg.end - seg.start) / REEL_DURATION;
      const segW = totalSegW * durFrac;
      let segStartX = barLeft;
      for (let j = 0; j < idx; j++) {
        segStartX +=
          totalSegW * ((REEL_TIMELINE[j].end - REEL_TIMELINE[j].start) / REEL_DURATION) + gap;
      }

      reelCtx.fillStyle = "#E2DDD3";
      reelCtx.beginPath();
      if (reelCtx.roundRect) reelCtx.roundRect(segStartX, barY, segW, 4, 2);
      else reelCtx.rect(segStartX, barY, segW, 4);
      reelCtx.fill();

      const fillRatio =
        tSec >= seg.end ? 1 : tSec <= seg.start ? 0 : (tSec - seg.start) / (seg.end - seg.start);
      if (fillRatio > 0) {
        reelCtx.fillStyle = "#B83B2A";
        reelCtx.beginPath();
        if (reelCtx.roundRect) reelCtx.roundRect(segStartX, barY, segW * fillRatio, 4, 2);
        else reelCtx.rect(segStartX, barY, segW * fillRatio, 4);
        reelCtx.fill();
      }
    });
  }
}
