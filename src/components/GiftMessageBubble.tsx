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

// Initial celebratory swarm that surges up behind the huge heart & message box and clears out cleanly
const STAGE_SWARM_HEARTS: readonly StreamHeartSpec[] = [
  { leftPct: 12, sizePx: 18, durationSec: 3.1, delaySec: 0.05, driftPx: 22, tiltDeg: -10, opacity: 0.84, shade: 0 },
  { leftPct: 21, sizePx: 24, durationSec: 3.4, delaySec: 0.14, driftPx: -24, tiltDeg: 12, opacity: 0.88, shade: 1 },
  { leftPct: 29, sizePx: 16, durationSec: 2.9, delaySec: 0.24, driftPx: 18, tiltDeg: -8, opacity: 0.8, shade: 2 },
  { leftPct: 37, sizePx: 22, durationSec: 3.3, delaySec: 0.08, driftPx: -18, tiltDeg: 10, opacity: 0.86, shade: 0 },
  { leftPct: 45, sizePx: 26, durationSec: 3.6, delaySec: 0.18, driftPx: 20, tiltDeg: -12, opacity: 0.9, shade: 1 },
  { leftPct: 54, sizePx: 20, durationSec: 3.2, delaySec: 0.28, driftPx: -22, tiltDeg: 11, opacity: 0.85, shade: 2 },
  { leftPct: 62, sizePx: 25, durationSec: 3.5, delaySec: 0.1, driftPx: 24, tiltDeg: -9, opacity: 0.88, shade: 0 },
  { leftPct: 71, sizePx: 17, durationSec: 3.0, delaySec: 0.34, driftPx: -20, tiltDeg: 13, opacity: 0.82, shade: 1 },
  { leftPct: 79, sizePx: 22, durationSec: 3.4, delaySec: 0.2, driftPx: 19, tiltDeg: -11, opacity: 0.86, shade: 2 },
  { leftPct: 87, sizePx: 18, durationSec: 3.1, delaySec: 0.3, driftPx: -18, tiltDeg: 9, opacity: 0.82, shade: 0 },
  { leftPct: 17, sizePx: 15, durationSec: 3.3, delaySec: 0.44, driftPx: 15, tiltDeg: 8, opacity: 0.76, shade: 2 },
  { leftPct: 33, sizePx: 21, durationSec: 3.5, delaySec: 0.52, driftPx: -16, tiltDeg: -10, opacity: 0.82, shade: 1 },
  { leftPct: 50, sizePx: 19, durationSec: 3.2, delaySec: 0.38, driftPx: 16, tiltDeg: 12, opacity: 0.8, shade: 0 },
  { leftPct: 67, sizePx: 21, durationSec: 3.4, delaySec: 0.48, driftPx: -19, tiltDeg: -8, opacity: 0.84, shade: 2 },
  { leftPct: 83, sizePx: 16, durationSec: 3.1, delaySec: 0.56, driftPx: 14, tiltDeg: 10, opacity: 0.78, shade: 1 }
];

// Evenly phased continuous calm stream (negative delay spreads hearts uniformly across full screen height)
const STAGE_CALM_HEARTS: readonly StreamHeartSpec[] = Array.from({ length: 12 }, (_, i) => {
  const durationSec = 7.2 + (i % 3) * 0.85;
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

const HEART_SHADES: readonly [string, string, string] = ["#e11d48", "#fb7185", "#f43f5e"];

function GlossHeartIcon({ size, shade }: { readonly size: number; readonly shade: 0 | 1 | 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={HEART_SHADES[shade]}
      />
      <ellipse
        cx="7.6"
        cy="7.3"
        rx="2.1"
        ry="1.2"
        transform="rotate(-28 7.6 7.3)"
        fill="rgba(255, 255, 255, 0.45)"
      />
    </svg>
  );
}

function HeroHeartBubble({ mini = false }: { readonly mini?: boolean }) {
  return (
    <div className={mini ? "gift-hero-heart-mini" : "gift-hero-heart"} aria-hidden="true">
      <svg viewBox="0 0 200 185" className="gift-hero-heart-svg">
        <defs>
          <radialGradient id={mini ? "heroHeartMini" : "heroHeartStage"} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="rgba(255, 196, 214, 0.92)" />
            <stop offset="38%" stopColor="rgba(244, 63, 94, 0.84)" />
            <stop offset="78%" stopColor="rgba(190, 18, 60, 0.88)" />
            <stop offset="100%" stopColor="rgba(136, 19, 55, 0.92)" />
          </radialGradient>
        </defs>
        <path
          d="M100 172 C95 168 14 114 14 58 C14 26 38 6 66 6 C82 6 94 14 100 25 C106 14 118 6 134 6 C162 6 186 26 186 58 C186 114 105 168 100 172 Z"
          fill={`url(#${mini ? "heroHeartMini" : "heroHeartStage"})`}
        />
        <ellipse
          cx="58"
          cy="44"
          rx="20"
          ry="10"
          transform="rotate(-26 58 44)"
          fill="rgba(255, 255, 255, 0.34)"
        />
      </svg>
    </div>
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
    itemClass: string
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
            <GlossHeartIcon size={h.sizePx} shade={h.shade} />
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
        <HeroHeartBubble mini />
        {renderHeartStream(PREVIEW_CALM_HEARTS, "gift-preview-balloons", "gift-calm-heart")}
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
        <HeroHeartBubble />
        {renderHeartStream(STAGE_SWARM_HEARTS, "gift-swarm-layer", "gift-swarm-heart")}
        {renderHeartStream(STAGE_CALM_HEARTS, "gift-calm-layer", "gift-calm-heart")}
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
