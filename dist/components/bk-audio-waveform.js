import { css, html, isServer, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { amplitude, spokenSeconds, toBars, toMeans } from "../internal/audio.js";
import { emit } from "../internal/events.js";
import { LoadingController } from "../internal/loading.js";
import { resizeObserver } from "../internal/server.js";
import { followPointer, keyValue } from "../internal/slider.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-audio-waveform.js";
import "#bk/i18n/parts/de/components/bk-audio-waveform.js";
const BARS = 12;
const SPEAK_EVERY = 0.25;
class BkAudioWaveform extends BkElement {
  static properties = {
    peaks: { attribute: false, hasChanged: dataChanged },
    duration: { type: Number },
    currentTime: { type: Number, attribute: "current-time", noAccessor: true },
    marks: { attribute: false, hasChanged: dataChanged },
    live: { type: Boolean, reflect: true },
    rate: { type: Number },
    seekable: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    label: {},
    size: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
  loader = new LoadingController(this);
  values = [];
  time = 0;
  spoken = 0;
  frame = 0;
  redraw = false;
  width = 0;
  height = 0;
  /** What the shapes of the wave show now: a zoom only scales them while this stays the same. */
  drawn;
  dragging = false;
  ro = resizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width === this.width && height === this.height)
      return;
    this.width = width;
    this.height = height;
    const draw = this.readBars(), place = this.readLabels();
    return () => {
      draw();
      place();
    };
  });
  constructor() {
    super();
    this.duration = 0;
    this.marks = [];
    this.live = false;
    this.rate = 30;
    this.seekable = false;
    this.loading = false;
    this.label = "";
    this.size = "md";
    this.variant = "bars";
  }
  static styles = [base, css`
    :host { display: block; contain: inline-size; --_bk-audio-waveform-b: var(--bk-audio-waveform-bar, round(calc(var(--bk-space-1) * 0.75), 1px)); min-inline-size: var(--bk-space-16); --_bk-audio-waveform-h: var(--bk-audio-waveform-height, var(--bk-control-md)); }
    :host([size="sm"]) { --_bk-audio-waveform-b: var(--bk-audio-waveform-bar, var(--bk-space-0)); --_bk-audio-waveform-h: var(--bk-audio-waveform-height, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-audio-waveform-h: var(--bk-audio-waveform-height, var(--bk-space-16)); }
    .plot { position: relative; block-size: var(--_bk-audio-waveform-h); border-radius: var(--bk-radius-xs); }
    .seek { cursor: pointer; touch-action: pan-y; }
    .seek:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; pointer-events: none; }
    :host(:dir(rtl)) svg { scale: -1 1; }
    path { fill: none; stroke-linecap: round; stroke-width: var(--_bk-audio-waveform-b); }
    .dots { stroke: var(--bk-audio-waveform-empty, var(--bk-line-mid)); }
    .bars { stroke: var(--bk-audio-waveform-fg, var(--bk-text-muted)); }
    :host([seekable]) .bars { stroke: var(--bk-audio-waveform-fg, var(--bk-line-strong)); }
    /* The wave: its paths have the columns as x and the loudness as y. The browser scales them to the box. */
    :host([variant="wave"]) .wave path { stroke: none; }
    :host([variant="wave"][seekable]) .wave { --_bk-audio-waveform-c: var(--bk-line-strong); }
    .wave .peak { fill: var(--bk-audio-waveform-peak, color-mix(in oklch, var(--bk-audio-waveform-fg, var(--_bk-audio-waveform-c, var(--bk-text-muted))) 45%, transparent)); }
    .wave .bars { fill: var(--bk-audio-waveform-fg, var(--_bk-audio-waveform-c, var(--bk-text-muted))); }
    .wave .played path { fill: var(--bk-audio-waveform-played, var(--bk-accent-solid)); }
    .wave .played .peak { fill: color-mix(in oklch, var(--bk-audio-waveform-played, var(--bk-accent-solid)) 45%, transparent); }
    /* The old end of a live picture fades out. */
    .moves svg { mask: linear-gradient(to right, transparent, currentColor 15%); }
    .played { clip-path: inset(0 calc(100% - var(--_bk-audio-waveform-p, 0%)) 0 0); }
    .played path { stroke: var(--bk-audio-waveform-played, var(--bk-accent-solid)); }
    .position {
      position: absolute; inset-block: 0; inset-inline-start: var(--_bk-audio-waveform-p, 0%); inline-size: var(--bk-space-0);
      margin-inline-start: calc(var(--bk-space-0) / -2); border-radius: var(--bk-radius-full); background: var(--bk-audio-waveform-played, var(--bk-accent-solid)); pointer-events: none;
    }
    /* The probe has the two lengths of the bars, resolved to px. */
    .probe { position: absolute; visibility: hidden; pointer-events: none; margin-inline-start: var(--_bk-audio-waveform-b); padding-inline-start: var(--bk-audio-waveform-gap, var(--_bk-audio-waveform-b)); }
    .busy .dots { animation: pulse 1.2s var(--bk-ease) infinite alternate; }
    @keyframes pulse { to { opacity: 0.35; } }
    @media (prefers-reduced-motion: reduce) { .busy .dots { animation: none; } }
    .mark {
      position: absolute; inset-block: 0; inset-inline-start: var(--_bk-audio-waveform-from); inline-size: var(--_bk-audio-waveform-span);
      border-radius: var(--bk-radius-sm); background: var(--_bk-audio-waveform-soft); pointer-events: none;
    }
    .moment { inline-size: 0; border-radius: 0; background: none; border-inline-start: calc(2 * var(--bk-border-width)) dashed var(--_bk-audio-waveform-line); }
    .labels { position: relative; margin-block-start: var(--bk-space-1); block-size: calc(var(--_bk-audio-waveform-lines, 1) * 1lh); font-size: var(--bk-audio-waveform-mark-size, var(--bk-text-xs)); line-height: var(--bk-line-height-body); }
    .mark-label {
      position: absolute; inset-block-start: calc(var(--_bk-audio-waveform-line-no, 0) * 1lh); inset-inline-start: var(--_bk-audio-waveform-x, var(--_bk-audio-waveform-from));
      max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--_bk-audio-waveform-text);
    }
    .neutral { --_bk-audio-waveform-soft: var(--bk-neutral-soft); --_bk-audio-waveform-line: var(--bk-neutral-solid); --_bk-audio-waveform-text: var(--bk-neutral-text); }
    .accent { --_bk-audio-waveform-soft: var(--bk-accent-soft); --_bk-audio-waveform-line: var(--bk-accent-solid); --_bk-audio-waveform-text: var(--bk-accent-text); }
    .info { --_bk-audio-waveform-soft: var(--bk-info-soft); --_bk-audio-waveform-line: var(--bk-info-solid); --_bk-audio-waveform-text: var(--bk-info-text); }
    .success { --_bk-audio-waveform-soft: var(--bk-success-soft); --_bk-audio-waveform-line: var(--bk-success-solid); --_bk-audio-waveform-text: var(--bk-success-text); }
    .warning { --_bk-audio-waveform-soft: var(--bk-warning-soft); --_bk-audio-waveform-line: var(--bk-warning-solid); --_bk-audio-waveform-text: var(--bk-warning-text); }
    .danger { --_bk-audio-waveform-soft: var(--bk-danger-soft); --_bk-audio-waveform-line: var(--bk-danger-solid); --_bk-audio-waveform-text: var(--bk-danger-text); }
    .attention { --_bk-audio-waveform-soft: var(--bk-attention-soft); --_bk-audio-waveform-line: var(--bk-attention-solid); --_bk-audio-waveform-text: var(--bk-attention-text); }
    @media (forced-colors: active) {
      .bars { stroke: CanvasText; } .wave .bars { fill: CanvasText; } .wave .played path { fill: Highlight; } .dots { stroke: GrayText; } .played path { stroke: Highlight; } .position { background: Highlight; } .mark { border: var(--bk-border-width) solid CanvasText; }
    }
  `];
  /** The position in seconds. The app can set it on each frame: the element moves the position without a render. */
  get currentTime() {
    return this.time;
  }
  set currentTime(value) {
    const next = Number.isFinite(value) ? Math.max(0, this.duration > 0 ? Math.min(value, this.duration) : value) : 0;
    if (next === this.time)
      return;
    const appears = next > 0 !== this.time > 0;
    this.time = next;
    if (appears)
      this.requestUpdate();
    this.schedule();
  }
  /** True while the user moves the position with the pointer. */
  get seeking() {
    return this.dragging;
  }
  /** The values that the element shows, as amplitudes from 0 to 1. After a live recording, the app can keep them as `peaks`. */
  get samples() {
    return this.values;
  }
  /** Adds values at the end, for `live`. The element draws at most once for each frame and does not render. */
  push(...peaks) {
    for (const p of peaks)
      this.values.push(amplitude(p));
    this.redraw = true;
    this.schedule();
  }
  /** Removes all values, for a new recording. */
  clear() {
    this.peaks = void 0;
    this.values = [];
    this.currentTime = 0;
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.ro.disconnect();
    if (this.frame)
      cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated)
      this.observe();
  }
  get plot() {
    return this.renderRoot?.querySelector(".plot") ?? null;
  }
  observe() {
    if (this.plot)
      this.ro.observe(this.plot);
  }
  willUpdate(changed) {
    if (changed.has("peaks") && this.peaks)
      this.values = Array.from(this.peaks, amplitude);
    else if (changed.has("peaks") && changed.get("peaks"))
      this.values = [];
    this.loader.set(this.loading);
    if (changed.has("duration") && this.duration > 0 && this.time > this.duration)
      this.time = this.duration;
  }
  firstUpdated() {
    this.observe();
  }
  updated(changed) {
    if (changed.has("variant") || changed.has("live") || changed.has("seekable"))
      this.drawn = void 0;
    this.draw();
    this.move(true);
    if (changed.has("marks") || changed.has("duration"))
      this.readLabels()();
  }
  /** One paint for each frame, for `push()` and `currentTime`. */
  schedule() {
    if (this.frame || isServer || !this.isConnected)
      return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.redraw)
        this.draw();
      this.move();
    });
  }
  /** The position, through a custom property: nothing renders. */
  move(now = false) {
    const plot = this.plot;
    if (!plot)
      return;
    plot.style.setProperty("--_bk-audio-waveform-p", `${this.duration > 0 ? this.time / this.duration * 100 : 0}%`);
    if (!this.seekable || !now && Math.abs(this.time - this.spoken) < SPEAK_EVERY)
      return;
    this.spoken = this.time;
    plot.setAttribute("aria-valuenow", String(Math.round(this.time * 100) / 100));
    plot.setAttribute("aria-valuetext", this.timeText());
  }
  draw() {
    this.readBars()();
  }
  /** Reads the size of a bar. Returns the function that writes the bars into the paths. */
  readBars() {
    this.redraw = false;
    const plot = this.plot;
    if (!plot || !(this.width > 0))
      return () => {
      };
    if (this.waves)
      return () => this.drawWave(plot);
    this.drawn = void 0;
    const probe = getComputedStyle(plot.querySelector(".probe"));
    const bar = Math.max(1, parseFloat(probe.marginInlineStart) || 2);
    const step = bar + Math.max(0, parseFloat(probe.paddingInlineStart) || 0);
    const count = Math.max(1, Math.floor((this.width + step - bar) / step));
    const fills = this.live && this.duration > 0;
    const moves = this.live && !fills;
    const each = Math.max(1, Math.round(this.rate / BARS));
    const all = this.values.length;
    let bars, shift = 0;
    if (moves) {
      const last = Math.ceil(all / each);
      bars = [];
      for (let g = Math.max(0, last - count - 1); g < last; g++)
        bars.push(Math.max(...this.values.slice(g * each, (g + 1) * each)));
      shift = all ? 1 - (all - (last - 1) * each) / each : 0;
    } else
      bars = toBars(this.values, count, fills ? Math.max(1, Math.round(this.duration * this.rate)) : all);
    const left = Math.floor((this.width - (count * step - (step - bar))) / 2) + bar / 2;
    const first = moves ? count - bars.length : 0;
    const mid = this.height / 2;
    const room = this.height - bar;
    const at = (i, h) => `M${Math.round((left + (i + shift) * step) * 100) / 100} ${mid - h / 2}v${h}`;
    let d = "", dots = "";
    for (let i = Math.min(0, first); i < count; i++) {
      const v = bars[i - first];
      if (v === void 0) {
        if (i >= 0)
          dots += at(i, 0);
      } else
        d += at(i, Math.round(v ** 0.8 * room / 2) * 2);
    }
    return () => {
      plot.querySelector(".dots").setAttribute("d", dots);
      for (const p of plot.querySelectorAll(".bars, .played path"))
        p.setAttribute("d", d);
    };
  }
  /** A picture of a finished sound as a closed shape. Without a sound, the dots show. */
  get waves() {
    return this.variant === "wave" && !this.live && this.values.length > 0;
  }
  /**
   * Writes the two shapes of the wave: at least a column for each px, but never more columns than values. The number of columns
   * goes in powers of two. So a zoom, which changes the width on each frame, mostly scales the shapes that are there.
   */
  drawWave(plot) {
    const { values } = this, count = Math.max(1, Math.min(values.length, 2 ** Math.ceil(Math.log2(Math.max(1, this.width)))));
    const paths = (name, d) => {
      for (const p of plot.querySelectorAll(name))
        p.setAttribute("d", d);
    };
    if (this.drawn?.values === values && this.drawn.count === count)
      return;
    this.drawn = { values, count };
    for (const svg of plot.querySelectorAll("svg"))
      svg.setAttribute("viewBox", `0 -1 ${count} 2`);
    const shape = (columns) => {
      const y = columns.map((v) => Math.round(Math.max(0.01, v ** 0.8) * 1e3) / 1e3);
      const over = y.map((v, i) => `L${i + 0.5} ${-v}`).join(""), under = y.map((v, i) => `L${i + 0.5} ${v}`).reverse().join("");
      return `M0 ${-y[0]}${over}L${count} ${-y[count - 1]}V${y[count - 1]}${under}L0 ${y[0]}Z`;
    };
    paths(".peak", shape(toBars(values, count)));
    paths(".bars, .played .body", shape(toMeans(values, count)));
  }
  /** Reads the labels of the marks. Returns the function that gives each one a place inside the element, and a line where no other label is. */
  readLabels() {
    const box = this.renderRoot?.querySelector(".labels");
    if (!box || !(this.width > 0))
      return () => {
      };
    const labels = [...box.querySelectorAll(".mark-label")];
    const gap = parseFloat(getComputedStyle(box).fontSize) / 2;
    const widths = labels.map((l) => l.offsetWidth);
    const ends = [];
    const places = this.shown.map((m, i) => {
      const x = Math.max(0, Math.min(this.share(m.from) * this.width, this.width - widths[i]));
      let line = ends.findIndex((end) => end + gap <= x);
      if (line < 0)
        line = ends.length;
      ends[line] = x + widths[i];
      return { x, line };
    });
    return () => {
      places.forEach(({ x, line }, i) => {
        labels[i].style.setProperty("--_bk-audio-waveform-x", `${x}px`);
        labels[i].style.setProperty("--_bk-audio-waveform-line-no", String(line));
      });
      box.style.setProperty("--_bk-audio-waveform-lines", String(Math.max(1, ends.length)));
    };
  }
  share(time) {
    return Math.min(1, Math.max(0, time / this.duration));
  }
  /** The marks inside the sound, by their start. */
  get shown() {
    return this.duration > 0 ? [...this.marks ?? []].filter((m) => m.from <= this.duration && (m.to ?? m.from) >= 0).sort((a, b) => a.from - b.from) : [];
  }
  say(time) {
    return spokenSeconds(this.i18n.locale, time);
  }
  timeText() {
    return this.i18n.t("videoTime", { current: this.say(this.time), duration: this.say(this.duration) });
  }
  seekTo(time, commit) {
    const before = this.time;
    this.currentTime = time;
    if (this.time !== before) {
      this.move(true);
      emit(this, "input");
    }
    if (commit)
      emit(this, "change");
  }
  onKeydown(e) {
    if (!(this.duration > 0) || e.altKey || e.ctrlKey || e.metaKey)
      return;
    const next = keyValue(e.key, this.time, { min: 0, max: this.duration, lo: 0, hi: this.duration, step: this.duration / 20, rtl: this.matches(":dir(rtl)") });
    if (next === void 0)
      return;
    e.preventDefault();
    this.seekTo(next, true);
  }
  onPointerdown(e) {
    if (e.button !== 0 || !(this.duration > 0))
      return;
    const plot = e.currentTarget;
    e.preventDefault();
    plot.focus({ preventScroll: true });
    const box = plot.getBoundingClientRect();
    const rtl = this.matches(":dir(rtl)");
    const at = (x) => Math.min(1, Math.max(0, (rtl ? box.right - x : x - box.left) / box.width)) * this.duration;
    const before = this.time;
    this.dragging = true;
    this.seekTo(at(e.clientX), false);
    followPointer(e, plot, (x) => this.seekTo(at(x), false), (cancelled) => {
      this.dragging = false;
      if (cancelled)
        this.seekTo(before, false);
      else
        emit(this, "change");
    });
  }
  render() {
    const t = (key, values) => this.i18n.t(key, values);
    const marks = this.shown;
    const name = this.label || t("audioWaveform");
    const notes = marks.map((m) => m.to === void 0 ? t("audioMarkAt", { label: m.label, from: this.say(m.from) }) : t("audioMark", { label: m.label, from: this.say(m.from), to: this.say(m.to) })).join(". ");
    const empty = !this.live && !this.values.length;
    const about = [name, this.loading ? t("loading") : empty ? t("audioEmpty") : this.duration > 0 ? this.say(this.duration) : "", notes].filter(Boolean).join(". ");
    const content = html`
      ${marks.map((m) => html`<span class="mark ${m.to === void 0 ? "moment" : ""} ${m.tone ?? "accent"}" part="mark" style=${styleMap(this.place(m))}></span>`)}
      <span class="probe"></span>
      ${this.waves ? html`<svg preserveAspectRatio="none" aria-hidden="true"><path class="peak"></path><path class="bars"></path></svg><svg class="played" preserveAspectRatio="none" aria-hidden="true"><path class="peak"></path><path class="body"></path></svg>` : html`<svg aria-hidden="true"><path class="dots"></path><path class="bars"></path></svg><svg class="played" aria-hidden="true"><path></path></svg>`}
      ${this.time > 0 ? html`<span class="position" part="position"></span>` : nothing}`;
    const wave = this.waves ? "wave" : "";
    const busy = this.loader.visible ? "busy" : this.live && !(this.duration > 0) ? "moves" : "";
    return html`${this.seekable ? html`<div class="plot seek ${wave} ${busy}" part="plot" role="slider" tabindex="0" aria-label=${name} aria-description=${notes || nothing} aria-busy=${this.loading ? "true" : nothing}
          aria-valuemin="0" aria-valuemax=${this.duration} aria-valuenow=${Math.round(this.time * 100) / 100} aria-valuetext=${this.timeText()}
          @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown}>${content}</div>` : html`<div class="plot ${wave} ${busy}" part="plot" role="img" aria-label=${about} aria-busy=${this.loading ? "true" : nothing}>${content}</div>`}
      ${marks.length ? html`<div class="labels" aria-hidden="true">${marks.map((m) => html`<span class="mark-label ${m.tone ?? "accent"}" part="mark-label" style=${styleMap(this.place(m))}>${m.label}</span>`)}</div>` : nothing}`;
  }
  place(m) {
    const from = this.share(m.from);
    return { "--_bk-audio-waveform-from": `${from * 100}%`, "--_bk-audio-waveform-span": `${(this.share(m.to ?? m.from) - from) * 100}%` };
  }
}
define("bk-audio-waveform", BkAudioWaveform);
export {
  BkAudioWaveform
};
//# sourceMappingURL=bk-audio-waveform.js.map
