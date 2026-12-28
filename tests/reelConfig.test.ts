import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SPECIES_ORDER } from "../src/data/speciesMeta";
import {
  formatReelTimer,
  REEL_DURATION,
  REEL_TIMELINE
} from "../src/engine/reelEngine";

describe("reel timeline & 1-minute duration", () => {
  it("runs a contiguous 60-second choreography across all 6 species", () => {
    assert.equal(REEL_DURATION, 60);
    assert.equal(REEL_TIMELINE[0]?.start, 0);
    assert.equal(REEL_TIMELINE[REEL_TIMELINE.length - 1]?.end, 60);

    for (let i = 1; i < REEL_TIMELINE.length; i++) {
      assert.equal(REEL_TIMELINE[i].start, REEL_TIMELINE[i - 1].end);
      assert.ok(REEL_TIMELINE[i].end > REEL_TIMELINE[i].start);
    }

    const featuredSpecies = new Set(REEL_TIMELINE.map((s) => s.species));
    for (const sp of SPECIES_ORDER) {
      assert.ok(featuredSpecies.has(sp), `Expected species ${sp} in Reel timeline`);
    }
  });

  it("formats 1-minute timer cleanly without overflow", () => {
    assert.equal(formatReelTimer(0), "00:00 / 01:00");
    assert.equal(formatReelTimer(16), "00:16 / 01:00");
    assert.equal(formatReelTimer(59.9), "00:59 / 01:00");
    assert.equal(formatReelTimer(65), "01:00 / 01:00");
  });
});
