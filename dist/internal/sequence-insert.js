import { arrowStep } from "./event-move.js";
import { nextTarget, placeOn, snapTo, tidy } from "./sequence-edit.js";
import { roundToStep } from "./sequence-time.js";
const UNKNOWN = 5;
const same = (a, b) => Math.abs(a - b) < 1e-9;
class SequenceInsert {
  host;
  items = [];
  by;
  /** The place now. Undefined when no track takes the items. */
  place;
  /** The time that the user points at. */
  time = 0;
  stop = 0;
  constructor(host) {
    this.host = host;
  }
  start(items, by) {
    this.items = items;
    this.by = by;
    this.place = void 0;
  }
  end() {
    this.items = [];
    this.by = this.place = void 0;
    this.host.show(void 0, [], false);
  }
  /** The user points at a time and at a track or a gap. `over`: also at a clip that the item can replace. */
  point(stop, time, free = false, over = false) {
    this.stop = stop;
    this.time = Math.max(0, roundToStep(time, this.host.step()));
    this.place = (over ? this.under(stop, time) : void 0) ?? this.arrange(this.items, stop, time, !free);
    this.paint();
  }
  /** Whether the item can replace a clip. Several items replace nothing. */
  fits(clip, track) {
    const kind = this.items.length === 1 ? this.items[0].kind : "";
    return !!kind && clip.replaceable && !track.locked && this.host.single(clip) && (clip.kind ? clip.kind === kind : track.accept.split(/\s+/).includes(kind));
  }
  /** The clips of a track that the item can replace. */
  fitting(track) {
    return track ? track.clips.filter((clip) => this.fits(clip, track)) : [];
  }
  /** A track has a clip that the item can replace. */
  get replaces() {
    return this.host.tracks().some((track) => this.fitting(track).length > 0);
  }
  /** The place of a clip that the item replaces. */
  instead(clip, track) {
    const { start, end } = clip;
    return { places: [{ item: this.items[0], start, end, track }], start, end, gap: void 0, clip };
  }
  /** The clip under the pointer, if the item can replace it. Of clips that lie over each other, the shortest one. */
  under(stop, time) {
    const track = this.host.tracks()[stop], border = this.host.border();
    const hit = this.fitting(track).filter(({ start, end }) => {
      const near = Math.min(border, (end - start) / 4);
      return time >= start + near && time <= end - near;
    });
    return hit.length ? this.instead(hit.reduce((best, c) => c.end - c.start < best.end - best.start ? c : best), track) : void 0;
  }
  /** Goes to the next clip that the item can replace. */
  toClip(way) {
    const track = this.host.tracks()[this.stop], all = this.fitting(track), { clip, start } = this.place;
    const now = clip ? all.indexOf(clip) : -1;
    const next = now >= 0 ? all[now + way] : way > 0 ? all.find((c) => c.start >= start) : all.findLast((c) => c.start < start);
    if (!next)
      return false;
    this.time = next.start;
    this.place = this.instead(next, track);
    this.paint();
    return true;
  }
  /** The app changed the tracks or the clips. */
  refresh() {
    if (!this.by)
      return;
    const last = this.host.tracks().length - 0.5;
    this.stop = Math.min(this.stop, last);
    const clip = this.place?.clip, track = this.host.tracks().find((t) => !!clip && t.clips.includes(clip));
    this.place = clip && track && this.fits(clip, track) ? this.instead(clip, track) : this.arrange(this.items, this.stop, this.place?.start ?? this.time);
    this.paint();
  }
  paint() {
    this.host.show(this.place, this.items, this.by === "keys");
  }
  lengthOf(item) {
    return item.length && item.length > 0 ? item.length : UNKNOWN * this.host.second();
  }
  takes(track, kind) {
    return !track.locked && !track.ripple && !!kind && track.accept.split(/\s+/).includes(kind);
  }
  /** The track for a kind: the one at the stop, else the nearest one that takes it. */
  trackFor(kind, stop) {
    const able = this.host.tracks().map((track, i) => ({ track, away: Math.abs(i - stop) })).filter(({ track }) => this.takes(track, kind));
    return able.length ? able.reduce((best, t) => t.away < best.away ? t : best).track : void 0;
  }
  /** Finds the place of the items at a stop, nearest to a time. Undefined when no track takes one of them. */
  arrange(items, stop, time, snap = false) {
    if (!items.length)
      return void 0;
    const opens = this.host.newTracks(), between = opens && stop % 1 !== 0;
    const goal = items.map((item) => between && item.kind === items[0].kind ? void 0 : this.trackFor(item.kind, stop));
    if (!opens && goal.includes(void 0))
      return void 0;
    const rows = /* @__PURE__ */ new Map();
    for (const [i, item] of items.entries()) {
      const key = goal[i] ?? item.kind, row = rows.get(key) ?? { track: goal[i], items: [], block: { start: 0, end: 0 } };
      row.items.push(item);
      row.block.end = tidy(row.block.end + this.lengthOf(item));
      rows.set(key, row);
    }
    const all = [...rows.values()], blocks = all.map((r) => r.block), clipsOf = new Map(all.map(({ block, track }) => [block, !track || track.overlapping ? [] : track.clips]));
    const at = (by) => placeOn(blocks, (block) => clipsOf.get(block), by, Infinity, Infinity);
    const step = this.host.step(), reach = snap ? this.host.reach() : 0;
    const hit = reach ? snapTo(this.host.targets(), this.edges(0, all[0].block.end), time, reach, { min: 0, max: Infinity }, step) : void 0;
    const snaps = !!hit && same(at(hit.by), hit.by), start = snaps ? hit.by : at(Math.max(0, roundToStep(time, step)));
    const places = all.flatMap(({ track, items: row }) => {
      let next = start;
      return row.map((item) => {
        const from = next;
        next = tidy(next + this.lengthOf(item));
        return { item, start: from, end: item.length && item.length > 0 ? next : void 0, track };
      });
    });
    return {
      places: items.map((item) => places.find((p) => p.item === item)),
      start,
      end: tidy(start + Math.max(...blocks.map((b) => b.end))),
      gap: goal.includes(void 0) ? between ? stop : stop + 0.5 : void 0,
      target: snaps ? hit.time : void 0
    };
  }
  /** The next place in a direction. A place that is taken has the next free one behind it. */
  next(way, distance) {
    const now = this.place, from = now.start, arrange = (time) => this.arrange(this.items, this.stop, time);
    const near = arrange(from + way * distance)?.start;
    if (near !== void 0 && (near - from) * way > 1e-9)
      return near;
    const rows = [...new Set(now.places.map((p) => p.track))].filter((t) => !!t), length = (track) => now.places.filter((p) => p.track === track).reduce((sum, p) => sum + this.lengthOf(p.item), 0);
    const times = rows.flatMap((track) => track.clips.map((c) => tidy(way > 0 ? c.end : c.start - length(track)))).filter((time) => time >= 0 && (time - from) * way > 1e-9).sort((a, b) => (a - b) * way);
    return times.find((time) => same(arrange(time)?.start ?? NaN, time));
  }
  /**
   * A key while the items are picked up. `moved`: the place is new, `row`: on another track, `stuck`: no further place there, `clip`: at a clip that the
   * item replaces, `none`: no such clip there, `insert` and `cancel` end the pick-up. Undefined for a key without a meaning here.
   */
  key(e) {
    if (e.key === "Escape" || e.key === "Tab")
      return "cancel";
    if (e.key === "Enter")
      return e.repeat ? "stuck" : "insert";
    const arrow = arrowStep(e, this.host.rtl()), mod = e.ctrlKey || e.metaKey;
    if (arrow?.y)
      return this.row(arrow.y) ? "row" : "stuck";
    if (arrow?.x && e.shiftKey && !mod && this.place)
      return this.toClip(arrow.x) ? "clip" : "none";
    const by = arrow ? arrow.x * this.host.step() : e.key === "PageUp" ? this.host.second() : e.key === "PageDown" ? -this.host.second() : 0;
    if (!by || !this.place)
      return void 0;
    const way = by < 0 ? -1 : 1, { start, clip } = this.place, end = clip ? tidy(start + this.lengthOf(this.items[0])) : this.place.end;
    let time;
    if (mod) {
      for (let at = 0, i = 0; i < 1e3; i++) {
        const hit = nextTarget(this.host.targets(), this.edges(start, end), at, way, this.host.step());
        if (!hit)
          break;
        at = hit.by;
        if (start + at >= 0 && same(this.arrange(this.items, this.stop, start + at)?.start ?? NaN, start + at)) {
          time = start + at;
          break;
        }
      }
    } else
      time = this.next(way, Math.abs(by));
    if (time === void 0)
      return "stuck";
    this.point(this.stop, time, true);
    return "moved";
  }
  /** Goes to the next track that takes the items, or to the next gap. */
  row(way) {
    const count = this.host.tracks().length, opens = this.host.newTracks();
    for (let stop = this.stop + way * (opens ? 0.5 : 1); stop >= (opens ? -0.5 : 0) && stop <= count - (opens ? 0.5 : 1); stop += way * (opens ? 0.5 : 1)) {
      const track = this.host.tracks()[stop];
      if (track && !this.takes(track, this.items[0].kind))
        continue;
      this.point(stop, this.time, true);
      return true;
    }
    return false;
  }
  /** The times that snap, for a block that starts at `start`. The first item is at the start of its block. */
  edges(start, end) {
    const { anchor } = this.items[0] ?? {};
    return anchor !== void 0 && Number.isFinite(anchor) ? [tidy(start + roundToStep(anchor, this.host.step()))] : [start, end];
  }
  /** The first stop for the items: a track that takes the first one, else a gap below all. */
  firstStop() {
    const track = this.trackFor(this.items[0]?.kind ?? "", 0), tracks = this.host.tracks();
    return track ? tracks.indexOf(track) : tracks.length - 0.5;
  }
}
export {
  SequenceInsert
};
//# sourceMappingURL=sequence-insert.js.map
