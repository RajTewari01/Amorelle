"use client";

import type { CSSProperties } from "react";
import { DEFAULT_GIFT_NOTE, getBubbleThemeMeta } from "@/data/bubbleThemes";
import type { BubbleThemeKey } from "@/types/garden";

interface StreamHeartSpec {
  readonly leftPct: number;
  readonly sizePx: number;
  readonly durationSec: number;
  readonly delaySec: number;
  readonly driftPx: number;
  readonly tiltDeg: number;
  readonly opacity: number;
  readonly shade: 0 | 1 | 2;
}

// Swarm of multiple BIG balloon hearts rising smoothly from bottom to top of the screen
const STAGE_BIG_SWARM: readonly StreamHeartSpec[] = [
  { leftPct: 2, sizePx: 92, durationSec: 3.4, delaySec: 0.0, driftPx: 26, tiltDeg: -10, opacity: 0.9, shade: 0 },
  { leftPct: 9, sizePx: 128, durationSec: 3.8, delaySec: 0.14, driftPx: -30, tiltDeg: 12, opacity: 0.92, shade: 1 },
  { leftPct: 16, sizePx: 84, durationSec: 3.2, delaySec: 0.28, driftPx: 22, tiltDeg: -8, opacity: 0.88, shade: 2 },
  { leftPct: 22, sizePx: 142, durationSec: 4.1, delaySec: 0.08, driftPx: -24, tiltDeg: 9, opacity: 0.94, shade: 0 },
  { leftPct: 30, sizePx: 108, durationSec: 3.6, delaySec: 0.42, driftPx: 32, tiltDeg: -12, opacity: 0.9, shade: 1 },
  { leftPct: 37, sizePx: 136, durationSec: 3.9, delaySec: 0.2, driftPx: -28, tiltDeg: 11, opacity: 0.92, shade: 2 },
  { leftPct: 44, sizePx: 96, durationSec: 3.5, delaySec: 0.54, driftPx: 24, tiltDeg: -9, opacity: 0.88, shade: 0 },
  { leftPct: 50, sizePx: 148, durationSec: 4.2, delaySec: 0.05, driftPx: -22, tiltDeg: 10, opacity: 0.95, shade: 1 },
  { leftPct: 57, sizePx: 112, durationSec: 3.7, delaySec: 0.34, driftPx: 28, tiltDeg: -11, opacity: 0.9, shade: 2 },
  { leftPct: 64, sizePx: 134, durationSec: 4.0, delaySec: 0.16, driftPx: -32, tiltDeg: 13, opacity: 0.92, shade: 0 },
  { leftPct: 71, sizePx: 88, durationSec: 3.3, delaySec: 0.48, driftPx: 20, tiltDeg: -10, opacity: 0.86, shade: 1 },
  { leftPct: 78, sizePx: 138, durationSec: 4.1, delaySec: 0.26, driftPx: -26, tiltDeg: 8, opacity: 0.94, shade: 2 },
  { leftPct: 84, sizePx: 102, durationSec: 3.6, delaySec: 0.62, driftPx: 22, tiltDeg: -12, opacity: 0.88, shade: 0 },
  { leftPct: 90, sizePx: 118, durationSec: 3.9, delaySec: 0.12, driftPx: -24, tiltDeg: 10, opacity: 0.9, shade: 1 },
  { leftPct: 14, sizePx: 110, durationSec: 3.8, delaySec: 0.72, driftPx: 25, tiltDeg: 11, opacity: 0.88, shade: 2 },
  { leftPct: 39, sizePx: 98, durationSec: 3.5, delaySec: 0.82, driftPx: -22, tiltDeg: -9, opacity: 0.86, shade: 0 },
  { leftPct: 62, sizePx: 124, durationSec: 3.9, delaySec: 0.76, driftPx: 24, tiltDeg: 12, opacity: 0.9, shade: 1 },
  { leftPct: 81, sizePx: 94, durationSec: 3.5, delaySec: 0.88, driftPx: -20, tiltDeg: -11, opacity: 0.86, shade: 2 }
];

// Scaled swarm of big balloon hearts inside the preview box
const PREVIEW_BIG_SWARM: readonly StreamHeartSpec[] = [
  { leftPct: 5, sizePx: 46, durationSec: 2.8, delaySec: 0.0, driftPx: 14, tiltDeg: -10, opacity: 0.88, shade: 0 },
  { leftPct: 19, sizePx: 62, durationSec: 3.1, delaySec: 0.14, driftPx: -16, tiltDeg: 11, opacity: 0.9, shade: 1 },
  { leftPct: 35, sizePx: 54, durationSec: 2.9, delaySec: 0.24, driftPx: 14, tiltDeg: -9, opacity: 0.88, shade: 2 },
  { leftPct: 50, sizePx: 68, durationSec: 3.2, delaySec: 0.06, driftPx: -14, tiltDeg: 10, opacity: 0.92, shade: 0 },
  { leftPct: 65, sizePx: 52, durationSec: 2.9, delaySec: 0.3, driftPx: 16, tiltDeg: -11, opacity: 0.88, shade: 1 },
  { leftPct: 80, sizePx: 60, durationSec: 3.1, delaySec: 0.16, driftPx: -14, tiltDeg: 9, opacity: 0.9, shade: 2 },
  { leftPct: 27, sizePx: 48, durationSec: 3.0, delaySec: 0.44, driftPx: 12, tiltDeg: 8, opacity: 0.84, shade: 1 },
  { leftPct: 68, sizePx: 50, durationSec: 3.0, delaySec: 0.5, driftPx: -12, tiltDeg: -9, opacity: 0.85, shade: 0 }
];

// Steady gentle small hearts returning after the big balloon swarm finishes rising
const STAGE_CALM_HEARTS: readonly StreamHeartSpec[] = Array.from({ length: 12 }, (_, i) => {
  const durationSec = 7.4 + (i % 3) * 0.85;
  return {
    leftPct: 7 + ((i * 8.1) % 86),
    sizePx: 11 + (i % 4) * 2.5,
    durationSec,
    delaySec: -((i / 12) * durationSec),
    driftPx: i % 2 === 0 ? 14 : -14,
    tiltDeg: i % 2 === 0 ? 8 : -8,
    opacity: 0.52 + (i % 3) * 0.1,
    shade: (i % 3) as 0 | 1 | 2
  };
});

const PREVIEW_CALM_HEARTS: readonly StreamHeartSpec[] = Array.from({ length: 9 }, (_, i) => {
  const durationSec = 5.4 + (i % 3) * 0.6;
  return {
    leftPct: 8 + ((i * 10.4) % 84),
    sizePx: 9 + (i % 3) * 2.5,
    durationSec,
    delaySec: -((i / 9) * durationSec),
    driftPx: i % 2 === 0 ? 10 : -10,
    tiltDeg: i % 2 === 0 ? 9 : -9,
    opacity: 0.5 + (i % 3) * 0.12,
    shade: (i % 3) as 0 | 1 | 2
  };
});

const BALLOON_STOPS: readonly [readonly [string, string, string], readonly [string, string, string], readonly [string, string, string]] = [
  ["#fda4af", "#f43f5e", "#9f1239"],
  ["#fbcfe8", "#fb7185", "#be123c"],
  ["#fecdd3", "#e11d48", "#881337"]
];

function GlossBalloonHeart({
  size,
  shade,
  gradId
}: {
  readonly size: number;
  readonly shade: 0 | 1 | 2;
  readonly gradId: string;
}) {
  const [c0, c1, c2] = BALLOON_STOPS[shade];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={c0} />
          <stop offset="44%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </radialGradient>
      </defs>
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={`url(#${gradId})`}
      />
      <ellipse
        cx="7.7"
        cy="7.3"
        rx="2.2"
        ry="1.15"
        transform="rotate(-28 7.7 7.3)"
        fill="rgba(255, 255, 255, 0.42)"
      />
    </svg>
  );
}

interface GiftMessageBubbleProps {
  readonly to: string;
  readonly from: string;
  readonly note: string;
  readonly bubbleTheme?: BubbleThemeKey;
  readonly mode: "stage" | "preview";
  readonly visible?: boolean;
  readonly replayKey?: number;
  readonly onDismiss?: () => void;
  readonly onReplay?: () => void;
  readonly onOpen?: () => void;
}

export function GiftMessageBubble({
  to,
  from,
  note,
  bubbleTheme,
  mode,
  visible = true,
  replayKey = 1,
  onDismiss,
  onReplay,
  onOpen
}: GiftMessageBubbleProps) {
  const theme = getBubbleThemeMeta(bubbleTheme);
  const displayTo = to.trim() || "My Love";
  const displayNote = note.trim() || DEFAULT_GIFT_NOTE;
  const displayFrom = from.trim();

  const renderHeartStream = (
    hearts: readonly StreamHeartSpec[],
    layerClass: string,
    itemClass: string,
    idPrefix: string
  ) => (
    <div className={layerClass} aria-hidden="true">
      {hearts.map((h, idx) => {
        const style = {
          left: `${h.leftPct}%`,
          "--rise-dur": `${h.durationSec}s`,
          "--rise-delay": `${h.delaySec}s`,
          "--drift-x": `${h.driftPx}px`,
          "--tilt-deg": `${h.tiltDeg}deg`,
          "--heart-opacity": h.opacity
        } as CSSProperties;
        return (
          <span key={idx} className={itemClass} style={style}>
            <GlossBalloonHeart
              size={h.sizePx}
              shade={h.shade}
              gradId={`gb_${idPrefix}_${idx}`}
            />
          </span>
        );
      })}
    </div>
  );

  // Zero emojis inside the message bubble box
  const renderCardContent = (animateClass: string) => {
    if (theme.key === "washi" || !theme.imageSrc) {
      return (
        <div className={`gift-bubble-card ${animateClass} gift-theme-washi`}>
          <div className="gift-bubble-sheen" aria-hidden="true" />
          <div className="gift-bubble-inner">
            <div className="gift-bubble-head">
              <span className="gift-washi-stamp" aria-hidden="true">
                愛
              </span>
              <span className="gift-bubble-for">For {displayTo}</span>
            </div>
            <p className="gift-bubble-note">&ldquo;{displayNote}&rdquo;</p>
            <div className="gift-bubble-footer">
              <span>{displayFrom ? `— ${displayFrom}` : "— Forever"}</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`gift-png-frame ${animateClass} gift-png-${theme.key}`}
        style={{ aspectRatio: theme.aspectRatio }}
      >
        {theme.key === "sketch_quote" ? (
          <svg viewBox="0 0 500 333" className="gift-png-underfill" aria-hidden="true">
            <path
              d="M60,30 L462,28 L464,248 L409,250 L394,318 L316,249 L62,250 Z"
              fill="rgba(255, 252, 247, 0.96)"
            />
          </svg>
        ) : null}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={theme.imageSrc}
          alt=""
          className="gift-png-art"
          draggable={false}
        />

        <div className={`gift-png-safe gift-png-safe-${theme.key}`}>
          <div className="gift-png-for">For {displayTo}</div>
          <p className="gift-png-note">&ldquo;{displayNote}&rdquo;</p>
          {displayFrom ? <div className="gift-png-from">— {displayFrom}</div> : null}
        </div>
      </div>
    );
  };

  if (mode === "preview") {
    return (
      <div className="gift-preview-stage">
        <div key={`phearts-${theme.key}`} className="gift-preview-balloons" aria-hidden="true">
          {renderHeartStream(PREVIEW_BIG_SWARM, "gift-preview-swarm-layer", "gift-swarm-heart gift-swarm-heart-mini", "pswarm")}
          {renderHeartStream(PREVIEW_CALM_HEARTS, "gift-preview-calm-layer", "gift-calm-heart", "pcalm")}
        </div>
        <div key={`preview-${theme.key}`} className="gift-preview-card-wrap">
          {renderCardContent("gift-bubble-preview")}
        </div>
      </div>
    );
  }

  if (!visible) {
    return (
      <button
        type="button"
        className="gift-reopen-pill"
        onClick={onOpen}
        aria-label={`Open personal message for ${displayTo}`}
      >
        <span className="gift-reopen-stamp" aria-hidden="true">
          愛
        </span>
        <span className="gift-reopen-text">
          For {displayTo}
          {displayFrom ? ` · ${displayFrom}` : ""}
        </span>
      </button>
    );
  }

  return (
    <>
      <div key={`hearts-${replayKey}`} className="gift-stage-hearts-layer" aria-hidden="true">
        {renderHeartStream(STAGE_BIG_SWARM, "gift-swarm-layer", "gift-swarm-heart", "sswarm")}
        {renderHeartStream(STAGE_CALM_HEARTS, "gift-calm-layer", "gift-calm-heart", "scalm")}
      </div>

      <div className="gift-stage-center" role="region" aria-label="Personalized gift message">
        <div
          key={`stage-${replayKey}-${theme.key}`}
          className={`gift-stage-motion${theme.key === "green_butterflies" ? " gift-stage-motion-wide" : ""}`}
        >
          {renderCardContent("gift-bubble-stage")}
          <div className="gift-stage-controls">
            {onReplay ? (
              <button
                type="button"
                className="gift-stage-pill-btn"
                onClick={onReplay}
                aria-label="Replay message animation"
              >
                Replay
              </button>
            ) : null}
            {onDismiss ? (
              <button
                type="button"
                className="gift-stage-pill-btn"
                onClick={onDismiss}
                aria-label="Hide message card"
              >
                Close
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
