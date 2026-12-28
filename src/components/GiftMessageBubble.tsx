"use client";

import type { CSSProperties } from "react";
import { DEFAULT_GIFT_NOTE, getBubbleThemeMeta } from "@/data/bubbleThemes";
import type { BubbleThemeKey } from "@/types/garden";

interface FloatingHeartSpec {
  readonly leftPct: number;
  readonly sizePx: number;
  readonly durationSec: number;
  readonly delaySec: number;
  readonly driftPx: number;
  readonly tiltDeg: number;
  readonly opacity: number;
  readonly colorIdx: 0 | 1 | 2;
}

const BUBBLE_HEARTS: readonly FloatingHeartSpec[] = [
  { leftPct: 8, sizePx: 12, durationSec: 4.8, delaySec: -0.4, driftPx: 12, tiltDeg: -10, opacity: 0.56, colorIdx: 0 },
  { leftPct: 18, sizePx: 16, durationSec: 5.7, delaySec: -2.6, driftPx: -14, tiltDeg: 14, opacity: 0.44, colorIdx: 1 },
  { leftPct: 29, sizePx: 11, durationSec: 4.3, delaySec: -1.3, driftPx: 10, tiltDeg: -8, opacity: 0.62, colorIdx: 2 },
  { leftPct: 40, sizePx: 18, durationSec: 6.1, delaySec: -3.9, driftPx: -16, tiltDeg: 11, opacity: 0.38, colorIdx: 0 },
  { leftPct: 52, sizePx: 13, durationSec: 5.0, delaySec: -0.9, driftPx: 14, tiltDeg: -14, opacity: 0.58, colorIdx: 1 },
  { leftPct: 63, sizePx: 15, durationSec: 5.4, delaySec: -4.2, driftPx: -12, tiltDeg: 9, opacity: 0.48, colorIdx: 2 },
  { leftPct: 74, sizePx: 11, durationSec: 4.6, delaySec: -2.1, driftPx: 11, tiltDeg: -12, opacity: 0.6, colorIdx: 0 },
  { leftPct: 84, sizePx: 17, durationSec: 6.3, delaySec: -5.1, driftPx: -15, tiltDeg: 12, opacity: 0.42, colorIdx: 1 },
  { leftPct: 92, sizePx: 12, durationSec: 4.9, delaySec: -3.1, driftPx: 9, tiltDeg: -7, opacity: 0.55, colorIdx: 2 },
  { leftPct: 13, sizePx: 10, durationSec: 4.2, delaySec: -3.6, driftPx: 8, tiltDeg: 16, opacity: 0.5, colorIdx: 2 },
  { leftPct: 46, sizePx: 14, durationSec: 5.2, delaySec: -4.8, driftPx: -10, tiltDeg: -9, opacity: 0.52, colorIdx: 0 },
  { leftPct: 79, sizePx: 13, durationSec: 5.5, delaySec: -1.6, driftPx: 13, tiltDeg: 13, opacity: 0.46, colorIdx: 1 }
];

const STAGE_HEARTS: readonly FloatingHeartSpec[] = [
  { leftPct: 5, sizePx: 16, durationSec: 6.8, delaySec: -0.5, driftPx: 28, tiltDeg: -12, opacity: 0.62, colorIdx: 0 },
  { leftPct: 11, sizePx: 24, durationSec: 8.4, delaySec: -3.2, driftPx: -34, tiltDeg: 15, opacity: 0.48, colorIdx: 1 },
  { leftPct: 17, sizePx: 14, durationSec: 6.1, delaySec: -5.1, driftPx: 22, tiltDeg: -8, opacity: 0.68, colorIdx: 2 },
  { leftPct: 24, sizePx: 28, durationSec: 9.2, delaySec: -1.9, driftPx: -26, tiltDeg: 10, opacity: 0.42, colorIdx: 0 },
  { leftPct: 31, sizePx: 18, durationSec: 7.4, delaySec: -4.4, driftPx: 32, tiltDeg: -14, opacity: 0.58, colorIdx: 1 },
  { leftPct: 38, sizePx: 21, durationSec: 7.9, delaySec: -6.7, driftPx: -24, tiltDeg: 12, opacity: 0.52, colorIdx: 2 },
  { leftPct: 45, sizePx: 15, durationSec: 6.5, delaySec: -2.4, driftPx: 20, tiltDeg: -10, opacity: 0.64, colorIdx: 0 },
  { leftPct: 53, sizePx: 26, durationSec: 8.8, delaySec: -0.8, driftPx: -30, tiltDeg: 14, opacity: 0.46, colorIdx: 1 },
  { leftPct: 60, sizePx: 17, durationSec: 7.1, delaySec: -3.8, driftPx: 26, tiltDeg: -9, opacity: 0.6, colorIdx: 2 },
  { leftPct: 67, sizePx: 23, durationSec: 8.1, delaySec: -5.9, driftPx: -28, tiltDeg: 11, opacity: 0.5, colorIdx: 0 },
  { leftPct: 74, sizePx: 15, durationSec: 6.4, delaySec: -1.4, driftPx: 24, tiltDeg: -13, opacity: 0.66, colorIdx: 1 },
  { leftPct: 81, sizePx: 27, durationSec: 9.0, delaySec: -4.9, driftPx: -32, tiltDeg: 16, opacity: 0.44, colorIdx: 2 },
  { leftPct: 88, sizePx: 19, durationSec: 7.5, delaySec: -2.9, driftPx: 25, tiltDeg: -11, opacity: 0.58, colorIdx: 0 },
  { leftPct: 94, sizePx: 16, durationSec: 6.9, delaySec: -6.2, driftPx: -22, tiltDeg: 8, opacity: 0.62, colorIdx: 1 },
  { leftPct: 21, sizePx: 13, durationSec: 5.9, delaySec: -3.5, driftPx: 18, tiltDeg: 14, opacity: 0.54, colorIdx: 2 },
  { leftPct: 49, sizePx: 20, durationSec: 7.6, delaySec: -5.4, driftPx: -20, tiltDeg: -12, opacity: 0.5, colorIdx: 0 },
  { leftPct: 70, sizePx: 14, durationSec: 6.2, delaySec: -4.1, driftPx: 19, tiltDeg: 9, opacity: 0.6, colorIdx: 2 },
  { leftPct: 86, sizePx: 22, durationSec: 8.2, delaySec: -1.1, driftPx: -24, tiltDeg: -15, opacity: 0.48, colorIdx: 0 }
];

function HeartGlyph({ size, color }: { readonly size: number; readonly color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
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

  const renderBubbleHearts = (hearts: readonly FloatingHeartSpec[], layerClass: string) => (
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
          <span key={idx} className="gift-rising-heart" style={style}>
            <HeartGlyph size={h.sizePx} color={theme.heartColors[h.colorIdx]} />
          </span>
        );
      })}
    </div>
  );

  if (mode === "preview") {
    return (
      <div
        key={`preview-${theme.key}`}
        className={`gift-bubble-card gift-bubble-preview gift-theme-${theme.key}`}
      >
        {renderBubbleHearts(BUBBLE_HEARTS, "gift-bubble-hearts")}
        <div className="gift-bubble-sheen" aria-hidden="true" />
        <div className="gift-bubble-inner">
          <div className="gift-bubble-head">
            <span className="gift-bubble-seal" aria-hidden="true">
              {theme.sealGlyph}
            </span>
            <span className="gift-bubble-for">For {displayTo}</span>
          </div>
          <p className="gift-bubble-note">&ldquo;{displayNote}&rdquo;</p>
          <div className="gift-bubble-footer">
            <span>{displayFrom ? `— With love, ${displayFrom}` : "— 22,000 Blooms"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (!visible) {
    return (
      <button
        type="button"
        className={`gift-reopen-pill gift-theme-${theme.key}`}
        onClick={onOpen}
        aria-label={`Open personal message for ${displayTo}`}
      >
        <span className="gift-reopen-seal" aria-hidden="true">
          {theme.sealGlyph}
        </span>
        <span>
          Message for {displayTo}
          {displayFrom ? ` · ${displayFrom}` : ""}
        </span>
      </button>
    );
  }

  return (
    <>
      {renderBubbleHearts(STAGE_HEARTS, "gift-stage-hearts-layer")}
      <div className="gift-stage-center" role="region" aria-label="Personalized gift message">
        <article
          key={`stage-${replayKey}-${theme.key}`}
          className={`gift-bubble-card gift-bubble-stage gift-theme-${theme.key}`}
        >
          {renderBubbleHearts(BUBBLE_HEARTS, "gift-bubble-hearts")}
          <div className="gift-bubble-sheen" aria-hidden="true" />
          <div className="gift-bubble-inner">
            <div className="gift-bubble-head">
              <div className="gift-bubble-head-left">
                <span className="gift-bubble-seal" aria-hidden="true">
                  {theme.sealGlyph}
                </span>
                <span className="gift-bubble-for">For {displayTo}</span>
              </div>
              <div className="gift-bubble-actions">
                {onReplay ? (
                  <button
                    type="button"
                    className="gift-bubble-icon-btn"
                    onClick={onReplay}
                    aria-label="Replay message animation"
                    title="Replay animation"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5"
                      />
                    </svg>
                  </button>
                ) : null}
                {onDismiss ? (
                  <button
                    type="button"
                    className="gift-bubble-icon-btn"
                    onClick={onDismiss}
                    aria-label="Hide message card"
                    title="Minimize message"
                  >
                    ✕
                  </button>
                ) : null}
              </div>
            </div>

            <p className="gift-bubble-note">&ldquo;{displayNote}&rdquo;</p>

            <div className="gift-bubble-footer">
              <span>{displayFrom ? `— With love, ${displayFrom}` : "— 22,000 Times \"I Love You\""}</span>
            </div>
          </div>
        </article>
      </div>
    </>
  );
}
