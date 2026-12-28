"use client";

import { useState } from "react";
import { BUBBLE_THEMES } from "@/data/bubbleThemes";
import { PALETTE_SWATCH_STYLES } from "@/data/palettes";
import { SPECIES_META, SPECIES_ORDER } from "@/data/speciesMeta";
import { GiftMessageBubble } from "@/components/GiftMessageBubble";
import { buildGiftShareUrl, normalizeGiftPayload } from "@/lib/giftCodec";
import type { BubbleThemeKey, GiftPayload, PaletteKey, SpeciesKey } from "@/types/garden";

interface GiftModalProps {
  readonly open: boolean;
  readonly initialSpecies: SpeciesKey;
  readonly initialPalette: PaletteKey;
  readonly activeGift: GiftPayload | null;
  readonly onClose: () => void;
  readonly onApplyGiftPreview: (gift: GiftPayload) => void;
}

export function GiftModal({
  open,
  initialSpecies,
  initialPalette,
  activeGift,
  onClose,
  onApplyGiftPreview
}: GiftModalProps) {
  const [toName, setToName] = useState(activeGift?.to ?? "");
  const [fromName, setFromName] = useState(activeGift?.from ?? "");
  const [note, setNote] = useState(activeGift?.note ?? "");
  const [species, setSpecies] = useState<SpeciesKey>(activeGift?.species ?? initialSpecies);
  const [palette, setPalette] = useState<PaletteKey>(activeGift?.palette ?? initialPalette);
  const [bubbleTheme, setBubbleTheme] = useState<BubbleThemeKey>(activeGift?.bubbleTheme ?? "washi");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const buildValidatedGift = (): GiftPayload | null => {
    const normalized = normalizeGiftPayload({
      to: toName,
      from: fromName,
      note,
      species,
      palette,
      bubbleTheme
    });
    if (!normalized) {
      setErrorMsg("Enter your partner's name first so the flower greets them.");
      return null;
    }
    setErrorMsg(null);
    return normalized;
  };

  const handleCopyLink = async () => {
    const payload = buildValidatedGift();
    if (!payload) return;
    const shareUrl = buildGiftShareUrl(window.location.origin, payload);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(shareUrl);
    } catch {
      setCopiedUrl(shareUrl);
    }
  };

  const handlePreview = () => {
    const payload = buildValidatedGift();
    if (!payload) return;
    onApplyGiftPreview(payload);
    onClose();
  };

  return (
    <div className="gift-modal open" role="dialog" aria-modal="true" aria-label="Personalize Gift Link">
      <div className="gift-card">
        <div className="gift-header">
          <div>
            <div className="gift-title">Send a Personalized Bloom</div>
            <div className="gift-subtitle">
              Add their name &amp; get a private share link — zero code visible.
            </div>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close gift builder"
          >
            ✕
          </button>
        </div>

        <div className="gift-form">
          <label className="gift-field">
            <span>Lover&apos;s Name *</span>
            <input
              type="text"
              maxLength={40}
              value={toName}
              onChange={(e) => {
                setToName(e.target.value);
                setCopiedUrl(null);
              }}
              placeholder="e.g. Ananya"
            />
          </label>

          <label className="gift-field">
            <span>Your Name (optional)</span>
            <input
              type="text"
              maxLength={40}
              value={fromName}
              onChange={(e) => {
                setFromName(e.target.value);
                setCopiedUrl(null);
              }}
              placeholder="e.g. Raj"
            />
          </label>

          <label className="gift-field">
            <span>Personal Note (optional)</span>
            <input
              type="text"
              maxLength={140}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setCopiedUrl(null);
              }}
              placeholder='22,000 times "I love you" isn&apos;t enough.'
            />
          </label>

          <div className="gift-row">
            <label className="gift-field">
              <span>Opening Flower</span>
              <select
                value={species}
                onChange={(e) => {
                  const next = e.target.value as SpeciesKey;
                  setSpecies(next);
                  setPalette(SPECIES_META[next].defaultPalette);
                  setCopiedUrl(null);
                }}
              >
                {SPECIES_ORDER.map((key) => (
                  <option key={key} value={key}>
                    {SPECIES_META[key].name}
                  </option>
                ))}
              </select>
            </label>

            <label className="gift-field">
              <span>Color Palette</span>
              <select
                value={palette}
                onChange={(e) => {
                  setPalette(e.target.value as PaletteKey);
                  setCopiedUrl(null);
                }}
              >
                {PALETTE_SWATCH_STYLES.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="gift-field">
            <span>Message Bubble Theme</span>
            <div
              className="gift-bubble-theme-grid"
              role="radiogroup"
              aria-label="Message Bubble Theme"
            >
              {BUBBLE_THEMES.map((item) => {
                const selected = bubbleTheme === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`gift-theme-option${selected ? " selected" : ""}`}
                    onClick={() => {
                      setBubbleTheme(item.key);
                      setCopiedUrl(null);
                    }}
                  >
                    <span
                      className="gift-theme-swatch"
                      style={{ background: item.swatchBg }}
                      aria-hidden="true"
                    >
                      <span
                        className="gift-theme-swatch-seal"
                        style={{ background: item.swatchAccent }}
                      />
                    </span>
                    <span className="gift-theme-meta">
                      <strong>{item.label}</strong>
                      <small>{item.subtitle}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="gift-field">
            <span>Live Message Bubble Preview</span>
            <GiftMessageBubble
              to={toName}
              from={fromName}
              note={note}
              bubbleTheme={bubbleTheme}
              mode="preview"
            />
          </div>

          {errorMsg ? <p className="gift-error">{errorMsg}</p> : null}

          {copiedUrl ? (
            <div className="gift-copied-box">
              <span>Ready to send! Link copied to clipboard:</span>
              <input type="text" readOnly value={copiedUrl} onFocus={(e) => e.target.select()} />
            </div>
          ) : null}

          <div className="gift-actions">
            <button type="button" className="ctrl-btn" onClick={handlePreview}>
              Preview Gift View
            </button>
            <button type="button" className="ctrl-btn reel-btn" onClick={handleCopyLink}>
              {copiedUrl ? "Copy Link Again" : "Create & Copy Gift Link"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
