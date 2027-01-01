import { css, html, isServer, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { formatTimecode } from "../format.js";
import { LocalizeController } from "../i18n.js";
import { isEditableEvent } from "../shortcuts.js";
import { emitDetail } from "../internal/events.js";
import { announce } from "../internal/announcer.js";
import { INTERACTIVE, edgeSpeed, suppressClick } from "../internal/drag.js";
import { EventDrag, arrowStep } from "../internal/event-move.js";
import { handleMenu, handleMenuStyles, openHandleMenu } from "../internal/handle-menu.js";
import { setHostVars } from "../internal/host-vars.js";
import { moveRoom, nextTarget, placeOn, snapTo, tidy, trimRoom } from "../internal/sequence-edit.js";
import { gatherClips, sameGroup } from "../internal/sequence-groups.js";
import { SequenceInsert } from "../internal/sequence-insert.js";
import { countedRate, decimals, roundToStep, rulerTicks, spokenTime } from "../internal/sequence-time.js";
import { keptLength } from "../internal/resolve-length.js";
import { lightDom, resizeObserver } from "../internal/server.js";
import { followPointer } from "../internal/slider.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/horizontal-align-center.js";
import "../icons/set/keyboard-double-arrow-left.js";
import "../icons/set/keyboard-double-arrow-right.js";
import "#bk/i18n/parts/en/components/bk-sequence.js";
import "#bk/i18n/parts/de/components/bk-sequence.js";
const VIEW_ONLY = /^(zoom|marks|playing|follow)$/;
const NEAR_SCROLL = 2.75;
const WORDS = ["format", "rate", "step"];
const STALE_MS = 1e3;
const deepActive = () => {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement)
    el = el.shadowRoot.activeElement;
  return el ?? void 0;
};
const HIDDEN_CLIP = { gathered: true, locked: false, muted: false, times: "", tabbable: false, ripple: false, hint: "" };
const ZOOM_STEP = 1.25;
const LEAD = 0.1;
const SPEAK_EVERY = 1;
const FREE_EVENTS = ["keydown", "keyup", "pointermove"];
const EVERYWHERE = { min: -Infinity, max: Infinity };
const TICK_ROOM = 6;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
class BkSequence extends BkElement {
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
    marks: { attribute: false },
    snap: {},
    gather: { type: Boolean, reflect: true },
    incoming: { attribute: false },
    newTracks: { type: Boolean, reflect: true, attribute: "new-tracks" },
    uncontrolled: { type: Boolean, reflect: true },
    label: {}
  };
  i18n = new LocalizeController(this);
  time = 0;
  spoken = 0;
  frame = 0;
  viewFrame = 0;
  dragging = false;
  /** Lengths in px, from the probe: one second at zoom 1, one digit of the ruler, the space before the time 0. */
  second = 48;
  digit = 7;
  inset = 0;
  /** Width of the heads of the tracks, px. 0 without tracks. */
  head = 0;
  /** The width of the heads from the tokens, at full width and in a narrow view. */
  heads = { wide: 0, narrow: 0 };
  /** The distance where a clip snaps, px. */
  reach = 8;
  /** The width below which a clip goes into a group, px. */
  least = 24;
  /** Width of the view, px. */
  view = 0;
  /** Distance of the view from the start of the content, px. */
  left = 0;
  /** Px for one unit. */
  unit = 0;
  /** Room for a text of the ruler, px. */
  room = 0;
  /** The rendered part of the ruler, px. */
  drawn = { from: 0, to: 0 };
  /** The time that keeps its place in the view at the next change of the zoom. `x` counts from the heads. */
  anchor;
  /** A call of `fit()` or `zoomTo()` before the element had a size. */
  zoomLater;
  ro = resizeObserver(() => this.measure());
  /** The heights of the pinned tracks, px. The observer keeps them, so an update does not read the layout. */
  heights = /* @__PURE__ */ new Map();
  heightRo = resizeObserver((entries) => {
    let changed = false;
    for (const track of entries.map((e) => e.target)) {
      if (!this.heights.has(track)) {
        this.heightRo.unobserve(track);
        continue;
      }
      const height = track.offsetHeight;
      changed ||= height !== this.heights.get(track);
      this.heights.set(track, height);
    }
    if (changed)
      this.renderView();
  });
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
    this.marks = [];
    this.snap = "on";
    this.gather = false;
    this.newTracks = false;
    this.uncontrolled = false;
    this.label = "";
  }
  static styles = [base, handleMenuStyles, css`
    :host { display: flex; flex-direction: column; contain: inline-size; --_bk-sequence-ruler: calc(max(var(--bk-sequence-ruler-height, var(--bk-control-md)), var(--bk-target-min)) + var(--_bk-sequence-marks, 0px)); }
    /* The grid stretches the content to the height of a host with a fixed height. */
    .scroller { position: relative; display: grid; flex: 1 1 auto; min-block-size: 0; overflow: auto; overscroll-behavior-inline: contain; touch-action: pan-x pan-y;
      /* The focus scrolls a clip out from below the ruler, the pinned tracks and the heads. */
      scroll-padding-inline: var(--_bk-sequence-start, 0px) var(--bk-space-3); scroll-padding-block-start: calc(var(--_bk-sequence-ruler) + var(--_bk-sequence-pinned, 0px)); }
    .content { position: relative; isolation: isolate; min-inline-size: 100%; }
    .ruler {
      position: sticky; inset-block-start: 0; z-index: 4; block-size: var(--_bk-sequence-ruler); cursor: pointer; touch-action: none; user-select: none;
      background: var(--bk-sequence-ruler-bg, var(--bk-layer-sticky-bg)); color: var(--bk-sequence-ruler-fg, var(--bk-text-muted));
      border-block-end: var(--bk-border-width) solid var(--bk-line);
      font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-variant-numeric: tabular-nums;
    }
    .ticks { position: absolute; inset: var(--_bk-sequence-marks, 0px) 0 0; }
    .marks { position: absolute; inset: 0 0 auto; block-size: var(--_bk-sequence-marks, 0px); }
    .mark {
      position: absolute; inset-block: var(--bk-space-0) 0; inset-inline-start: var(--_bk-sequence-at); max-inline-size: var(--_bk-sequence-span); display: flex; align-items: center; padding-inline: var(--bk-space-1);
      border-inline-start: var(--bk-border-width) solid var(--_bk-sequence-mark-solid); color: var(--_bk-sequence-mark-text); font-weight: var(--bk-weight-medium);
    }
    .mark span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mark.part { inline-size: var(--_bk-sequence-span); background: var(--_bk-sequence-mark-soft); }
    /* Behind the clips: the lanes have no background. */
    .lines { position: absolute; inset: var(--_bk-sequence-ruler) 0 0; pointer-events: none; }
    .line { position: absolute; inset-block: 0; inset-inline-start: var(--_bk-sequence-at); inline-size: var(--bk-border-width); background: color-mix(in oklch, var(--_bk-sequence-mark-solid) 50%, transparent); }
    .line.unnamed { background: color-mix(in oklch, var(--_bk-sequence-mark-solid) 20%, transparent); }
    .neutral { --_bk-sequence-mark-soft: var(--bk-neutral-soft); --_bk-sequence-mark-text: var(--bk-neutral-text); --_bk-sequence-mark-solid: var(--bk-neutral-solid); }
    .accent { --_bk-sequence-mark-soft: var(--bk-accent-soft); --_bk-sequence-mark-text: var(--bk-accent-text); --_bk-sequence-mark-solid: var(--bk-accent-solid); }
    .info { --_bk-sequence-mark-soft: var(--bk-info-soft); --_bk-sequence-mark-text: var(--bk-info-text); --_bk-sequence-mark-solid: var(--bk-info-solid); }
    .success { --_bk-sequence-mark-soft: var(--bk-success-soft); --_bk-sequence-mark-text: var(--bk-success-text); --_bk-sequence-mark-solid: var(--bk-success-solid); }
    .warning { --_bk-sequence-mark-soft: var(--bk-warning-soft); --_bk-sequence-mark-text: var(--bk-warning-text); --_bk-sequence-mark-solid: var(--bk-warning-solid); }
    .danger { --_bk-sequence-mark-soft: var(--bk-danger-soft); --_bk-sequence-mark-text: var(--bk-danger-text); --_bk-sequence-mark-solid: var(--bk-danger-solid); }
    .attention { --_bk-sequence-mark-soft: var(--bk-attention-soft); --_bk-sequence-mark-text: var(--bk-attention-text); --_bk-sequence-mark-solid: var(--bk-attention-solid); }
    .label { position: absolute; inset-block-start: var(--bk-space-0); inset-inline-start: var(--_bk-sequence-at); white-space: nowrap; unicode-bidi: plaintext; }
    svg { position: absolute; inset-block-end: 0; inset-inline-start: var(--_bk-sequence-at); inline-size: var(--_bk-sequence-span); block-size: var(--bk-space-2-5); overflow: visible; pointer-events: none; }
    :host(:dir(rtl)) svg { scale: -1 1; }
    path { fill: none; stroke: var(--bk-sequence-ruler-line, var(--bk-line-strong)); stroke-width: var(--bk-border-width); }
    /* Above the heads of the tracks: the ruler scrolls below it. */
    .corner { position: sticky; inset-inline-start: 0; z-index: 1; inline-size: var(--_bk-sequence-head, 0px); block-size: 100%; background: inherit; cursor: default; }
    ::slotted(:not(bk-sequence-track)) { margin-inline-start: var(--_bk-sequence-start, 0px); inline-size: var(--_bk-sequence-length, 0px); }
    /* The proposed times of a clip that moves. */
    .times {
      position: absolute; inset-block: calc(var(--_bk-sequence-marks, 0px) + var(--bk-space-0)) auto; inset-inline-start: var(--_bk-sequence-at, 0px); padding-inline: var(--bk-space-1-5); border-radius: var(--bk-radius-xs); white-space: nowrap; pointer-events: none;
      background: var(--bk-sequence-times-bg, var(--bk-text)); color: var(--bk-sequence-times-fg, var(--bk-surface)); font-weight: var(--bk-weight-medium); unicode-bidi: plaintext;
    }
    .times:empty { display: none; }
    /* The cursor of a drag. It is on an own layer above all clips: a cursor that the clips inherit makes the browser compute all their styles again. */
    .cursor { position: absolute; inset: 0; z-index: 5; display: none; }
    :is(.moving, .trimming) .cursor { display: block; }
    .moving .cursor { cursor: grabbing; }
    .trimming .cursor { cursor: ew-resize; }
    .refused .cursor { cursor: not-allowed; }
    .handle, .position { position: absolute; inset-inline-start: 0; translate: var(--_bk-sequence-x, 0px); }
    :host(:dir(rtl)) :is(.handle, .position) { translate: calc(-1 * var(--_bk-sequence-x, 0px)); }
    .position {
      inset-block: var(--_bk-sequence-ruler) 0; z-index: 3; inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2);
      background: var(--bk-sequence-position, var(--bk-accent-solid)); pointer-events: none;
    }
    /* The target where a clip snaps: above the position, so it shows there too. */
    .snap { position: absolute; z-index: 3; inset-block: var(--_bk-sequence-ruler) 0; inset-inline-start: var(--_bk-sequence-at, 0px); inline-size: var(--bk-space-0); margin-inline-start: calc(var(--bk-space-0) / -2); background: var(--bk-sequence-snap-line, var(--bk-text)); pointer-events: none; }
    /* The gap for a new track: a line over the whole width, thick where the clips go. */
    .new-track { position: absolute; z-index: 3; inset-inline: var(--_bk-sequence-head, 0px) 0; inset-block-start: calc(var(--_bk-sequence-top, 0px) - var(--bk-space-0) / 2); block-size: var(--bk-space-0); background: var(--bk-sequence-new-track, var(--bk-accent-solid)); pointer-events: none; }
    .new-track::after { content: ""; position: absolute; inset-block: calc(-1 * var(--bk-space-0)); inset-inline-start: calc(var(--_bk-sequence-at, 0px) - var(--_bk-sequence-head, 0px)); inline-size: var(--_bk-sequence-span, 0px); border-radius: var(--bk-radius-xs); background: inherit; }
    .new-track:not(.shown) { display: none; }
    /* It takes the keys while new items are picked up. Its focus shows at their place. */
    .holder { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; outline: none; }
    .frame {
      position: absolute; z-index: 3; inset-inline-start: var(--_bk-sequence-at, 0px); inset-block-start: var(--_bk-sequence-top, 0px); inline-size: var(--_bk-sequence-span, 0px); block-size: var(--_bk-sequence-high, 0px); pointer-events: none;
      border: var(--bk-border-width) solid var(--bk-sequence-frame, var(--bk-accent-solid)); background: color-mix(in oklch, var(--bk-sequence-frame, var(--bk-accent-solid)) 12%, transparent);
    }
    .frame:not(.shown) { display: none; }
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
    .probe.reach { inline-size: var(--bk-sequence-snap, var(--bk-space-2)); }
    .probe.gather { inline-size: var(--bk-sequence-gather, var(--bk-target-min)); }
    .probes { position: absolute; inline-size: 0; block-size: 0; overflow: hidden; }
    @media (forced-colors: active) { .position, .knob, .handle::after { background: Highlight; } .snap, .line, .new-track { background: CanvasText; } path { stroke: CanvasText; } }
  `];
  /** The position, in units. The app can set it on each frame: the element moves the position without a render. */
  get currentTime() {
    return this.time;
  }
  set currentTime(value) {
    const next = this.inside(value);
    if (next === this.time)
      return;
    this.time = next;
    if (this.frame || isServer || !this.isConnected)
      return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.move();
    });
  }
  /** True while the user drags the position. */
  get seeking() {
    return this.dragging;
  }
  /** Shows the whole duration. */
  fit() {
    if (!this.readyToZoom(() => this.fit()))
      return;
    this.zoomSpan(0, this.duration, this.view - this.start - this.room - 1);
  }
  /** Shows the part between two times as large as possible. */
  zoomTo(from, to) {
    if (!this.readyToZoom(() => this.zoomTo(from, to)))
      return;
    this.zoomSpan(from, to, this.view - this.start - this.inset);
  }
  /** Scrolls so that a time is in the middle of the view. */
  scrollToTime(time) {
    this.scrollView(this.x(time) - (this.head + this.view) / 2);
  }
  /** Scrolls a clip into the view. */
  reveal(value) {
    const clip = this.allClips().find((c) => c.value === value);
    if (clip)
      this.show(clip);
  }
  show(clip, { start, end } = this.groupOf(clip) ?? clip, track = clip.parentElement) {
    const scroller = this.$(".scroller");
    const from = this.x(start) - this.inset - this.head, to = this.x(end) + this.inset - this.view;
    if (from < this.left || to - from > 0)
      this.scrollView(from);
    else if (to > this.left)
      this.scrollView(to);
    const box = (track === clip.parentElement && !this.groupOf(clip) ? clip : track).getBoundingClientRect(), area = scroller.getBoundingClientRect();
    const top = this.$(".ruler").getBoundingClientRect().bottom + this.pinnedHeight;
    if (track?.pinned)
      return;
    if (box.top < top)
      scroller.scrollTop -= top - box.top;
    else if (box.bottom > area.top + scroller.clientHeight)
      scroller.scrollTop += box.bottom - area.top - scroller.clientHeight;
  }
  /** Stops what the user does now. The clips go back to their times, a frame goes away, and no `move`, `trim` or `select` fires. */
  cancel() {
    if (this.inserting.by)
      this.stopInsert(true);
    if (this.framing.busy)
      this.framing.cancel();
    if (this.drag.busy)
      this.drag.cancel();
    else
      this.finish(false);
  }
  /**
   * Moves the selected clips by a distance, or so that the first one starts `to` a time, and to another `track`. The limits and the `move` event are
   * those of a drag. True when a clip moved and the app accepted it.
   */
  moveSelection(step) {
    return this.change("clip", step);
  }
  /**
   * Moves one edge of the selected clips by a distance, or so that the edge of the first one is `to` a time. The limits and the `trim`
   * event are those of the keyboard. True when an edge moved and the app accepted it.
   */
  trimSelection(edge, step) {
    return this.change(edge, step);
  }
  /**
   * Puts new items at the nearest free place, as a drop does, and fires `insert`. Without a place in the options, they go to the position, on the first track
   * that accepts them. True when they have a place and the app accepted the event.
   */
  insertItems(items, { to = this.time, track, before } = {}) {
    this.cancel();
    this.syncTracks();
    this.inserting.start(items, "keys");
    const row = track ?? before, index = row === void 0 ? this.inserting.firstStop() : row === null ? this.tracks.length : this.tracks.findIndex((t) => t.value === row);
    const place = index === -1 ? void 0 : this.inserting.arrange(items, track === void 0 && before !== void 0 ? index - 0.5 : index, to);
    this.inserting.end();
    return !!place && this.insert(place, to);
  }
  /**
   * Picks up new items for a button of the app, for example "Add to the film" at a tile. The place shows at the position. The arrow keys move it and Enter inserts, or
   * the user taps a place on a track. The focus is in the sequence until then, and goes back. False when no track accepts the items.
   */
  pickUpItems(items) {
    this.cancel();
    this.syncTracks();
    const { inserting } = this;
    inserting.start(items, "keys");
    inserting.point(inserting.firstStop(), this.time, true);
    if (!inserting.place) {
      inserting.end();
      announce(this.i18n.t("sequenceNoPlace"), { source: this });
      return false;
    }
    this.opener = deepActive();
    this.requestUpdate();
    this.performUpdate();
    this.$(".holder")?.focus({ preventScroll: true });
    this.showPlace();
    announce([this.i18n.t("sequenceInsertPickedUp", this.itemsText(items)), inserting.replaces ? this.i18n.t("sequenceReplaceHint") : "", this.placeText(inserting.place)].filter(Boolean).join(" "), { source: this });
    return true;
  }
  change(part, { by = 0, to, track }, clip) {
    this.cancel();
    const clips = clip ? [clip] : this.allClips().filter((c) => this.selection.includes(c.value) && this.canChange(c, part));
    if (!clips.length)
      return false;
    const lead = clips.reduce((first, c) => c.start < first.start ? c : first);
    const distance = to === void 0 ? roundToStep(by, this.smallest) : roundToStep(to, this.smallest) - (part === "end" ? lead.end : lead.start);
    const row = track === void 0 ? void 0 : this.tracks.findIndex((t) => t.value === track);
    if (!Number.isFinite(distance) || row === -1)
      return false;
    this.begin(lead, "app", part);
    if (!this.propose(distance, row === void 0 ? 0 : row - this.rowOf(lead)))
      Object.assign(this.gesture, { delta: 0, rows: 0 });
    return this.finish(true);
  }
  /** The time at a horizontal place of the window (`clientX` of a pointer event), inside the duration. */
  timeAt(clientX) {
    return this.inside(this.timeOf(this.viewX(clientX)));
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated)
      this.observe();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancel();
    this.endPreview();
    this.ro.disconnect();
    this.heightRo.disconnect();
    this.heights.clear();
    this.scrolled = NaN;
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.viewFrame);
    this.frame = this.viewFrame = 0;
  }
  /** In a narrow view the heads show only the icon. */
  narrow = false;
  tracks = [];
  pinnedHeight = 0;
  /** The clip with the tab stop. */
  active;
  /** The clip where a range starts. */
  origin;
  /** The time that ↑ and ↓ keep on their way through the tracks. */
  aim;
  /** The group of each clip that is in one. */
  groups = /* @__PURE__ */ new Map();
  groupOf(clip) {
    return this.groups.get(clip);
  }
  /** The clip that shows a clip: itself, or the first one of its group. */
  shownFor(clip) {
    return this.groupOf(clip)?.clips[0] ?? clip;
  }
  /** The clips that a clip shows: itself, or its group. */
  membersOf(clip) {
    return this.groupOf(clip)?.clips ?? [clip];
  }
  spanOf(clip) {
    return this.groupOf(clip) ?? clip;
  }
  /** The clips of a track without those that are hidden in a group. */
  shownClips(track) {
    return track.clips.filter((c) => this.shownFor(c) === c);
  }
  /** Finds the groups at this zoom. A group that did not change stays the same object. */
  findGroups() {
    const before = this.groups;
    this.groups = /* @__PURE__ */ new Map();
    if (this.gather && this.unit > 0)
      for (const track of this.tracks) {
        const row = track.clips ?? [], nested = row.some((c) => c.within);
        for (const group of gatherClips(nested ? row.filter((c) => !c.outer) : row, this.least / this.unit, this.least / 4 / this.unit)) {
          const old = before.get(group.clips[0]), kept = old && sameGroup(old, group) ? old : group;
          for (const clip of kept.clips)
            for (const one of [clip, ...nested ? clip.parts ?? [] : []])
              this.groups.set(one, kept);
        }
      }
    for (const clip of /* @__PURE__ */ new Set([...before.keys(), ...this.groups.keys()]))
      if (before.get(clip) !== this.groups.get(clip))
        this.staleRows.add(clip.parentElement);
  }
  /** Zooms in so that the clips of a group are single again, and shows the first ones. */
  open(group) {
    const shortest = Math.min(...group.clips.map((c) => c.end - c.start).filter((length) => length > 0)), room = this.view - this.start - this.inset;
    const zoom = Math.max(room * this.perSecond / ((group.end - group.start) * this.second), (this.least + 1) * this.perSecond / (shortest * this.second));
    if (!Number.isFinite(zoom) || !(room > 0))
      return;
    this.zoomTo(group.start, group.start + room * this.perSecond / (zoom * this.second));
    this.viewChanged();
  }
  /** All clips, from the first track to the last, each in the order of the time. */
  allClips() {
    return this.tracks.flatMap((track) => track.clips ?? []);
  }
  findTracks() {
    return [...lightDom(this)?.children ?? []].filter((el) => el.localName === "bk-sequence-track");
  }
  /** The next update gives each track and each clip its state. */
  staleAll = true;
  /** The tracks whose clips get their state in the next update. */
  staleRows = /* @__PURE__ */ new Set();
  /** The words of the times of each clip. */
  words = /* @__PURE__ */ new WeakMap();
  /** An update without a property can have each reason, for example another language. */
  requestUpdate(...args) {
    if (args[0] === void 0)
      this.staleAll = true;
    super.requestUpdate(...args);
  }
  /** Renders the view again. The tracks and the clips keep their state. */
  renderView() {
    super.requestUpdate();
  }
  /** A track calls it when it changes, or when one of its clips or gaps does. The next update gives this track and its clips their state. @internal */
  itemChanged(track, own = false) {
    this.staleRows.add(track);
    if (own)
      this.heights.delete(track);
    super.requestUpdate();
  }
  /** The tracks as they are now, also before the next update. */
  syncTracks() {
    if (this.isUpdatePending)
      this.performUpdate();
    this.tracks = this.findTracks();
  }
  $(selector) {
    return this.renderRoot?.querySelector(selector) ?? null;
  }
  get rtl() {
    return this.matches(":dir(rtl)");
  }
  get perSecond() {
    return this.rate > 0 ? this.rate : 1;
  }
  get smallest() {
    return this.step && this.step > 0 ? this.step : this.perSecond > 1 ? 1 : 0.01;
  }
  get length() {
    return Math.max(0, Math.round(Math.max(this.duration, this.stretched) * this.unit)) || 0;
  }
  /** The end of the axis while clips that shift need more than the duration. 0 without such a change. */
  stretched = 0;
  /** The width of the lanes in units. The places of the clips are parts of it. */
  get basis() {
    return this.duration > 0 ? this.duration : 1e3;
  }
  /** Width of the content: the space before the time 0, the axis, and room for the last text of the ruler. */
  get width() {
    return this.start + this.length + this.room;
  }
  /** The place of the time 0 in the content: after the heads and a small space, px. */
  get start() {
    return this.head + this.inset;
  }
  inside(time) {
    if (!Number.isFinite(time))
      return 0;
    return Math.max(0, this.duration > 0 ? Math.min(time, this.duration) : time);
  }
  /** The place of a time in the content, in whole px. */
  x(time) {
    return Math.round(this.start + time * this.unit);
  }
  /** The time at a place of the view, not limited to the duration. */
  timeOf(viewX) {
    return this.unit > 0 ? (this.left + viewX - this.start) / this.unit : 0;
  }
  /** A `clientX` as a distance from the start of the view. */
  viewX(clientX) {
    const box = this.$(".scroller")?.getBoundingClientRect();
    return !box ? 0 : this.rtl ? box.right - clientX : clientX - box.left;
  }
  observe() {
    for (const el of this.renderRoot.querySelectorAll(".scroller, .probe"))
      this.ro.observe(el);
  }
  measure() {
    const probe = this.$(".probe"), scroller = this.$(".scroller");
    if (!probe || !scroller || !this.isConnected)
      return;
    const style = getComputedStyle(probe);
    const read = (value, fallback) => parseFloat(value) || fallback;
    const second = read(style.width, this.second), digit = read(style.height, this.digit), inset = read(style.marginInlineStart, this.inset), view = scroller.clientWidth;
    const width = (name) => read(getComputedStyle(this.$(`.probe.${name}`)).width, 0), wide = width("wide"), narrow = width("narrow");
    this.reach = width("reach");
    const least = width("gather");
    if (least !== this.least) {
      this.least = least;
      this.requestUpdate();
    }
    if (wide !== this.heads.wide || narrow !== this.heads.narrow) {
      this.heads = { wide, narrow };
      this.requestUpdate();
    }
    if (second === this.second && digit === this.digit && inset === this.inset && view === this.view)
      return;
    Object.assign(this, { second, digit, inset, view });
    this.requestUpdate();
    if (this.zoomLater && view > 0)
      void this.updateComplete.then(() => this.zoomLater?.());
  }
  willUpdate(changed) {
    if (changed.has("duration"))
      this.time = this.inside(this.time);
    this.zoom = clamp(this.zoom > 0 ? this.zoom : 1, this.minZoom, Math.max(this.minZoom, this.maxZoom));
    const before = this.unit;
    if (before > 0 && !this.anchor)
      this.anchor = this.still();
    this.tracks = this.findTracks();
    this.narrow = this.view > 0 && this.view < keptLength(this, "--bk-breakpoint-sm", 480);
    this.head = !this.tracks.length ? 0 : this.narrow ? this.heads.narrow : this.heads.wide;
    this.unit = this.zoom * this.second / this.perSecond;
    this.room = (this.write(this.duration, this.smallest).length + 2) * this.digit;
    if (before > 0 && before !== this.unit)
      this.left = this.x(this.anchor.time) - this.head - this.anchor.x;
    this.anchor = void 0;
    this.left = this.view > 0 ? clamp(this.left, 0, Math.max(0, this.width - this.view)) : 0;
  }
  /** What keeps its place at a change of the zoom: the position, or the middle of the view when the position is out of view. */
  still() {
    const at = this.x(this.time) - this.left;
    const x = at >= this.head && at <= this.view ? at : (this.head + this.view) / 2;
    return { time: this.timeOf(x), x: x - this.head };
  }
  firstUpdated() {
    this.observe();
  }
  updated(changed) {
    this.readHeights();
    this.$(".content").style.inlineSize = `${this.width}px`;
    const others = [...lightDom(this)?.children ?? []].some((el) => el.localName !== "bk-sequence-track" && !el.slot);
    setHostVars(this, {
      "--_bk-sequence-length": others ? `${this.length}px` : "",
      "--_bk-sequence-start": `${this.start}px`,
      "--_bk-sequence-head": `${this.head}px`,
      "--_bk-sequence-marks": this.marks.some((m) => m.label) ? "var(--bk-sequence-marks-height, calc(var(--bk-space-5) + 15 * (var(--bk-text-px) - 1px)))" : ""
    });
    const unknown = this.staleAll;
    if (unknown || WORDS.some((name) => changed.has(name)))
      this.words = /* @__PURE__ */ new WeakMap();
    this.staleAll ||= [...changed.keys()].some((name) => !VIEW_ONLY.test(String(name)));
    this.syncItems();
    this.checkGesture();
    this.inserting.refresh();
    this.syncNear();
    this.placePosition();
    const moved = !(Math.abs(this.scrolled - this.left) < 1);
    if (moved || this.left > 0 && (unknown || changed.has("duration")))
      this.applyScroll();
    if (changed.has("playing") && this.playing && this.follow)
      this.keepInView();
    this.move(true);
  }
  /** Gives the tracks and the clips what depends on the whole: the place of a pinned track, the times in words. Clips get it only in the rows that need it. */
  syncItems() {
    this.findGroups();
    const selected = new Set(this.framed ?? this.selection), before = this.active;
    if (!this.active || !this.tracks.includes(this.active.parentElement)) {
      const clips = this.allClips();
      this.active = clips.find((c) => selected.has(c.value)) ?? clips[0];
    }
    if (this.active && this.groupOf(this.active)) {
      const shown = this.shownFor(this.active);
      if (shown !== this.active && this.active.matches(":focus-within"))
        shown.focus({ preventScroll: true });
      this.active = shown;
    }
    if (this.active !== before) {
      for (const clip of [before, this.active])
        if (clip)
          this.staleRows.add(clip.parentElement);
    }
    const all = this.staleAll, rows = this.staleRows;
    this.staleAll = false;
    this.staleRows = /* @__PURE__ */ new Set();
    const tracks = this.tracks.filter((track) => track.setSequenceState);
    const hints = { move: this.i18n.t("sequenceClipHint"), end: this.i18n.t("sequenceClipHintEnd") };
    let top = 0;
    for (const track of tracks) {
      track.setSequenceLane(this.basis * this.unit);
      track.setSequenceState({ narrow: this.narrow, top: track.pinned ? top : void 0 });
      if (track.pinned)
        top += this.heights.get(track);
      if (all || rows.has(track))
        this.syncRow(track, selected, hints);
    }
    this.pinnedHeight = top;
    setHostVars(this, { "--_bk-sequence-pinned": `${top}px` });
  }
  /** The update comes from a scroll. */
  scrolls = false;
  /** Tells the clips and the gaps which of them are in the view, or at most one view beside it. A scroll takes more of them in one go. `redraw` starts an update before the view leaves this part. */
  syncNear() {
    const { unit, view, left, start } = this, all = !(this.duration > 0) || !(unit > 0);
    if (!(view > 0))
      return;
    const beside = view * (this.scrolls ? NEAR_SCROLL : 1), from = (left - beside - start) / unit, to = (left + view + beside - start) / unit;
    this.scrolls = false;
    for (const track of this.tracks)
      for (const item of track.children) {
        if (!item.setSequenceNear)
          continue;
        const clip = item.localName === "bk-sequence-clip" ? item : void 0, span = clip ? clip.previewSpan ?? this.spanOf(clip) : item;
        item.setSequenceNear(all || span.end >= from && span.start <= to);
      }
    this.syncSlides();
  }
  /** The scroll place at the last `syncSlides()`. */
  slidAt = 0;
  /** Tells the clips at the start of the view that their name slides along, a quarter of a view before they need it. */
  syncSlides() {
    const { unit, view, left, inset } = this, beside = view / 4, from = (left - inset - beside) / unit, to = (left - inset + beside) / unit;
    if (!(unit > 0) || !(view > 0))
      return;
    this.slidAt = left;
    for (const track of this.tracks)
      for (const clip of track.children) {
        if (clip.localName !== "bk-sequence-clip" || !clip.setSequenceSlides)
          continue;
        const span = clip.previewSpan ?? this.spanOf(clip);
        clip.setSequenceSlides(span.start <= to && span.end >= from);
      }
  }
  /** Reads the height of a new pinned track, before the sequence writes. */
  readHeights() {
    const pinned = this.tracks.filter((track) => typeof track.setSequenceState === "function" && track.pinned);
    for (const track of this.heights.keys())
      if (!pinned.includes(track)) {
        this.heights.delete(track);
        this.heightRo.unobserve(track);
      }
    for (const track of pinned)
      if (!this.heights.has(track)) {
        this.heights.set(track, track.offsetHeight);
        this.heightRo.observe(track);
      }
  }
  syncRow(track, selected, hints) {
    const { clips: row, gaps, locked, ripple } = track, { basis } = this, muted = track.muted || track.invisible;
    for (const gap of gaps)
      gap.setSequenceState?.({ basis });
    const containers = /* @__PURE__ */ new Map();
    if (row.some((c) => c.within)) {
      for (const clip of track.children)
        if (clip.localName === "bk-sequence-clip" && !clip.within && !containers.has(clip.value))
          containers.set(clip.value, clip);
    }
    const outerOf = (clip) => clip.within ? containers.get(clip.within) : void 0;
    const before = /* @__PURE__ */ new Map(), after = /* @__PURE__ */ new Map(), last = /* @__PURE__ */ new Map();
    for (const clip of row) {
      const outer = outerOf(clip), peer = last.get(outer);
      if (peer) {
        before.set(clip, peer);
        after.set(peer, clip);
      }
      last.set(outer, clip);
    }
    for (const clip of row) {
      if (!clip.setSequenceState)
        continue;
      const group = this.groupOf(clip);
      if (group && group.clips[0] !== clip) {
        clip.setSequenceState({ ...HIDDEN_CLIP, basis, selected: selected.has(clip.value) });
        continue;
      }
      if (group) {
        const count = group.clips.length, chosen = group.clips.filter((c) => selected.has(c.value)).length;
        clip.setSequenceState({
          group,
          groupLabel: this.i18n.t("sequenceGroup", { count }),
          locked,
          muted,
          selected: chosen === count,
          partly: chosen > 0 && chosen < count,
          tabbable: clip === this.active,
          ripple,
          basis,
          hint: this.i18n.t("sequenceGroupHint"),
          times: this.timesText(group)
        });
        continue;
      }
      const outer = outerOf(clip), follows = ripple && !outer;
      clip.setSequenceState({
        ...selected.has(clip.value) && this.besides(clip, before.get(clip), after.get(clip), selected, outer ? [] : gaps),
        locked,
        muted,
        selected: selected.has(clip.value),
        tabbable: clip === this.active,
        ripple: follows,
        nested: outer?.tone,
        basis,
        hint: [this.canMove(clip) ? follows ? hints.end : hints.move : "", this.momentsText(clip)].filter(Boolean).join(" "),
        times: [outer ? this.i18n.t("sequenceWithin", { item: this.nameOf(outer) }) : "", this.timesOf(clip)].filter(Boolean).join(", ")
      });
    }
  }
  /** The times of a clip in words. They stay until the clip has other times. */
  timesOf(clip) {
    const { start, end } = clip, known = this.words.get(clip);
    if (known && known.start === start && known.end === end)
      return known.text;
    const text = this.timesText(clip);
    this.words.set(clip, { start, end, text });
    return text;
  }
  timesText({ start, end }) {
    return this.i18n.t("sequenceClipTimes", { from: this.inWords(start), to: this.inWords(end), length: this.inWords(end - start) });
  }
  /** The moments of a clip that have a label, in words. */
  momentsText(clip) {
    const items = (clip.moments ?? []).filter((m) => m.label && m.at >= 0 && clip.start + m.at <= clip.end).map((m) => `${m.label} (${this.inWords(clip.start + m.at)})`);
    return items.length ? this.i18n.t("sequenceMoments", { items: new Intl.ListFormat(this.i18n.locale, { type: "unit" }).format(items) }) : "";
  }
  /** The time beside a selected clip. Two selected neighbours share it, and so do the two sides of a button in the gap. */
  besides(clip, before, after, selected, gaps) {
    const share = (from, to, other) => {
      const free = Math.max(0, to - from), button = gaps.some((gap) => gap.end > from && gap.start < to);
      return { gap: button || selected.has(other.value) ? free / 2 : free, keep: button || selected.has(other.value) ? 0 : other.end - other.start, button };
    };
    const a = before && share(before.end, clip.start, before), b = after && share(clip.end, after.start, after);
    return { gapBefore: a?.gap, keepBefore: a?.keep, buttonBefore: a?.button, gapAfter: b?.gap, keepAfter: b?.keep, buttonAfter: b?.button };
  }
  /** The scroll place of the view as the element knows it, px. */
  scrolled = 0;
  /** Writes the scroll place. The scroll event that follows finds nothing new, so it does not count as a scroll of the user. */
  applyScroll() {
    const scroller = this.$(".scroller");
    if (!scroller)
      return;
    this.scrolled = Math.abs(scroller.scrollLeft);
    if (Math.abs(this.scrolled - this.left) < 1)
      return;
    scroller.scrollLeft = this.rtl ? -this.left : this.left;
    this.left = this.scrolled = Math.abs(scroller.scrollLeft);
  }
  /** Scrolls to a place of the content (px). */
  scrollView(left) {
    this.left = clamp(left, 0, Math.max(0, this.width - this.view));
    if (this.isUpdatePending)
      return;
    this.applyScroll();
    this.cover();
    this.redraw();
  }
  /** Renders the ruler again when the view leaves the rendered part. */
  redraw() {
    if (this.left < this.drawn.from && this.drawn.from > 0 || this.left + this.view > this.drawn.to && this.drawn.to < this.width) {
      this.scrolls = true;
      this.renderView();
    }
  }
  /** Scrolls the position into the view, when it is outside or at the edge. */
  keepInView() {
    const x = this.x(this.time), edge = this.inset;
    if (x - edge < this.left + this.head)
      this.scrollView(x - edge - this.head);
    else if (x + edge > this.left + this.view)
      this.scrollView(x + edge - this.view);
  }
  /** Without a size, the element calls `later` when it has one. With an open update, the widths of the heads and of the ruler can be old. */
  readyToZoom(later) {
    this.zoomLater = this.view > 0 ? void 0 : later;
    if (this.zoomLater)
      return false;
    if (this.isUpdatePending)
      this.performUpdate();
    return true;
  }
  zoomSpan(from, to, width) {
    if (!(to > from) || !(width > 0))
      return;
    this.anchor = { time: from, x: this.inset };
    this.zoom = clamp(width * this.perSecond / ((to - from) * this.second), this.minZoom, this.maxZoom);
    this.scrollView(from * this.unit);
    if (!this.isUpdatePending)
      this.anchor = void 0;
  }
  /** A zoom by the user. `x` is the place of the view that stays (px). */
  zoomBy(factor, x) {
    const zoom = clamp(this.zoom * factor, this.minZoom, this.maxZoom);
    if (zoom === this.zoom || !(this.view > 0))
      return;
    if (this.isUpdatePending)
      this.performUpdate();
    this.anchor = x === void 0 ? this.still() : { time: this.timeOf(x), x: x - this.head };
    this.zoom = zoom;
    this.viewChanged();
  }
  /** Fires `viewchange`, at most once in a frame. */
  viewChanged() {
    this.viewFrame ||= requestAnimationFrame(() => {
      this.viewFrame = 0;
      emitDetail(this, "viewchange", { zoom: this.zoom, from: this.inside(this.timeOf(this.head)), to: this.inside(this.timeOf(this.view)) });
    });
  }
  shownX = 0;
  placedX;
  /** Writes the place of the position, when it is another one. */
  placePosition() {
    const x = this.x(this.time);
    if (x === this.placedX)
      return;
    this.placedX = x;
    for (const el of [this.$(".handle"), this.$(".position")])
      el.style.setProperty("--_bk-sequence-x", `${x}px`);
  }
  /** Moves the position. Nothing renders. */
  move(now = false) {
    const before = this.shownX, handle = this.$(".handle");
    this.shownX = this.x(this.time);
    if (!handle)
      return;
    const x = this.shownX;
    this.placePosition();
    this.cover();
    if (this.playing && this.follow && !this.dragging && this.view > 0) {
      const inView = (at) => at >= this.left + this.head && at <= this.left + this.view;
      if (!inView(x) && inView(before))
        this.scrollView(x - this.head - (this.view - this.head) * LEAD);
    }
    if (this.playing && !this.dragging && (this.shadowRoot?.activeElement === handle || !now && Math.abs(this.time - this.spoken) < SPEAK_EVERY * this.perSecond))
      return;
    this.say(handle);
  }
  /** Hides the position while it is below the heads of the tracks. */
  cover() {
    if (Math.abs(this.left - this.slidAt) > this.view / 8)
      this.syncSlides();
    this.$(".position")?.classList.toggle("covered", this.shownX < this.left + this.head);
  }
  say(handle) {
    this.spoken = this.time;
    handle.setAttribute("aria-valuenow", String(this.time));
    handle.setAttribute("aria-valuetext", this.positionText());
  }
  positionText() {
    return [this.inWords(), this.marks.find((m) => m.label && Math.abs(m.from - this.time) < 1e-9)?.label].filter(Boolean).join(", ");
  }
  /** A time for a screen reader: "1 minute, 5 seconds, 12 frames". */
  /** A length of time in words, for a clip. @internal */
  timeInWords(time) {
    return this.inWords(time);
  }
  /** The smallest change of a time. @internal */
  get smallestStep() {
    return this.smallest;
  }
  inWords(time = this.time) {
    if (this.format)
      return this.format(time);
    const locale = this.i18n.locale, rate = this.perSecond;
    if (rate <= 1)
      return spokenTime(locale, time / rate, decimals(this.smallest / rate));
    const second = countedRate(rate), all = Math.floor(time + 1e-6), frames = all % second;
    const seconds = Math.floor(all / second);
    return [seconds || !frames ? spokenTime(locale, seconds, 0) : "", frames ? this.i18n.t("sequenceFrames", { count: frames }) : ""].filter(Boolean).join(", ");
  }
  /** The text of a tick. The ticks are `major` units apart: whole seconds need no frames and no decimals. */
  write(time, major) {
    if (this.format)
      return this.format(time);
    const rate = countedRate(this.perSecond), locale = this.i18n.locale;
    if (major >= rate)
      return formatTimecode(time, { rate, locale, style: "clock", digits: 0 });
    return formatTimecode(time, { rate, locale, ...rate <= 1 && { digits: decimals(major / rate) } });
  }
  /** The user moves the position. */
  seek(time) {
    const before = this.time;
    this.currentTime = this.inside(roundToStep(time, this.smallest));
    if (this.time === before)
      return false;
    this.move(true);
    this.dispatchEvent(new Event("seeking"));
    return true;
  }
  onKeydown(e) {
    const mod = e.ctrlKey || e.metaKey, way = mod ? arrowStep(e, this.rtl)?.x : 0;
    if (e.altKey || mod && !way || !(this.duration > 0))
      return;
    const forward = this.rtl ? -1 : 1, step = this.smallest;
    const by = { ArrowUp: step, ArrowDown: -step, ArrowRight: step * forward, ArrowLeft: -step * forward, PageUp: this.perSecond, PageDown: -this.perSecond, Home: -Infinity, End: Infinity };
    if (e.key in by) {
      e.preventDefault();
      const target = way ? nextTarget(this.targets(), [this.time], 0, way, step)?.time ?? this.time : this.time + by[e.key];
      const next = clamp(target, 0, this.duration);
      if (!this.seek(next))
        return;
      const left = this.left;
      this.keepInView();
      if (this.left !== left)
        this.viewChanged();
      if (this.playing)
        this.say(e.currentTarget);
      this.dispatchEvent(new Event("seeked"));
    } else
      this.zoomKey(e);
  }
  zoomKey(e) {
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
  clipOf(e) {
    return e.target.closest("bk-sequence-clip") ?? void 0;
  }
  /** Asks the app for a new selection, and sets it unless the app cancels the event. */
  choose(clips, clip) {
    const values = [...new Set(clips.flatMap((c) => this.membersOf(c)))].map((c) => c.value);
    if (values.length === this.selection.length && values.every((v) => this.selection.includes(v)))
      return;
    if (emitDetail(this, "select", { values, clip }, true))
      this.selection = values;
  }
  toggle(clip) {
    this.origin = clip;
    const members = new Set(this.membersOf(clip)), on = [...members].every((c) => this.selection.includes(c.value));
    const values = this.allClips().filter((c) => members.has(c) ? !on : this.selection.includes(c.value)).map((c) => c.value);
    if (emitDetail(this, "select", { values, clip }, true))
      this.selection = values;
  }
  /** Selects from the origin to a clip: every clip that touches the time of both, on their tracks and the tracks between. */
  extend(clip) {
    const origin = this.origin && this.allClips().includes(this.origin) ? this.origin : clip;
    this.origin = origin;
    const row = (c) => this.tracks.indexOf(c.parentElement);
    const first = Math.min(row(origin), row(clip)), last = Math.max(row(origin), row(clip));
    const a = this.spanOf(origin), b = this.spanOf(clip), from = Math.min(a.start, b.start), to = Math.max(a.end, b.end);
    this.choose(this.tracks.slice(first, last + 1).flatMap((track) => track.clips.filter((c) => c === clip || c === origin || c.start < to && c.end > from)), clip);
  }
  /** An empty place of a lane, also in a gap beside its button. */
  isEmpty(e) {
    const el = e.composedPath()[0];
    return el.localName === "bk-sequence-gap" || !!el.classList?.contains("lane");
  }
  /** The buttons in the gaps hide while clips move. */
  hideGaps(busy) {
    for (const track of this.tracks)
      for (const gap of track.gaps ?? [])
        gap.setSequenceState?.({ busy });
  }
  /** The edge of a clip under the pointer. */
  edgeOf(e) {
    return e.composedPath().find((el) => el instanceof HTMLElement && !!el.dataset.edge && el.matches(".edge"));
  }
  onClick(e) {
    const clip = this.clipOf(e), edge = this.edgeOf(e);
    this.aim = void 0;
    if (this.inserting.by === "keys") {
      this.inserting.point(this.rowAt(e.clientY, { box: this.$(".scroller").getBoundingClientRect(), y: e.clientY }, this.newTracks), this.timeOf(this.viewX(e.clientX)), false, true);
      this.commitInsert();
      return;
    }
    if (clip && edge && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      this.take(clip);
      this.menuFor = { clip, edge: edge.dataset.edge };
      this.renderView();
      void openHandleMenu(this, edge);
      return;
    }
    if (!clip) {
      if (this.isEmpty(e) && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey)
        this.choose([]);
      return;
    }
    if (e.shiftKey)
      this.extend(clip);
    else if (e.ctrlKey || e.metaKey || this.selecting)
      this.toggle(clip);
    else {
      this.origin = clip;
      this.choose([clip], clip);
    }
  }
  onDblclick(e) {
    const clip = this.clipOf(e), group = clip && this.groupOf(clip);
    if (group && !this.selecting && !e.shiftKey && !e.ctrlKey && !e.metaKey)
      this.open(group);
  }
  canMove(clip) {
    return this.duration > 0 && !clip.fixed && !clip.parentElement.locked;
  }
  /** On a `ripple` track only the end of a clip changes. */
  canChange(clip, part) {
    return this.canMove(clip) && (part === "end" || !this.ripples(clip));
  }
  /** A part of a clip moves in it, also on a `ripple` track. */
  ripples(clip) {
    return !!clip.parentElement?.ripple && !clip.outer;
  }
  /** A new length of the clip shifts the clips after it. */
  pushes(clip, part) {
    return part !== "clip" && !clip.outer && (this.ripples(clip) || !!clip.parentElement?.shifting);
  }
  /** A press on a clip. It becomes a drag after a short movement of the mouse, or after a long press of a finger. */
  onTracksPointerdown(e) {
    const clip = this.clipOf(e);
    if (this.inserting.by === "keys") {
      e.preventDefault();
      return;
    }
    this.cancel();
    if (!clip && e.pointerType !== "touch" && this.isEmpty(e)) {
      const add = e.shiftKey || e.ctrlKey || e.metaKey || this.selecting;
      this.frameFrom = { time: 0, at: 0, y: e.clientY, top: 0, box: this.$(".scroller").getBoundingClientRect(), keep: add ? this.selection : [] };
      this.framing.press(e);
      return;
    }
    if (!clip || e.ctrlKey || e.metaKey || e.shiftKey || !this.canMove(clip))
      return;
    if (e.target.closest(INTERACTIVE))
      return;
    const edge = this.edgeOf(e);
    if (!edge && this.ripples(clip))
      return;
    if (edge) {
      e.preventDefault();
      clip.focus({ preventScroll: true, focusVisible: false });
    }
    this.pressed = { clip, part: edge?.dataset.edge ?? "clip", grab: 0, at: 0, pulled: 0, y: e.clientY, box: this.$(".scroller").getBoundingClientRect() };
    this.free = e.altKey;
    this.drag.press(e, clip.selected && !!edge);
  }
  /** The place of a `clientX` in the view. The box of the view does not move during a drag. */
  dragAt(clientX) {
    const { box } = this.pressed;
    return this.rtl ? box.right - clientX : clientX - box.left;
  }
  /** Selects a clip that is not selected, before a change of it. */
  take(clip) {
    if (this.membersOf(clip).every((c) => this.selection.includes(c.value)))
      return;
    this.origin = clip;
    if (this.selecting)
      this.toggle(clip);
    else
      this.choose([clip], clip);
  }
  startDrag(clientX) {
    const { clip, part } = this.pressed;
    if (!this.allClips().includes(clip) || !this.canChange(clip, part))
      return;
    this.take(clip);
    this.pressed.at = this.dragAt(clientX);
    this.pressed.grab = this.timeOf(this.pressed.at) - (part === "end" ? clip.end : clip.start);
    this.begin(clip, "pointer", part);
    this.$(".scroller").classList.add(part === "clip" ? "moving" : "trimming");
    window.addEventListener("pointerdown", this.stopDrag, true);
    window.addEventListener("blur", this.stopDrag);
    for (const type of FREE_EVENTS)
      window.addEventListener(type, this.onFree, true);
  }
  moveDrag(clientX, clientY) {
    const g = this.gesture;
    if (!g)
      return;
    const { at: from, grab } = this.pressed, raw = this.dragAt(clientX), at = clamp(raw, this.head, this.view);
    const pulls = g.part === "start" && raw < from && this.pushes(g.lead, g.part);
    if (pulls && g.delta > g.room.min)
      this.pressed.pulled += edgeSpeed(2 * (this.rtl ? window.innerWidth - clientX : clientX));
    const speed = at > from && g.delta < g.room.max ? edgeSpeed(this.view - at) : at < from && !pulls && g.delta > g.room.min ? -edgeSpeed(at - this.head) : 0;
    const left = this.left;
    if (speed)
      this.scrollView(left + speed);
    if (this.left !== left) {
      this.paint(g);
      this.viewChanged();
    }
    const pressed = this.pressed, gaps = this.canOpen(g) && Math.abs(clientY - pressed.y) > this.reach;
    const rows = g.part === "clip" ? this.rowAt(clientY, pressed, gaps) - this.rowOf(g.lead) : 0;
    const old = g.part === "end" ? g.lead.end : g.lead.start, by = this.timeOf(pulls ? raw : at) - this.pressed.pulled / this.unit - grab - old;
    const wanted = roundToStep(by, this.smallest) ? roundToStep(old + by, this.smallest) - old : 0;
    const taken = this.placed(g, wanted, rows) !== void 0, row = taken ? rows : g.rows;
    this.$(".scroller").classList.toggle("refused", !taken);
    const hit = this.snap === "off" || this.free ? void 0 : snapTo(this.targetsOf(g), this.edgesOf(g), by, this.reach / this.unit, row ? EVERYWHERE : g.room, this.smallest);
    const snaps = hit && this.placed(g, hit.by, row) === hit.by;
    this.propose(snaps ? hit.by : wanted, row);
    this.showSnap(snaps && g.delta === hit.by ? hit.time : this.limitAt(g, by));
  }
  rowOf(clip) {
    return this.tracks.indexOf(clip.parentElement);
  }
  /** Near the top or the bottom of the view the content scrolls, to the side where the user drags. */
  scrollRows(clientY, { box, y }) {
    const scroller = this.$(".scroller"), top = box.top + this.$(".ruler").offsetHeight + this.pinnedHeight, bottom = box.top + scroller.clientHeight;
    const speed = clientY > y ? edgeSpeed(bottom - clientY) : clientY < y ? -edgeSpeed(clientY - top) : 0;
    if (speed)
      scroller.scrollTop += speed;
  }
  /**
   * The track at a vertical place of the window, and near the top or the bottom the content scrolls. Above and below the tracks, it is the first or the last one.
   * With `gaps`, a half is the gap before a track (`0.5`: between the first and the second one).
   */
  rowAt(clientY, from, gaps = false) {
    this.scrollRows(clientY, from);
    const boxes = this.tracks.map((track) => track.getBoundingClientRect());
    const inside = (i) => clientY >= boxes[i].top && clientY < boxes[i].bottom, rows = [...boxes.keys()];
    const row = rows.find((i) => this.tracks[i].pinned && inside(i)) ?? rows.find(inside);
    if (row === void 0)
      return !boxes.length || clientY < boxes[0].top ? gaps ? -0.5 : 0 : rows.length - (gaps ? 0.5 : 1);
    if (!gaps)
      return row;
    const { top, bottom } = boxes[row], near = Math.min(this.reach, (bottom - top) / 4);
    return clientY - top < near ? row - 0.5 : bottom - clientY <= near ? row + 0.5 : row;
  }
  /** Alt is down: the clip does not snap. */
  free = false;
  onFree = (e) => {
    this.free = e.altKey;
    if (e.key === "Alt")
      e.preventDefault();
  };
  stopDrag = () => this.drag.cancel();
  endDrag(commit) {
    window.removeEventListener("pointerdown", this.stopDrag, true);
    window.removeEventListener("blur", this.stopDrag);
    for (const type of FREE_EVENTS)
      window.removeEventListener(type, this.onFree, true);
    this.$(".scroller")?.classList.remove("moving", "trimming", "refused");
    if (!commit)
      this.dropClick();
    this.finish(commit);
  }
  /** After a cancel the pointer is still down: its release must not click. */
  dropClick() {
    const done = new AbortController(), { signal } = done;
    window.addEventListener("pointerup", () => {
      done.abort();
      suppressClick();
    }, { capture: true, signal });
    window.addEventListener("pointerdown", () => done.abort(), { capture: true, signal });
  }
  /** Where the frame starts: a time, and a place in the content (px). So it stays there when the content scrolls. */
  frameFrom;
  /** The clips that the frame selects now. */
  framed;
  framing = new EventDrag({ dragStart: (x, y) => this.startFrame(x, y), dragMove: (x, y) => this.moveFrame(x, y), dragEnd: (commit) => this.endFrame(commit) }, () => []);
  startFrame(clientX, clientY) {
    const from = this.frameFrom;
    from.at = this.rtl ? from.box.right - clientX : clientX - from.box.left;
    from.time = this.timeOf(from.at);
    from.top = clientY - this.$(".content").getBoundingClientRect().top;
  }
  moveFrame(clientX, clientY) {
    const from = this.frameFrom, { box } = from, at = clamp(this.rtl ? box.right - clientX : clientX - box.left, this.head, this.view), left = this.left;
    const speed = at > from.at ? edgeSpeed(this.view - at) : at < from.at ? -edgeSpeed(at - this.head) : 0;
    if (speed)
      this.scrollView(left + speed);
    if (this.left !== left)
      this.viewChanged();
    this.scrollRows(clientY, from);
    const content = this.$(".content").getBoundingClientRect(), y = clamp(clientY, box.top + this.$(".ruler").offsetHeight, box.bottom) - content.top, time = this.timeOf(at);
    const [start, end] = [Math.min(time, from.time), Math.max(time, from.time)], [top, bottom] = [Math.min(y, from.top), Math.max(y, from.top)];
    const frame = this.$(".frame"), x = this.x(start);
    frame.classList.add("shown");
    for (const [name, value] of Object.entries({ at: x, span: this.x(end) - x, top, high: bottom - top }))
      frame.style.setProperty(`--_bk-sequence-${name}`, `${value}px`);
    const touched = this.tracks.flatMap((track) => {
      const row = track.getBoundingClientRect();
      return row.top - content.top < bottom && row.bottom - content.top > top ? track.clips.filter((c) => c.start < end && c.end > start) : [];
    });
    const values = /* @__PURE__ */ new Set([...from.keep, ...touched.flatMap((c) => this.membersOf(c)).map((c) => c.value)]);
    if (this.framed?.length === values.size && this.framed.every((v) => values.has(v)))
      return;
    this.framed = [...values];
    this.requestUpdate();
  }
  endFrame(commit) {
    const values = new Set(this.framed);
    this.framed = void 0;
    this.$(".frame")?.classList.remove("shown");
    this.requestUpdate();
    if (commit)
      this.choose(this.allClips().filter((c) => values.has(c.value)));
    else
      this.dropClick();
  }
  /** Two fingers: the zoom and the time between them at the start. */
  pinch;
  fingers(e) {
    const [a, b] = e.touches;
    return { apart: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x: this.viewX((a.clientX + b.clientX) / 2) };
  }
  onTouchstart(e) {
    this.pinch = void 0;
    if (e.touches.length !== 2 || this.dragging)
      return;
    this.cancel();
    const { apart, x } = this.fingers(e);
    this.pinch = { apart, zoom: this.zoom, time: this.timeOf(x) };
  }
  onTouchmove(e) {
    if (!this.pinch || e.touches.length !== 2)
      return;
    if (e.cancelable)
      e.preventDefault();
    if (this.isUpdatePending)
      this.performUpdate();
    const { apart, x } = this.fingers(e), zoom = clamp(this.pinch.zoom * apart / this.pinch.apart, this.minZoom, this.maxZoom);
    if (zoom === this.zoom)
      this.scrollView(this.x(this.pinch.time) - x);
    else {
      this.anchor = { time: this.pinch.time, x: x - this.head };
      this.zoom = zoom;
    }
    this.viewChanged();
  }
  onTouchend(e) {
    if (e.touches.length < 2)
      this.pinch = void 0;
  }
  drag = new EventDrag({ dragStart: (x) => this.startDrag(x), dragMove: (x, y) => this.moveDrag(x, y), dragEnd: (commit) => this.endDrag(commit) }, () => []);
  pressed;
  gesture;
  /** The gesture that the clips still show, until the app has rendered its result. */
  shown;
  shownFrame = 0;
  previewFrame = 0;
  /**
   * The clips of a change that starts at a clip: the selection with this clip in it, else the clip alone. Clips that cannot move stay. On a `ripple` track
   * a change has one clip. A clip that moves takes its parts with it. A trim changes a clip or its parts, not both.
   * On a `shifting` track a trim changes one clip: this one, else the first of the selection.
   */
  withClip(clip, part) {
    const alone = this.ripples(clip) || !this.selection.includes(clip.value);
    const clips = new Set(alone ? [clip] : this.allClips().filter((c) => c === clip || this.selection.includes(c.value) && this.canMove(c) && !this.ripples(c)));
    if (part === "clip")
      for (const c of [...clips])
        for (const one of c.parts)
          clips.add(one);
    if (part !== "clip" && clip.outer)
      clips.delete(clip.outer);
    if (part === "clip")
      return [...clips];
    const trimmed = [...clips].filter((c) => c === clip || !c.outer || !clips.has(c.outer));
    const first = (track) => clip.parentElement === track ? clip : trimmed.find((c) => c.parentElement === track);
    return trimmed.filter((c) => {
      const one = first(c.parentElement);
      return c === one || !this.pushes(one, part) && !this.pushes(c, part);
    });
  }
  /** The clips of a change without the parts that go with their outer clip. */
  leaders(clips) {
    return clips.filter((c) => !c.outer || !clips.includes(c.outer));
  }
  /** The clips that can stop a clip on a track: the parts of one clip stop each other, and the other clips do not see them. */
  stoppers(track, outer) {
    return track.overlapping && !outer ? [] : track.clips.filter((c) => c.outer === outer);
  }
  /** The clips that shift with an edge: those after a clip on a `ripple` or `shifting` track. With the start, the parts of the clip go with its content. */
  followers(clips, part) {
    const pushing = clips.filter((c) => this.pushes(c, part));
    if (!pushing.length)
      return void 0;
    return pushing.flatMap((clip) => {
      const row = clip.parentElement.clips;
      return row.filter((c) => c !== clip && (c.outer === clip ? part === "start" : this.ripples(clip) ? row.indexOf(c) > row.indexOf(clip) : (c.outer ?? c).start >= clip.end - 1e-9)).map((c) => this.hold(c));
    });
  }
  /** How much longer the clips get whose length shifts others. A start that goes back makes a clip longer. */
  growth(g) {
    return g.part === "start" ? -g.delta : g.delta;
  }
  hold(clip) {
    return { clip, track: clip.parentElement, start: clip.start, end: clip.end };
  }
  /** The targets for clips. The clips that shift with them are none, and the end of the sequence shifts too. */
  targetsFor(clips, pushed) {
    return this.targets([...clips, ...(pushed ?? []).map((c) => c.clip)], !pushed);
  }
  /** The times where edges snap, without those of the clips that change. A mark comes first: its label says more than a clip. */
  targets(without = [], end = true) {
    const out = this.marks.flatMap(({ from, to, label }) => to === void 0 ? [{ time: from, label }] : [{ time: from, label }, { time: to }]);
    const changed = new Set(without);
    for (const clip of this.allClips())
      if (!changed.has(clip))
        out.push(...(clip.moments ?? []).map(({ at, label }) => ({ time: clip.start + at, label: label || this.nameOf(clip) })).filter(({ time }) => time >= clip.start && time <= clip.end), { time: clip.start, label: this.nameOf(clip) }, { time: clip.end, label: this.nameOf(clip) });
    out.push({ time: 0 });
    if (end)
      out.push({ time: this.duration });
    return out.filter((t) => t.time >= 0 && t.time <= this.duration);
  }
  /** The targets of a gesture now. */
  targetsOf(g) {
    return this.playing ? g.targets : [{ time: this.time, label: this.i18n.t("sequencePosition") }, ...g.targets];
  }
  /** The edges that can snap, at their old times. A clip with an `anchor` moves with that time to the target. */
  edgesOf({ part, lead }) {
    if (part === "clip" && lead.anchor !== void 0 && Number.isFinite(lead.anchor))
      return [lead.start + roundToStep(lead.anchor, this.smallest)];
    return part === "clip" ? [lead.start, lead.end] : [lead[part]];
  }
  /** Shows the line at the target where a clip is, or hides it. */
  showSnap(time) {
    const line = this.$(".snap");
    if (!line)
      return;
    for (const clip of this.allClips())
      clip.setSequenceSnap?.(time);
    const x = time === void 0 ? -1 : this.x(time);
    line.classList.toggle("covered", x < this.left + this.head);
    if (x >= 0)
      line.style.setProperty("--_bk-sequence-at", `${x}px`);
  }
  roomOf(all, part) {
    const clips = this.leaders(all);
    if (this.ripples(clips[0]))
      return trimRoom("end", clips, () => [], Infinity, this.smallest);
    const pushes = (clip) => this.pushes(clip, part);
    const rows = new Map(clips.map((clip) => [clip, this.stoppers(clip.parentElement, clip.outer)]));
    const rowOf = (clip) => rows.get(clip) ?? [];
    return part === "clip" ? moveRoom(clips, rowOf, this.duration) : trimRoom(part, clips, rowOf, this.duration, this.smallest, pushes);
  }
  begin(lead, by, part = "clip") {
    this.endPreview();
    const clips = this.withClip(lead, part), pushed = this.followers(clips, part);
    this.gesture = { by, part, lead, room: this.roomOf(clips, part), targets: by === "app" ? [] : this.targetsFor(clips, pushed), delta: 0, rows: 0, told: false, clips: clips.map((clip) => this.hold(clip)), pushed };
  }
  /** Whether a clip can go to a track. */
  takes(track, clip) {
    return !!track && (clip.parentElement === track || !track.locked && !track.ripple && !!clip.kind && track.accept.split(/\s+/).includes(clip.kind));
  }
  /** Whether the clips can go to a new track: all of them are on one track, and the app renders the result. */
  canOpen(g) {
    return this.newTracks && !this.uncontrolled && g.part === "clip" && !this.leaders(g.clips.map((c) => c.clip)).some((c) => c.outer) && g.clips.every((c) => c.track === g.clips[0].track);
  }
  /** The distance nearest to `by` that the clips can have `rows` tracks away. Undefined when they cannot go there. */
  placed(g, by, rows) {
    if (!rows)
      return tidy(clamp(by, g.room.min, g.room.max));
    const clips = this.leaders(g.clips.map((c) => c.clip));
    if (clips.some((clip) => clip.outer))
      return void 0;
    if (rows % 1)
      return this.canOpen(g) ? placeOn(clips, () => [], by, this.duration, Infinity) : void 0;
    const goal = new Map(clips.map((clip) => [clip, this.tracks[this.rowOf(clip) + rows]]));
    if ([...goal].some(([clip, track]) => !this.takes(track, clip)))
      return void 0;
    const taken = new Map([...new Set(goal.values())].map((track) => [track, this.stoppers(track)]));
    return placeOn(clips, (clip) => taken.get(goal.get(clip)), by, this.duration, g.by === "pointer" ? g.lead.end - g.lead.start : Infinity);
  }
  /** Moves the preview of the clips, or of their edge, by a distance and a number of tracks, as far as there is room. False when the clips cannot go to these tracks. */
  propose(by, rows = this.gesture.rows) {
    const g = this.gesture, delta = this.placed(g, by, rows);
    if (delta === void 0)
      return false;
    if (delta === g.delta && rows === g.rows)
      return true;
    g.delta = delta;
    g.rows = rows;
    this.paint(g);
    this.previewFrame ||= requestAnimationFrame(() => {
      this.previewFrame = 0;
      g.told = true;
      emitDetail(this, "preview", { ...g.part === "clip" ? { type: "move" } : { type: "trim", edge: g.part }, clips: this.changes(g), ...this.shifted(g) });
    });
    return true;
  }
  changes(g) {
    return g.clips.map(({ clip, track, start, end }) => {
      const now = this.pushes(clip, g.part) ? { start, end: tidy(end + this.growth(g)) } : { start: g.part === "end" ? start : tidy(start + g.delta), end: g.part === "start" ? end : tidy(end + g.delta) };
      return { clip, ...now, track: this.tracks[this.tracks.indexOf(track) + g.rows] ?? track, oldStart: start, oldEnd: end, oldTrack: track, ...g.part !== "clip" && clip.outer && clip.trimmedFades(now) };
    });
  }
  /** The clips that shift with the edge, for the detail of an event. Nothing for another change. */
  shifted(g) {
    return g.pushed ? { shifted: g.pushed.map(({ clip, track, start, end }) => ({ clip, start: tidy(start + this.growth(g)), end: tidy(end + this.growth(g)), track, oldStart: start, oldEnd: end, oldTrack: track })) } : {};
  }
  /** The axis has room for the clips that shift, and one view more: the content can scroll on during the drag. */
  stretch(g) {
    if (!g.pushed || !(this.unit > 0))
      return;
    const end = this.duration + Math.max(0, this.growth(g)), view = this.view / this.unit;
    if (this.stretched >= end + view / 2)
      return;
    this.stretched = end + view;
    this.renderView();
  }
  leadOf(g, changes) {
    return changes.find((c) => c.clip === g.lead);
  }
  /** Shows the clips and the times at the proposed place. The sequence does not render. */
  paint(g) {
    this.shown = g;
    this.hideGaps(true);
    this.stretch(g);
    const changes = this.changes(g);
    const across = g.rows && g.rows % 1 === 0;
    const boxes = new Map(across ? this.tracks.map((t) => [t, t.getBoundingClientRect()]) : []);
    const targets = new Set(across ? changes.map((c) => c.track) : []), away = new Map(across ? changes.map((c) => [c.oldTrack, c.track]) : []);
    for (const { clip, start: start2, end: end2, track, oldTrack } of changes) {
      const from = boxes.get(oldTrack), to = boxes.get(track);
      clip.setSequencePreview({ start: start2, end: end2, unit: this.unit, inRow: this.pushes(clip, g.part), ...g.part === "start" && this.pushes(clip, g.part) && { slip: this.growth(g) }, ...from && to && { down: to.top - from.top, below: from.bottom - to.bottom } });
    }
    for (const { clip, start: start2, end: end2 } of this.shifted(g).shifted ?? [])
      clip.setSequencePreview({ start: start2, end: end2, inRow: true });
    this.syncNear();
    if (across)
      setHostVars(this, { "--_bk-sequence-cut": `${this.left - this.inset}px` });
    for (const track of this.tracks)
      track.setSequenceDrag({ target: targets.has(track), away: away.get(track)?.pinned ? "over" : away.has(track) ? "beside" : void 0 });
    const { start, end } = this.leadOf(g, changes);
    this.showGap(g.rows % 1 ? this.rowOf(g.lead) + g.rows : void 0, Math.min(...changes.map((c) => c.start)), Math.max(...changes.map((c) => c.end)));
    this.writeTimes(g, `${this.write(start, this.smallest)} \u2013 ${this.write(end, this.smallest)}`);
  }
  /** Writes a text into the ruler at the clip that changes. */
  writeTimes(g, text) {
    const { start, end } = this.leadOf(g, this.changes(g));
    this.writeTimesAt(text, g.part === "end" ? end : start);
  }
  writeTimesAt(text, time) {
    const times = this.$(".times");
    times.textContent = text;
    const last = this.left + this.view - (text.length + 2) * this.digit;
    times.style.setProperty("--_bk-sequence-at", `${Math.max(this.left + this.head, Math.min(this.x(time), last))}px`);
  }
  /** The app changed something during a gesture: other clips give new limits. A change of the clips themselves ends the gesture. */
  checkGesture() {
    const g = this.gesture;
    if (!g)
      return;
    const all = new Set(this.allClips());
    const leaders = new Set(this.leaders(g.clips.map((c) => c.clip)));
    if (g.clips.some(({ clip, track, start, end }) => !all.has(clip) || clip.parentElement !== track || clip.start !== start || clip.end !== end || leaders.has(clip) && !this.canChange(clip, g.part))) {
      g.broken = true;
      this.cancel();
      return;
    }
    const clips = g.clips.map((c) => c.clip);
    g.room = this.roomOf(clips, g.part);
    const pushed = this.followers(clips, g.part), still = new Set(pushed?.map((c) => c.clip));
    for (const { clip } of g.pushed ?? [])
      if (!still.has(clip))
        clip.setSequencePreview?.(void 0);
    g.pushed = pushed;
    if (g.by !== "app")
      g.targets = this.targetsFor(clips, pushed);
    if (!this.propose(g.delta))
      this.propose(g.delta, 0);
    if (this.shown === g)
      this.paint(g);
  }
  nameOf(clip) {
    return clip.label || this.i18n.t("sequenceClip");
  }
  /** Announces a gesture: the clip that leads it, the number of clips, and times (default: those of the data). */
  tell(g, key, changes) {
    const { start, end, track } = changes ? this.leadOf(g, changes) : g.clips.find((c) => c.clip === g.lead);
    announce(this.i18n.t(key, { count: this.leaders(g.clips.map((c) => c.clip)).length, item: this.nameOf(g.lead), from: this.inWords(start), to: this.inWords(end), track: track.label }), { source: this });
  }
  /** The limit of a clip (`earliest`, `latest`) where the clips are, on the side where they go. */
  limitAt(g, by) {
    if (!by || g.part === (by < 0 ? "end" : "start"))
      return void 0;
    const pushes = (clip) => this.pushes(clip, g.part);
    const leaders = this.leaders(g.clips.map((c) => c.clip));
    const limits = this.changes(g).filter((c) => leaders.includes(c.clip)).flatMap(({ clip, start, end }) => pushes(clip) ? [[clip.latest, end]] : by < 0 ? [[clip.earliest, start], [clip.outer?.start, start]] : [[clip.latest, end], [clip.outer?.end, end]]);
    return limits.find(([limit, at]) => limit !== void 0 && limit > 0 && (g.pushed || limit < this.duration) && Math.abs(limit - at) < 1e-9)?.[0];
  }
  /** What stops the clips when they go further to one side. */
  stopText(g, by) {
    if (g.part === (by < 0 ? "end" : "start"))
      return this.i18n.t("sequenceStopsShortest");
    if (by < 0 ? g.room.spentBefore : g.room.spentAfter)
      return this.i18n.t("sequenceStopsMaterial");
    let clip = by < 0 ? g.room.before : g.room.after;
    if (g.rows % 1)
      clip = void 0;
    else if (g.rows) {
      const moving = new Set(g.clips.map((c) => c.clip));
      clip = this.changes(g).flatMap(({ track, start, end }) => track.clips.filter((c) => !moving.has(c) && Math.abs(by < 0 ? c.end - start : c.start - end) < 1e-9))[0];
    }
    if (!clip && this.limitAt(g, by) !== void 0) {
      const outer = this.changes(g).find(({ clip: c, start, end }) => c.outer && Math.abs(by < 0 ? c.outer.start - start : c.outer.end - end) < 1e-9)?.clip.outer;
      return outer && !g.clips.some((c) => c.clip === outer) ? this.i18n.t("sequenceStopsAt", { item: this.nameOf(outer) }) : this.i18n.t("sequenceStopsLimit");
    }
    return clip ? this.i18n.t("sequenceStopsAt", { item: this.nameOf(clip) }) : this.i18n.t(by < 0 ? "sequenceStopsStart" : "sequenceStopsEnd");
  }
  pickUp(clip) {
    const ripple = this.ripples(clip);
    this.begin(clip, "keys", ripple ? "end" : "clip");
    this.paint(this.gesture);
    this.tell(this.gesture, ripple ? "sequencePickedUpEnd" : "sequencePickedUp");
  }
  /** A key while clips are picked up. Keys without a meaning here stay with the app, for example Space to play. */
  onGestureKey(e, g) {
    if (e.key === "Tab")
      return this.cancel();
    const arrow = arrowStep(e, this.rtl), by = arrow ? arrow.x * this.smallest : e.key === "PageUp" ? this.perSecond : e.key === "PageDown" ? -this.perSecond : 0;
    if (!arrow && !by && !["Enter", "Escape", "Home", "End"].includes(e.key)) {
      if (!e.ctrlKey && !e.metaKey && !e.altKey)
        this.zoomKey(e);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape" || e.key === "Enter" && !e.repeat) {
      this.finish(e.key === "Enter");
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    if (!by && !arrow?.y || mod && !by)
      return;
    const part = arrow?.y ? "clip" : e.shiftKey ? "end" : e.altKey ? "start" : "clip";
    const refuse = (text) => {
      announce(text, { source: this });
      this.writeTimes(g, text);
    };
    if (!this.canChange(g.lead, part)) {
      refuse(this.i18n.t("sequenceOnlyEnd"));
      return;
    }
    if (part !== g.part) {
      if (g.delta) {
        refuse(this.i18n.t("sequenceFinishFirst"));
        return;
      }
      g.part = part;
      for (const { clip } of [...g.clips, ...g.pushed ?? []])
        clip.setSequencePreview(void 0);
      g.clips = this.withClip(g.lead, part).map((clip) => this.hold(clip));
      g.pushed = this.followers(g.clips.map((c) => c.clip), part);
      g.targets = this.targetsFor(g.clips.map((c) => c.clip), g.pushed);
      g.room = this.roomOf(g.clips.map((c) => c.clip), part);
    }
    if (arrow?.y) {
      this.changeRow(g, arrow.y);
      return;
    }
    const before = g.delta, hit = mod ? nextTarget(this.targetsOf(g), this.edgesOf(g), before, by < 0 ? -1 : 1, this.smallest) : void 0;
    if (mod && !hit && !Number.isFinite(by < 0 ? g.room.min : g.room.max)) {
      announce(this.i18n.t("sequenceNoTarget"), { source: this });
      return;
    }
    const wanted = mod ? hit?.by ?? by * Infinity : tidy(before + by), reached = this.propose(wanted) && g.delta === hit?.by;
    const { start, end } = this.leadOf(g, this.changes(g)), left = this.left;
    this.show(g.lead, part === "clip" ? { start, end } : part === "end" ? { start: end, end } : { start, end: start });
    if (this.left !== left) {
      this.paint(g);
      this.viewChanged();
    }
    this.showSnap(reached ? hit.time : this.limitAt(g, by));
    const target = g.delta === before ? "" : this.i18n.t("sequenceTarget", { from: this.inWords(start), to: this.inWords(end) });
    announce([target, reached && hit.label ? this.i18n.t("sequenceAt", { item: hit.label }) : "", g.delta === wanted ? "" : this.stopText(g, by)].filter(Boolean).join(" "), { source: this });
  }
  /** Moves the clips to the next track up or down that takes them. */
  changeRow(g, way) {
    const from = this.rowOf(g.lead), gaps = this.canOpen(g), stride = gaps ? way / 2 : way, edge = gaps ? 0.5 : 0;
    const inside = (row) => row >= -edge && row <= this.tracks.length - 1 + edge;
    let rows = g.rows + stride;
    while (inside(from + rows) && this.placed(g, g.delta, rows) === void 0)
      rows += stride;
    if (!inside(from + rows)) {
      announce(this.i18n.t("sequenceNoTrack"), { source: this });
      return;
    }
    this.propose(g.delta, rows);
    this.showSnap();
    const { start, end, track } = this.leadOf(g, this.changes(g));
    this.show(g.lead, { start, end }, track);
    this.paint(g);
    announce(rows % 1 ? `${this.gapText(from + rows)} ${this.i18n.t("sequenceTarget", { from: this.inWords(start), to: this.inWords(end) })}` : this.i18n.t("sequenceOnTrack", { track: track.label, from: this.inWords(start), to: this.inWords(end) }), { source: this });
  }
  /** The gap for a new track, as the `newTrack` of an event. */
  newTrackAt(gap) {
    return { before: this.tracks[gap + 0.5] ?? null };
  }
  /** The gap in words: "New track above Words." */
  gapText(gap) {
    const { before } = this.newTrackAt(gap), last = this.tracks.at(-1);
    return before ? this.i18n.t("sequenceNewTrackAbove", { track: before.label }) : last ? this.i18n.t("sequenceNewTrackBelow", { track: last.label }) : this.i18n.t("sequenceNewTrack");
  }
  /** Shows the line of a gap, or hides it. */
  showGap(gap, start = 0, end = 0) {
    const line = this.$(".new-track");
    line.classList.toggle("shown", gap !== void 0);
    if (gap === void 0)
      return;
    const above = this.tracks[gap - 0.5], below = this.tracks[gap + 0.5];
    const y = above ? above.getBoundingClientRect().bottom : below ? below.getBoundingClientRect().top : this.$(".ruler").getBoundingClientRect().bottom;
    const x = this.x(start);
    for (const [name, value] of Object.entries({ top: y - this.$(".content").getBoundingClientRect().top, at: x, span: this.x(end) - x }))
      line.style.setProperty(`--_bk-sequence-${name}`, `${value}px`);
  }
  /** New items from outside: a drag of the browser, or a pick-up. */
  inserting = new SequenceInsert({
    tracks: () => this.tracks,
    newTracks: () => this.newTracks,
    step: () => this.smallest,
    second: () => this.perSecond,
    rtl: () => this.rtl,
    reach: () => this.snap === "off" || !(this.unit > 0) ? 0 : this.reach / this.unit,
    targets: () => [...this.playing ? [] : [{ time: this.time }], ...this.targets()],
    border: () => this.unit > 0 ? 3 * this.reach / this.unit : 0,
    single: (clip) => !this.groupOf(clip),
    show: (place, items, held) => this.paintInsert(place, items, held)
  });
  /** The clip that shows that a new item replaces it. */
  replaced;
  /** What had the focus before a pick-up. */
  opener;
  /** The drag over the sequence: where it came in, and where it is. */
  over;
  paintInsert(place, items, held) {
    if (!this.hasUpdated)
      return;
    this.hideGaps(!!items.length);
    const label = (item) => item.label || this.i18n.t("sequenceInsertHere");
    if (this.replaced !== place?.clip)
      this.replaced?.setSequenceTarget?.(void 0);
    this.replaced = place?.clip;
    this.replaced?.setSequenceTarget?.({ label: items[0].label ?? "", held });
    for (const track of this.tracks) {
      const places = (place && !place.clip ? place.places : []).filter((p) => p.track === track).map(({ item, start, end }) => ({ label: label(item), start: start / this.basis, end: (end ?? start + 5 * this.perSecond) / this.basis, held }));
      track.setSequenceDrag?.({ places, target: !!places.length });
    }
    this.$(".scroller").classList.toggle("refused", !place && !!items.length);
    this.showGap(place?.gap, place?.start, place?.end);
    this.showSnap(place?.target);
    if (!place) {
      this.$(".times").textContent = "";
      if (this.stretched) {
        this.stretched = 0;
        this.renderView();
      }
      return;
    }
    const known = place.places.every((p) => p.end !== void 0);
    this.writeTimesAt(known ? `${this.write(place.start, this.smallest)} \u2013 ${this.write(place.end, this.smallest)}` : this.write(place.start, this.smallest), place.start);
    if (place.end > Math.max(this.duration, this.stretched) && this.unit > 0) {
      this.stretched = place.end + this.view / this.unit / 2;
      this.renderView();
    }
  }
  itemsText(items) {
    return { count: items.length, item: items[0]?.label || this.i18n.t("sequenceClip") };
  }
  /** The place of the first item in words. */
  placeText({ places: [{ track, start, end }], gap }) {
    const times = { from: this.inWords(start), to: this.inWords(end ?? start) };
    return track ? this.i18n.t("sequenceOnTrack", { track: track.label, ...times }) : `${this.gapText(gap)} ${this.i18n.t("sequenceTarget", times)}`;
  }
  /** Asks the app to add the items. */
  insert(place, time, transfer) {
    const items = place.places, { track, start } = items[0];
    if (!emitDetail(this, "insert", { items, time, ...place.gap !== void 0 && { newTrack: this.newTrackAt(place.gap) }, ...transfer && { transfer } }, true))
      return false;
    announce(this.i18n.t(track ? "sequenceInserted" : "sequenceInsertedNew", { ...this.itemsText(items.map((p) => p.item)), from: this.inWords(start), track: track?.label ?? "" }), { source: this });
    return true;
  }
  /** Asks the app to replace a clip. */
  replace(item, clip, transfer) {
    const names = { item: clip.label || this.i18n.t("sequenceClip"), by: this.itemsText([item]).item };
    if (emitDetail(this, "replace", { item, clip, ...transfer && { transfer } }, true))
      announce(this.i18n.t("sequenceReplaced", names), { source: this });
  }
  commitInsert(transfer) {
    const { place, time, by } = this.inserting;
    if (place?.clip)
      this.replace(place.places[0].item, place.clip, transfer);
    else if (place)
      this.insert(place, by === "keys" ? place.start : time, transfer);
    this.stopInsert(!place);
  }
  /** Ends a drag from outside or a pick-up. */
  stopInsert(cancelled) {
    const { by, items } = this.inserting, { opener } = this;
    if (!by)
      return;
    if (this.over)
      cancelAnimationFrame(this.over.raf);
    this.over = this.opener = void 0;
    const focused = !!this.$(".holder:focus");
    this.inserting.end();
    this.requestUpdate();
    if (by !== "keys")
      return;
    if (cancelled)
      announce(this.i18n.t("sequenceInsertCancelled", this.itemsText(items)), { source: this });
    if (focused && opener?.isConnected)
      opener.focus({ preventScroll: true });
  }
  onHolderKeydown(e) {
    const { inserting } = this, result = inserting.key(e);
    if (!result) {
      if (!e.ctrlKey && !e.metaKey && !e.altKey)
        this.zoomKey(e);
      return;
    }
    if (e.key !== "Tab")
      e.preventDefault();
    e.stopPropagation();
    if (result === "insert")
      this.commitInsert();
    else if (result === "cancel")
      this.stopInsert(true);
    else if (result === "none")
      announce(this.i18n.t("sequenceReplaceNone"), { source: this });
    else if (result === "stuck")
      announce(this.i18n.t(e.key.startsWith("Page") || !["ArrowUp", "ArrowDown"].includes(e.key) ? "sequenceNoPlace" : "sequenceNoTrack"), { source: this });
    else {
      this.showPlace();
      const { start, end, clip } = inserting.place;
      announce(clip ? this.i18n.t("sequenceReplaceHere", { item: clip.label || this.i18n.t("sequenceClip"), from: this.inWords(start), to: this.inWords(end) }) : result === "row" ? this.placeText(inserting.place) : this.i18n.t("sequenceTarget", { from: this.inWords(start), to: this.inWords(end) }), { source: this });
    }
  }
  /** Scrolls to the place of the picked-up items. */
  showPlace() {
    const { place } = this.inserting;
    if (!place)
      return;
    if (this.isUpdatePending)
      this.performUpdate();
    const from = this.x(place.start) - this.inset - this.head, to = this.x(place.end) + this.inset - this.view, left = this.left;
    if (from < this.left || to - from > 0)
      this.scrollView(from);
    else if (to > this.left)
      this.scrollView(to);
    place.places[0].track?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (this.left !== left)
      this.viewChanged();
  }
  /** What a drag brings. The app does not know every drag. */
  bring(e) {
    return this.incoming && e.dataTransfer && this.duration >= 0 && this.unit > 0 && this.incoming(e.dataTransfer) || [];
  }
  onDragover(e) {
    if (!this.over) {
      const items = this.bring(e);
      if (!items.length)
        return;
      this.cancel();
      const box = this.$(".scroller").getBoundingClientRect();
      this.inserting.start(items, "drag");
      this.over = { box, at: 0, x: e.clientX, y: e.clientY, clientY: e.clientY, free: false, raf: 0, seen: 0 };
      this.over.at = this.overAt();
      window.addEventListener("dragend", this.leave, { once: true, capture: true });
      const loop = () => {
        if (!this.over)
          return;
        if (performance.now() - this.over.seen > STALE_MS) {
          this.stopInsert(true);
          return;
        }
        this.moveOver();
        this.over.raf = requestAnimationFrame(loop);
      };
      this.over.raf = requestAnimationFrame(loop);
    }
    Object.assign(this.over, { x: e.clientX, clientY: e.clientY, free: e.altKey, seen: performance.now() });
    if (e.type === "dragenter")
      this.moveOver();
    e.preventDefault();
    const allowed = e.dataTransfer.effectAllowed;
    e.dataTransfer.dropEffect = !this.inserting.place ? "none" : /copy|all|uninitialized/i.test(allowed) ? "copy" : /move/i.test(allowed) ? "move" : "link";
  }
  overAt() {
    const { box, x } = this.over;
    return this.rtl ? box.right - x : x - box.left;
  }
  /** One frame of a drag from outside. The content scrolls near an edge, to the side where the user drags. */
  moveOver() {
    const over = this.over, at = this.overAt(), left = this.left;
    const speed = at > over.at ? edgeSpeed(this.view - at) : at < over.at ? -edgeSpeed(at - this.head) : 0;
    if (speed)
      this.scrollView(left + speed);
    if (this.left !== left)
      this.viewChanged();
    this.inserting.point(this.rowAt(over.clientY, over, this.newTracks), this.timeOf(Math.max(at, this.head)), over.free, true);
  }
  onDragleave(e) {
    if (!this.over)
      return;
    const { left, right, top, bottom } = this.over.box;
    if (e.clientX <= left || e.clientX >= right || e.clientY <= top || e.clientY >= bottom)
      this.stopInsert(true);
  }
  leave = () => {
    if (this.over)
      this.stopInsert(true);
  };
  onDrop(e) {
    if (!this.over)
      return;
    e.preventDefault();
    Object.assign(this.over, { x: e.clientX, clientY: e.clientY });
    const items = this.bring(e);
    if (items.length)
      this.inserting.items = items;
    this.moveOver();
    this.commitInsert(e.dataTransfer);
  }
  onFocusout() {
    if (this.gesture?.by === "keys")
      this.cancel();
  }
  /** Ends a gesture. A drop at another time fires `move` or `trim`. True when the app accepted it. */
  finish(commit) {
    const g = this.gesture;
    this.gesture = void 0;
    this.showSnap();
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = 0;
    if (!g)
      return false;
    const clips = this.changes(g), changed = g.delta !== 0 || g.rows !== 0, focused = this.contains(document.activeElement);
    const opened = g.rows % 1 ? this.newTrackAt(this.rowOf(g.lead) + g.rows) : void 0;
    const accepted = commit && changed && (g.part === "clip" ? emitDetail(this, "move", { clips, ...opened && { newTrack: opened } }, true) : emitDetail(this, "trim", { edge: g.part, clips, ...this.shifted(g) }, true));
    if (g.broken)
      this.tell(g, "sequenceInterrupted");
    else if (accepted)
      this.tell(g, opened ? "sequenceMovedNew" : g.rows ? "sequenceMovedTrack" : g.part === "clip" ? "sequenceMoved" : "sequenceTrimmed", clips);
    else if (commit ? g.by !== "pointer" || changed : g.by === "keys")
      this.tell(g, commit ? "sequenceStays" : "sequenceCancelled");
    if (!accepted) {
      this.endPreview();
      return false;
    }
    if (this.uncontrolled)
      for (const { clip, start, end, track, oldTrack, fadeIn = clip.fadeIn, fadeOut = clip.fadeOut } of clips) {
        Object.assign(clip, { start, end, fadeIn, fadeOut });
        if (track !== oldTrack)
          track.append(clip);
      }
    if (this.uncontrolled)
      for (const { clip, start, end } of this.shifted(g).shifted ?? [])
        Object.assign(clip, { start, end });
    if (this.uncontrolled && g.pushed)
      this.duration = Math.max(this.duration, ...[...g.clips, ...g.pushed].map((c) => c.clip.end));
    this.shownFrame = requestAnimationFrame(() => {
      this.endPreview();
      if (g.rows && focused && !this.contains(document.activeElement))
        this.allClips().find((c) => c === g.lead || c.value && c.value === g.lead.value)?.focus({ preventScroll: true, focusVisible: g.by === "keys" });
    });
    return true;
  }
  endPreview() {
    const g = this.shown;
    cancelAnimationFrame(this.shownFrame);
    this.shown = void 0;
    if (!g)
      return;
    for (const { clip } of [...g.clips, ...g.pushed ?? []])
      clip.setSequencePreview?.(void 0);
    this.syncNear();
    if (this.stretched) {
      this.stretched = 0;
      this.renderView();
    }
    this.hideGaps(false);
    for (const track of this.tracks)
      track.setSequenceDrag({});
    this.showGap();
    this.$(".times").textContent = "";
    if (g.told)
      emitDetail(this, "preview", null);
  }
  menuFor;
  /** The steps of an edge: what a drag does, with single clicks. */
  edgeMenu() {
    if (!this.menuFor)
      return nothing;
    const { clip, edge } = this.menuFor, t = (key) => this.i18n.t(key);
    if (!clip.isConnected || !this.canChange(clip, edge))
      return nothing;
    const { min, max } = this.roomOf(this.withClip(clip, edge), edge), step = this.smallest, second = this.perSecond;
    const to = roundToStep(this.time, step), away = to - clip[edge];
    const [earlier, later, muchEarlier, muchLater] = this.rtl ? ["chevron-right", "chevron-left", "keyboard-double-arrow-right", "keyboard-double-arrow-left"] : ["chevron-left", "chevron-right", "keyboard-double-arrow-left", "keyboard-double-arrow-right"];
    const by = (key, icon, label, distance) => ({ key, icon, label, disabled: distance < 0 ? min >= 0 : max <= 0, run: () => this.change(edge, { by: distance }, clip) });
    return handleMenu(this.i18n.t(edge === "start" ? "sequenceEdgeStart" : "sequenceEdgeEnd", { item: this.nameOf(clip) }), [
      by("step-earlier", earlier, t("sequenceStepEarlier"), -step),
      by("step-later", later, t("sequenceStepLater"), step),
      by("second-earlier", muchEarlier, t("sequenceSecondEarlier"), -second),
      by("second-later", muchLater, t("sequenceSecondLater"), second),
      { key: "position", icon: "horizontal-align-center", label: t("sequenceToPosition"), divider: true, disabled: !away || away < min || away > max, run: () => this.change(edge, { to }, clip) }
    ]);
  }
  onFocusin(e) {
    const clip = this.clipOf(e);
    this.aim = void 0;
    if (!clip || clip === this.active)
      return;
    for (const one of [this.active, clip])
      if (one)
        this.staleRows.add(one.parentElement);
    this.active = clip;
    this.renderView();
  }
  /** The controls in the head of a track, in their order. */
  controls(track) {
    return [...track.querySelectorAll(":scope > :is([slot=heading], [slot=actions])")].filter((el) => !el.matches(":disabled, [disabled], [hidden]") && el.checkVisibility());
  }
  onTracksKeydown(e) {
    if (e.defaultPrevented)
      return;
    if (this.gesture) {
      if (this.gesture.by === "keys")
        this.onGestureKey(e, this.gesture);
      return;
    }
    const clip = this.clipOf(e), forward = e.key === (this.rtl ? "ArrowLeft" : "ArrowRight"), back = e.key === (this.rtl ? "ArrowRight" : "ArrowLeft");
    if (!clip) {
      if (!forward && !back || isEditableEvent(e))
        return;
      const track2 = e.target.closest("bk-sequence-track"), controls = track2 ? this.controls(track2) : [];
      const at2 = controls.findIndex((el) => el.contains(e.target));
      const next2 = at2 < 0 ? void 0 : forward ? controls[at2 + 1] ?? track2.clips[0] : controls[at2 - 1];
      if (at2 >= 0)
        e.preventDefault();
      next2?.focus();
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    if (e.altKey || e.target !== clip)
      return;
    const group = this.groupOf(clip);
    if (e.key === "Enter" && !mod && !e.shiftKey && group) {
      e.preventDefault();
      if (!e.repeat)
        this.open(group);
      return;
    }
    if (e.key === "Enter" && !mod && !e.shiftKey && this.canMove(clip)) {
      e.preventDefault();
      if (!e.repeat)
        this.pickUp(clip);
      return;
    }
    if (mod && e.key.toLowerCase() === "a") {
      e.preventDefault();
      this.choose(this.allClips());
      return;
    }
    if (e.key === " " && e.shiftKey && !mod) {
      e.preventDefault();
      this.toggle(clip);
      return;
    }
    const track = clip.parentElement, row = this.shownClips(track), all = this.tracks.flatMap((t) => this.shownClips(t)), at = row.indexOf(clip);
    let next, aim;
    if (forward)
      next = row[at + 1];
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
      const time = aim = this.aim ?? (this.spanOf(clip).start + this.spanOf(clip).end) / 2;
      const distance = (c) => {
        const { start, end } = this.spanOf(c);
        return time < start ? start - time : time >= end ? time - end + 1e-9 : 0;
      };
      const other = others.find((t) => t.clips.length);
      next = other && this.shownClips(other).reduce((best, c) => distance(c) < distance(best) ? c : best);
    } else if (e.key === "Home")
      next = mod ? all[0] : row[0];
    else if (e.key === "End")
      next = (mod ? all : row).at(-1);
    else {
      if (!mod && !e.shiftKey || e.key === "+")
        this.zoomKey(e);
      return;
    }
    e.preventDefault();
    if (!next)
      return;
    next.focus({ preventScroll: true });
    this.aim = aim;
    const left = this.left;
    this.show(next);
    if (this.left !== left)
      this.viewChanged();
    if (e.shiftKey) {
      this.origin ??= clip;
      this.extend(next);
    } else if (!mod || e.key === "Home" || e.key === "End") {
      this.origin = next;
      this.choose([next], next);
    }
  }
  onPointerdown(e) {
    if (e.button !== 0 || !(this.duration > 0) || this.dragging || e.target.classList.contains("corner"))
      return;
    e.preventDefault();
    const handle = this.$(".handle"), ruler = e.currentTarget;
    handle.focus({ preventScroll: true });
    const before = this.time;
    const box = this.$(".scroller").getBoundingClientRect(), rtl = this.rtl;
    const at = (clientX) => rtl ? box.right - clientX : clientX - box.left;
    const grab = e.composedPath().includes(handle) ? at(e.clientX) - (this.x(before) - this.left) : 0;
    let x = at(e.clientX) - grab, raf = 0, moved = false;
    this.dragging = true;
    ruler.classList.add("dragging");
    const seek = () => {
      if (this.seek(this.timeOf(clamp(x, this.head, this.view))))
        moved = true;
    };
    const scroll = () => {
      raf = 0;
      const out = x < this.head ? x - this.head : x > this.view ? x - this.view : 0;
      if (!out)
        return;
      const left = this.left;
      this.scrollView(left + clamp(out / 4, -this.view / 8, this.view / 8));
      if (this.left === left)
        return;
      this.viewChanged();
      seek();
      raf = requestAnimationFrame(scroll);
    };
    if (!e.composedPath().includes(handle))
      seek();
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
      if (moved)
        this.dispatchEvent(new Event("seeked"));
    });
  }
  onScroll() {
    const left = this.scrolled = Math.abs(this.$(".scroller").scrollLeft);
    if (Math.abs(left - this.left) < 1)
      return;
    this.left = left;
    this.cover();
    this.redraw();
    if (this.gesture)
      this.paint(this.gesture);
    this.viewChanged();
  }
  onWheel(e) {
    if (!e.ctrlKey && !e.metaKey)
      return;
    e.preventDefault();
    const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    this.zoomBy(Math.exp(-clamp(px, -200, 200) * 2e-3), this.viewX(e.clientX));
  }
  /** The visible part of the ruler and one view on each side. */
  ruler() {
    const { unit, view } = this;
    if (!(unit > 0) || !(view > 0) || !(this.duration > 0))
      return nothing;
    const from = Math.max(0, this.left - view), to = Math.min(this.width, this.left + 2 * view);
    this.drawn = { from, to };
    const fitting = (text) => (text.length + 2) * this.digit / unit;
    const pick = (width) => rulerTicks(this.perSecond, this.smallest, width, TICK_ROOM / unit);
    let ticks = pick(fitting(this.write(this.duration, Infinity)));
    if (ticks.major < countedRate(this.perSecond))
      ticks = pick(fitting(this.write(this.duration, ticks.major)));
    const { major, minor } = ticks;
    const each = Math.round(major / minor);
    const start = Math.round(from);
    const labels = [];
    let d = "";
    for (let i = Math.max(0, Math.floor((from - this.start) / unit / minor)); ; i++) {
      const time = roundToStep(i * minor, minor);
      const x = this.x(time);
      if (time > Math.max(this.duration, this.stretched) + 1e-9 || x > to)
        break;
      const labelled = i % each === 0;
      d += `M${x - start + 0.5} ${labelled ? 0 : 5}V10`;
      if (labelled)
        labels.push(html`<span class="label" part="tick-label" style=${styleMap({ "--_bk-sequence-at": `${x}px` })}>${this.write(time, major)}</span>`);
    }
    return html`${labels}<svg viewBox="0 0 ${Math.max(1, Math.round(to - from))} 10" preserveAspectRatio="none" style=${styleMap({ "--_bk-sequence-at": `${start}px`, "--_bk-sequence-span": `${Math.max(1, Math.round(to - from))}px` })}><path d=${d}></path></svg>`;
  }
  /** The marks near the view. A label has the room up to the next label. */
  drawnMarks() {
    const { unit, view, drawn } = this;
    if (!this.marks.length || !(unit > 0) || !(view > 0))
      return { labels: nothing, lines: nothing };
    const marks = this.marks.filter((m) => m.from >= 0 && m.from <= this.duration).sort((a, b) => a.from - b.from), named = marks.filter((m) => m.label);
    const near = (from, to) => to >= drawn.from && from <= drawn.to;
    const labels = named.map((m, i) => {
      const from = this.x(m.from), to = this.x(Math.min(m.to ?? named[i + 1]?.from ?? this.duration, this.duration));
      return near(from, to) ? html`<span class="mark ${m.tone ?? "neutral"} ${m.to === void 0 ? "" : "part"}" part="mark" style=${styleMap({ "--_bk-sequence-at": `${from}px`, "--_bk-sequence-span": `${Math.max(1, to - from)}px` })}><span>${m.label}</span></span>` : nothing;
    });
    let last = -Infinity;
    const lines = marks.map((m) => {
      const x = this.x(m.from);
      if (!near(x, x) || !m.label && x - last < TICK_ROOM)
        return nothing;
      last = x;
      return html`<span class="line ${m.tone ?? "neutral"} ${m.label ? "" : "unnamed"}" part="mark-line" style=${styleMap({ "--_bk-sequence-at": `${x}px` })}></span>`;
    });
    return { labels, lines };
  }
  render() {
    const ruler = this.ruler(), marks = this.drawnMarks();
    const held = this.inserting.by === "keys" ? this.itemsText(this.inserting.items) : void 0;
    return html`<div class="scroller" part="scroller" role="group" aria-label=${this.label || this.i18n.t("sequence")} @dragenter=${this.onDragover} @dragover=${this.onDragover} @dragleave=${this.onDragleave} @drop=${this.onDrop} @scroll=${this.onScroll} @wheel=${this.onWheel}
      @touchstart=${this.onTouchstart} @touchmove=${this.onTouchmove} @touchend=${this.onTouchend} @touchcancel=${this.onTouchend}>
      <span class="probes" aria-hidden="true"><span class="probe"></span><span class="probe wide"></span><span class="probe narrow"></span><span class="probe reach"></span><span class="probe gather"></span></span>
      <div class="content">
        <div class="ruler" part="ruler" @pointerdown=${this.onPointerdown}>
          <div class="ticks" aria-hidden="true">${ruler}</div>
          <div class="marks" aria-hidden="true">${marks.labels}</div>
          <div class="times" part="times" aria-hidden="true"></div>
          <div class="corner"></div>
          <div class="handle" part="handle" role="slider" tabindex="0" data-bk-leaves-space aria-label=${this.i18n.t("sequencePosition")}
            aria-valuemin="0" aria-valuemax=${this.duration} aria-valuenow=${this.time} aria-valuetext=${this.positionText()} @keydown=${this.onKeydown}><span class="knob"></span></div>
        </div>
        <div class="lines" aria-hidden="true">${marks.lines}</div>
        <div class="tracks" role=${this.tracks.length ? "grid" : nothing} aria-label=${this.tracks.length ? this.i18n.t("sequenceTracks") : nothing} aria-multiselectable=${this.tracks.length ? "true" : nothing}
        @pointerdown=${this.onTracksPointerdown} @click=${this.onClick} @dblclick=${this.onDblclick} @focusin=${this.onFocusin} @focusout=${this.onFocusout} @keydown=${this.onTracksKeydown}><slot @slotchange=${() => this.requestUpdate()}></slot></div>
        <span class="position" part="position"></span>
        <span class="snap covered" part="snap-line"></span>
        <span class="new-track" part="new-track"></span>
        <span class="frame" part="frame"></span>
        <span class="cursor"></span>
      </div>
      ${held ? html`<div class="holder" role="application" tabindex="-1" aria-label=${this.i18n.t("sequenceInsert", held)} @keydown=${this.onHolderKeydown} @focusout=${() => this.stopInsert(true)}></div>` : nothing}
    </div>${this.edgeMenu()}`;
  }
}
define("bk-sequence", BkSequence);
export {
  BkSequence
};
//# sourceMappingURL=bk-sequence.js.map
