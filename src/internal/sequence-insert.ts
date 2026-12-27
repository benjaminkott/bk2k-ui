/*
 * Things from outside that the user puts into a `bk-sequence`: a drag of the browser (a tile, files) or a pick-up by the keyboard. It finds the
 * place and tells the sequence what to show.
 */
import type { BkSequenceTrack } from "../components/bk-sequence-track.js";
import { arrowStep } from "./event-move.js";
import { nextTarget, placeOn, snapTo, tidy, type Stretch, type Target } from "./sequence-edit.js";
import { roundToStep } from "./sequence-time.js";

/** One thing that the user brings into a sequence. */
export interface SequenceNewItem {
  /** What it is. It goes to a track that has this kind in `accept`. */
  kind: string;
  /** Its length, in the unit of the sequence. Without it, the place shows five seconds. */
  length?: number;
  /** Its name. */
  label?: string;
  /** The time from its start that snaps, for example the loudest moment of a sound. Without it, its two ends snap. Of several items, the first one counts. */
  anchor?: number;
}

/** Where a new item goes. */
export interface SequencePlace {
  item: SequenceNewItem;
  start: number;
  /** Undefined for an item without a `length`. */
  end: number | undefined;
  /** Undefined for an item that needs a new track. */
  track: BkSequenceTrack | undefined;
}

/** Where a new track belongs: before a track, or after the last one (`null`). */
export interface SequenceNewTrack {
  before: BkSequenceTrack | null;
}

/** The place of all items. `stop` is the index of a track; a half (`1.5`) is the gap after it. */
export interface Arranged {
  places: SequencePlace[];
  start: number;
  end: number;
  /** The gap for the new track. */
  gap: number | undefined;
  /** The target where an end snaps. */
  target?: number;
}

/** What the sequence gives and does. */
export interface InsertHost {
  tracks(): BkSequenceTrack[];
  newTracks(): boolean;
  /** The smallest step and one second, in units. */
  step(): number;
  second(): number;
  /** The distance where an end snaps, in units. 0 without snapping. */
  reach(): number;
  targets(): Target[];
  rtl(): boolean;
  show(place: Arranged | undefined, items: readonly SequenceNewItem[], held: boolean): void;
}

/** Seconds of an item without a length. */
const UNKNOWN = 5;
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;

export class SequenceInsert {
  items: readonly SequenceNewItem[] = [];
  by: "drag" | "keys" | undefined;
  /** The place now. Undefined when no track takes the items. */
  place: Arranged | undefined;
  /** The time that the user points at. */
  time = 0;
  private stop = 0;

  constructor(private host: InsertHost) {}

  start(items: readonly SequenceNewItem[], by: "drag" | "keys") {
    this.items = items;
    this.by = by;
    this.place = undefined;
  }

  end() {
    this.items = [];
    this.by = this.place = undefined;
    this.host.show(undefined, [], false);
  }

  /** The user points at a time and at a track or a gap. */
  point(stop: number, time: number, free = false) {
    this.stop = stop;
    this.time = Math.max(0, roundToStep(time, this.host.step()));
    this.place = this.arrange(this.items, stop, time, !free);
    this.paint();
  }

  /** The app changed the tracks or the clips. */
  refresh() {
    if (!this.by) return;
    const last = this.host.tracks().length - 0.5;
    this.stop = Math.min(this.stop, last);
    this.place = this.arrange(this.items, this.stop, this.place?.start ?? this.time);
    this.paint();
  }

  private paint() { this.host.show(this.place, this.items, this.by === "keys"); }

  private lengthOf(item: SequenceNewItem) { return item.length && item.length > 0 ? item.length : UNKNOWN * this.host.second(); }

  private takes(track: BkSequenceTrack, kind: string) {
    return !track.locked && !track.ripple && !!kind && track.accept.split(/\s+/).includes(kind);
  }

  /** The track for a kind: the one at the stop, else the nearest one that takes it. */
  private trackFor(kind: string, stop: number) {
    const able = this.host.tracks().map((track, i) => ({ track, away: Math.abs(i - stop) })).filter(({ track }) => this.takes(track, kind));
    return able.length ? able.reduce((best, t) => (t.away < best.away ? t : best)).track : undefined;
  }

  /** Finds the place of the items at a stop, nearest to a time. Undefined when no track takes one of them. */
  arrange(items: readonly SequenceNewItem[], stop: number, time: number, snap = false): Arranged | undefined {
    if (!items.length) return undefined;
    const opens = this.host.newTracks(), between = opens && stop % 1 !== 0;
    const goal = items.map((item) => (between && item.kind === items[0].kind ? undefined : this.trackFor(item.kind, stop)));
    if (!opens && goal.includes(undefined)) return undefined;
    // On one track, the items follow each other. The new track of each kind is one of its own.
    const rows = new Map<unknown, { track: BkSequenceTrack | undefined; items: SequenceNewItem[]; block: Stretch }>();
    for (const [i, item] of items.entries()) {
      const key = goal[i] ?? item.kind, row = rows.get(key) ?? { track: goal[i], items: [], block: { start: 0, end: 0 } };
      row.items.push(item);
      row.block.end = tidy(row.block.end + this.lengthOf(item));
      rows.set(key, row);
    }
    const all = [...rows.values()], blocks = all.map((r) => r.block), clipsOf = new Map(all.map(({ block, track }) => [block, !track || track.overlapping ? [] : track.clips]));
    const at = (by: number) => placeOn<Stretch>(blocks, (block) => clipsOf.get(block)!, by, Infinity, Infinity)!;
    const step = this.host.step(), reach = snap ? this.host.reach() : 0;
    const hit = reach ? snapTo(this.host.targets(), this.edges(0, all[0].block.end), time, reach, { min: 0, max: Infinity }, step) : undefined;
    const snaps = !!hit && same(at(hit.by), hit.by), start = snaps ? hit.by : at(Math.max(0, roundToStep(time, step)));
    const places = all.flatMap(({ track, items: row }) => {
      let next = start;
      return row.map((item): SequencePlace => {
        const from = next;
        next = tidy(next + this.lengthOf(item));
        return { item, start: from, end: item.length && item.length > 0 ? next : undefined, track };
      });
    });
    return {
      places: items.map((item) => places.find((p) => p.item === item)!), start, end: tidy(start + Math.max(...blocks.map((b) => b.end))),
      gap: goal.includes(undefined) ? (between ? stop : stop + 0.5) : undefined, target: snaps ? hit.time : undefined,
    };
  }

  /** The next place in a direction. A place that is taken has the next free one behind it. */
  private next(way: number, distance: number): number | undefined {
    const now = this.place!, from = now.start, arrange = (time: number) => this.arrange(this.items, this.stop, time);
    const near = arrange(from + way * distance)?.start;
    if (near !== undefined && (near - from) * way > 1e-9) return near;
    const rows = [...new Set(now.places.map((p) => p.track))].filter((t) => !!t), length = (track: BkSequenceTrack) => now.places.filter((p) => p.track === track).reduce((sum, p) => sum + this.lengthOf(p.item), 0);
    const times = rows.flatMap((track) => track.clips.map((c) => tidy(way > 0 ? c.end : c.start - length(track)))).filter((time) => time >= 0 && (time - from) * way > 1e-9).sort((a, b) => (a - b) * way);
    return times.find((time) => same(arrange(time)?.start ?? NaN, time));
  }

  /**
   * A key while the items are picked up. `moved`: the place is new, `row`: on another track, `stuck`: no further place there, `insert` and `cancel`
   * end the pick-up. Undefined for a key without a meaning here.
   */
  key(e: KeyboardEvent): "moved" | "row" | "stuck" | "insert" | "cancel" | undefined {
    if (e.key === "Escape" || e.key === "Tab") return "cancel";
    if (e.key === "Enter") return e.repeat ? "stuck" : "insert";
    const arrow = arrowStep(e, this.host.rtl()), mod = e.ctrlKey || e.metaKey;
    if (arrow?.y) return this.row(arrow.y) ? "row" : "stuck";
    const by = arrow ? arrow.x * this.host.step() : e.key === "PageUp" ? this.host.second() : e.key === "PageDown" ? -this.host.second() : 0;
    if (!by || !this.place) return undefined;
    const way = by < 0 ? -1 : 1, { start, end } = this.place;
    let time: number | undefined;
    if (mod) {
      // The next target that is free.
      for (let at = 0, i = 0; i < 1000; i++) {
        const hit = nextTarget(this.host.targets(), this.edges(start, end), at, way, this.host.step());
        if (!hit) break;
        at = hit.by;
        if (start + at >= 0 && same(this.arrange(this.items, this.stop, start + at)?.start ?? NaN, start + at)) { time = start + at; break; }
      }
    } else time = this.next(way, Math.abs(by));
    if (time === undefined) return "stuck";
    this.point(this.stop, time, true);
    return "moved";
  }

  /** Goes to the next track that takes the items, or to the next gap. */
  private row(way: number) {
    const count = this.host.tracks().length, opens = this.host.newTracks();
    for (let stop = this.stop + way * (opens ? 0.5 : 1); stop >= (opens ? -0.5 : 0) && stop <= count - (opens ? 0.5 : 1); stop += way * (opens ? 0.5 : 1)) {
      const track = this.host.tracks()[stop];
      if (track && !this.takes(track, this.items[0].kind)) continue;
      this.point(stop, this.time, true);
      return true;
    }
    return false;
  }

  /** The times that snap, for a block that starts at `start`. The first item is at the start of its block. */
  private edges(start: number, end: number) {
    const { anchor } = this.items[0] ?? {};
    return anchor !== undefined && Number.isFinite(anchor) ? [tidy(start + roundToStep(anchor, this.host.step()))] : [start, end];
  }

  /** The first stop for the items: a track that takes the first one, else a gap below all. */
  firstStop() {
    const track = this.trackFor(this.items[0]?.kind ?? "", 0), tracks = this.host.tracks();
    return track ? tracks.indexOf(track) : tracks.length - 0.5;
  }
}
