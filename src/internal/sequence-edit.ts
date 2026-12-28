/** The limits and the snap targets of a change of clips in a sequence. All times are in the unit of the app. */

import { roundToStep } from "./sequence-time.js";

/** A stretch of time. `end` is not part of it. */
export interface Stretch {
  start: number;
  end: number;
  /** The material that is left before the start and after the end. Without a number there is no limit. */
  roomBefore?: number;
  roomAfter?: number;
  /** The clip stays between these times. Without a number there is no limit. */
  earliest?: number;
  latest?: number;
  /** The clip that this one is in: it stays between its times. */
  outer?: { start: number; end: number };
  /** From the first start to the last end of the clips in this one: its edges stop there. */
  filled?: { start: number; end: number };
}

/** How far the clips can go, as distances from their times. `before` and `after` are the neighbours that stop them. Without one, the start or the end of the sequence does. */
export interface Room<T> {
  min: number;
  max: number;
  before?: T;
  after?: T;
  /** The clip has no more material on this side. */
  spentBefore?: boolean;
  spentAfter?: boolean;
}

/** Removes the noise of a double from the sum of two times (0.1 + 0.2 gives 0.3). */
export const tidy = (time: number) => Number(time.toPrecision(12)) || 0;

/** Two times that are the same without the noise of a double. */
const NOISE = 1e-9;

/** Where a clip has to stay. `before` and `after` are its neighbours, unless a limit of the clip is nearer. */
function bounds<T extends Stretch>(clip: T, others: readonly T[], duration: number) {
  const { before, after } = neighbours(clip, others), first = Math.max(0, clip.earliest ?? 0, clip.outer?.start ?? 0), last = Math.min(duration, clip.latest ?? duration, clip.outer?.end ?? duration);
  const from = Math.max(first, before?.end ?? 0), to = Math.min(last, after?.start ?? duration);
  return { from, to, before: before && before.end >= first ? before : undefined, after: after && after.start <= last ? after : undefined };
}

/** The nearest clips before and after a clip. A clip that already lies over it does not stop it. */
function neighbours<T extends Stretch>(clip: T, others: readonly T[]) {
  let before: T | undefined, after: T | undefined;
  for (const other of others) {
    if (other === clip) continue;
    if (other.end <= clip.start + NOISE && !(before && before.end >= other.end)) before = other;
    else if (other.start >= clip.end - NOISE && !(after && after.start <= other.start)) after = other;
  }
  return { before, after };
}

/** The room that all clips have. The clip with the least room limits all. */
function common<T extends Stretch>(clips: readonly T[], roomOf: (clip: T) => Room<T>): Room<T> {
  const room: Room<T> = { min: -Infinity, max: Infinity };
  for (const clip of clips) {
    const { min, max, before, after, spentBefore, spentAfter } = roomOf(clip);
    if (min > room.min) Object.assign(room, { min, before, spentBefore });
    if (max < room.max) Object.assign(room, { max, after, spentAfter });
  }
  // A clip outside the sequence can stay there.
  return { ...room, min: Math.min(0, tidy(room.min)), max: Math.max(0, tidy(room.max)) };
}

/** The room of clips that move by one distance. `rowOf` gives the clips on the track of a clip. */
export function moveRoom<T extends Stretch>(moving: readonly T[], rowOf: (clip: T) => readonly T[], duration: number): Room<T> {
  const all = new Set(moving);
  return common(moving, (clip) => {
    const { from, to, before, after } = bounds(clip, rowOf(clip).filter((other) => !all.has(other)), duration);
    return { min: from - clip.start, max: to - clip.end, before, after };
  });
}

/** The room of one edge of clips. A clip keeps the length of at least `step`. The other clips of the change stop it too: their other edge does not move.
 * A clip that `shifts` moves the clips after it: no neighbour and no end of the sequence stops it. It keeps its start with both edges. */
export function trimRoom<T extends Stretch>(edge: "start" | "end", clips: readonly T[], rowOf: (clip: T) => readonly T[], duration: number, step: number, shifts: (clip: T) => boolean = () => false): Room<T> {
  return common(clips, (clip) => {
    if (edge === "start" && shifts(clip)) {
      const { latest, filled } = clip, material = Math.max(0, clip.roomBefore ?? Infinity), free = (latest ?? Infinity) - clip.end;
      return { min: -Math.min(material, free), max: Math.min(clip.end - clip.start - step, filled ? filled.start - clip.start : Infinity), spentBefore: material < free };
    }
    const { from, to, before, after } = bounds(clip, shifts(clip) ? [] : rowOf(clip), shifts(clip) ? Infinity : duration), { filled } = clip;
    const shorter = Math.min(clip.end - clip.start - step, !filled ? Infinity : edge === "start" ? filled.start - clip.start : clip.end - filled.end);
    if (edge === "start") {
      const free = from - clip.start, material = -Math.max(0, clip.roomBefore ?? Infinity);
      return material > free ? { min: material, max: shorter, spentBefore: true } : { min: free, max: shorter, before };
    }
    const free = to - clip.end, material = Math.max(0, clip.roomAfter ?? Infinity);
    return material < free ? { min: -shorter, max: material, spentAfter: true } : { min: -shorter, max: free, after };
  });
}

/**
 * The distance nearest to `by` where clips have a place among the clips of other tracks, at most `reach` away. `rowOf` gives the clips of the track where
 * a clip goes. Undefined without a place.
 */
export function placeOn<T extends Stretch>(moving: readonly T[], rowOf: (clip: T) => readonly T[], by: number, duration: number, reach: number): number | undefined {
  const all = new Set(moving), taken: [number, number][] = [];
  let min = -Infinity, max = Infinity;
  for (const clip of moving) {
    const { from, to } = bounds(clip, [], duration);
    min = Math.max(min, from - clip.start);
    max = Math.min(max, to - clip.end);
    for (const other of rowOf(clip)) if (!all.has(other)) taken.push([other.start - clip.end, other.end - clip.start]);
  }
  [min, max] = [Math.min(0, min), Math.max(0, max)];
  const at = Math.min(max, Math.max(min, by));
  // Distances that are taken by several clips count as one: there is no place between them.
  let from = -Infinity, to = -Infinity;
  for (const [a, b] of taken.sort((x, y) => x[0] - y[0])) {
    if (a < to - NOISE) { to = Math.max(to, b); continue; }
    if (to > at + NOISE) break;
    [from, to] = [a, b];
  }
  const free = at <= from + NOISE || at >= to - NOISE;
  const places = (free ? [at] : [from, to]).filter((n) => n >= min - NOISE && n <= max + NOISE && Math.abs(n - at) <= reach);
  return places.length ? tidy(places.reduce((best, n) => (Math.abs(n - at) < Math.abs(best - at) ? n : best))) : undefined;
}

/** A time where the edges of clips snap: a mark, an edge of another clip, the position. */
export interface Target {
  time: number;
  label?: string;
}

/** The distance that puts an edge on a target. */
export interface Hit {
  by: number;
  /** The time of the edge there: the step nearest to the target. */
  time: number;
  label?: string;
}

function* hits(targets: readonly Target[], edges: readonly number[], step: number): Generator<Hit> {
  for (const { time, label } of targets) {
    const at = roundToStep(time, step);
    for (const edge of edges) yield { by: tidy(at - edge), time: at, label };
  }
}

/** The target nearest to one of the edges after a move by `by`, inside the `reach` and the room of the clips. */
export function snapTo(targets: readonly Target[], edges: readonly number[], by: number, reach: number, room: { min: number; max: number }, step: number): Hit | undefined {
  let best: Hit | undefined, least = reach + NOISE;
  for (const hit of hits(targets, edges, step)) {
    const gap = Math.abs(hit.by - by);
    if (gap < least && hit.by >= room.min && hit.by <= room.max) [best, least] = [hit, gap];
  }
  return best;
}

/** The next target after a move by `by`, back (`-1`) or forward (`1`). */
export function nextTarget(targets: readonly Target[], edges: readonly number[], by: number, way: -1 | 1, step: number): Hit | undefined {
  let best: Hit | undefined;
  for (const hit of hits(targets, edges, step)) {
    if ((hit.by - by) * way > NOISE && (!best || (best.by - hit.by) * way > 0)) best = hit;
  }
  return best;
}
