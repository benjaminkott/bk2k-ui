import { roundToStep } from "./sequence-time.js";
const tidy = (time) => Number(time.toPrecision(12)) || 0;
const NOISE = 1e-9;
function bounds(clip, others, duration) {
  const { before, after } = neighbours(clip, others), first = Math.max(0, clip.earliest ?? 0, clip.outer?.start ?? 0), last = Math.min(duration, clip.latest ?? duration, clip.outer?.end ?? duration);
  const from = Math.max(first, before?.end ?? 0), to = Math.min(last, after?.start ?? duration);
  return { from, to, before: before && before.end >= first ? before : void 0, after: after && after.start <= last ? after : void 0 };
}
function neighbours(clip, others) {
  let before, after;
  for (const other of others) {
    if (other === clip)
      continue;
    if (other.end <= clip.start + NOISE && !(before && before.end >= other.end))
      before = other;
    else if (other.start >= clip.end - NOISE && !(after && after.start <= other.start))
      after = other;
  }
  return { before, after };
}
function common(clips, roomOf) {
  const room = { min: -Infinity, max: Infinity };
  for (const clip of clips) {
    const { min, max, before, after, spentBefore, spentAfter } = roomOf(clip);
    if (min > room.min)
      Object.assign(room, { min, before, spentBefore });
    if (max < room.max)
      Object.assign(room, { max, after, spentAfter });
  }
  return { ...room, min: Math.min(0, tidy(room.min)), max: Math.max(0, tidy(room.max)) };
}
function moveRoom(moving, rowOf, duration) {
  const all = new Set(moving);
  return common(moving, (clip) => {
    const { from, to, before, after } = bounds(clip, rowOf(clip).filter((other) => !all.has(other)), duration);
    return { min: from - clip.start, max: to - clip.end, before, after };
  });
}
function trimRoom(edge, clips, rowOf, duration, step, shifts = () => false) {
  return common(clips, (clip) => {
    if (edge === "start" && shifts(clip)) {
      const { latest, filled: filled2 } = clip, material2 = Math.max(0, clip.roomBefore ?? Infinity), free2 = (latest ?? Infinity) - clip.end;
      return { min: -Math.min(material2, free2), max: Math.min(clip.end - clip.start - step, filled2 ? filled2.start - clip.start : Infinity), spentBefore: material2 < free2 };
    }
    const { from, to, before, after } = bounds(clip, shifts(clip) ? [] : rowOf(clip), shifts(clip) ? Infinity : duration), { filled } = clip;
    const shorter = Math.min(clip.end - clip.start - step, !filled ? Infinity : edge === "start" ? filled.start - clip.start : clip.end - filled.end);
    if (edge === "start") {
      const free2 = from - clip.start, material2 = -Math.max(0, clip.roomBefore ?? Infinity);
      return material2 > free2 ? { min: material2, max: shorter, spentBefore: true } : { min: free2, max: shorter, before };
    }
    const free = to - clip.end, material = Math.max(0, clip.roomAfter ?? Infinity);
    return material < free ? { min: -shorter, max: material, spentAfter: true } : { min: -shorter, max: free, after };
  });
}
function placeOn(moving, rowOf, by, duration, reach) {
  const all = new Set(moving), taken = [];
  let min = -Infinity, max = Infinity;
  for (const clip of moving) {
    const { from: from2, to: to2 } = bounds(clip, [], duration);
    min = Math.max(min, from2 - clip.start);
    max = Math.min(max, to2 - clip.end);
    for (const other of rowOf(clip))
      if (!all.has(other))
        taken.push([other.start - clip.end, other.end - clip.start]);
  }
  [min, max] = [Math.min(0, min), Math.max(0, max)];
  const at = Math.min(max, Math.max(min, by));
  let from = -Infinity, to = -Infinity;
  for (const [a, b] of taken.sort((x, y) => x[0] - y[0])) {
    if (a < to - NOISE) {
      to = Math.max(to, b);
      continue;
    }
    if (to > at + NOISE)
      break;
    [from, to] = [a, b];
  }
  const free = at <= from + NOISE || at >= to - NOISE;
  const places = (free ? [at] : [from, to]).filter((n) => n >= min - NOISE && n <= max + NOISE && Math.abs(n - at) <= reach);
  return places.length ? tidy(places.reduce((best, n) => Math.abs(n - at) < Math.abs(best - at) ? n : best)) : void 0;
}
function* hits(targets, edges, step) {
  for (const { time, label } of targets) {
    const at = roundToStep(time, step);
    for (const edge of edges)
      yield { by: tidy(at - edge), time: at, label };
  }
}
function snapTo(targets, edges, by, reach, room, step) {
  let best, least = reach + NOISE;
  for (const hit of hits(targets, edges, step)) {
    const gap = Math.abs(hit.by - by);
    if (gap < least && hit.by >= room.min && hit.by <= room.max)
      [best, least] = [hit, gap];
  }
  return best;
}
function nextTarget(targets, edges, by, way, step) {
  let best;
  for (const hit of hits(targets, edges, step)) {
    if ((hit.by - by) * way > NOISE && (!best || (best.by - hit.by) * way > 0))
      best = hit;
  }
  return best;
}
export {
  moveRoom,
  nextTarget,
  placeOn,
  snapTo,
  tidy,
  trimRoom
};
//# sourceMappingURL=sequence-edit.js.map
