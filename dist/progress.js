const WINDOW = 6e4;
class ProgressTracker {
  list = /* @__PURE__ */ new Map();
  listeners = /* @__PURE__ */ new Set();
  /** The whole at the last reports: the speed comes from here. */
  marks = [];
  constructor(parts = []) {
    this.add(parts);
  }
  /** The parts in their order. */
  get parts() {
    return [...this.list.values()].map((p) => ({ ...p }));
  }
  /** The work that is done in all parts. */
  get value() {
    return this.sum((p) => p.value);
  }
  /** The work of all parts. */
  get max() {
    return this.sum((p) => p.size);
  }
  /** How many parts are complete. */
  get done() {
    return this.sum((p) => p.state === "done" ? 1 : 0);
  }
  /**
   * The state of the whole: `running` while one part runs or waits after another one started, `failed` when all parts ended and one
   * failed, else `stopped` or `done`.
   */
  get state() {
    const states = [...this.list.values()].map((p) => p.state), has = (s) => states.includes(s);
    if (has("running"))
      return "running";
    if (has("waiting"))
      return states.every((s) => s === "waiting") ? "waiting" : "running";
    return has("failed") ? "failed" : has("stopped") ? "stopped" : states.length ? "done" : "waiting";
  }
  /** The seconds left at the speed of the last minute. Undefined while nothing runs, or while there is too little to go on. */
  get secondsLeft() {
    const first = this.marks[0], last = this.marks.at(-1);
    if (this.state !== "running" || !first || !last || last.v <= first.v || last.t - first.t < 1e3)
      return void 0;
    const left = this.sum((p) => p.state === "waiting" || p.state === "running" ? p.size - p.value : 0);
    return left * (last.t - first.t) / (last.v - first.v) / 1e3;
  }
  /** The progress of one part. */
  part(id) {
    const p = this.list.get(id);
    return p && { ...p };
  }
  /** Adds parts, or gives known parts another size (the server counts again). */
  add(parts) {
    for (const { id, size } of parts) {
      const known = this.list.get(id), all = Math.max(0, size);
      if (known) {
        known.size = all;
        known.value = known.state === "done" ? all : Math.min(known.value, all);
      } else
        this.list.set(id, { id, size: all, value: 0, state: "waiting" });
    }
    this.changed(false);
  }
  /**
   * Takes the work that is done in each part, in the unit of `size`. A report that is older than the last one does not move a part
   * back: answers can come in another order than the questions. A part that reaches its size is done.
   */
  report(values) {
    let moved = false;
    for (const [id, value] of Object.entries(values)) {
      const p = this.list.get(id);
      if (!p || p.state === "done" || !Number.isFinite(value))
        continue;
      const next = Math.min(p.size, Math.max(p.value, value)), state = p.size > 0 && next >= p.size ? "done" : "running";
      if (next === p.value && state === p.state)
        continue;
      p.value = next;
      p.state = state;
      moved = true;
    }
    if (moved)
      this.changed();
  }
  /** Ends a part, or starts it before its first number: a server prepares a job that has no value yet. */
  setState(id, state) {
    const p = this.list.get(id);
    if (!p || p.state === state)
      return;
    p.state = state;
    if (state === "done")
      p.value = p.size;
    this.changed();
  }
  /** Starts parts again from 0 (a new try), or all parts without ids. The speed counts again too. */
  restart(...ids) {
    for (const p of this.list.values())
      if (!ids.length || ids.includes(p.id)) {
        p.value = 0;
        p.state = "waiting";
      }
    this.marks = [];
    this.changed(false);
  }
  /** Runs `listener` after each change. Returns the function that ends it. */
  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  /**
   * Sets `value`, `max` and `running` of a `<bk-progress>` now and after each change: for the whole, or for the part `id`. A part that
   * started without a number has no value, so its bar shows that the length is not known yet. Returns the function that ends it.
   */
  follow(target, id) {
    const show = () => {
      const part = id === void 0 ? { size: this.max, value: this.value, state: this.state } : this.list.get(id);
      if (!part)
        return;
      target.max = part.size || 1;
      target.running = part.state === "running";
      target.value = id !== void 0 && target.running && !part.value ? void 0 : part.value;
    };
    show();
    return this.subscribe(show);
  }
  sum(of) {
    let n = 0;
    for (const p of this.list.values())
      n += of(p);
    return n;
  }
  changed(mark = true) {
    if (mark) {
      const t = performance.now(), v = this.value;
      this.marks.push({ t, v });
      while (this.marks.length > 2 && t - this.marks[1].t >= WINDOW)
        this.marks.shift();
    }
    for (const listener of [...this.listeners])
      listener();
  }
}
const trackProgress = (parts = []) => new ProgressTracker(parts);
export {
  ProgressTracker,
  trackProgress
};
//# sourceMappingURL=progress.js.map
