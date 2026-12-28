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
  const [copiedFeedback, setCopiedFeedback] = useState(false);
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
      setErrorMsg("Please enter a name for the person receiving this flower.");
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
      setCopiedFeedback(true);
    } catch {
      setCopiedUrl(shareUrl);
      setCopiedFeedback(true);
    }
  };

  const handlePreview = () => {
    const payload = buildValidatedGift();
    if (!payload) return;
    onApplyGiftPreview(payload);
    onClose();
  };

  return (
    <div className="cu-gift-overlay" role="dialog" aria-modal="true" aria-label="Send a Gift">
      <div className="cu-gift-sheet">
        <header className="cu-gift-topbar">
          <span className="cu-topbar-spacer" aria-hidden="true" />
          <h2 className="cu-script-title cu-gift-title">Send a Gift</h2>
          <button
            type="button"
            className="cu-gift-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </header>

        <div className="cu-gift-body">
          <div className="cu-card cu-gift-bento">
            <label className="cu-gift-input-row">
              <span className="cu-gift-label">For</span>
              <input
                type="text"
                maxLength={40}
                value={toName}
                onChange={(e) => {
                  setToName(e.target.value);
                  setCopiedUrl(null);
                  setCopiedFeedback(false);
                }}
                placeholder="Their name"
              />
            </label>

            <label className="cu-gift-input-row">
              <span className="cu-gift-label">From</span>
              <input
                type="text"
                maxLength={40}
                value={fromName}
                onChange={(e) => {
                  setFromName(e.target.value);
                  setCopiedUrl(null);
                  setCopiedFeedback(false);
                }}
                placeholder="Your name"
              />
            </label>

            <label className="cu-gift-input-col">
              <span className="cu-gift-label">Message</span>
              <input
                type="text"
                maxLength={140}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setCopiedUrl(null);
                  setCopiedFeedback(false);
                }}
                placeholder="Write a loving message…"
              />
            </label>
          </div>

          <div className="cu-card cu-gift-bento">
            <div className="cu-gift-select-grid">
              <label className="cu-gift-input-col">
                <span className="cu-gift-label">Flower</span>
                <select
                  value={species}
                  onChange={(e) => {
                    const next = e.target.value as SpeciesKey;
                    setSpecies(next);
                    setPalette(SPECIES_META[next].defaultPalette);
                    setCopiedUrl(null);
                    setCopiedFeedback(false);
                  }}
                >
                  {SPECIES_ORDER.map((key) => (
                    <option key={key} value={key}>
                      {SPECIES_META[key].name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="cu-gift-input-col">
                <span className="cu-gift-label">Color</span>
                <select
                  value={palette}
                  onChange={(e) => {
                    setPalette(e.target.value as PaletteKey);
                    setCopiedUrl(null);
                    setCopiedFeedback(false);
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

            <div className="cu-gift-input-col">
              <span className="cu-gift-label">Message Bubble</span>
              <div
                className="cu-bubble-picker"
                role="radiogroup"
                aria-label="Message Bubble"
              >
                {BUBBLE_THEMES.map((item) => {
                  const selected = bubbleTheme === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`cu-bubble-chip${selected ? " selected" : ""}`}
                      onClick={() => {
                        setBubbleTheme(item.key);
                        setCopiedUrl(null);
                        setCopiedFeedback(false);
                      }}
                    >
                      <span className="cu-bubble-thumb" aria-hidden="true">
                        {item.imageSrc ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.imageSrc} alt="" />
                        ) : (
                          <span className="cu-bubble-washi-thumb">愛</span>
                        )}
                      </span>
                      <span className="cu-bubble-chip-label">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <GiftMessageBubble
            to={toName}
            from={fromName}
            note={note}
            bubbleTheme={bubbleTheme}
            mode="preview"
          />

          {errorMsg ? <p className="cu-gift-error">{errorMsg}</p> : null}

          {copiedUrl ? (
            <div className="cu-card cu-gift-copied-pill">
              <input
                type="text"
                readOnly
                value={copiedUrl}
                aria-label="Gift share link"
                onFocus={(e) => e.target.select()}
              />
            </div>
          ) : null}

          <div className="cu-gift-actions">
            <button type="button" className="cu-pill-btn cu-pill-secondary" onClick={handlePreview}>
              Preview
            </button>
            <button type="button" className="cu-pill-btn cu-pill-primary" onClick={handleCopyLink}>
              {copiedFeedback ? "Link Copied!" : "Copy Gift Link"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
