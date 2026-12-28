import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LANGUAGES } from "../src/data/languages";
import {
  buildGiftShareUrl,
  decodeGiftPayload,
  encodeGiftPayload,
  normalizeGiftPayload
} from "../src/lib/giftCodec";

describe("giftCodec & language catalog", () => {
  it("contains all 120 world languages", () => {
    assert.equal(LANGUAGES.length, 120);
  });

  it("round-trips Unicode lover names, notes, species, and palette cleanly", () => {
    const encoded = encodeGiftPayload({
      to: "Ananya ✨",
      from: "Raj",
      note: '22,000 times "I love you" across every language.',
      species: "bouquet",
      palette: "crimson"
    });
    const decoded = decodeGiftPayload(encoded);
    assert.deepEqual(decoded, {
      to: "Ananya ✨",
      from: "Raj",
      note: '22,000 times "I love you" across every language.',
      species: "bouquet",
      palette: "crimson"
    });
  });

  it("sanitizes unsafe angle brackets and control characters", () => {
    const normalized = normalizeGiftPayload({
      to: "<script>alert(1)</script> Mia\n",
      from: "  Alex  ",
      note: "Always\t\ryours <>",
      species: "sakura",
      palette: "blush"
    });
    assert.ok(normalized);
    assert.equal(normalized.to, "scriptalert(1)/script Mia");
    assert.equal(normalized.from, "Alex");
    assert.equal(normalized.note, "Always yours");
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
      palette: "rose"
    });
    assert.ok(url.startsWith("https://love-app.example.com/?g="));
    assert.ok(!url.includes("Priya"));
    const token = new URL(url).searchParams.get("g");
    assert.equal(decodeGiftPayload(token)?.to, "Priya");
  });
});
