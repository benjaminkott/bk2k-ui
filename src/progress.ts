/**
 * The progress of a job with parts: a film of scenes, an upload of files, an import of tables. The app reports what the
 * server says; the tracker computes the whole. Each display (a bar over the page, a tile, a toast) shows the same numbers.
 *
 * ```ts
 * import { trackProgress } from "@bk2k/ui/progress.js";
 *
 * const film = trackProgress(scenes.map((s) => ({ id: s.id, size: s.pictures })));
 * film.follow(document.querySelector("#film"));            // the whole film
 * for (const s of scenes) film.follow(tile(s), s.id);      // one scene
 * // On each answer of the server:
 * film.report({ "scene-3": 80, "scene-4": 12 });
 * ```
 */

export interface ProgressPart {
  id: string;
  /** The work in the part, in one unit for all parts (pictures, bytes, rows). A large part then moves the whole more than a small one. */
  size: number;
}

/** `waiting` has no report yet, `running` works, `done` is complete, `failed` and `stopped` ended before. */
export type ProgressState = "waiting" | "running" | "done" | "failed" | "stopped";

export interface PartProgress {
  readonly id: string;
  readonly size: number;
  readonly value: number;
  readonly state: ProgressState;
}

/** What `follow()` writes to: a `<bk-progress>`, or an object with the same properties. */
export interface ProgressTarget {
  value: number | undefined;
  max: number;
  running: boolean;
}

/** The time that the speed looks back, ms. A long look hides a pause, a short one jumps with each report. */
const WINDOW = 60_000;

export class ProgressTracker {
  private list = new Map<string, { id: string; size: number; value: number; state: ProgressState }>();
  private listeners = new Set<() => void>();
  /** The whole at the last reports: the speed comes from here. */
  private marks: { t: number; v: number }[] = [];

  constructor(parts: readonly ProgressPart[] = []) {
    this.add(parts);
  }

  /** The parts in their order. */
  get parts(): readonly PartProgress[] { return [...this.list.values()].map((p) => ({ ...p })); }
  /** The work that is done in all parts. */
  get value() { return this.sum((p) => p.value); }
  /** The work of all parts. */
  get max() { return this.sum((p) => p.size); }
  /** How many parts are complete. */
  get done() { return this.sum((p) => (p.state === "done" ? 1 : 0)); }

  /**
   * The state of the whole: `running` while one part runs or waits after another one started, `failed` when all parts ended and one
   * failed, else `stopped` or `done`.
   */
  get state(): ProgressState {
    const states = [...this.list.values()].map((p) => p.state), has = (s: ProgressState) => states.includes(s);
    if (has("running")) return "running";
    if (has("waiting")) return states.every((s) => s === "waiting") ? "waiting" : "running";
    return has("failed") ? "failed" : has("stopped") ? "stopped" : states.length ? "done" : "waiting";
  }

  /** The seconds left at the speed of the last minute. Undefined while nothing runs, or while there is too little to go on. */
  get secondsLeft(): number | undefined {
    const first = this.marks[0], last = this.marks.at(-1);
    if (this.state !== "running" || !first || !last || last.v <= first.v || last.t - first.t < 1000) return undefined;
    // What failed or stopped does not come any more.
    const left = this.sum((p) => (p.state === "waiting" || p.state === "running" ? p.size - p.value : 0));
    return (left * (last.t - first.t)) / (last.v - first.v) / 1000;
  }

  /** The progress of one part. */
  part(id: string): PartProgress | undefined {
    const p = this.list.get(id);
    return p && { ...p };
  }

  /** Adds parts, or gives known parts another size (the server counts again). */
  add(parts: readonly ProgressPart[]) {
    for (const { id, size } of parts) {
      const known = this.list.get(id), all = Math.max(0, size);
      if (known) { known.size = all; known.value = known.state === "done" ? all : Math.min(known.value, all); }
      else this.list.set(id, { id, size: all, value: 0, state: "waiting" });
    }
    this.changed(false);
  }

  /**
   * Takes the work that is done in each part, in the unit of `size`. A report that is older than the last one does not move a part
   * back: answers can come in another order than the questions. A part that reaches its size is done.
   */
  report(values: Record<string, number>) {
    let moved = false;
    for (const [id, value] of Object.entries(values)) {
      const p = this.list.get(id);
      if (!p || p.state === "done" || !Number.isFinite(value)) continue;
      const next = Math.min(p.size, Math.max(p.value, value)), state = p.size > 0 && next >= p.size ? "done" : "running";
      if (next === p.value && state === p.state) continue;
      p.value = next;
      p.state = state;
      moved = true;
    }
    if (moved) this.changed();
  }

  /** Ends a part, or starts it before its first number: a server prepares a job that has no value yet. */
  setState(id: string, state: ProgressState) {
    const p = this.list.get(id);
    if (!p || p.state === state) return;
    p.state = state;
    if (state === "done") p.value = p.size;
    this.changed();
  }

  /** Starts parts again from 0 (a new try), or all parts without ids. The speed counts again too. */
  restart(...ids: string[]) {
    for (const p of this.list.values()) if (!ids.length || ids.includes(p.id)) { p.value = 0; p.state = "waiting"; }
    this.marks = [];
    this.changed(false);
  }

  /** Runs `listener` after each change. Returns the function that ends it. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  /**
   * Sets `value`, `max` and `running` of a `<bk-progress>` now and after each change: for the whole, or for the part `id`. A part that
   * started without a number has no value, so its bar shows that the length is not known yet. Returns the function that ends it.
   */
  follow(target: ProgressTarget, id?: string): () => void {
    const show = () => {
      const part = id === undefined ? { size: this.max, value: this.value, state: this.state } : this.list.get(id);
      if (!part) return;
      target.max = part.size || 1;
      target.running = part.state === "running";
      target.value = id !== undefined && target.running && !part.value ? undefined : part.value;
    };
    show();
    return this.subscribe(show);
  }

  private sum(of: (p: PartProgress) => number) {
    let n = 0;
    for (const p of this.list.values()) n += of(p);
    return n;
  }

  private changed(mark = true) {
    if (mark) {
      const t = performance.now(), v = this.value;
      this.marks.push({ t, v });
      while (this.marks.length > 2 && t - this.marks[1].t >= WINDOW) this.marks.shift();
    }
    for (const listener of [...this.listeners]) listener();
  }
}

/** A tracker for a job with these parts. More parts can come later with `add()`. */
export const trackProgress = (parts: readonly ProgressPart[] = []) => new ProgressTracker(parts);
