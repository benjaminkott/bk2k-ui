// The part of `make perf` that runs in the page. scripts/perf.mjs bundles it with all stories.
// The probes replace functions of the browser, so they must run before the first element of the library loads.
import { html, render, type TemplateResult } from "lit";
import { ReactiveElement } from "@lit/reactive-element";

type Story = { args?: Record<string, unknown>; render?: (args: unknown, ctx: unknown) => unknown; parameters?: Record<string, unknown>; decorators?: Decorator[] | Decorator };
type Decorator = (story: () => unknown, ctx: unknown) => unknown;
type Module = { default: Story & { component?: string; title: string } } & Record<string, Story>;

/** What the library uses now. A number that stays after an element left the page is a leak. */
const live = { listeners: 0, observers: 0, intervals: 0 };
/** What ran since the last `take()`. */
const ran = { updates: 0, frames: 0, timers: 0, handlers: 0 };
const updated = new Map<string, number>(), names = new Map<string, number>();
/** Why an element updated again: the names of the changed properties. */
const reasons = new Map<string, number>();
/** The renders of each element since the last step of a user, and the largest number that one element had in one step. */
let step = new Map<HTMLElement, number>(), most = { renders: 0, tag: "" };
const count = (map: Map<string, number>, key: string, by = 1) => map.set(key, (map.get(key) ?? 0) + by);

const globals: EventTarget[] = [window, document, document.documentElement];
const isGlobal = (t: unknown) => globals.includes(t as EventTarget) || t === document.body || (typeof MediaQueryList !== "undefined" && t instanceof MediaQueryList) || (typeof VisualViewport !== "undefined" && t instanceof VisualViewport);
const kept = new WeakMap<object, Map<string, () => void>>(), ids = new WeakMap<object, number>();
let lastId = 0;
const idOf = (o: object) => { let id = ids.get(o); if (!id) ids.set(o, (id = ++lastId)); return id; };
const { addEventListener: add, removeEventListener: remove } = EventTarget.prototype;
let measuring = false;
EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, fn: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
  const self = this ?? window;
  if (!measuring || !fn || !isGlobal(self)) return add.call(self, type, fn, options);
  const capture = typeof options === "boolean" ? options : !!options?.capture, key = `${type} ${capture} ${idOf(fn)}`;
  let own = kept.get(self);
  if (!own) kept.set(self, (own = new Map()));
  if (own.has(key) || (typeof options === "object" && options?.signal?.aborted)) return add.call(self, type, fn, options);
  const name = `${self === window ? "window" : self === document ? "document" : self.constructor.name}:${type}`;
  live.listeners++; count(names, name);
  const gone = () => { if (!own!.delete(key)) return; live.listeners--; count(names, name, -1); };
  own.set(key, gone);
  if (typeof options === "object") { if (options?.signal) add.call(options.signal, "abort", gone, { once: true }); if (options?.once) add.call(self, type, gone, { once: true, capture }); }
  return add.call(self, type, fn, options);
};
EventTarget.prototype.removeEventListener = function (this: EventTarget, type: string, fn: EventListenerOrEventListenerObject | null, options?: boolean | EventListenerOptions) {
  const self = this ?? window;
  if (fn && isGlobal(self)) kept.get(self)?.get(`${type} ${typeof options === "boolean" ? options : !!options?.capture} ${idOf(fn)}`)?.();
  return remove.call(self, type, fn, options);
};
const raf = window.requestAnimationFrame.bind(window), timeout = window.setTimeout.bind(window), interval = window.setInterval.bind(window), clear = window.clearInterval.bind(window);
window.requestAnimationFrame = (fn) => raf((t) => { ran.frames++; fn(t); });
window.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) => timeout(() => { ran.timers++; if (typeof fn === "function") fn(...args); }, ms)) as typeof window.setTimeout;
const running = new Set<number>();
window.setInterval = ((fn: TimerHandler, ms?: number, ...args: unknown[]) => { const id = interval(() => { ran.timers++; if (typeof fn === "function") fn(...args); }, ms); running.add(id); live.intervals = running.size; return id; }) as typeof window.setInterval;
window.clearInterval = (id) => { clear(id); running.delete(id as number); live.intervals = running.size; };

const proto = ReactiveElement.prototype as unknown as { performUpdate(): void; isUpdatePending: boolean; _$AL: Map<PropertyKey, unknown> };
const perform = proto.performUpdate, seen = new WeakSet<object>();
proto.performUpdate = function (this: HTMLElement & typeof proto) {
  if (measuring && this.isUpdatePending) {
    ran.updates++;
    count(updated, this.localName);
    if (seen.has(this)) count(reasons, `${this.localName}(${[...this._$AL.keys()].map(String).join(",") || "requestUpdate()"})`);
    seen.add(this);
    const n = (step.get(this) ?? 0) + 1;
    step.set(this, n);
    if (n > most.renders) most = { renders: n, tag: this.localName };
  }
  return perform.call(this);
};

/** `--who`: the functions that asked for a second update. */
const callers = new Map<string, number>();
let who = false;
const ask = (proto as unknown as { requestUpdate(name?: PropertyKey): void }).requestUpdate;
(proto as unknown as { requestUpdate(name?: PropertyKey, ...rest: unknown[]): void }).requestUpdate = function (this: HTMLElement & typeof proto, name, ...rest) {
  const waits = this.isUpdatePending;
  ask.call(this, name, ...(rest as []));
  if (!who || waits || !this.isUpdatePending || !seen.has(this)) return;
  const at = new Error().stack!.split("\n").slice(2, 8).map((l) => /at (?:async )?(?:new )?([^ (]+)/.exec(l)?.[1] ?? "").filter((f) => f && !f.startsWith("http"));
  count(callers, `${this.localName}${name ? `.${String(name)}` : ""} < ${at.slice(0, 5).join(" < ")}`);
};

// The console keeps each element that a message names.
for (const level of ["warn", "error", "info", "log"] as const) { const say = console[level].bind(console); console[level] = (...args: unknown[]) => say(...args.map((a) => (typeof a === "object" && !(a instanceof Error) ? "…" : a))); }

const made: WeakRef<Element>[] = [];
const stories = new Map<string, { module: Module; story: Story; name: string }>();
const slug = (s: string) => s.replace(/([a-z\d])([A-Z])/g, "$1-$2").toLowerCase().replace(/[^a-z\d]+/g, "-").replace(/^-|-$/g, "");
const register = (all: Module[]) => {
  for (const module of all) for (const [name, story] of Object.entries(module)) if (name !== "default" && story && typeof story === "object") stories.set(`${slug(module.default.title)}--${slug(name)}`, { module, story, name });
};

const template = (id: string): TemplateResult => {
  const { module, story, name } = stories.get(id)!, meta = module.default, args = { ...meta.args, ...story.args };
  const ctx = { args, id, name, title: meta.title, globals: { theme: "light" }, parameters: { ...meta.parameters, ...story.parameters }, viewMode: "story", argTypes: {} };
  const inner = story.render ?? meta.render ?? (() => {
    const el = document.createElement(meta.component!);
    Object.assign(el, Object.fromEntries(Object.entries(args).filter(([key]) => key in el)));
    return el;
  });
  let show = () => inner(args, ctx);
  for (const decorate of [story.decorators ?? [], meta.decorators ?? []].flat()) { const before = show; show = () => decorate(before, ctx); }
  const width = ctx.parameters.width as string | undefined;
  return html`<div class=${width ? `demo-w-${width}` : "demo"}>${show()}</div>`;
};

const nextFrame = () => new Promise<void>((r) => raf(() => timeout(r)));
const microtasks = async () => { for (let i = 0; i < 40; i++) await null; };
const wait = (ms: number) => new Promise<void>((r) => timeout(r, ms));
const take = () => {
  const out = { ...ran, most, tags: Object.fromEntries(updated), reasons: Object.fromEntries([...reasons].sort((a, b) => b[1] - a[1]).slice(0, 6)) };
  ran.updates = ran.frames = ran.timers = ran.handlers = 0; updated.clear(); reasons.clear(); step.clear(); most = { renders: 0, tag: "" };
  return out;
};
const hosts: HTMLElement[] = [];
let shown = "";
const everything = (root: ParentNode, out: Element[] = []) => { for (const el of root.querySelectorAll("*")) { if (el.localName.startsWith("bk-")) out.push(el); if (el.shadowRoot) everything(el.shadowRoot, out); } return out; };

const perf = {
  ids: () => [...stories].map(([id, { module, story }]) => ({ id, component: module.default.component ?? "", still: !!story.parameters?.docs })),
  /** Puts copies of the story on the page. It ends before the first frame: each layout until then is forced by code. */
  async mount(id: string, copies: number) {
    measuring = true; shown = id; take();
    const start = performance.now();
    for (let i = 0; i < copies; i++) { const host = document.body.appendChild(document.createElement("div")); hosts.push(host); render(template(id), host); }
    await microtasks();
    return performance.now() - start;
  },
  async settle(ms = 250) { for (let i = 0; i < 4; i++) await nextFrame(); await wait(ms); return take(); },
  /** Renders the same story again. The values are the same, so nothing should update. */
  async again() { take(); for (const host of hosts) render(template(shown), host); await nextFrame(); await nextFrame(); return take(); },
  async idle(ms: number) { take(); await wait(ms); return take(); },
  /** Things that happen on each page all the time, and that no element should answer with a render. */
  async noise() {
    take();
    for (let i = 0; i < 5; i++) {
      for (const target of [document.body, document.documentElement]) for (const type of ["pointermove", "pointerover", "mousemove"]) target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, clientX: 3 + i, clientY: 3 }));
      document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift", bubbles: true, composed: true }));
      window.dispatchEvent(new Event("scroll")); document.dispatchEvent(new Event("scroll", { bubbles: true })); window.dispatchEvent(new Event("resize"));
      await nextFrame();
    }
    return take();
  },
  /** Opens everything in the first copy that opens (menus, dialogs, pickers, tooltips). The elements then leave the page while they are open. */
  async open() {
    for (const el of hosts.slice(0, 1).flatMap((host) => everything(host)) as (HTMLElement & Record<string, unknown>)[]) {
      if (!el.isConnected || /^bk-(shell|page|app)/.test(el.localName)) continue;
      try {
        if ("open" in el && typeof el.open === "boolean" && !el.open) { if (typeof el.show === "function") (el.show as () => void)(); else el.open = true; }
        else if (typeof el.showPicker === "function") (el.showPicker as () => void)();
      } catch { /* It needs a click, or it cannot open here. */ }
    }
    await wait(120);
  },
  /** Where the hover, the clicks and the wheel go: the box of the story in the view, and what a click can reach in it. */
  places() {
    const box = hosts[0].firstElementChild!.getBoundingClientRect(), width = Math.min(innerWidth, box.right) - box.left, height = Math.min(innerHeight, box.bottom) - box.top;
    const all = (root: ParentNode, out: Element[] = []) => { for (const el of root.querySelectorAll("*")) { out.push(el); if (el.shadowRoot) all(el.shadowRoot, out); } return out; };
    const seenAt = new Set<string>(), clicks: { x: number; y: number }[] = [];
    let scroller: { x: number; y: number } | undefined;
    for (const el of all(hosts[0])) {
      const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      if (!(r.width > 4 && r.height > 4) || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      // A link leaves the page.
      if (el.matches("button, [role=button], [role=tab], [role=option], [role=menuitem], [role=checkbox], [role=switch], [role=radio], [role=treeitem], input, textarea, summary") && !el.matches("[type=file], :disabled") && !el.closest("a[href]") && !seenAt.has(`${x | 0} ${y | 0}`)) { seenAt.add(`${x | 0} ${y | 0}`); clicks.push({ x, y }); }
      if (!scroller && (el.scrollHeight > el.clientHeight + 8 || el.scrollWidth > el.clientWidth + 8) && /auto|scroll/.test(getComputedStyle(el).overflow)) scroller = { x, y };
    }
    const step = Math.max(1, Math.floor(clicks.length / 5));
    return { x: box.x, y: box.y, width, height, clicks: clicks.filter((_, i) => i % step === 0).slice(0, 5), scroller };
  },
  width(px: number) { const box = hosts[0].firstElementChild as HTMLElement; box.style.maxInlineSize = "none"; box.style.width = `${px}px`; },
  bring() { hosts[0].scrollIntoView(); (document.activeElement as HTMLElement | null)?.blur?.(); },
  /** One step of a user ends with the frame that shows it. */
  async frame() { await nextFrame(); step = new Map(); },
  take,
  who() { who = true; callers.clear(); },
  callers: () => [...callers].sort((a, b) => b[1] - a[1]),
  elements: () => hosts.reduce((n, host) => n + everything(host).length, 0),
  /** The elements of the story by their tag. */
  tags() { const out = new Map<string, number>(); for (const host of hosts) for (const el of everything(host)) count(out, el.localName); return Object.fromEntries(out); },
  keep() { for (const el of everything(document)) made.push(new WeakRef(el)); },
  live: () => ({ ...live, names: Object.fromEntries([...names].filter(([, n]) => n)) }),
  /** Ends the look at the elements of the last story. */
  forget() { made.length = 0; },
  clear() { for (const host of hosts) { render(html``, host); host.remove(); } hosts.length = 0; for (const el of [...document.body.children]) if (!(el instanceof HTMLScriptElement)) el.remove(); },
  /** Elements that left the page and that something still keeps. Needs a run of the garbage collector before. */
  retained() { const out = new Map<string, number>(); for (const ref of made) { const el = ref.deref(); if (el && !el.isConnected) count(out, el.localName); } return Object.fromEntries(out); },
  end() { measuring = false; take(); },
};
Object.assign(window, { __perf: Object.assign(perf, { register }) });
