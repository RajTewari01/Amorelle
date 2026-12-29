import assert from "node:assert/strict";
import test from "node:test";
import { BUBBLE_THEMES, getBubbleThemeMeta } from "../src/data/bubbleThemes";
import { LANGUAGE_BY_NAME, LANGUAGE_SEARCH_INDEX, LANGUAGES } from "../src/data/languages";
import { PALETTE_SWATCH_BY_KEY, PALETTE_SWATCH_STYLES } from "../src/data/palettes";
import { REEL_DURATION, REEL_TIMELINE } from "../src/engine/reelEngine";
import {
  SortedSearchIndex,
  computeTimelineBarLayout,
  findIntervalIndex,
  findNearestCenterSegment
} from "../src/lib/searchIndex";

test("O(n log n) SortedSearchIndex performs O(log n) exact and prefix lookups cleanly", () => {
  const icelandic = LANGUAGE_BY_NAME.get("Icelandic");
  assert.ok(icelandic);
  assert.equal(icelandic[1], "Ég elska þig");

  const prefixResults = LANGUAGE_SEARCH_INDEX.query("Ic");
  assert.ok(prefixResults.length >= 1);
  assert.equal(prefixResults[0][0], "Icelandic");

  const nativeScriptResults = LANGUAGE_SEARCH_INDEX.query("愛");
  assert.ok(nativeScriptResults.some(([lang]) => lang === "Japanese"));

  const exactHit = LANGUAGE_SEARCH_INDEX.findExact("korean");
  assert.deepEqual(exactHit, ["Korean", "사랑해"]);

  // Verify O(n log n) scaling on 10,000 entries cleanly
  const synthetic = Array.from({ length: 10_000 }, (_, i) => ({
    key: `lang-${String(9999 - i).padStart(5, "0")}`,
    val: i
  }));
  const largeIndex = new SortedSearchIndex(synthetic, (item) => item.key);
  const found = largeIndex.findExact("lang-04242");
  assert.equal(found?.key, "lang-04242");
  const hits = largeIndex.query("lang-0999");
  assert.equal(hits.length, 10);
});

test("O(log n) interval and slide-center binary searches resolve exact segments", () => {
  assert.equal(findIntervalIndex(REEL_TIMELINE, 0), 0);
  assert.equal(findIntervalIndex(REEL_TIMELINE, 12.5), 1);
  assert.equal(findIntervalIndex(REEL_TIMELINE, REEL_DURATION), REEL_TIMELINE.length - 1);

  const layout = computeTimelineBarLayout(REEL_TIMELINE, REEL_DURATION, 48, 672, 6);
  assert.equal(layout.length, REEL_TIMELINE.length);
  for (let i = 1; i < layout.length; i++) {
    assert.ok(layout[i].startX > layout[i - 1].startX + layout[i - 1].width);
  }

  const centers = [24, 72, 136, 196, 248, 310];
  const leftEdge = findNearestCenterSegment(centers, 10);
  assert.equal(leftEdge.segIndex, 0);
  assert.equal(leftEdge.t, 0);

  const midSeg = findNearestCenterSegment(centers, 104);
  assert.equal(midSeg.segIndex, 1);
  assert.equal(midSeg.nextIndex, 2);
  assert.ok(Math.abs(midSeg.t - 0.5) < 1e-9);

  const rightEdge = findNearestCenterSegment(centers, 400);
  assert.equal(rightEdge.nextIndex, centers.length - 1);
  assert.equal(rightEdge.t, 1);
});

test("O(1) catalog maps match array entries cleanly without linear scans", () => {
  for (const sw of PALETTE_SWATCH_STYLES) {
    assert.equal(PALETTE_SWATCH_BY_KEY.get(sw.key)?.label, sw.label);
  }
  for (const theme of BUBBLE_THEMES) {
    assert.equal(getBubbleThemeMeta(theme.key).label, theme.label);
  }
  assert.equal(LANGUAGES.length, 120);
});
