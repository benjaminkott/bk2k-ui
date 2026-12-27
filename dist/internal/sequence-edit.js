import { roundToStep } from "./sequence-time.js";
const tidy = (time) => Number(time.toPrecision(12)) || 0;
const NOISE = 1e-9;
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
    const { before, after } = neighbours(clip, rowOf(clip).filter((other) => !all.has(other)));
    return { min: Math.max(0, before?.end ?? 0) - clip.start, max: Math.min(duration, after?.start ?? duration) - clip.end, before, after };
  });
}
function trimRoom(edge, clips, rowOf, duration, step) {
  return common(clips, (clip) => {
    const { before, after } = neighbours(clip, rowOf(clip)), shorter = clip.end - clip.start - step;
    if (edge === "start") {
      const free2 = Math.max(0, before?.end ?? 0) - clip.start, material2 = -Math.max(0, clip.roomBefore ?? Infinity);
      return material2 > free2 ? { min: material2, max: shorter, spentBefore: true } : { min: free2, max: shorter, before };
    }
    const free = Math.min(duration, after?.start ?? duration) - clip.end, material = Math.max(0, clip.roomAfter ?? Infinity);
    return material < free ? { min: -shorter, max: material, spentAfter: true } : { min: -shorter, max: free, after };
  });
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
  snapTo,
  tidy,
  trimRoom
};
//# sourceMappingURL=sequence-edit.js.map
