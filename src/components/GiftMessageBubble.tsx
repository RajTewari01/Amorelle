"use client";

import type { CSSProperties } from "react";
import { DEFAULT_GIFT_NOTE, getBubbleThemeMeta } from "@/data/bubbleThemes";
import type { BubbleThemeKey } from "@/types/garden";

interface BalloonHeartSpec {
  readonly leftPct: number;
  readonly sizePx: number;
  readonly riseDurSec: number;
  readonly delaySec: number;
  readonly swayDurSec: number;
  readonly driftPx: number;
  readonly tiltDeg: number;
  readonly opacity: number;
  readonly shade: 0 | 1 | 2;
}

// Launch-only swarm of 12 puffy big balloon hearts floating slowly & gracefully like real helium balloons
const STAGE_BIG_SWARM: readonly BalloonHeartSpec[] = [
  { leftPct: 5, sizePx: 88, riseDurSec: 7.4, delaySec: 0.0, swayDurSec: 4.8, driftPx: 14, tiltDeg: 4.5, opacity: 0.9, shade: 0 },
  { leftPct: 16, sizePx: 118, riseDurSec: 8.2, delaySec: 0.25, swayDurSec: 5.4, driftPx: -16, tiltDeg: -5, opacity: 0.92, shade: 1 },
  { leftPct: 27, sizePx: 84, riseDurSec: 7.2, delaySec: 0.55, swayDurSec: 4.5, driftPx: 12, tiltDeg: 4, opacity: 0.88, shade: 2 },
  { leftPct: 38, sizePx: 126, riseDurSec: 8.8, delaySec: 0.12, swayDurSec: 5.8, driftPx: -14, tiltDeg: -4.5, opacity: 0.94, shade: 0 },
  { leftPct: 50, sizePx: 110, riseDurSec: 7.9, delaySec: 0.4, swayDurSec: 5.1, driftPx: 15, tiltDeg: 5, opacity: 0.92, shade: 1 },
  { leftPct: 62, sizePx: 122, riseDurSec: 8.5, delaySec: 0.2, swayDurSec: 5.5, driftPx: -15, tiltDeg: -4, opacity: 0.92, shade: 2 },
  { leftPct: 74, sizePx: 92, riseDurSec: 7.5, delaySec: 0.68, swayDurSec: 4.7, driftPx: 12, tiltDeg: 4.5, opacity: 0.88, shade: 0 },
  { leftPct: 85, sizePx: 114, riseDurSec: 8.3, delaySec: 0.36, swayDurSec: 5.2, driftPx: -14, tiltDeg: -5, opacity: 0.9, shade: 1 },
  { leftPct: 11, sizePx: 98, riseDurSec: 8.0, delaySec: 1.05, swayDurSec: 5.0, driftPx: 13, tiltDeg: 4, opacity: 0.86, shade: 2 },
  { leftPct: 44, sizePx: 102, riseDurSec: 8.4, delaySec: 0.9, swayDurSec: 5.4, driftPx: -13, tiltDeg: -4.5, opacity: 0.88, shade: 0 },
  { leftPct: 68, sizePx: 96, riseDurSec: 7.8, delaySec: 1.2, swayDurSec: 4.9, driftPx: 12, tiltDeg: 4.5, opacity: 0.86, shade: 1 },
  { leftPct: 89, sizePx: 86, riseDurSec: 7.3, delaySec: 0.82, swayDurSec: 4.6, driftPx: -11, tiltDeg: -4, opacity: 0.85, shade: 2 }
];

// Calm steady small balloon hearts floating gently after launch and on normal reopens
const STAGE_CALM_HEARTS: readonly BalloonHeartSpec[] = Array.from({ length: 10 }, (_, i) => {
  const riseDurSec = 10.8 + (i % 3) * 1.4;
  return {
    leftPct: 8 + ((i * 9.2) % 84),
    sizePx: 14 + (i % 3) * 3,
    riseDurSec,
    delaySec: -((i / 10) * riseDurSec),
    swayDurSec: 4.8 + (i % 3) * 0.8,
    driftPx: i % 2 === 0 ? 9 : -9,
    tiltDeg: i % 2 === 0 ? 4 : -4,
    opacity: 0.54 + (i % 3) * 0.09,
    shade: (i % 3) as 0 | 1 | 2
  };
});

const PREVIEW_CALM_HEARTS: readonly BalloonHeartSpec[] = Array.from({ length: 7 }, (_, i) => {
  const riseDurSec = 8.4 + (i % 3) * 1.0;
  return {
    leftPct: 10 + ((i * 12.8) % 80),
    sizePx: 12 + (i % 3) * 3,
    riseDurSec,
    delaySec: -((i / 7) * riseDurSec),
    swayDurSec: 4.2 + (i % 3) * 0.6,
    driftPx: i % 2 === 0 ? 7 : -7,
    tiltDeg: i % 2 === 0 ? 4 : -4,
    opacity: 0.5 + (i % 3) * 0.1,
    shade: (i % 3) as 0 | 1 | 2
  };
});

function SharedBalloonDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <radialGradient id="gbBalloon0" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fecdd3" />
          <stop offset="42%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#9f1239" />
        </radialGradient>
        <radialGradient id="gbBalloon1" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fbcfe8" />
          <stop offset="42%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#be123c" />
        </radialGradient>
        <radialGradient id="gbBalloon2" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffe4e6" />
          <stop offset="42%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
      </defs>
    </svg>
  );
}

// Inflated puffy balloon-heart shape with specular highlight, knot at base, and optional string
function PuffyBalloonHeart({
  size,
  shade,
  withString = false
}: {
  readonly size: number;
  readonly shade: 0 | 1 | 2;
  readonly withString?: boolean;
}) {
  const viewH = withString ? 148 : 112;
  const h = Math.round((size * viewH) / 100);
  return (
    <svg width={size} height={h} viewBox={`0 0 100 ${viewH}`} fill="none" aria-hidden="true">
      <path
        d="M50 92 C32 82 6 60 6 33 C6 15 21 4 36 4 C44 4 48.5 9.5 50 15.5 C51.5 9.5 56 4 64 4 C79 4 94 15 94 33 C94 60 68 82 50 92 Z"
        fill={`url(#gbBalloon${shade})`}
      />
      {/* Pinched balloon knot */}
      <path d="M50 91 L45 99 L55 99 Z" fill={`url(#gbBalloon${shade})`} />
      {/* Glossy balloon highlight on upper-left lobe */}
      <ellipse
        cx="30"
        cy="26"
        rx="10.5"
        ry="5.8"
        transform="rotate(-28 30 26)"
        fill="rgba(255, 255, 255, 0.42)"
      />
      {withString ? (
        <path
          d="M50 99 Q46 113 53 125 Q57 135 48 146"
          stroke="rgba(255, 228, 238, 0.42)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ) : null}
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
  readonly animateLaunch?: boolean;
  readonly onDismiss?: () => void;
  readonly onOpen?: () => void;
}

export function GiftMessageBubble({
  to,
  from,
  note,
  bubbleTheme,
  mode,
  visible = true,
  animateLaunch = true,
  onDismiss,
  onOpen
}: GiftMessageBubbleProps) {
  const theme = getBubbleThemeMeta(bubbleTheme);
  const displayTo = to.trim() || "My Love";
  const displayNote = note.trim() || DEFAULT_GIFT_NOTE;
  const displayFrom = from.trim();

  const renderHeartStream = (
    hearts: readonly BalloonHeartSpec[],
    layerClass: string,
    itemClass: string,
    withString: boolean
  ) => (
    <div className={layerClass} aria-hidden="true">
      {hearts.map((h, idx) => {
        const riseStyle = {
          left: `${h.leftPct}%`,
          "--rise-dur": `${h.riseDurSec}s`,
          "--rise-delay": `${h.delaySec}s`,
          "--heart-opacity": h.opacity
        } as CSSProperties;
        const swayStyle = {
          "--sway-dur": `${h.swayDurSec}s`,
          "--drift-x": `${h.driftPx}px`,
          "--tilt-deg": `${h.tiltDeg}deg`
        } as CSSProperties;
        return (
          <span key={idx} className={itemClass} style={riseStyle}>
            <span className="gift-balloon-sway" style={swayStyle}>
              <PuffyBalloonHeart size={h.sizePx} shade={h.shade} withString={withString} />
            </span>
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
        <div className="gift-preview-balloons" aria-hidden="true">
          <SharedBalloonDefs />
          {renderHeartStream(PREVIEW_CALM_HEARTS, "gift-preview-calm-layer", "gift-calm-heart", false)}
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
      <div className="gift-stage-hearts-layer" aria-hidden="true">
        <SharedBalloonDefs />
        {animateLaunch
          ? renderHeartStream(STAGE_BIG_SWARM, "gift-swarm-layer", "gift-swarm-heart", true)
          : null}
        {renderHeartStream(
          STAGE_CALM_HEARTS,
          `gift-calm-layer${animateLaunch ? " gift-calm-delayed" : ""}`,
          "gift-calm-heart",
          false
        )}
      </div>

      <div className="gift-stage-center" role="region" aria-label="Personalized gift message">
        <div
          key={`stage-${animateLaunch ? "launch" : "calm"}-${theme.key}`}
          className={`gift-stage-motion ${animateLaunch ? "gift-launch-zoom" : "gift-normal-open"}${
            theme.key === "green_butterflies" ? " gift-stage-motion-wide" : ""
          }`}
        >
          {renderCardContent("gift-bubble-stage")}
          {onDismiss ? (
            <div className="gift-stage-controls">
              <button
                type="button"
                className="gift-stage-pill-btn"
                onClick={onDismiss}
                aria-label="Close message card"
              >
                Close
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
