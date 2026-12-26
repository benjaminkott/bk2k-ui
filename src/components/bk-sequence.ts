import { LitElement, css, html, isServer, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { formatTimecode } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { isEditableEvent } from "../shortcuts.js";
import { emitDetail } from "../internal/events.js";
import { setHostVars } from "../internal/host-vars.js";
import { countedRate, decimals, roundToStep, rulerTicks, spokenTime } from "../internal/sequence-time.js";
import { keptLength } from "../internal/resolve-length.js";
import { lightDom, resizeObserver } from "../internal/server.js";
import { followPointer } from "../internal/slider.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import type { BkSequenceTrack } from "./bk-sequence-track.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-sequence.js";
import "#bk/i18n/parts/de/components/bk-sequence.js";
import "#bk/i18n/parts/load/components/bk-sequence.js";
// end of texts

/** The detail of `viewchange`: the zoom, and the first and the last time in view. */
export interface SequenceView {
  zoom: number;
  from: number;
  to: number;
}

/** The detail of `select`: the values of all selected clips, and the clip that the user chose (none for "select all" and "clear"). */
export interface SequenceSelectDetail {
  values: string[];
  clip?: BkSequenceClip;
}

/** The factor of one press of + or −. */
const ZOOM_STEP = 1.25;
/** The share of the view before the position when the view follows it to a new page. */
const LEAD = 0.1;
/** While the app plays, the slider tells its new value at most this often (seconds). */
const SPEAK_EVERY = 1;
/** The least px between two ticks. */
const TICK_ROOM = 6;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * An editor of video or sound over the time: a ruler, the position, zoom and scrolling, and tracks with clips.
 *
 * ```html
 * <bk-sequence label="Song" duration="90"></bk-sequence>
 * <bk-sequence label="Film" duration="900" rate="30">
 *   <bk-sequence-track value="pictures" label="Pictures">
 *     <bk-sequence-clip value="a" label="Bridge" start="0" end="60"></bk-sequence-clip>
 *   </bk-sequence-track>
 * </bk-sequence>
 * ```
 *
 * - **Time**: all times are numbers in the unit of the app. `rate` is the number of units in one second: `1` (default) for
 *   seconds, `30` for frames at 30 in a second. `step` is the smallest change that the user makes. So with frames, each time
 *   that the user sets is a whole number. A time that the app sets stays as it is.
 * - **Position**: `currentTime`. The user drags it in the ruler, or uses the keys on its handle. The app can set it on each
 *   frame: the element moves a line and does not render.
 * - **Zoom**: `zoom` is a factor. With `1`, one second is as wide as `--bk-sequence-second`. The user zooms with
 *   Ctrl (⌘ on a Mac) and the wheel, at the pointer, or with + and −, at the position. `fit()` shows the whole duration.
 *   For a visible control, put a `<bk-zoom>` beside it and connect both (story "Zoom").
 * - **Scrolling**: the element scrolls inside, and the ruler stays at the top. While the app plays (`playing`), `follow` turns
 *   the page when the position leaves the view. It stops when the user scrolls away, until the position is in view again.
 * - **View and data**: the position, the zoom and the scroll place belong to the element, as the value of a slider does. The
 *   element changes them and fires an event.
 *
 * - **Selection**: `selection` has the `value`s of the selected clips. A click selects one clip. Ctrl or ⌘ and a click adds or removes
 *   one, Shift and a click selects a range. A click on an empty place of a lane clears the selection. With the keyboard, the
 *   selection follows the focus. On a touch screen, set `selecting` while the user selects many. `select` is cancelable.
 * - **Space** stays free for the app: `isEditableEvent()` and `onShortcut()` let a plain Space through on a clip and on the
 *   position, so a shortcut can play and pause.
 *
 * The time starts at the start of the line, so the axis is mirrored in right-to-left text. For an axis that always runs to
 * the right, set `dir="ltr"` on the element.
 *
 * It is content without a surface. Put it in a panel or a card. `<bk-timeline>` is another element: a list of events.
 *
 * i18n keys: `sequence` (the name without `label`), `sequencePosition`, `sequenceFrames`, `sequenceTracks`, `sequenceClipTimes`.
 *
 * @slot - The `<bk-sequence-track>`s. Other content also has the time axis, for example a `<bk-audio-waveform>` of the same duration.
 * @csspart scroller - The area that scrolls.
 * @csspart ruler - The ruler. A press or a drag in it sets the position.
 * @csspart tick-label - The time at a tick of the ruler.
 * @csspart handle - The handle of the position in the ruler (the slider).
 * @csspart position - The line at the position.
 * @cssprop --bk-sequence-second - Width of one second with `zoom="1"` (default --bk-space-12).
 * @cssprop --bk-sequence-ruler-height - Height of the ruler (default --bk-control-md).
 * @cssprop --bk-sequence-ruler-bg - Background of the ruler: content scrolls below it (default --bk-layer-sticky-bg).
 * @cssprop --bk-sequence-ruler-fg - Text colour of the ruler (default --bk-text-muted).
 * @cssprop --bk-sequence-ruler-line - Colour of the ticks (default --bk-line-strong).
 * @cssprop --bk-sequence-position - Colour of the position (default --bk-accent-solid).
 * @cssprop --bk-sequence-head-width - Width of the heads of the tracks (default --bk-width-sm).
 * @cssprop --bk-sequence-head-narrow - Width of the heads in a sequence narrower than --bk-breakpoint-sm (default --bk-space-12).
 * @fires {Event} seeking - The user moves the position. Read `currentTime`. As on a native media element, it does not bubble.
 * @fires {Event} seeked - The user releases the position, or moved it with a key. It does not bubble.
 * @fires {CustomEvent<SequenceSelectDetail>} select - The user changes the selection. `detail` is `{ values, clip }`. Bubbles and is cancelable: cancel it to keep the selection.
 * @fires {CustomEvent<SequenceView>} viewchange - The user changed the zoom or the visible part (at most once per frame). `detail` is `{ zoom, from, to }`. A change by the app fires nothing. Bubbles.
 *
 * @keyboard ←, → - On the position: one `step` back or forward. The arrows follow the writing direction.
 * @keyboard ↓, ↑ - On the position: one `step` back or forward.
 * @keyboard PageDown, PageUp - On the position: one second back or forward.
 * @keyboard Home, End - On the position: the start or the end.
 * @keyboard Plus, Minus - On the position or a clip: zoom in or out. The position stays in its place.
 * @keyboard 0 - On the position or a clip: show the whole duration.
 * @keyboard ←, → - On a clip: select the clip before or after it. From the first clip, the arrow goes into the head of the track.
 * @keyboard ↑, ↓ - On a clip: select the clip nearest in time in the next track with clips.
 * @keyboard Home, End - On a clip: select the first or the last clip of the track. With Ctrl: of all tracks.
 * @keyboard Shift + ←, Shift + →, Shift + ↑, Shift + ↓ - On a clip: extend the selection.
 * @keyboard Ctrl + ←, Ctrl + →, Ctrl + ↑, Ctrl + ↓ - On a clip: move the focus without a change of the selection.
 * @keyboard Shift + Space - On a clip: add it to the selection or remove it.
 * @keyboard Ctrl + A, Meta + A - On a clip: select all clips.
 * @keyboard Escape - While the user drags the position: put it back.
 * @a11y A `group` with the name `label`. The handle of the position is a `slider`; its value text is the time in words, or the text of `format`. The ruler is hidden from assistive technology. While the app plays, a focused slider does not tell each new time. The tracks are a `grid` with several selectable cells and one tab stop for the clips; the controls in the heads are tab stops too.
 * @tag bk-sequence
 */
export class BkSequence extends LitElement {
  static properties = {
    duration: { type: Number },
    rate: { type: Number },
    step: { type: Number },
    currentTime: { type: Number, attribute: "current-time", noAccessor: true },
    zoom: { type: Number },
    minZoom: { type: Number, attribute: "min-zoom" },
    maxZoom: { type: Number, attribute: "max-zoom" },
    playing: { type: Boolean, reflect: true },
    follow: { type: Boolean, reflect: true },
    format: { attribute: false },
    selection: { attribute: false },
    selecting: { type: Boolean, reflect: true },
    label: {},
  };

  /** Length of the time axis, in the unit of the app. */
  declare duration: number;
  /** Units in one second: `1` for seconds (default), `30` for frames at 30 in a second. */
  declare rate: number;
  /** The smallest change of a time by the user, in units. Default: `1` with a `rate` above 1, else `0.01`. */
  declare step: number | undefined;
  /** The zoom as a factor. `1` shows one second as wide as `--bk-sequence-second`. */
  declare zoom: number;
  /** The smallest zoom (default 0.01). */
  declare minZoom: number;
  /** The largest zoom (default 20). */
  declare maxZoom: number;
  /** The app plays: the position moves by itself. */
  declare playing: boolean;
  /** While the app plays, the view follows the position. */
  declare follow: boolean;
  /** Writes a time for the ruler and for the slider, for example as bars and beats. Default: `formatTimecode()`. */
  declare format: ((time: number) => string) | undefined;
  /** The `value`s of the selected clips. */
  declare selection: readonly string[];
  /** A click or a tap adds a clip to the selection or removes it, for a touch screen. */
  declare selecting: boolean;
  /** Name for assistive technology. */
  declare label: string;

  private i18n = new LocalizeController(this);
  private time = 0;
  private spoken = 0;
  private frame = 0;
  private viewFrame = 0;
  private dragging = false;
  /** Lengths in px, from the probe: one second at zoom 1, one digit of the ruler, the space before the time 0. */
  private second = 48;
  private digit = 7;
  private inset = 0;
  /** Width of the heads of the tracks, px. 0 without tracks. */
  private head = 0;
  /** The width of the heads from the tokens, at full width and in a narrow view. */
  private heads = { wide: 0, narrow: 0 };
  /** Width of the view, px. */
  private view = 0;
  /** Distance of the view from the start of the content, px. */
  private left = 0;
  /** Px for one unit. */
  private unit = 0;
  /** Room for a text of the ruler, px. */
  private room = 0;
  /** The rendered part of the ruler, px. */
  private drawn = { from: 0, to: 0 };
  /** The time that keeps its place in the view at the next change of the zoom. `x` counts from the heads. */
  private anchor: { time: number; x: number } | undefined;
  /** `fit()` ran before the element had a size. */
  private fitLater = false;
  private ro = resizeObserver(() => this.measure());

  constructor() {
    super();
    this.duration = 0;
    this.rate = 1;
    this.zoom = 1;
    this.minZoom = 0.01;
    this.maxZoom = 20;
    this.playing = false;
    this.follow = false;
    this.selection = [];
    this.selecting = false;
    this.label = "";
  }

  static styles = [base, css`
    :host { display: flex; flex-direction: column; contain: inline-size; --_bk-sequence-ruler: max(var(--bk-sequence-ruler-height, var(--bk-control-md)), var(--bk-target-min)); }
    /* The grid stretches the content to the height of a host with a fixed height. */
    .scroller { position: relative; display: grid; flex: 1 1 auto; min-block-size: 0; overflow: auto; overscroll-behavior-inline: contain;
      /* The focus scrolls a clip out from below the ruler, the pinned tracks and the heads. */
      scroll-padding-inline: var(--_bk-sequence-start, 0px) var(--bk-space-3); scroll-padding-block-start: calc(var(--_bk-sequence-ruler) + var(--_bk-sequence-pinned, 0px)); }
    .content { position: relative; isolation: isolate; inline-size: max(100%, var(--_bk-sequence-width, 0px)); }
    .ruler {
      position: sticky; inset-block-start: 0; z-index: 4; block-size: var(--_bk-sequence-ruler); cursor: pointer; touch-action: none; user-select: none;
      background: var(--bk-sequence-ruler-bg, var(--bk-layer-sticky-bg)); color: var(--bk-sequence-ruler-fg, var(--bk-text-muted));
      border-block-end: var(--bk-border-width) solid var(--bk-line);
      font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-variant-numeric: tabular-nums;
    }
    .ticks { position: absolute; inset: 0; }
    .label { position: absolute; inset-block-start: var(--bk-space-0); inset-inline-start: var(--_bk-sequence-at); white-space: nowrap; unicode-bidi: plaintext; }
    svg { position: absolute; inset-block-end: 0; inset-inline-start: var(--_bk-sequence-at); inline-size: var(--_bk-sequence-span); block-size: var(--bk-space-2-5); overflow: visible; pointer-events: none; }
    :host(:dir(rtl)) svg { scale: -1 1; }
    path { fill: none; stroke: var(--bk-sequence-ruler-line, var(--bk-line-strong)); stroke-width: var(--bk-border-width); }
    /* Above the heads of the tracks: the ruler scrolls below it. */
    .corner { position: sticky; inset-inline-start: 0; z-index: 1; inline-size: var(--_bk-sequence-head, 0px); block-size: 100%; background: inherit; cursor: default; }
    ::slotted(:not(bk-sequence-track)) { margin-inline-start: var(--_bk-sequence-start, 0px); inline-size: var(--_bk-sequence-length, 0px); }
    .handle, .position { position: absolute; inset-inline-start: 0; translate: var(--_bk-sequence-x, 0px); }
    :host(:dir(rtl)) :is(.handle, .position) { translate: calc(-1 * var(--_bk-sequence-x, 0px)); }
    .position {
      inset-block: var(--_bk-sequence-ruler) 0; z-index: 3; inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2);
      background: var(--bk-sequence-position, var(--bk-accent-solid)); pointer-events: none;
    }
    .covered { visibility: hidden; }
    /* The hit area is at least the minimum target; the knob and the line below it are the visible part. */
    .handle {
      --_bk-sequence-hit: max(var(--bk-space-3), var(--bk-target-min));
      inset-block: 0; inline-size: var(--_bk-sequence-hit); margin-inline-start: calc(var(--_bk-sequence-hit) / -2); display: flex; align-items: end; justify-content: center; outline: none; cursor: grab;
    }
    .dragging, .dragging .handle { cursor: grabbing; }
    .knob {
      inline-size: var(--bk-space-3); block-size: var(--bk-space-3); margin-block-end: var(--bk-space-1); border-radius: var(--bk-radius-xs);
      background: var(--bk-sequence-position, var(--bk-accent-solid)); transition: box-shadow var(--bk-duration-fast);
    }
    /* The line goes on through the ruler, below the knob. */
    .handle::after { content: ""; position: absolute; inset-block-end: 0; inline-size: var(--bk-space-0); block-size: var(--bk-space-1); background: var(--bk-sequence-position, var(--bk-accent-solid)); }
    @media (hover: hover) { .handle:hover .knob { box-shadow: 0 0 0 var(--bk-space-1) var(--bk-accent-soft); } }
    .dragging .knob { box-shadow: 0 0 0 var(--bk-space-1) var(--bk-accent-soft); }
    .handle:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Lengths of tokens in px: a second, a digit of the ruler, the space before the time 0, the heads of the tracks. */
    .probe { position: absolute; visibility: hidden; pointer-events: none; font-size: var(--bk-text-xs); inline-size: var(--bk-sequence-second, var(--bk-space-12)); block-size: 1ch; margin-inline-start: var(--bk-space-3); }
    .probe.wide { inline-size: var(--bk-sequence-head-width, var(--bk-width-sm)); }
    .probe.narrow { inline-size: var(--bk-sequence-head-narrow, var(--bk-space-12)); }
    .probes { position: absolute; inline-size: 0; block-size: 0; overflow: hidden; }
    @media (forced-colors: active) { .position, .knob, .handle::after { background: Highlight; } path { stroke: CanvasText; } }
  `];

  /** The position, in units. The app can set it on each frame: the element moves the position without a render. */
  get currentTime() { return this.time; }
  set currentTime(value: number) {
    const next = this.inside(value);
    if (next === this.time) return;
    this.time = next;
    if (this.frame || isServer || !this.isConnected) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.move();
    });
  }

  /** True while the user drags the position. */
  get seeking() { return this.dragging; }

  /** Shows the whole duration. */
  fit() {
    if (!(this.view > 0)) { this.fitLater = true; return; }
    this.fitLater = false;
    // One px less: the rounded length then never needs a scroll bar.
    this.zoomSpan(0, this.duration, this.view - this.start - this.room - 1);
  }

  /** Shows the part between two times as large as possible. */
  zoomTo(from: number, to: number) {
    this.zoomSpan(from, to, this.view - this.start - this.inset);
  }

  /** Scrolls so that a time is in the middle of the view. */
  scrollToTime(time: number) {
    this.scrollView(this.x(time) - (this.head + this.view) / 2);
  }

  /** Scrolls a clip into the view. */
  reveal(value: string) {
    const clip = this.allClips().find((c) => c.value === value);
    if (clip) this.show(clip);
  }

  private show(clip: BkSequenceClip) {
    const scroller = this.$(".scroller")!;
    const from = this.x(clip.start) - this.inset - this.head, to = this.x(clip.end) + this.inset - this.view;
    // A clip longer than the view shows its start.
    if (from < this.left || to - from > 0) this.scrollView(from);
    else if (to > this.left) this.scrollView(to);
    const box = clip.getBoundingClientRect(), area = scroller.getBoundingClientRect();
    const top = this.$(".ruler")!.getBoundingClientRect().bottom + this.pinnedHeight;
    if (clip.closest("bk-sequence-track")?.pinned) return;
    if (box.top < top) scroller.scrollTop -= top - box.top;
    else if (box.bottom > area.top + scroller.clientHeight) scroller.scrollTop += box.bottom - area.top - scroller.clientHeight;
  }

  /** The time at a horizontal place of the window (`clientX` of a pointer event), inside the duration. */
  timeAt(clientX: number): number {
    return this.inside(this.timeOf(this.viewX(clientX)));
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.observe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.ro.disconnect();
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.viewFrame);
    this.frame = this.viewFrame = 0;
  }

  /** In a narrow view the heads show only the icon. */
  private narrow = false;
  private tracks: BkSequenceTrack[] = [];
  private pinnedHeight = 0;
  /** The clip with the tab stop. */
  private active: BkSequenceClip | undefined;
  /** The clip where a range starts. */
  private origin: BkSequenceClip | undefined;
  /** The time that ↑ and ↓ keep on their way through the tracks. */
  private aim: number | undefined;
  /** All clips, from the first track to the last, each in the order of the time. */
  private allClips() { return this.tracks.flatMap((track) => track.clips ?? []); }
  private findTracks() { return ([...(lightDom(this)?.children ?? [])] as HTMLElement[]).filter((el): el is BkSequenceTrack => el.localName === "bk-sequence-track"); }

  /** A track or a clip calls it when it changes. The sequence then gives all of them their state, once. @internal */
  itemChanged() {
    this.requestUpdate();
  }

  private $<T extends HTMLElement>(selector: string) { return this.renderRoot?.querySelector<T>(selector) ?? null; }
  private get rtl() { return this.matches(":dir(rtl)"); }
  private get perSecond() { return this.rate > 0 ? this.rate : 1; }
  private get smallest() { return this.step && this.step > 0 ? this.step : this.perSecond > 1 ? 1 : 0.01; }
  private get length() { return Math.max(0, Math.round(this.duration * this.unit)) || 0; }
  /** Width of the content: the space before the time 0, the duration, and room for the last text of the ruler. */
  private get width() { return this.start + this.length + this.room; }
  /** The place of the time 0 in the content: after the heads and a small space, px. */
  private get start() { return this.head + this.inset; }

  private inside(time: number) {
    if (!Number.isFinite(time)) return 0;
    return Math.max(0, this.duration > 0 ? Math.min(time, this.duration) : time);
  }

  /** The place of a time in the content, in whole px. */
  private x(time: number) { return Math.round(this.start + time * this.unit); }
  /** The time at a place of the view, not limited to the duration. */
  private timeOf(viewX: number) { return this.unit > 0 ? (this.left + viewX - this.start) / this.unit : 0; }
  /** A `clientX` as a distance from the start of the view. */
  private viewX(clientX: number) {
    const box = this.$(".scroller")?.getBoundingClientRect();
    return !box ? 0 : this.rtl ? box.right - clientX : clientX - box.left;
  }

  private observe() {
    for (const el of this.renderRoot.querySelectorAll(".scroller, .probe")) this.ro.observe(el);
  }

  private measure() {
    const probe = this.$(".probe"), scroller = this.$(".scroller");
    if (!probe || !scroller || !this.isConnected) return;
    const style = getComputedStyle(probe);
    const read = (value: string, fallback: number) => parseFloat(value) || fallback;
    const second = read(style.width, this.second), digit = read(style.height, this.digit), inset = read(style.marginInlineStart, this.inset), view = scroller.clientWidth;
    const width = (name: string) => read(getComputedStyle(this.$(`.probe.${name}`)!).width, 0), wide = width("wide"), narrow = width("narrow");
    if (wide !== this.heads.wide || narrow !== this.heads.narrow) { this.heads = { wide, narrow }; this.requestUpdate(); }
    if (second === this.second && digit === this.digit && inset === this.inset && view === this.view) return;
    Object.assign(this, { second, digit, inset, view });
    this.requestUpdate();
    if (this.fitLater && view > 0) void this.updateComplete.then(() => this.fit());
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("duration")) this.time = this.inside(this.time);
    this.zoom = clamp(this.zoom > 0 ? this.zoom : 1, this.minZoom, Math.max(this.minZoom, this.maxZoom));
    const before = this.unit;
    if (before > 0 && !this.anchor) this.anchor = this.still();
    this.tracks = this.findTracks();
    this.narrow = this.view > 0 && this.view < keptLength(this, "--bk-breakpoint-sm", 480);
    this.head = !this.tracks.length ? 0 : this.narrow ? this.heads.narrow : this.heads.wide;
    this.unit = (this.zoom * this.second) / this.perSecond;
    this.room = (this.write(this.duration, this.smallest).length + 2) * this.digit;
    if (before > 0 && before !== this.unit) this.left = this.x(this.anchor!.time) - this.head - this.anchor!.x;
    this.anchor = undefined;
    this.left = this.view > 0 ? clamp(this.left, 0, Math.max(0, this.width - this.view)) : 0;
  }

  /** What keeps its place at a change of the zoom: the position, or the middle of the view when the position is out of view. */
  private still() {
    const at = this.x(this.time) - this.left;
    const x = at >= this.head && at <= this.view ? at : (this.head + this.view) / 2;
    return { time: this.timeOf(x), x: x - this.head };
  }

  protected firstUpdated() {
    this.measure();
    this.observe();
  }

  protected updated(changed: PropertyValues) {
    setHostVars(this, { "--_bk-sequence-width": `${this.width}px`, "--_bk-sequence-length": `${this.length}px`, "--_bk-sequence-start": `${this.start}px`, "--_bk-sequence-head": `${this.head}px`, "--_bk-sequence-unit": `${this.unit}px` });
    this.syncItems();
    this.applyScroll();
    if (changed.has("playing") && this.playing && this.follow) this.keepInView();
    this.move(true);
  }

  /** Gives the tracks and the clips what depends on the whole: the place of a pinned track, the times in words. */
  private syncItems() {
    let top = 0;
    const clips = this.allClips(), selected = new Set(this.selection);
    // One tab stop: the clip that had the focus last, else the first selected one, else the first.
    if (!this.active || !clips.includes(this.active)) this.active = clips.find((c) => selected.has(c.value)) ?? clips[0];
    for (const track of this.tracks) {
      if (!track.setSequenceState) continue; // not defined yet: it calls `itemChanged` when it is
      track.setSequenceState({ narrow: this.narrow, top: track.pinned ? top : undefined });
      if (track.pinned) top += track.offsetHeight;
      for (const clip of track.clips) clip.setSequenceState?.({
        locked: track.locked, muted: track.muted, selected: selected.has(clip.value), tabbable: clip === this.active,
        times: this.i18n.t("sequenceClipTimes", { from: this.inWords(clip.start), to: this.inWords(clip.end), length: this.inWords(clip.end - clip.start) }),
      });
    }
    this.pinnedHeight = top;
    setHostVars(this, { "--_bk-sequence-pinned": `${top}px` });
  }

  /** Writes the scroll place. The scroll event that follows finds nothing new, so it does not count as a scroll of the user. */
  private applyScroll() {
    const scroller = this.$(".scroller");
    if (!scroller || Math.abs(Math.abs(scroller.scrollLeft) - this.left) < 1) return;
    scroller.scrollLeft = this.rtl ? -this.left : this.left;
    this.left = Math.abs(scroller.scrollLeft);
  }

  /** Scrolls to a place of the content (px). */
  private scrollView(left: number) {
    this.left = clamp(left, 0, Math.max(0, this.width - this.view));
    // During an update, `updated` writes it.
    if (this.isUpdatePending) return;
    this.applyScroll();
    this.cover();
    this.redraw();
  }

  /** Renders the ruler again when the view leaves the rendered part. */
  private redraw() {
    if ((this.left < this.drawn.from && this.drawn.from > 0) || (this.left + this.view > this.drawn.to && this.drawn.to < this.width)) this.requestUpdate();
  }

  /** Scrolls the position into the view, when it is outside or at the edge. */
  private keepInView() {
    const x = this.x(this.time), edge = this.inset;
    if (x - edge < this.left + this.head) this.scrollView(x - edge - this.head);
    else if (x + edge > this.left + this.view) this.scrollView(x + edge - this.view);
  }

  private zoomSpan(from: number, to: number, width: number) {
    if (!(to > from) || !(width > 0)) return;
    this.anchor = { time: from, x: this.inset };
    this.zoom = clamp((width * this.perSecond) / ((to - from) * this.second), this.minZoom, this.maxZoom);
    // The zoom can stay the same: then only the place changes.
    this.scrollView(from * this.unit);
    if (!this.isUpdatePending) this.anchor = undefined;
  }

  /** A zoom by the user. `x` is the place of the view that stays (px). */
  private zoomBy(factor: number, x?: number) {
    const zoom = clamp(this.zoom * factor, this.minZoom, this.maxZoom);
    if (zoom === this.zoom || !(this.view > 0)) return;
    if (this.isUpdatePending) this.performUpdate();
    this.anchor = x === undefined ? this.still() : { time: this.timeOf(x), x: x - this.head };
    this.zoom = zoom;
    this.viewChanged();
  }

  /** Fires `viewchange`, at most once in a frame. */
  private viewChanged() {
    this.viewFrame ||= requestAnimationFrame(() => {
      this.viewFrame = 0;
      emitDetail<SequenceView>(this, "viewchange", { zoom: this.zoom, from: this.inside(this.timeOf(this.head)), to: this.inside(this.timeOf(this.view)) });
    });
  }

  private shownX = 0;
  /** Moves the position. Nothing renders. */
  private move(now = false) {
    const x = this.x(this.time), before = this.shownX;
    this.shownX = x;
    const handle = this.$(".handle");
    if (!handle) return;
    for (const el of [handle, this.$(".position")!]) el.style.setProperty("--_bk-sequence-x", `${x}px`);
    this.cover();
    if (this.playing && this.follow && !this.dragging && this.view > 0) {
      const inView = (at: number) => at >= this.left + this.head && at <= this.left + this.view;
      if (!inView(x) && inView(before)) this.scrollView(x - this.head - (this.view - this.head) * LEAD);
    }
    // A focused slider would tell each new time while the app plays.
    if (this.playing && !this.dragging && (this.shadowRoot?.activeElement === handle || (!now && Math.abs(this.time - this.spoken) < SPEAK_EVERY * this.perSecond))) return;
    this.say(handle);
  }

  /** Hides the position while it is below the heads of the tracks. */
  private cover() {
    this.$(".position")?.classList.toggle("covered", this.shownX < this.left + this.head);
  }

  private say(handle: HTMLElement) {
    this.spoken = this.time;
    handle.setAttribute("aria-valuenow", String(this.time));
    handle.setAttribute("aria-valuetext", this.inWords());
  }

  /** A time for a screen reader: "1 minute, 5 seconds, 12 frames". */
  private inWords(time = this.time) {
    if (this.format) return this.format(time);
    const locale = this.i18n.locale, rate = this.perSecond;
    if (rate <= 1) return spokenTime(locale, time / rate, decimals(this.smallest / rate));
    const second = countedRate(rate), all = Math.floor(time + 1e-6), frames = all % second;
    const seconds = Math.floor(all / second);
    return [seconds || !frames ? spokenTime(locale, seconds, 0) : "", frames ? this.i18n.t("sequenceFrames", { count: frames }) : ""].filter(Boolean).join(", ");
  }

  /** The text of a tick. The ticks are `major` units apart: whole seconds need no frames and no decimals. */
  private write(time: number, major: number) {
    if (this.format) return this.format(time);
    const rate = countedRate(this.perSecond), locale = this.i18n.locale;
    if (major >= rate) return formatTimecode(time, { rate, locale, style: "clock", digits: 0 });
    return formatTimecode(time, { rate, locale, ...(rate <= 1 && { digits: decimals(major / rate) }) });
  }

  /** The user moves the position. */
  private seek(time: number) {
    const before = this.time;
    this.currentTime = this.inside(roundToStep(time, this.smallest));
    if (this.time === before) return false;
    this.move(true);
    this.dispatchEvent(new Event("seeking"));
    return true;
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || !(this.duration > 0)) return;
    const forward = this.rtl ? -1 : 1, step = this.smallest;
    const by: Record<string, number> = { ArrowUp: step, ArrowDown: -step, ArrowRight: step * forward, ArrowLeft: -step * forward, PageUp: this.perSecond, PageDown: -this.perSecond, Home: -Infinity, End: Infinity };
    if (e.key in by) {
      e.preventDefault();
      const next = clamp(this.time + by[e.key], 0, this.duration);
      if (!this.seek(next)) return;
      const left = this.left;
      this.keepInView();
      if (this.left !== left) this.viewChanged();
      if (this.playing) this.say(e.currentTarget as HTMLElement);
      this.dispatchEvent(new Event("seeked"));
    } else this.zoomKey(e);
  }

  private zoomKey(e: KeyboardEvent) {
    if (e.key === "+" || e.key === "=" || e.key === "-") {
      e.preventDefault();
      this.zoomBy(e.key === "-" ? 1 / ZOOM_STEP : ZOOM_STEP);
    } else if (e.key === "0") {
      e.preventDefault();
      this.fit();
      this.viewChanged();
    }
  }

  /** The clip of an event, or undefined for an event in a head or an empty lane. */
  private clipOf(e: Event) {
    return (e.target as Element).closest<BkSequenceClip>("bk-sequence-clip") ?? undefined;
  }

  /** Asks the app for a new selection, and sets it unless the app cancels the event. */
  private choose(clips: BkSequenceClip[], clip?: BkSequenceClip) {
    const values = clips.map((c) => c.value);
    if (values.length === this.selection.length && values.every((v) => this.selection.includes(v))) return;
    if (emitDetail<SequenceSelectDetail>(this, "select", { values, clip }, true)) this.selection = values;
  }

  private toggle(clip: BkSequenceClip) {
    this.origin = clip;
    this.choose(this.allClips().filter((c) => (c === clip) !== this.selection.includes(c.value)), clip);
  }

  /** Selects from the origin to a clip: every clip that touches the time of both, on their tracks and the tracks between. */
  private extend(clip: BkSequenceClip) {
    const origin = this.origin && this.allClips().includes(this.origin) ? this.origin : clip;
    this.origin = origin;
    const row = (c: BkSequenceClip) => this.tracks.indexOf(c.parentElement as BkSequenceTrack);
    const first = Math.min(row(origin), row(clip)), last = Math.max(row(origin), row(clip));
    const from = Math.min(origin.start, clip.start), to = Math.max(origin.end, clip.end);
    this.choose(this.tracks.slice(first, last + 1).flatMap((track) => track.clips.filter((c) => c === clip || c === origin || (c.start < to && c.end > from))), clip);
  }

  private onClick(e: MouseEvent) {
    const clip = this.clipOf(e);
    this.aim = undefined;
    if (!clip) {
      // An empty place of a lane clears the selection.
      if ((e.composedPath()[0] as Element).classList?.contains("lane") && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey) this.choose([]);
      return;
    }
    if (e.shiftKey) this.extend(clip);
    else if (e.ctrlKey || e.metaKey || this.selecting) this.toggle(clip);
    else { this.origin = clip; this.choose([clip], clip); }
  }

  private onFocusin(e: Event) {
    const clip = this.clipOf(e);
    this.aim = undefined;
    if (!clip || clip === this.active) return;
    this.active = clip;
    this.requestUpdate();
  }

  /** The controls in the head of a track, in their order. */
  private controls(track: BkSequenceTrack) {
    return ([...track.querySelectorAll<HTMLElement>(":scope > :is([slot=heading], [slot=actions])")]).filter((el) => !el.matches(":disabled, [disabled], [hidden]") && el.checkVisibility());
  }

  private onTracksKeydown(e: KeyboardEvent) {
    if (e.defaultPrevented) return;
    const clip = this.clipOf(e), forward = e.key === (this.rtl ? "ArrowLeft" : "ArrowRight"), back = e.key === (this.rtl ? "ArrowRight" : "ArrowLeft");
    if (!clip) {
      // In a head, the arrows go from control to control and to the first clip. A text field keeps its keys.
      if ((!forward && !back) || isEditableEvent(e)) return;
      const track = (e.target as Element).closest<BkSequenceTrack>("bk-sequence-track"), controls = track ? this.controls(track) : [];
      const at = controls.findIndex((el) => el.contains(e.target as Node));
      const next = at < 0 ? undefined : forward ? controls[at + 1] ?? track!.clips[0] : controls[at - 1];
      if (at >= 0) e.preventDefault();
      next?.focus();
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    if (e.altKey) return;
    if (mod && e.key.toLowerCase() === "a") {
      e.preventDefault();
      this.choose(this.allClips());
      return;
    }
    // Space alone stays free: in an editor it plays.
    if (e.key === " " && e.shiftKey && !mod) {
      e.preventDefault();
      this.toggle(clip);
      return;
    }
    const track = clip.parentElement as BkSequenceTrack, row = track.clips, all = this.allClips(), at = row.indexOf(clip);
    let next: BkSequenceClip | undefined, aim: number | undefined;
    if (forward) next = row[at + 1];
    else if (back) {
      if (!at && !e.shiftKey && !mod) {
        e.preventDefault();
        this.controls(track).at(-1)?.focus();
        return;
      }
      next = row[at - 1];
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const down = e.key === "ArrowDown", index = this.tracks.indexOf(track);
      const others = down ? this.tracks.slice(index + 1) : this.tracks.slice(0, index).reverse();
      const time = aim = this.aim ?? (clip.start + clip.end) / 2;
      const distance = (c: BkSequenceClip) => (time < c.start ? c.start - time : time >= c.end ? time - c.end + 1e-9 : 0);
      next = others.find((t) => t.clips.length)?.clips.reduce((best, c) => (distance(c) < distance(best) ? c : best));
    } else if (e.key === "Home") next = mod ? all[0] : row[0];
    else if (e.key === "End") next = (mod ? all : row).at(-1);
    else {
      if (!mod && !e.shiftKey || e.key === "+") this.zoomKey(e);
      return;
    }
    e.preventDefault();
    if (!next) return;
    next.focus({ preventScroll: true });
    this.aim = aim;
    const left = this.left;
    this.show(next);
    if (this.left !== left) this.viewChanged();
    if (e.shiftKey) {
      this.origin ??= clip;
      this.extend(next);
    } else if (!mod || e.key === "Home" || e.key === "End") {
      this.origin = next;
      this.choose([next], next);
    }
  }

  private onPointerdown(e: PointerEvent) {
    if (e.button !== 0 || !(this.duration > 0) || this.dragging || (e.target as Element).classList.contains("corner")) return;
    e.preventDefault(); // no text selection
    const handle = this.$(".handle")!, ruler = e.currentTarget as HTMLElement;
    handle.focus({ preventScroll: true });
    const before = this.time;
    // The box of the view does not move during a drag.
    const box = this.$(".scroller")!.getBoundingClientRect(), rtl = this.rtl;
    const at = (clientX: number) => (rtl ? box.right - clientX : clientX - box.left);
    // A press on the handle does not move it. The drag keeps the distance of the pointer from the line.
    const grab = e.composedPath().includes(handle) ? at(e.clientX) - (this.x(before) - this.left) : 0;
    let x = at(e.clientX) - grab, raf = 0, moved = false;
    this.dragging = true;
    ruler.classList.add("dragging");
    const seek = () => { if (this.seek(this.timeOf(clamp(x, this.head, this.view)))) moved = true; };
    // Outside the view the content scrolls, faster with the distance.
    const scroll = () => {
      raf = 0;
      const out = x < this.head ? x - this.head : x > this.view ? x - this.view : 0;
      if (!out) return;
      const left = this.left;
      this.scrollView(left + clamp(out / 4, -this.view / 8, this.view / 8));
      if (this.left === left) return;
      this.viewChanged();
      seek();
      raf = requestAnimationFrame(scroll);
    };
    if (!e.composedPath().includes(handle)) seek();
    followPointer(e, ruler, (clientX) => {
      x = at(clientX) - grab;
      seek();
      raf ||= requestAnimationFrame(scroll);
    }, (cancelled) => {
      cancelAnimationFrame(raf);
      this.dragging = false;
      ruler.classList.remove("dragging");
      if (cancelled && this.time !== before) {
        this.currentTime = before;
        this.move(true);
        this.dispatchEvent(new Event("seeking"));
      }
      if (moved) this.dispatchEvent(new Event("seeked"));
    });
  }

  private onScroll() {
    const left = Math.abs(this.$(".scroller")!.scrollLeft);
    // The element scrolled itself, or the scroll is vertical.
    if (Math.abs(left - this.left) < 1) return;
    this.left = left;
    this.cover();
    this.redraw();
    this.viewChanged();
  }

  private onWheel(e: WheelEvent) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    this.zoomBy(Math.exp(-clamp(px, -200, 200) * 0.002), this.viewX(e.clientX));
  }

  /** The visible part of the ruler and one view on each side. */
  private ruler() {
    const { unit, view } = this;
    if (!(unit > 0) || !(view > 0) || !(this.duration > 0)) return nothing;
    const from = Math.max(0, this.left - view), to = Math.min(this.width, this.left + 2 * view);
    this.drawn = { from, to };
    const fitting = (text: string) => ((text.length + 2) * this.digit) / unit;
    const pick = (width: number) => rulerTicks(this.perSecond, this.smallest, width, TICK_ROOM / unit);
    let ticks = pick(fitting(this.write(this.duration, Infinity)));
    // Parts of a second have a longer text.
    if (ticks.major < countedRate(this.perSecond)) ticks = pick(fitting(this.write(this.duration, ticks.major)));
    const { major, minor } = ticks;
    const each = Math.round(major / minor);
    const start = Math.round(from);
    const labels = [];
    let d = "";
    for (let i = Math.max(0, Math.floor((from - this.start) / unit / minor)); ; i++) {
      const time = roundToStep(i * minor, minor);
      const x = this.x(time);
      if (time > this.duration + 1e-9 || x > to) break;
      const labelled = i % each === 0;
      // Half a px: a line of one px then fills one px.
      d += `M${x - start + 0.5} ${labelled ? 0 : 5}V10`;
      if (labelled) labels.push(html`<span class="label" part="tick-label" style=${styleMap({ "--_bk-sequence-at": `${x}px` })}>${this.write(time, major)}</span>`);
    }
    return html`${labels}<svg viewBox="0 0 ${Math.max(1, Math.round(to - from))} 10" preserveAspectRatio="none" style=${styleMap({ "--_bk-sequence-at": `${start}px`, "--_bk-sequence-span": `${Math.max(1, Math.round(to - from))}px` })}><path d=${d}></path></svg>`;
  }

  render() {
    return html`<div class="scroller" part="scroller" role="group" aria-label=${this.label || this.i18n.t("sequence")} @scroll=${this.onScroll} @wheel=${this.onWheel}>
      <span class="probes" aria-hidden="true"><span class="probe"></span><span class="probe wide"></span><span class="probe narrow"></span></span>
      <div class="content">
        <div class="ruler" part="ruler" @pointerdown=${this.onPointerdown}>
          <div class="ticks" aria-hidden="true">${this.ruler()}</div>
          <div class="corner"></div>
          <div class="handle" part="handle" role="slider" tabindex="0" data-bk-leaves-space aria-label=${this.i18n.t("sequencePosition")}
            aria-valuemin="0" aria-valuemax=${this.duration} aria-valuenow=${this.time} aria-valuetext=${this.inWords()} @keydown=${this.onKeydown}><span class="knob"></span></div>
        </div>
        <div class="tracks" role=${this.tracks.length ? "grid" : nothing} aria-label=${this.tracks.length ? this.i18n.t("sequenceTracks") : nothing} aria-multiselectable=${this.tracks.length ? "true" : nothing}
        @click=${this.onClick} @focusin=${this.onFocusin} @keydown=${this.onTracksKeydown}><slot @slotchange=${() => this.requestUpdate()}></slot></div>
        <span class="position" part="position"></span>
      </div>
    </div>`;
  }
}

define("bk-sequence", BkSequence);

declare global {
  interface HTMLElementTagNameMap { "bk-sequence": BkSequence; }
}
