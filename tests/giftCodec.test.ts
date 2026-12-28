import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LANGUAGES } from "../src/data/languages";
import { PALETTES } from "../src/data/palettes";
import {
  DEFAULT_GARDEN_SETTINGS,
  parseGardenSettings
} from "../src/lib/gardenSettings";
import {
  buildGiftShareUrl,
  decodeGiftPayload,
  encodeGiftPayload,
  normalizeGiftPayload
} from "../src/lib/giftCodec";

describe("giftCodec, palettes & language catalog", () => {
  it("contains all 120 world languages and 9 palettes", () => {
    assert.equal(LANGUAGES.length, 120);
    assert.equal(Object.keys(PALETTES).length, 9);
  });

  it("round-trips Unicode lover names, notes, species, and extended palettes cleanly", () => {
    const encoded = encodeGiftPayload({
      to: "Ananya ✨",
      from: "Raj",
      note: '22,000 times "I love you" across every language.',
      species: "bouquet",
      palette: "emerald",
      bubbleTheme: "pink_bow"
    });
    const decoded = decodeGiftPayload(encoded);
    assert.deepEqual(decoded, {
      to: "Ananya ✨",
      from: "Raj",
      note: '22,000 times "I love you" across every language.',
      species: "bouquet",
      palette: "emerald",
      bubbleTheme: "pink_bow"
    });
  });

  it("sanitizes unsafe angle brackets and control characters", () => {
    const normalized = normalizeGiftPayload({
      to: "<script>alert(1)</script> Mia\n",
      from: "  Alex  ",
      note: "Always\t\ryours <>",
      species: "sakura",
      palette: "ivory"
    });
    assert.ok(normalized);
    assert.equal(normalized.to, "scriptalert(1)/script Mia");
    assert.equal(normalized.from, "Alex");
    assert.equal(normalized.note, "Always yours");
    assert.equal(normalized.palette, "ivory");
  });

  it("rejects empty recipient names or malformed/oversized tokens", () => {
    assert.equal(normalizeGiftPayload({ to: "   " }), null);
    assert.equal(decodeGiftPayload("not-valid-base64!!!"), null);
    assert.equal(decodeGiftPayload("a".repeat(2048)), null);
  });

  it("builds clean share URLs without exposing plain raw text query fields", () => {
    const url = buildGiftShareUrl("https://love-app.example.com/", {
      to: "Priya",
      from: "Raj",
      note: "",
      species: "rose",
      palette: "sapphire"
    });
    assert.ok(url.startsWith("https://love-app.example.com/?g="));
    assert.ok(!url.includes("Priya"));
    const token = new URL(url).searchParams.get("g");
    assert.equal(decodeGiftPayload(token)?.to, "Priya");
    assert.equal(decodeGiftPayload(token)?.palette, "sapphire");
  });

  it("parses and clamps persistent garden settings safely", () => {
    assert.deepEqual(parseGardenSettings(null), DEFAULT_GARDEN_SETTINGS);
    const parsed = parseGardenSettings({
      autoRotate: false,
      closeUp: true,
      bloom: 2.5,
      species: "lotus",
      palette: "peach",
      atmosphere: "botanicalMoss",
      customBg: "linear-gradient(160deg, #1b0510 0%, #060208 100%)",
      featuredLanguage: "Japanese",
      showWords: false,
      hideColor: true
    });
    assert.deepEqual(parsed, {
      autoRotate: false,
      closeUp: true,
      bloom: 1.0,
      species: "lotus",
      palette: "peach",
      atmosphere: "botanicalMoss",
      customBg: "linear-gradient(160deg, #1b0510 0%, #060208 100%)",
      featuredLanguage: "Japanese",
      showWords: false,
      hideColor: true
    });
    const fallback = parseGardenSettings({
      bloom: 0.01,
      palette: "invalid",
      atmosphere: "invalid",
      customBg: "url(javascript:alert(1))",
      featuredLanguage: "Nonexistent"
    });
    assert.equal(fallback.customBg, null);
    assert.equal(fallback.bloom, 0.18);
    assert.equal(fallback.palette, null);
    assert.equal(fallback.atmosphere, "obsidian");
    assert.equal(fallback.featuredLanguage, null);
  });
});
