import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import type { Stretch } from "../internal/sequence-edit.js";
import { cssUrl, pictureRuns } from "../internal/picture-row.js";
import { keptLength } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import type { BkSequence } from "./bk-sequence.js";

/** What the sequence tells a clip: the state of its track, and its times in words. */
interface ClipState {
  locked: boolean;
  muted: boolean;
  times: string;
  selected: boolean;
  tabbable: boolean;
  /** The clips of the track follow each other: only the end can change. */
  ripple: boolean;
  /** How the keyboard changes the clip. Empty for a clip that cannot change. */
  hint: string;
  /** For a selected clip: the free time before and after it, and the length of the neighbours there. Undefined without a neighbour. */
  gapBefore?: number;
  gapAfter?: number;
  keepBefore?: number;
  keepAfter?: number;
}

/** A proposed time, and the place on another track: how far down the clip goes, and how much of its old lane is left below it (px). */
interface ClipPreview extends Stretch {
  down?: number;
  below?: number;
  /** A clip of a `ripple` track: no outline at the old place and no shadow, because the clips stay side by side. */
  inRow?: boolean;
}

/**
 * One clip on a `<bk-sequence-track>`: a stretch of time with a name and any content.
 *
 * ```html
 * <bk-sequence-clip value="shot-1" label="Opening" start="0" end="60" tone="accent"></bk-sequence-clip>
 * ```
 *
 * - **Time**: `start` and `end` are in the unit of the sequence. `end` is not part of the clip: two clips touch when the `end` of
 *   one is the `start` of the next. The clip places itself.
 * - **Content**: the default slot is below the name and fills the rest of the clip, for example a `<bk-audio-waveform>` in a track with
 *   `size="lg"`. It is decoration: the name says what the clip is.
 * - **Pictures**: `pictures` fills the clip behind the name. One address repeats over the length. Several addresses, for example stills of a recording,
 *   spread over the length, and a narrow clip leaves some out. They have the height of the clip and the ratio of the first picture. The name has a
 *   plate on them. A clip narrower than `--bk-space-12` shows no name.
 * - **Move**: the user drags the clip, or picks it up with Enter, and the sequence fires `move` or `trim`. During the change, the clip shows itself at the proposed time and a dashed
 *   outline at the old one. `start` and `end` do not change. A `fixed` clip and the clips of a locked track do not change.
 * - **Trim**: the user drags an edge, or clicks it for a menu of steps. For a cut of a longer recording, `room-before` and `room-after` say how much
 *   material is left: the edge stops there. After a `trim` the app sets them again.
 * - **Limits**: `earliest` and `latest` keep a clip in a part of the time, for example in its shot. It cannot move or trim past them, also on another
 *   track. A line shows where it stops.
 * - **Name**: it stays in view while the clip is longer than the view.
 * - **Colour**: `tone`, or a class of the app with the tokens `--bk-sequence-clip-*` for its kinds of clips.
 *
 * @slot - Content below the name: pictures, a waveform.
 * @slot start - An icon before the name.
 * @slot end - Marks after the name.
 * @csspart base - The box of the clip.
 * @csspart origin - The outline at the old time while the user moves or trims the clip.
 * @csspart edge - The grip at the start and at the end, to trim the clip.
 * @csspart label - The name.
 * @csspart content - The box of the content.
 * @csspart pictures - The row of the `pictures`.
 * @cssprop --bk-sequence-clip-bg - Background (default the soft colour of `tone`).
 * @cssprop --bk-sequence-clip-fg - Text colour (default the text colour of `tone`).
 * @cssprop --bk-sequence-clip-border - Colour of the border (default the solid colour of `tone`, weak).
 * @cssprop --bk-sequence-clip-selected - Colour of the ring of a selected clip (default --bk-text).
 * @cssprop --bk-sequence-clip-plate-bg - Background of the name on `pictures` (default --bk-media-control-bg).
 * @cssprop --bk-sequence-clip-plate-fg - Text colour of the name on `pictures` (default --bk-on-media).
 * @cssprop --bk-sequence-clip-radius - Corner radius (default --bk-radius-sm).
 * @a11y A `gridcell` with the name and the times in words, and `aria-selected`. Its description names the key that picks it up. In a locked track, or with `fixed`, it is read-only. The keys are those of `bk-sequence`.
 * @tag bk-sequence-clip
 */
export class BkSequenceClip extends LitElement {
  static properties = {
    value: { reflect: true, useDefault: true },
    label: {},
    start: { type: Number },
    end: { type: Number },
    kind: { reflect: true, useDefault: true },
    tone: { reflect: true, useDefault: true },
    fixed: { type: Boolean, reflect: true },
    roomBefore: { type: Number, attribute: "room-before" },
    roomAfter: { type: Number, attribute: "room-after" },
    earliest: { type: Number },
    latest: { type: Number },
    pictures: { attribute: false },
    fadeIn: { type: Number, attribute: "fade-in" },
    fadeOut: { type: Number, attribute: "fade-out" },
  };

  /** Identity of the clip in the data of the app. */
  declare value: string;
  /** Name of the clip. */
  declare label: string;
  /** The first moment of the clip, in the unit of the sequence. */
  declare start: number;
  /** The first moment after the clip. */
  declare end: number;
  /** What the clip is, for example `picture`. It can go to the tracks that `accept` this kind. */
  declare kind: string;
  /** Colour of the clip: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger` or `attention`. */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
  /** The user cannot move or trim the clip. */
  declare fixed: boolean;
  /** The material left before the start, in the unit of the sequence: the user can trim the start back by this length. Default: no limit. */
  declare roomBefore: number | undefined;
  /** The material left after the end. Default: no limit. */
  declare roomAfter: number | undefined;
  /** The user cannot put the start before this time, in the unit of the sequence. Default: no limit. */
  declare earliest: number | undefined;
  /** The user cannot put the end after this time. Default: no limit. */
  declare latest: number | undefined;
  /** The addresses of pictures that fill the clip: one repeats, several spread over the length. */
  declare pictures: readonly string[];
  /** Length of the fade at the start, shown as a ramp. */
  declare fadeIn: number;
  /** Length of the fade at the end, shown as a ramp. */
  declare fadeOut: number;

  private slots = new SlotController(this);
  private state: ClipState = { locked: false, muted: false, times: "", selected: false, tabbable: false, ripple: false, hint: "" };
  private preview: ClipPreview | undefined;
  /** The box of the pictures, px. */
  private box = { width: 0, height: 0 };
  /** Width by height of the first picture. 0 until it is known. */
  private ratio = 0;
  private slim = false;
  private ro = resizeObserver(([entry]) => this.measure(entry.contentRect));

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.start = 0;
    this.end = 0;
    this.kind = "";
    this.tone = "neutral";
    this.fixed = false;
    this.pictures = [];
    this.fadeIn = 0;
    this.fadeOut = 0;
  }

  static styles = [base, css`
    /* Both ends are rounded to whole px on their own, so two clips that touch have no gap and no overlap. */
    :host {
      --_bk-sequence-clip-x: round(calc(var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-from, 0)), 1px);
      display: block; position: absolute; inset-inline-start: var(--_bk-sequence-clip-x);
      inset-block: calc(var(--bk-space-1) + var(--_bk-sequence-clip-down, 0px)) calc(var(--bk-space-1) + var(--_bk-sequence-clip-below, 0px));
      /* One hairline less: the line between two clips that touch. */
      inline-size: max(calc(round(calc(var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-to, 0)), 1px) - var(--_bk-sequence-clip-x) - var(--bk-border-width)), var(--bk-space-0));
      --_bk-sequence-clip-soft: var(--bk-neutral-soft); --_bk-sequence-clip-text: var(--bk-neutral-text); --_bk-sequence-clip-solid: var(--bk-neutral-solid);
    }
    :host([tone="accent"]) { --_bk-sequence-clip-soft: var(--bk-accent-soft); --_bk-sequence-clip-text: var(--bk-accent-text); --_bk-sequence-clip-solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_bk-sequence-clip-soft: var(--bk-info-soft); --_bk-sequence-clip-text: var(--bk-info-text); --_bk-sequence-clip-solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_bk-sequence-clip-soft: var(--bk-success-soft); --_bk-sequence-clip-text: var(--bk-success-text); --_bk-sequence-clip-solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_bk-sequence-clip-soft: var(--bk-warning-soft); --_bk-sequence-clip-text: var(--bk-warning-text); --_bk-sequence-clip-solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_bk-sequence-clip-soft: var(--bk-danger-soft); --_bk-sequence-clip-text: var(--bk-danger-text); --_bk-sequence-clip-solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_bk-sequence-clip-soft: var(--bk-attention-soft); --_bk-sequence-clip-text: var(--bk-attention-text); --_bk-sequence-clip-solid: var(--bk-attention-solid); }
    .clip {
      --_bk-sequence-clip-edge: var(--bk-sequence-clip-border, color-mix(in oklch, var(--_bk-sequence-clip-solid) 45%, transparent));
      position: relative; display: flex; flex-direction: column; justify-content: center; block-size: 100%; overflow: clip; border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm));
      background: var(--bk-sequence-clip-bg, var(--_bk-sequence-clip-soft)); color: var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text));
      border: var(--bk-border-width) solid var(--_bk-sequence-clip-edge); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight);
    }
    .clip { outline: none; user-select: none; -webkit-tap-highlight-color: transparent; }
    @media (hover: hover) { .clip:hover { border-color: var(--_bk-sequence-clip-solid); } }
    /* The ring of a selected clip has the colour of the text: it differs from every tone. */
    .clip.selected { border-color: var(--bk-sequence-clip-selected, var(--bk-text)); border-style: solid; box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-selected, var(--bk-text)); }
    /* The surface of the track below the soft colour: the lines of the marks do not run through the name. */
    :host { background: var(--_bk-sequence-track-surface); z-index: var(--_bk-sequence-clip-z, auto); border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm)); box-shadow: var(--_bk-sequence-clip-shadow, none); }
    :host(:focus-within) { z-index: var(--_bk-sequence-clip-z, 1); }
    .movable { cursor: var(--_bk-sequence-cursor, grab); }
    /* The old place of a clip that moves, below the clip. */
    .origin {
      --_bk-sequence-clip-origin: round(calc(var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-old-from, 0)), 1px);
      position: absolute; z-index: -1; inset-block: calc(-1 * var(--_bk-sequence-clip-down, 0px)) calc(-1 * var(--_bk-sequence-clip-below, 0px)); inset-inline-start: calc(var(--_bk-sequence-clip-origin) - var(--_bk-sequence-clip-x)); pointer-events: none;
      inline-size: max(calc(round(calc(var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-old-to, 0)), 1px) - var(--_bk-sequence-clip-origin) - var(--bk-border-width)), var(--bk-space-0));
      border: var(--bk-border-width) dashed var(--_bk-sequence-clip-solid); border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm));
    }
    .clip:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The edges to trim. They are outside .clip, so a selected clip can have a larger hit area than its own box. */
    .edge { --_bk-sequence-clip-hit: min(var(--bk-space-2), 25%); position: absolute; z-index: 1; inset-block: 0; inline-size: var(--_bk-sequence-clip-hit); cursor: ew-resize; user-select: none; -webkit-tap-highlight-color: transparent; }
    .edge.start { inset-inline-start: 0; }
    .edge.end { inset-inline-end: 0; }
    /* A selected clip has edges of the full target size. They leave a neighbour its own target size, or a shorter neighbour whole. */
    .edge.selected { touch-action: none; inline-size: calc(var(--_bk-sequence-clip-hit) + var(--_bk-sequence-clip-out)); }
    .edge.selected.start {
      --_bk-sequence-clip-out: min(max(0px, var(--bk-target-min) - var(--_bk-sequence-clip-hit)), var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-gap-before, 1000000) + max(0px, var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-keep-before, 0) - var(--bk-target-min)));
      inset-inline-start: calc(-1 * var(--_bk-sequence-clip-out));
    }
    .edge.selected.end {
      --_bk-sequence-clip-out: min(max(0px, var(--bk-target-min) - var(--_bk-sequence-clip-hit)), var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-gap-after, 1000000) + max(0px, var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-keep-after, 0) - var(--bk-target-min)));
      inset-inline-end: calc(-1 * var(--_bk-sequence-clip-out));
    }
    /* The grip: a short line inside the edge. */
    .edge::after { content: ""; position: absolute; inset-block: 25%; inline-size: var(--bk-space-0); border-radius: var(--bk-radius-xs); background: currentColor; color: var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text)); opacity: 0; }
    .edge.start::after { inset-inline-end: var(--bk-space-1); }
    .edge.end::after { inset-inline-start: var(--bk-space-1); }
    .edge.selected::after { opacity: 1; }
    @media (hover: hover) { .clip:hover ~ .edge::after, .edge:hover::after { opacity: 1; } }
    /* A finger first selects a clip. Its edges then have the full size. */
    @media (pointer: coarse) { .edge:not(.selected) { display: none; } }
    /* A muted track: the clips lose their colour. The text keeps its contrast. */
    .muted { background: none; color: var(--bk-text-muted); border-color: var(--bk-line-strong); border-style: dashed; }
    .muted .content { opacity: var(--bk-disabled-opacity); }
    /* A locked track: a weak hatch over the clips. */
    .locked { background-image: repeating-linear-gradient(135deg, transparent 0 var(--bk-space-1-5), color-mix(in oklch, var(--_bk-sequence-clip-solid) 10%, transparent) var(--bk-space-1-5) var(--bk-space-3)); }
    .filled .bar { padding-block-start: var(--bk-space-1-5); }
    /* The name slides along a long clip and stays beside the heads of the tracks. */
    .bar { position: sticky; inset-inline-start: calc(var(--_bk-sequence-head, 0px) + var(--bk-space-0)); z-index: 1; align-self: flex-start; max-inline-size: 100%; display: flex; align-items: center; gap: var(--bk-space-1); padding-inline: var(--bk-space-2); --bk-icon-size: var(--bk-text-xs); }
    .label { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .content { flex: 1; min-block-size: 0; overflow: clip; display: flex; flex-direction: column; justify-content: center; }
    .pictures { position: absolute; inset: 0; display: flex; overflow: clip; }
    /* The ring of a selected clip stays free. */
    .selected .pictures { inset: var(--bk-border-width); }
    .run { flex: none; inline-size: calc(var(--_bk-sequence-clip-times) * var(--_bk-sequence-clip-tile)); background: var(--_bk-sequence-clip-picture) 0 0 / var(--_bk-sequence-clip-tile) 100% repeat-x; }
    /* A clip narrower than its picture shows the middle of it. */
    .run.cut { inline-size: 100%; background-position-x: 50%; }
    :host(:dir(rtl)) .run:not(.cut) { background-position-x: 100%; }
    .muted .pictures { opacity: var(--bk-disabled-opacity); }
    .locked .pictures::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(135deg, transparent 0 var(--bk-space-1-5), color-mix(in oklch, var(--bk-media-control-bg) 60%, transparent) var(--bk-space-1-5) var(--bk-space-3)); }
    /* The name on a plate: it is readable on every picture. */
    .pictured .bar {
      inset-inline-start: calc(var(--_bk-sequence-head, 0px) + var(--bk-space-1)); max-inline-size: calc(100% - 2 * var(--bk-space-1)); margin: var(--bk-space-1); padding: var(--bk-space-0) var(--bk-space-1-5); border-radius: var(--bk-radius-xs);
      background: var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media));
    }
    .pictured:not(.filled) { justify-content: flex-start; }
    .slim .bar { display: none; }
    .pictured ~ .edge::after { color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); box-shadow: 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); }
    .fade { position: absolute; inset-block: 0; inline-size: round(calc(var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-fade)), 1px); background: color-mix(in oklch, var(--_bk-sequence-clip-solid) 30%, transparent); }
    .in { --_bk-sequence-clip-fade: var(--_bk-sequence-clip-fade-in); inset-inline-start: 0; clip-path: polygon(0 0, 100% 0, 0 100%); }
    .out { --_bk-sequence-clip-fade: var(--_bk-sequence-clip-fade-out); inset-inline-end: 0; clip-path: polygon(0 0, 100% 0, 100% 100%); }
    :host(:dir(rtl)) .fade { scale: -1 1; }
    @media (forced-colors: active) { .clip { border-color: CanvasText; } .origin { border-color: CanvasText; } .edge::after { background: CanvasText; } .clip.selected { border-color: Highlight; box-shadow: inset 0 0 0 var(--bk-border-width) Highlight; } .fade { background: GrayText; } }
  `];

  /** The clip is in the `selection` of the sequence. */
  get selected() { return this.state.selected; }

  /** Focuses the clip. */
  focus(options?: FocusOptions) {
    this.renderRoot?.querySelector<HTMLElement>(".clip")?.focus(options);
  }

  /** The sequence gives the clip its state. @internal */
  setSequenceState(state: ClipState) {
    if ((Object.keys(state) as (keyof ClipState)[]).every((key) => state[key] === this.state[key])) return;
    this.state = state;
    this.requestUpdate();
  }

  /** The sequence shows the clip at a proposed time, or at its own again. @internal */
  setSequencePreview(preview: ClipPreview | undefined) {
    if ((["start", "end", "down", "below", "inRow"] as const).every((key) => preview?.[key] === this.preview?.[key])) return;
    this.preview = preview;
    this.requestUpdate();
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.watch();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.ro.disconnect();
  }

  /** Follows the size of the pictures. A clip without pictures measures nothing. */
  private watch() {
    const row = this.renderRoot.querySelector(".pictures");
    this.ro.disconnect();
    if (row) this.ro.observe(row);
  }

  private measure({ width, height }: { width: number; height: number }) {
    const before = this.shape(), slim = this.slim;
    this.box = { width, height };
    this.slim = width < keptLength(this, "--bk-space-12", 48);
    // A zoom changes the width on each frame. The row changes only when a picture more or less has a place.
    if (slim !== this.slim || before !== this.shape()) this.requestUpdate();
  }

  /** Width of one picture in the row, px. */
  private get tile() { return Math.max(1, Math.round(this.box.height * (this.ratio || 16 / 9))); }

  private runs() {
    const { start, end } = this.preview ?? this, length = this.end - this.start, part = (time: number) => (length > 0 ? (time - this.start) / length : 0);
    return pictureRuns(this.pictures.length, this.box.width / this.tile, part(start), length > 0 ? part(end) : 1);
  }

  /** What the row shows, as a text to compare. */
  private shape() { return `${this.tile} ${this.runs().map(({ index, times }) => `${index}x${times}`).join()}`; }

  /** The ratio of the first picture. */
  private async readRatio() {
    const [src] = this.pictures, image = new Image();
    image.src = src;
    try { await image.decode(); } catch { return; }
    if (this.pictures[0] !== src || !image.naturalHeight) return;
    this.ratio = image.naturalWidth / image.naturalHeight;
    this.requestUpdate();
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("pictures")) {
      const old = changed.get("pictures") as readonly string[] | undefined;
      if (!old?.length !== !this.pictures.length || !this.hasUpdated) this.watch();
      if (this.pictures.length && old?.[0] !== this.pictures[0]) void this.readRatio();
    }
    const lifted = this.preview && !this.preview.inRow;
    setHostVars(this, {
      "--_bk-sequence-clip-from": String((this.preview ?? this).start || 0), "--_bk-sequence-clip-to": String((this.preview ?? this).end || 0),
      "--_bk-sequence-clip-old-from": this.preview ? String(this.start) : "", "--_bk-sequence-clip-old-to": this.preview ? String(this.end) : "", "--_bk-sequence-clip-down": this.preview?.down ? `${this.preview.down}px` : "", "--_bk-sequence-clip-below": this.preview?.below ? `${this.preview.below}px` : "",
      ...Object.fromEntries((["gap-before", "gap-after", "keep-before", "keep-after"] as const).map((name) => {
        const value = this.state[name.replace(/-./, (c) => c[1].toUpperCase()) as "gapBefore"];
        return [`--_bk-sequence-clip-${name}`, value === undefined ? "" : String(value)];
      })),
      "--_bk-sequence-clip-z": lifted ? "3" : this.state.selected ? "2" : "", "--_bk-sequence-clip-shadow": lifted ? "var(--bk-layer-overlay-shadow)" : "",
      "--_bk-sequence-clip-fade-in": String(this.fadeIn || 0), "--_bk-sequence-clip-fade-out": String(this.fadeOut || 0),
    });
    if (changed.size) this.closest<BkSequence>("bk-sequence")?.itemChanged?.();
  }

  private row() {
    if (!this.pictures.length) return nothing;
    const cut = this.box.width < this.tile;
    return html`<div class="pictures" part="pictures" aria-hidden="true" style=${styleMap({ "--_bk-sequence-clip-tile": `${this.tile}px` })}>${this.runs().map(({ index, times }) => html`<span class="run ${cut ? "cut" : ""}" style=${styleMap({ "--_bk-sequence-clip-times": String(times), "--_bk-sequence-clip-picture": cssUrl(this.pictures[index]) })}></span>`)}</div>`;
  }

  render() {
    const { locked, muted, times, selected, tabbable, ripple, hint } = this.state;
    return html`<div class="clip ${muted ? "muted" : ""} ${locked ? "locked" : ""} ${locked || ripple || this.fixed ? "" : "movable"} ${selected ? "selected" : ""} ${this.slots.has("") ? "filled" : ""} ${this.pictures.length ? `pictured ${this.slim ? "slim" : ""}` : ""}" part="base" role="gridcell" tabindex=${tabbable ? "0" : "-1"} aria-selected=${selected ? "true" : "false"} data-bk-leaves-space title=${this.label || nothing}
        aria-label=${[this.label, times].filter(Boolean).join(", ") || nothing} aria-description=${hint || nothing} aria-readonly=${locked || this.fixed ? "true" : nothing}>
      ${this.row()}${this.fadeIn > 0 ? html`<span class="fade in"></span>` : nothing}${this.fadeOut > 0 ? html`<span class="fade out"></span>` : nothing}
      <span class="bar"><slot name="start"></slot><span class="label" part="label">${this.label}</span><slot name="end"></slot></span>
      <div class="content" part="content" aria-hidden="true" ?hidden=${!this.slots.has("")}><slot></slot></div>
    </div>${this.preview && !this.preview.inRow ? html`<span class="origin" part="origin"></span>` : nothing}${locked || this.fixed ? nothing : (ripple ? ["end"] : ["start", "end"]).map((edge) => html`<span class="edge ${edge} ${selected ? "selected" : ""}" part="edge" data-edge=${edge} aria-hidden="true"></span>`)}`;
  }
}

define("bk-sequence-clip", BkSequenceClip);

declare global {
  interface HTMLElementTagNameMap { "bk-sequence-clip": BkSequenceClip; }
}
