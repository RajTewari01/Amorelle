"use client";

import type { CSSProperties } from "react";
import { DEFAULT_GIFT_NOTE, getBubbleThemeMeta } from "@/data/bubbleThemes";
import type { BubbleThemeKey } from "@/types/garden";

interface BalloonHeartSpec {
  readonly emoji: string;
  readonly leftPct: number;
  readonly sizePx: number;
  readonly durationSec: number;
  readonly delaySec: number;
  readonly driftPx: number;
  readonly tiltDeg: number;
  readonly opacity: number;
}

// Launched together like released balloons behind the bubble card
const STAGE_BALLOON_HEARTS: readonly BalloonHeartSpec[] = [
  { emoji: "❤️", leftPct: 4, sizePx: 28, durationSec: 5.6, delaySec: 0.0, driftPx: 26, tiltDeg: -10, opacity: 0.9 },
  { emoji: "💖", leftPct: 9, sizePx: 36, durationSec: 6.3, delaySec: 0.18, driftPx: -32, tiltDeg: 14, opacity: 0.88 },
  { emoji: "💗", leftPct: 14, sizePx: 24, durationSec: 5.2, delaySec: 0.34, driftPx: 20, tiltDeg: -8, opacity: 0.86 },
  { emoji: "💕", leftPct: 19, sizePx: 38, durationSec: 6.7, delaySec: 0.08, driftPx: -24, tiltDeg: 11, opacity: 0.92 },
  { emoji: "🩷", leftPct: 24, sizePx: 30, durationSec: 5.8, delaySec: 0.52, driftPx: 28, tiltDeg: -13, opacity: 0.88 },
  { emoji: "❤️", leftPct: 29, sizePx: 42, durationSec: 6.9, delaySec: 0.22, driftPx: -30, tiltDeg: 9, opacity: 0.94 },
  { emoji: "💓", leftPct: 34, sizePx: 26, durationSec: 5.4, delaySec: 0.72, driftPx: 22, tiltDeg: -9, opacity: 0.85 },
  { emoji: "💖", leftPct: 39, sizePx: 34, durationSec: 6.1, delaySec: 0.12, driftPx: -26, tiltDeg: 12, opacity: 0.9 },
  { emoji: "💗", leftPct: 44, sizePx: 40, durationSec: 6.6, delaySec: 0.42, driftPx: 24, tiltDeg: -14, opacity: 0.92 },
  { emoji: "🩷", leftPct: 49, sizePx: 28, durationSec: 5.5, delaySec: 0.05, driftPx: -20, tiltDeg: 10, opacity: 0.88 },
  { emoji: "❤️", leftPct: 54, sizePx: 36, durationSec: 6.2, delaySec: 0.64, driftPx: 30, tiltDeg: -11, opacity: 0.9 },
  { emoji: "💕", leftPct: 59, sizePx: 44, durationSec: 7.0, delaySec: 0.28, driftPx: -28, tiltDeg: 15, opacity: 0.94 },
  { emoji: "💖", leftPct: 64, sizePx: 26, durationSec: 5.3, delaySec: 0.84, driftPx: 22, tiltDeg: -8, opacity: 0.86 },
  { emoji: "💗", leftPct: 69, sizePx: 34, durationSec: 6.0, delaySec: 0.16, driftPx: -25, tiltDeg: 11, opacity: 0.9 },
  { emoji: "🩷", leftPct: 74, sizePx: 38, durationSec: 6.5, delaySec: 0.48, driftPx: 27, tiltDeg: -12, opacity: 0.92 },
  { emoji: "❤️", leftPct: 79, sizePx: 29, durationSec: 5.7, delaySec: 0.06, driftPx: -21, tiltDeg: 9, opacity: 0.88 },
  { emoji: "💓", leftPct: 84, sizePx: 40, durationSec: 6.8, delaySec: 0.36, driftPx: 24, tiltDeg: -14, opacity: 0.92 },
  { emoji: "💖", leftPct: 89, sizePx: 31, durationSec: 5.9, delaySec: 0.78, driftPx: -27, tiltDeg: 13, opacity: 0.88 },
  { emoji: "💗", leftPct: 94, sizePx: 25, durationSec: 5.4, delaySec: 0.24, driftPx: 19, tiltDeg: -9, opacity: 0.86 },
  { emoji: "💕", leftPct: 12, sizePx: 32, durationSec: 6.4, delaySec: 0.96, driftPx: 24, tiltDeg: 10, opacity: 0.85 },
  { emoji: "❤️", leftPct: 26, sizePx: 24, durationSec: 5.6, delaySec: 1.12, driftPx: -20, tiltDeg: -12, opacity: 0.84 },
  { emoji: "🩷", leftPct: 42, sizePx: 35, durationSec: 6.3, delaySec: 0.88, driftPx: 26, tiltDeg: 8, opacity: 0.88 },
  { emoji: "💖", leftPct: 58, sizePx: 27, durationSec: 5.8, delaySec: 1.04, driftPx: -22, tiltDeg: -10, opacity: 0.85 },
  { emoji: "💗", leftPct: 72, sizePx: 36, durationSec: 6.5, delaySec: 0.92, driftPx: 28, tiltDeg: 12, opacity: 0.9 },
  { emoji: "❤️", leftPct: 87, sizePx: 30, durationSec: 5.9, delaySec: 1.18, driftPx: -24, tiltDeg: -11, opacity: 0.86 },
  { emoji: "💓", leftPct: 32, sizePx: 33, durationSec: 6.1, delaySec: 0.58, driftPx: 18, tiltDeg: 14, opacity: 0.88 },
  { emoji: "💕", leftPct: 51, sizePx: 25, durationSec: 5.5, delaySec: 0.74, driftPx: -19, tiltDeg: -8, opacity: 0.84 },
  { emoji: "🩷", leftPct: 66, sizePx: 39, durationSec: 6.7, delaySec: 0.32, driftPx: 25, tiltDeg: 11, opacity: 0.92 }
];

const PREVIEW_BALLOON_HEARTS: readonly BalloonHeartSpec[] = [
  { emoji: "❤️", leftPct: 6, sizePx: 19, durationSec: 4.5, delaySec: 0.0, driftPx: 14, tiltDeg: -10, opacity: 0.92 },
  { emoji: "💖", leftPct: 14, sizePx: 22, durationSec: 4.9, delaySec: 0.14, driftPx: -16, tiltDeg: 12, opacity: 0.9 },
  { emoji: "💗", leftPct: 22, sizePx: 17, durationSec: 4.3, delaySec: 0.32, driftPx: 12, tiltDeg: -8, opacity: 0.88 },
  { emoji: "💕", leftPct: 31, sizePx: 24, durationSec: 5.1, delaySec: 0.08, driftPx: -14, tiltDeg: 11, opacity: 0.94 },
  { emoji: "🩷", leftPct: 40, sizePx: 20, durationSec: 4.6, delaySec: 0.44, driftPx: 16, tiltDeg: -12, opacity: 0.9 },
  { emoji: "❤️", leftPct: 49, sizePx: 23, durationSec: 5.0, delaySec: 0.2, driftPx: -15, tiltDeg: 9, opacity: 0.94 },
  { emoji: "💓", leftPct: 58, sizePx: 18, durationSec: 4.4, delaySec: 0.56, driftPx: 13, tiltDeg: -9, opacity: 0.88 },
  { emoji: "💖", leftPct: 67, sizePx: 22, durationSec: 4.8, delaySec: 0.12, driftPx: -14, tiltDeg: 10, opacity: 0.92 },
  { emoji: "💗", leftPct: 76, sizePx: 21, durationSec: 4.7, delaySec: 0.38, driftPx: 15, tiltDeg: -11, opacity: 0.9 },
  { emoji: "🩷", leftPct: 85, sizePx: 19, durationSec: 4.5, delaySec: 0.26, driftPx: -12, tiltDeg: 13, opacity: 0.9 },
  { emoji: "❤️", leftPct: 92, sizePx: 22, durationSec: 4.9, delaySec: 0.48, driftPx: 11, tiltDeg: -7, opacity: 0.92 },
  { emoji: "💕", leftPct: 19, sizePx: 18, durationSec: 4.4, delaySec: 0.68, driftPx: 13, tiltDeg: 11, opacity: 0.86 },
  { emoji: "💖", leftPct: 44, sizePx: 20, durationSec: 4.6, delaySec: 0.76, driftPx: -13, tiltDeg: -10, opacity: 0.88 },
  { emoji: "💗", leftPct: 71, sizePx: 19, durationSec: 4.5, delaySec: 0.62, driftPx: 14, tiltDeg: 9, opacity: 0.88 }
];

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

  const renderBalloons = (hearts: readonly BalloonHeartSpec[], layerClass: string) => (
    <div className={layerClass} aria-hidden="true">
      {hearts.map((h, idx) => {
        const style = {
          left: `${h.leftPct}%`,
          fontSize: `${h.sizePx}px`,
          "--rise-dur": `${h.durationSec}s`,
          "--rise-delay": `${h.delaySec}s`,
          "--drift-x": `${h.driftPx}px`,
          "--tilt-deg": `${h.tiltDeg}deg`,
          "--heart-opacity": h.opacity
        } as CSSProperties;
        return (
          <span key={idx} className="gift-rising-heart" style={style}>
            {h.emoji}
          </span>
        );
      })}
    </div>
  );

  // Zero emojis inside the message bubble text area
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
        {renderBalloons(PREVIEW_BALLOON_HEARTS, "gift-preview-balloons")}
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
        Message for {displayTo}
        {displayFrom ? ` · ${displayFrom}` : ""}
      </button>
    );
  }

  return (
    <>
      {renderBalloons(STAGE_BALLOON_HEARTS, "gift-stage-hearts-layer")}
      <div className="gift-stage-center" role="region" aria-label="Personalized gift message">
        <div key={`stage-${replayKey}-${theme.key}`} className="gift-stage-motion">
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
