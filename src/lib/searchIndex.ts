export interface IntervalLike {
  readonly start: number;
  readonly end: number;
}

export interface SearchIndexedEntry<T> {
  readonly item: T;
  readonly primaryLower: string;
  readonly secondaryLower: string;
  readonly sortIdx: number;
}

/**
 * Lexicographic binary-search lower bound over sorted strings in O(log n).
 */
export function lowerBoundByKey<T>(
  sorted: readonly T[],
  target: string,
  getKey: (entry: T) => string
): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (getKey(sorted[mid]) < target) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/**
 * Locate active segment in sorted contiguous intervals [start, end) in O(log n).
 */
export function findIntervalIndex<T extends IntervalLike>(
  segments: readonly T[],
  value: number
): number {
  if (segments.length === 0) return -1;
  let lo = 0;
  let hi = segments.length - 1;
  let best = segments.length - 1;

  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const seg = segments[mid];
    if (value < seg.start) {
      hi = mid - 1;
    } else if (value >= seg.end) {
      lo = mid + 1;
    } else {
      return mid;
    }
  }

  if (value < segments[0].start) best = 0;
  return best;
}

/**
 * Locate interpolation bounds between sorted tab centers in O(log n).
 */
export function findNearestCenterSegment(
  centers: readonly number[],
  targetX: number
): { readonly segIndex: number; readonly nextIndex: number; readonly t: number } {
  const n = centers.length;
  if (n <= 1) {
    return { segIndex: 0, nextIndex: 0, t: 0 };
  }
  if (targetX <= centers[0]) {
    return { segIndex: 0, nextIndex: Math.min(1, n - 1), t: 0 };
  }
  if (targetX >= centers[n - 1]) {
    return { segIndex: n - 2, nextIndex: n - 1, t: 1 };
  }

  let lo = 0;
  let hi = n - 2;
  let segIndex = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (centers[mid] <= targetX) {
      segIndex = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  const nextIndex = Math.min(n - 1, segIndex + 1);
  const span = centers[nextIndex] - centers[segIndex];
  const t = span > 0 ? Math.max(0, Math.min(1, (targetX - centers[segIndex]) / span)) : 0;
  return { segIndex, nextIndex, t };
}

/**
 * Single O(n) prefix-sum pass for timeline progress bar geometry (eliminates O(n^2) frame loops).
 */
export function computeTimelineBarLayout<T extends IntervalLike>(
  segments: readonly T[],
  totalDuration: number,
  leftX: number,
  rightX: number,
  gapPx: number
): ReadonlyArray<{ readonly startX: number; readonly width: number; readonly start: number; readonly end: number }> {
  const count = segments.length;
  if (count === 0) return [];
  const totalSegW = Math.max(0, rightX - leftX - gapPx * Math.max(0, count - 1));
  const out: Array<{ startX: number; width: number; start: number; end: number }> = [];
  let cursorX = leftX;
  for (let i = 0; i < count; i++) {
    const seg = segments[i];
    const width = totalSegW * ((seg.end - seg.start) / Math.max(0.001, totalDuration));
    out.push({ startX: cursorX, width, start: seg.start, end: seg.end });
    cursorX += width + gapPx;
  }
  return out;
}

/**
 * O(n log n) sorted search index with O(log n) exact/prefix binary search
 * and pre-normalized haystacks for allocation-free query matching.
 */
export class SortedSearchIndex<T> {
  readonly original: readonly T[];
  private readonly entriesBySourceOrder: ReadonlyArray<SearchIndexedEntry<T>>;
  private readonly sortedByPrimary: ReadonlyArray<SearchIndexedEntry<T>>;

  constructor(
    items: readonly T[],
    getPrimary: (item: T) => string,
    getSecondary: (item: T) => string = () => ""
  ) {
    this.original = items;
    const built: Array<SearchIndexedEntry<T> & { sortIdx: number }> = items.map((item, idx) => ({
      item,
      primaryLower: getPrimary(item).toLowerCase(),
      secondaryLower: getSecondary(item).toLowerCase(),
      sortIdx: idx
    }));
    this.entriesBySourceOrder = built;

    // O(n log n) lexicographical sort enabling O(log n) binary search queries
    const sorted = built.slice().sort((a, b) => {
      if (a.primaryLower < b.primaryLower) return -1;
      if (a.primaryLower > b.primaryLower) return 1;
      return a.sortIdx - b.sortIdx;
    });
    this.sortedByPrimary = sorted;
  }

  /**
   * O(log n) exact lookup by primary key (case-insensitive).
   */
  findExact(rawKey: string): T | null {
    const target = rawKey.trim().toLowerCase();
    if (!target) return null;
    const idx = lowerBoundByKey(this.sortedByPrimary, target, (e) => e.primaryLower);
    if (idx < this.sortedByPrimary.length && this.sortedByPrimary[idx].primaryLower === target) {
      return this.sortedByPrimary[idx].item;
    }
    return null;
  }

  /**
   * Ranks O(log n) sorted binary-search prefix hits first, then remaining pre-normalized matches.
   */
  query(rawQuery: string): readonly T[] {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return this.original;

    const upperBoundPrefix = `${q}\uffff`;
    const lo = lowerBoundByKey(this.sortedByPrimary, q, (e) => e.primaryLower);
    const hi = lowerBoundByKey(this.sortedByPrimary, upperBoundPrefix, (e) => e.primaryLower);

    const results: T[] = [];
    const seenSourceIdx = new Set<number>();

    for (let i = lo; i < hi; i++) {
      const entry = this.sortedByPrimary[i];
      if (entry.primaryLower.startsWith(q)) {
        results.push(entry.item);
        seenSourceIdx.add(entry.sortIdx);
      }
    }

    for (let i = 0; i < this.entriesBySourceOrder.length; i++) {
      const entry = this.entriesBySourceOrder[i];
      if (seenSourceIdx.has(entry.sortIdx)) continue;
      if (entry.primaryLower.includes(q) || entry.secondaryLower.includes(q)) {
        results.push(entry.item);
      }
    }

    return results;
  }
}
