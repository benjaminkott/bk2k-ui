import { css, html, isServer, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { setHostVars } from "../internal/host-vars.js";
import { bendAt, fadeGain, fadePaths, fitFades, trimFades } from "../internal/sequence-fades.js";
import { roundToStep } from "../internal/sequence-time.js";
import { followPointer } from "../internal/slider.js";
import { cssUrl, pictureRuns } from "../internal/picture-row.js";
import { keptLength } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import { LocalizeController } from "../i18n.js";
import "./bk-icon.js";
import "../icons/set/swap-horiz.js";
import "#bk/i18n/parts/en/components/bk-sequence-clip.js";
import "#bk/i18n/parts/de/components/bk-sequence-clip.js";
const part = (n) => Number.isFinite(n) ? String(Number(n.toFixed(9))) : "0";
import { fadeGain as fadeGain2 } from "../internal/sequence-fades.js";
if (!isServer)
  for (const name of ["from", "to", "x"]) {
    try {
      CSS.registerProperty({ name: `--_bk-sequence-clip-${name}`, syntax: "*", inherits: false });
    } catch {
    }
  }
class BkSequenceClip extends BkElement {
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
    within: { reflect: true, useDefault: true },
    anchor: { type: Number },
    moments: { attribute: false },
    pictures: { attribute: false, hasChanged: dataChanged },
    fadeIn: { type: Number, attribute: "fade-in" },
    fadeOut: { type: Number, attribute: "fade-out" },
    fadeInBend: { type: Number, attribute: "fade-in-bend" },
    fadeOutBend: { type: Number, attribute: "fade-out-bend" },
    fadeable: { type: Boolean, reflect: true },
    replaceable: { type: Boolean, reflect: true }
  };
  internals = this.attachInternals();
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  state = { locked: false, muted: false, times: "", selected: false, tabbable: false, ripple: false, basis: 1, hint: "" };
  preview;
  /** The box of the pictures, px. */
  box = { width: 0, height: 0 };
  /** Width by height of the first picture. 0 until it is known. */
  ratio = 0;
  slim = false;
  ro = resizeObserver(([entry]) => this.measure(entry.contentRect));
  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.start = 0;
    this.end = 0;
    this.kind = "";
    this.tone = "neutral";
    this.fixed = false;
    this.within = "";
    this.moments = [];
    this.pictures = [];
    this.fadeIn = 0;
    this.fadeOut = 0;
    this.fadeInBend = 0;
    this.fadeOutBend = 0;
    this.fadeable = false;
    this.replaceable = false;
  }
  static styles = [base, css`
    /*
     * The place is a part of the lane. So a zoom changes only the width of the lanes: an inherited variable with the zoom makes the browser compute the
     * styles of all parts of all clips again, on each frame. Both ends are rounded to whole px on their own, so two clips that touch have no gap and no overlap.
     */
    :host {
      --_bk-sequence-clip-x: round(calc(100% * var(--_bk-sequence-clip-from, 0)), 1px);
      display: block; position: absolute; inset-inline-start: var(--_bk-sequence-clip-x);
      inset-block: calc(var(--bk-space-1) + var(--_bk-sequence-clip-down, 0px)) calc(var(--bk-space-1) + var(--_bk-sequence-clip-below, 0px));
      /* One hairline less: the line between two clips that touch. */
      inline-size: max(calc(round(calc(100% * var(--_bk-sequence-clip-to, 0)), 1px) - var(--_bk-sequence-clip-x) - var(--bk-border-width)), var(--bk-space-0));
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
    :host(:state(gathered)) { display: none; }
    /* Far from the view, the browser leaves out the styles, the layout and the paint of the content. The clip stays in the accessibility tree, and it can take the focus. Near the view, nothing cuts the edges, the focus ring and the shadow. */
    :host(:not(:state(near))) { content-visibility: auto; }
    /* The surface of the track below the soft colour: the lines of the marks do not run through the name. */
    :host { background: var(--_bk-sequence-track-surface); z-index: var(--_bk-sequence-clip-z, auto); border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm)); box-shadow: var(--_bk-sequence-clip-shadow, none); }
    :host(:focus-within) { z-index: var(--_bk-sequence-clip-z, 1); }
    /* A pause is no box: it is a fade inside the border of the outer clip. */
    :host(:state(nested)) {
      inset-block: calc(var(--bk-space-1) + var(--bk-border-width) + var(--_bk-sequence-clip-down, 0px)) calc(var(--bk-space-1) + var(--bk-border-width) + var(--_bk-sequence-clip-below, 0px));
      background: none; border-radius: 0; box-shadow: none;
    }
    .clip.nested { overflow: visible; background: none; border: 0; border-radius: 0; box-shadow: none; }
    .nested .bar { display: none; }
    /* Above the line there is no sound. The waveform shows through weakly: the user sees what the pause leaves out. */
    .silence { fill: color-mix(in oklch, var(--_bk-sequence-track-surface) 78%, transparent); stroke: none; }
    .shade, .curve { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; fill: none; stroke: var(--_bk-sequence-clip-solid); stroke-width: var(--bk-space-0); stroke-linejoin: round; pointer-events: none; }
    :host(:dir(rtl)) :is(.shade, .curve) { scale: -1 1; }
    .selected .curve { stroke: var(--bk-sequence-clip-selected, var(--bk-text)); }
    @media (hover: hover) { .nested:not(.selected):hover .curve { stroke: var(--_bk-sequence-clip-text); } }
    /* The grips are the upper ends of the line. */
    .nested ~ .edge::after { inset-block: calc(var(--bk-space-1-5) / -2) auto; block-size: var(--bk-space-1-5); inline-size: var(--bk-space-1-5); color: var(--_bk-sequence-clip-solid); }
    .nested.selected ~ .edge::after { color: var(--bk-sequence-clip-selected, var(--bk-text)); }
    .nested ~ .edge::after { margin-inline: calc(var(--bk-space-2) - var(--bk-space-1-5) / 2); }
    .nested.muted :is(.shade, .curve) { opacity: var(--bk-disabled-opacity); }
    /* The moments are beside .clip: their places count from its outer edge, as the place of the clip does. The clip is one hairline shorter than its time. */
    .moments { position: absolute; inset: 0; pointer-events: none; }
    .moment { position: absolute; inset-block-end: 0; inset-inline-start: round(calc((100% + var(--bk-border-width)) * var(--_bk-sequence-clip-at)), 1px); inline-size: var(--bk-space-1-5); margin-inline-start: calc(var(--bk-space-1-5) / -2); block-size: 100%; pointer-events: auto; cursor: inherit; }
    .movable ~ .moments .moment { cursor: grab; }
    .moment::after { content: ""; position: absolute; inset-block-end: 0; inset-inline-start: calc((100% - var(--bk-space-0)) / 2); inline-size: var(--bk-space-0); block-size: round(25%, 1px); background: var(--bk-sequence-clip-moment, var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text))); }
    /* Short lines: they end below the name of a clip without content. */
    .moment.weak::after { block-size: round(12%, 1px); }
    .moment.hit::after { block-size: 100%; }
    .pictured ~ .moments .moment::after { background: var(--bk-sequence-clip-moment, var(--bk-sequence-clip-plate-fg, var(--bk-on-media))); box-shadow: 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); }
    .muted ~ .moments { opacity: var(--bk-disabled-opacity); }
    .movable { cursor: grab; }
    /* The old place of a clip that moves, below the clip. */
    .origin {
      position: absolute; z-index: -1; inset-block: calc(-1 * var(--_bk-sequence-clip-down, 0px)) calc(-1 * var(--_bk-sequence-clip-below, 0px)); inset-inline-start: var(--_bk-sequence-clip-old-x, 0px); pointer-events: none;
      inline-size: max(calc(var(--_bk-sequence-clip-old-w, 0px) - var(--bk-border-width)), var(--bk-space-0));
      border: var(--bk-border-width) dashed var(--_bk-sequence-clip-solid); border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm));
    }
    .clip:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The edges to trim. They are outside .clip, so a selected clip can have a larger hit area than its own box. */
    .edge { --_bk-sequence-clip-hit: min(var(--bk-space-2), 25%); position: absolute; z-index: 1; inset-block: 0; inline-size: var(--_bk-sequence-clip-hit); cursor: ew-resize; user-select: none; -webkit-tap-highlight-color: transparent; }
    .edge.start { inset-inline-start: 0; }
    .edge.end { inset-inline-end: 0; }
    /*
     * A selected clip has edges of the full target size. Outside, an edge takes only the free time: a neighbour that touches the clip, or that is near, keeps
     * its own edge. The clip gives the missing part from its inside, up to a third of its length. The hairline between two clips belongs to the selected one.
     * In a gap with a button of the app, the two edges leave the place of the button free.
     */
    .edge.selected {
      --_bk-sequence-clip-in: max(var(--_bk-sequence-clip-hit), min(var(--bk-target-min) - var(--_bk-sequence-clip-out), 100% / 3));
      touch-action: none; inline-size: calc(var(--_bk-sequence-clip-in) + var(--_bk-sequence-clip-out));
    }
    .edge.selected.start {
      --_bk-sequence-clip-out: max(0px, min(var(--bk-target-min) - var(--_bk-sequence-clip-hit), var(--bk-border-width) + 100% * var(--_bk-sequence-clip-gap-before, 1000) + var(--_bk-sequence-clip-over, 0px) - var(--_bk-sequence-clip-button-before, 0px)));
      inset-inline-start: calc(-1 * var(--_bk-sequence-clip-out)); padding-inline-end: calc(var(--_bk-sequence-clip-in) - var(--_bk-sequence-clip-hit));
    }
    .edge.selected.end {
      --_bk-sequence-clip-out: max(0px, min(var(--bk-target-min) - var(--_bk-sequence-clip-hit), var(--bk-border-width) + 100% * var(--_bk-sequence-clip-gap-after, 1000) + var(--_bk-sequence-clip-over, 0px) - var(--_bk-sequence-clip-button-after, 0px)));
      inset-inline-end: calc(-1 * var(--_bk-sequence-clip-out)); padding-inline-start: calc(var(--_bk-sequence-clip-in) - var(--_bk-sequence-clip-hit));
    }
    /* A finger finds no edge on a neighbour that is not selected. So the edge can reach over it, and leaves it its own target size, or a shorter one whole. */
    @media (pointer: coarse) {
      .edge.selected.start { --_bk-sequence-clip-over: max(0px, 100% * var(--_bk-sequence-clip-keep-before, 0) - var(--bk-target-min)); }
      .edge.selected.end { --_bk-sequence-clip-over: max(0px, 100% * var(--_bk-sequence-clip-keep-after, 0) - var(--bk-target-min)); }
    }
    /* The grip: a short line inside the edge. It has its static position in the row, so the inner part of a large edge does not move it. */
    .edge { display: flex; }
    .edge.start { justify-content: flex-end; }
    .edge::after { content: ""; position: absolute; inset-block: 25%; margin-inline: var(--bk-space-1); inline-size: var(--bk-space-0); border-radius: var(--bk-radius-xs); background: currentColor; color: var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text)); opacity: 0; }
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
    .bar { position: relative; z-index: 1; align-self: flex-start; max-inline-size: 100%; display: flex; align-items: center; gap: var(--bk-space-1); padding-inline: var(--bk-space-2); --bk-icon-size: var(--bk-text-xs); }
    /*
     * The name slides along a long clip and stays beside the heads of the tracks. Only a clip at the start of the view gets this: the browser makes a layer
     * for each sticky box and for all that is above it, and paints each one again at a zoom.
     */
    :host(:state(slides)) .bar { position: sticky; inset-inline-start: calc(var(--_bk-sequence-head, 0px) + var(--_bk-sequence-clip-bar, var(--bk-space-0))); }
    .label { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .content { flex: 1; min-block-size: 0; overflow: clip; display: flex; flex-direction: column; justify-content: center; }
    /* The sound fills the clip behind the name. */
    /* While an edge moves, the sound keeps its old length and its old time. The clip is three hairlines wider than the box of its content: two borders, and the line to the next clip. */
    ::slotted([slot="media"]) {
      --_bk-sequence-clip-frame: calc(3 * var(--bk-border-width));
      position: absolute; inset-block: 0; inset-inline: calc((100% + var(--_bk-sequence-clip-frame)) * var(--_bk-sequence-clip-media-at, 0)) auto; min-inline-size: 0;
      inline-size: calc((100% + var(--_bk-sequence-clip-frame)) * var(--_bk-sequence-clip-media-span, 1) - var(--_bk-sequence-clip-frame));
      --bk-audio-waveform-height: 100%; --bk-audio-waveform-fg: var(--_bk-sequence-clip-solid); pointer-events: none;
    }
    .sounding { justify-content: flex-start; }
    .sounding .bar { margin: var(--bk-space-0); padding: var(--bk-space-0) var(--bk-space-1); max-inline-size: calc(100% - 2 * var(--bk-space-0));
      /* The plate has the colour of the clip. The sound shows through weakly: the name of a short sound can cover its loudest place. With less than 80%, the text has too little contrast on the wave. */
      border-radius: var(--bk-radius-xs); background: linear-gradient(color-mix(in srgb, var(--_bk-sequence-clip-soft) 80%, transparent) 0 0), color-mix(in srgb, var(--_bk-sequence-track-surface) 80%, transparent);
    }
    .muted ::slotted([slot="media"]) { opacity: var(--bk-disabled-opacity); }
    .pictures { position: absolute; inset: 0; display: flex; overflow: clip; }
    /* The ring of a selected clip stays free. */
    .selected .pictures { inset: var(--bk-border-width); }
    /* The row sets the picture and the px on each run, without a variable: the browser would resolve the address again on each frame of a zoom. */
    .run { flex: none; background-repeat: repeat-x; }
    /* A clip narrower than its picture shows the middle of it. */
    .run.cut { background-position-x: 50%; }
    :host(:dir(rtl)) .run:not(.cut) { background-position-x: 100%; }
    .muted .pictures { opacity: var(--bk-disabled-opacity); }
    .locked .pictures::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(135deg, transparent 0 var(--bk-space-1-5), color-mix(in oklch, var(--bk-media-control-bg) 60%, transparent) var(--bk-space-1-5) var(--bk-space-3)); }
    /* The name on a plate: it is readable on every picture. */
    .pictured .bar {
      --_bk-sequence-clip-bar: var(--bk-space-1); max-inline-size: calc(100% - 2 * var(--bk-space-1)); margin: var(--bk-space-1); padding: var(--bk-space-0) var(--bk-space-1-5); border-radius: var(--bk-radius-xs);
      background: var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media));
    }
    .pictured:not(.filled) { justify-content: flex-start; }
    .slim .bar { display: none; }
    /* A group looks like a pile: a second line inside its edge. */
    .group::after { content: ""; position: absolute; inset: var(--bk-space-0); border: var(--bk-border-width) solid var(--_bk-sequence-clip-edge); border-radius: inherit; pointer-events: none; }
    .group.pictured::after { border-color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); }
    .count { display: none; }
    .slim .count { position: relative; align-self: center; display: block; padding-inline: var(--bk-space-1); border-radius: var(--bk-radius-xs); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
    .pictured .count { background: var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); }
    .slim.group { justify-content: center; }
    .partly { border-color: var(--bk-sequence-clip-selected, var(--bk-text)); }
    .pictured ~ .edge::after { color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); box-shadow: 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); }
    .ramp { fill: color-mix(in oklch, var(--_bk-sequence-clip-solid) 30%, transparent); stroke: none; }
    /* The grips of the fades. A grip stays inside the clip, and has at most half of its height: the edge above or below it stays free. */
    .grips { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
    .grip {
      --_bk-sequence-clip-dot: var(--bk-space-2); --_bk-sequence-clip-reach: max(var(--bk-target-min), var(--bk-space-6));
      position: absolute; inline-size: var(--_bk-sequence-clip-reach); block-size: min(var(--_bk-sequence-clip-reach), 50%); pointer-events: auto; cursor: ew-resize; touch-action: none; user-select: none; outline: none;
      inset-block-start: 0; inset-inline-start: calc(var(--_bk-sequence-clip-grip-x) - var(--_bk-sequence-clip-reach) / 2);
    }
    .nested .grip.length { inset-block: auto 0; }
    /* Two grips that meet stay side by side: each one reaches further to its own side. */
    .grip.in { inset-inline-start: calc(var(--_bk-sequence-clip-grip-x) - var(--_bk-sequence-clip-reach) + var(--bk-space-1)); }
    .grip.out { inset-inline-start: calc(var(--_bk-sequence-clip-grip-x) - var(--bk-space-1)); }
    .grip.bend { z-index: 1; cursor: ns-resize; inset-block-start: clamp(0px, calc(var(--_bk-sequence-clip-grip-y) - min(var(--_bk-sequence-clip-reach), 50%) / 2), 50%); }
    .grip::after {
      content: ""; position: absolute; box-sizing: border-box; inline-size: var(--_bk-sequence-clip-dot); block-size: var(--_bk-sequence-clip-dot); inset-block-start: 0; inset-inline-start: calc((100% - var(--_bk-sequence-clip-dot)) / 2);
      border-radius: var(--bk-radius-full); background: var(--bk-sequence-clip-selected, var(--bk-text)); box-shadow: 0 0 0 var(--bk-border-width) var(--_bk-sequence-track-surface);
    }
    .nested .grip.length::after { inset-block: auto calc(var(--_bk-sequence-clip-dot) / -2); }
    .grip.in::after { inset-inline-start: calc(100% - var(--bk-space-1) - var(--_bk-sequence-clip-dot) / 2); }
    .grip.out::after { inset-inline-start: calc(var(--bk-space-1) - var(--_bk-sequence-clip-dot) / 2); }
    /* The grip of a bend is a ring: it differs from the ends of the line. */
    .grip.bend::after { inset-block-start: calc((100% - var(--_bk-sequence-clip-dot)) / 2); background: var(--_bk-sequence-track-surface); border: var(--bk-space-0) solid var(--bk-sequence-clip-selected, var(--bk-text)); box-shadow: none; }
    @media (hover: hover) { .grip:hover::after { box-shadow: 0 0 0 var(--bk-space-1) color-mix(in oklch, var(--_bk-sequence-clip-solid) 40%, transparent); } }
    .grip:focus-visible::after { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* A line without the room for its own grip has only its ends. */
    .slope { position: absolute; inset-block: 0; inset-inline-start: var(--_bk-sequence-clip-grip-x); inline-size: var(--_bk-sequence-clip-grip-w); container-type: inline-size; }
    /* On a short line the ring leaves the ends their own room. */
    .slope .grip.bend { inline-size: min(var(--_bk-sequence-clip-reach), 60%); inset-inline-start: calc(50% - min(var(--_bk-sequence-clip-reach), 60%) / 2); }
    @container (inline-size < 1.25rem) { .slope .grip { display: none; } }
    /* A new item replaces the clip: a veil above its content, and the name of the item instead of its own. */
    .replace {
      position: absolute; inset: 0; z-index: 3; display: grid; place-items: center; overflow: clip; pointer-events: none; container-type: inline-size; border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm));
      border: var(--bk-space-0) solid var(--bk-sequence-clip-replace-border, var(--bk-accent-solid)); background: color-mix(in oklch, var(--_bk-sequence-track-surface) 45%, transparent);
    }
    .replace.held { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .replacing .bar, .replacing .count { visibility: hidden; }
    .with {
      display: flex; align-items: center; gap: var(--bk-space-1); min-inline-size: 0; max-inline-size: 100%; padding: var(--bk-space-0) var(--bk-space-1-5); border-radius: var(--bk-radius-xs); --bk-icon-size: var(--bk-text-sm);
      background: var(--bk-sequence-clip-replace-bg, var(--bk-accent-solid)); color: var(--bk-sequence-clip-replace-fg, var(--bk-on-accent)); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-weight: var(--bk-weight-medium);
    }
    .with span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @container (inline-size < 4rem) { .with { padding-inline: var(--bk-space-0); } .with span { display: none; } }
    @media (forced-colors: active) { .replace { border-color: Highlight; } .clip { border-color: CanvasText; } .origin { border-color: CanvasText; } .edge::after, .moment::after { background: CanvasText !important; } .curve { stroke: CanvasText; } .nested.selected .curve { stroke: Highlight; } .clip.selected { border-color: Highlight; box-shadow: inset 0 0 0 var(--bk-border-width) Highlight; } .ramp { fill: GrayText; } .grip::after { background: CanvasText; } }
  `];
  /** The clip is in the `selection` of the sequence. */
  get selected() {
    return this.state.selected;
  }
  /** The clip that this one is a part of. @internal */
  get outer() {
    if (!this.within)
      return void 0;
    return this.siblings().find((clip) => clip !== this && clip.value === this.within && !clip.within);
  }
  /** The clips that are parts of this one. @internal */
  get parts() {
    return this.value && !this.within ? this.siblings().filter((clip) => clip.within === this.value && clip.outer === this) : [];
  }
  /** The times that the parts need. @internal */
  get filled() {
    const { parts } = this;
    return parts.length ? { start: Math.min(...parts.map((c) => c.start)), end: Math.max(...parts.map((c) => c.end)) } : void 0;
  }
  siblings() {
    return [...this.parentElement?.children ?? []].filter((el) => el.localName === "bk-sequence-clip");
  }
  /** Focuses the clip. */
  focus(options) {
    this.renderRoot?.querySelector(".clip")?.focus(options);
  }
  /** The sequence gives the clip its state. @internal */
  setSequenceState(state) {
    if ([...Object.keys(state), "group", "gathered", "nested"].every((key) => state[key] === this.state[key]))
      return;
    this.state = state;
    if (state.gathered)
      this.internals.states.add("gathered");
    else
      this.internals.states.delete("gathered");
    if (state.nested)
      this.internals.states.add("nested");
    else
      this.internals.states.delete("nested");
    this.requestUpdate();
  }
  /** The sequence shows the clip at a proposed time, or at its own again. @internal */
  setSequencePreview(preview) {
    if (["start", "end", "down", "below", "inRow", "unit", "slip"].every((key) => preview?.[key] === this.preview?.[key]))
      return;
    this.preview = preview;
    this.requestUpdate();
  }
  /** The time where the clip shows during a change. A clip that the user moves shows at two places, or on another track: it is never far from the view. @internal */
  get previewSpan() {
    const { preview } = this;
    return preview && (preview.inRow && !this.state.group ? preview : { start: -Infinity, end: Infinity });
  }
  near = false;
  /** The sequence tells whether the clip is in the view or near it. Nothing renders. @internal */
  setSequenceNear(near) {
    if (near === this.near)
      return;
    this.near = near;
    if (near)
      this.internals.states.add("near");
    else
      this.internals.states.delete("near");
  }
  slides = false;
  /** The sequence tells whether the clip crosses the start of the view, or comes near it. Only then the name slides along. Nothing renders. @internal */
  setSequenceSlides(slides) {
    if (slides === this.slides)
      return;
    this.slides = slides;
    if (slides)
      this.internals.states.add("slides");
    else
      this.internals.states.delete("slides");
  }
  /** The time where something snaps now. A moment there shows larger. */
  hit;
  /** The sequence tells where something snaps. @internal */
  setSequenceSnap(time) {
    const hit = time === void 0 ? void 0 : this.moments.find(({ at }) => Math.abs(this.start + at - time) < 1e-6)?.at;
    if (hit === this.hit)
      return;
    this.hit = hit;
    this.requestUpdate();
  }
  /** A new item that replaces the clip: its name, and `held` when the keyboard moves it. */
  incoming;
  /** The sequence tells that a new item is above the clip. @internal */
  setSequenceTarget(incoming) {
    if (incoming?.label === this.incoming?.label && incoming?.held === this.incoming?.held)
      return;
    this.incoming = incoming;
    this.requestUpdate();
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated)
      this.watch();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.ro.disconnect();
    this.watched = null;
  }
  watched = null;
  /** Follows the size of the pictures, or of a group or a clip with a sound. Another clip measures nothing. */
  watch() {
    const box = this.isConnected ? this.renderRoot.querySelector(".pictures") ?? (this.state.group || this.slots.has("media") ? this.renderRoot.querySelector(".clip") : null) : null;
    if (box === this.watched)
      return;
    this.ro.disconnect();
    this.watched = box;
    if (box)
      this.ro.observe(box);
    else if (this.slim) {
      this.slim = false;
      this.requestUpdate();
    }
  }
  /** The pictures and the times that show: those of the clip, or of its group. */
  get shownPictures() {
    return this.state.group?.pictures ?? this.pictures;
  }
  /** The time where the content starts while the user trims the clip. */
  get origin() {
    return this.start + (this.preview?.slip ?? 0);
  }
  get span() {
    const { group } = this.state, { preview } = this;
    if (!group)
      return preview ?? this;
    const by = preview ? preview.start - this.start : 0;
    return { start: group.start + by, end: group.end + by };
  }
  measure({ width, height }) {
    const before = this.shape(), slim = this.slim;
    this.box = { width, height };
    this.slim = width < keptLength(this, "--bk-space-12", 48);
    if (slim !== this.slim || !this.loadsRatio && before !== this.shape())
      this.requestUpdate();
  }
  /** Width of one picture in the row, px. */
  get tile() {
    return Math.max(1, Math.round(this.box.height * (this.ratio || 16 / 9)));
  }
  runs() {
    if (this.state.group)
      return pictureRuns(this.shownPictures.length, this.box.width / this.tile);
    const { start, end } = this.preview ?? this, length = this.end - this.start, part2 = (time) => length > 0 ? (time - this.origin) / length : 0;
    return pictureRuns(this.pictures.length, this.box.width / this.tile, part2(start), length > 0 ? part2(end) : 1);
  }
  /** What the row shows, as a text to compare. */
  shape() {
    return `${this.tile} ${this.runs().map(({ index, times }) => `${index}x${times}`).join()}`;
  }
  /** The picture that gave the ratio. */
  first;
  loadsRatio = false;
  /** The ratio of the first picture. */
  async readRatio() {
    const [src] = this.shownPictures, image = new Image();
    image.src = src;
    this.loadsRatio = true;
    const known = await image.decode().then(() => image.naturalHeight > 0, () => false);
    if (this.shownPictures[0] !== src)
      return;
    this.loadsRatio = false;
    if (known)
      this.ratio = image.naturalWidth / image.naturalHeight;
    if (this.box.width)
      this.requestUpdate();
  }
  updated(changed) {
    this.watch();
    const [first] = this.shownPictures;
    if (first !== this.first) {
      this.first = first;
      this.loadsRatio = false;
      if (first)
        void this.readRatio();
    }
    const { start, end } = this.span, { group, basis } = this.state, old = group ?? this, unit = this.preview?.unit ?? 0, length = end - start || 1;
    const x = (time) => Math.round(time * unit);
    const lifted = this.preview && !this.preview.inRow;
    setHostVars(this, {
      "--_bk-sequence-clip-from": part(start / basis),
      "--_bk-sequence-clip-to": part(end / basis),
      "--_bk-sequence-clip-old-x": unit ? `${x(old.start) - x(start)}px` : "",
      "--_bk-sequence-clip-old-w": unit ? `${x(old.end) - x(old.start)}px` : "",
      "--_bk-sequence-clip-down": this.preview?.down ? `${this.preview.down}px` : "",
      "--_bk-sequence-clip-below": this.preview?.below ? `${this.preview.below}px` : "",
      ...Object.fromEntries(["gap-before", "gap-after", "keep-before", "keep-after"].map((name) => {
        const value = this.state[name.replace(/-./, (c) => c[1].toUpperCase())];
        return [`--_bk-sequence-clip-${name}`, value === void 0 ? "" : part(value / length)];
      })),
      "--_bk-sequence-clip-button-before": this.state.buttonBefore ? "calc(var(--bk-control-sm) / 2 + var(--bk-border-width))" : "",
      "--_bk-sequence-clip-button-after": this.state.buttonAfter ? "calc(var(--bk-control-sm) / 2 + var(--bk-border-width))" : "",
      "--_bk-sequence-clip-z": this.state.nested ? lifted ? "4" : "3" : lifted ? "3" : this.state.selected ? "2" : "",
      "--_bk-sequence-clip-shadow": lifted && !this.state.nested ? "var(--bk-layer-overlay-shadow)" : "",
      ...Object.fromEntries(["soft", "text", "solid"].map((name) => [`--_bk-sequence-clip-${name}`, this.state.nested ? `var(--bk-${this.state.nested}-${name})` : ""]))
    });
    if (changed.size)
      this.closest("bk-sequence")?.itemChanged?.(this.parentElement);
  }
  /** The place of the sound in the clip while the user trims it, as parts of the length that shows. */
  mediaBox() {
    const { preview } = this, length = this.end - this.start, now = preview ? preview.end - preview.start : 0;
    if (!preview || !(now > 0) || Math.abs(now - length) < 1e-9)
      return {};
    return { "--_bk-sequence-clip-media-at": part((this.origin - preview.start) / now), "--_bk-sequence-clip-media-span": part(length / now) };
  }
  row() {
    const pictures = this.shownPictures;
    if (!pictures.length)
      return nothing;
    const cut = this.box.width < this.tile;
    return html`<div class="pictures" part="pictures" aria-hidden="true">${this.runs().map(({ index, times }) => html`<span class="run ${cut ? "cut" : ""}" style=${styleMap({ inlineSize: cut ? "100%" : `${times * this.tile}px`, backgroundImage: cssUrl(pictures[index]), backgroundSize: `${this.tile}px 100%` })}></span>`)}</div>`;
  }
  /** The fades while the user changes them. */
  draft;
  /** The fades that show, for the length that shows. */
  get fades() {
    const { preview } = this, { fadeIn, fadeOut, fadeInBend, fadeOutBend } = this.draft ?? this, fades = { fadeIn, fadeOut, fadeInBend, fadeOutBend };
    if (preview && this.state.nested && Math.abs(preview.end - preview.start - (this.end - this.start)) > 1e-9)
      return trimFades(fades, this, preview);
    return fitFades(fades, this.span.end - this.span.start);
  }
  /** The fades of a pause after a trim to these times. @internal */
  trimmedFades(now) {
    const { fadeIn, fadeOut } = trimFades({ fadeIn: this.fadeIn, fadeOut: this.fadeOut, fadeInBend: 0, fadeOutBend: 0 }, this, now), short = (n) => Number(n.toFixed(6));
    return { fadeIn: short(fadeIn), fadeOut: short(fadeOut) };
  }
  /** The lines of the fades, and the quiet area above them. */
  slopes() {
    const { nested } = this.state, fades = this.fades, edits = !!nested || this.fadeable;
    if (this.state.group || !edits && !fades.fadeIn && !fades.fadeOut)
      return nothing;
    const { line, quiet } = fadePaths(fades, this.span.end - this.span.start, !!nested);
    return html`<svg class="shade" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class=${nested ? "silence" : "ramp"} d=${quiet}></path></svg>
      ${edits && (nested || fades.fadeIn || fades.fadeOut) ? html`<svg class="curve" part="curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d=${line}></path></svg>` : nothing}`;
  }
  get sequence() {
    return this.closest("bk-sequence");
  }
  /** The largest value of a grip. The two fades share the length of the clip. */
  limit(name) {
    if (name.endsWith("Bend"))
      return 1;
    const { fadeIn, fadeOut } = this.fades;
    return this.end - this.start - (name === "fadeIn" ? fadeOut : fadeIn);
  }
  /** Shows a new value of a grip. */
  setFade(name, value) {
    const max = this.limit(name), min = name.endsWith("Bend") ? -1 : 0;
    this.draft = { ...this.fades, [name]: Math.min(max, Math.max(min, value)) };
    this.requestUpdate();
  }
  /** Asks the app for the fades that show. */
  commitFade() {
    const { draft } = this;
    if (!draft)
      return;
    const fades = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, Number(value.toFixed(6))]));
    const before = fitFades({ fadeIn: this.fadeIn, fadeOut: this.fadeOut, fadeInBend: this.fadeInBend, fadeOutBend: this.fadeOutBend }, this.end - this.start);
    const changed = Object.keys(fades).some((key) => Math.abs(fades[key] - before[key]) > 1e-6);
    if (changed && emitDetail(this, "fade", { clip: this, ...fades }, true)) {
      if (this.sequence?.uncontrolled)
        Object.assign(this, fades);
      else {
        requestAnimationFrame(() => {
          if (this.draft === draft) {
            this.draft = void 0;
            this.requestUpdate();
          }
        });
        return;
      }
    }
    this.draft = void 0;
    this.requestUpdate();
  }
  onGripPointerdown(e) {
    e.stopPropagation();
    if (e.button !== 0)
      return;
    e.preventDefault();
    const grip = e.currentTarget, name = grip.dataset.fade, bends = name.endsWith("Bend"), rtl = this.matches(":dir(rtl)");
    grip.focus({ preventScroll: true, focusVisible: false });
    const start = this.fades, step = this.sequence?.smallestStep ?? 0;
    const inside = (value) => step ? roundToStep(value, step) : value;
    followPointer(e, grip, (x, y) => {
      const box = this.renderRoot.querySelector(".clip").getBoundingClientRect();
      if (bends) {
        if (Math.abs(y - e.clientY) < 2 && !this.draft)
          return;
        this.setFade(name, bendAt(1 - (y - box.top) / box.height));
        return;
      }
      const by = (x - e.clientX) * (rtl ? -1 : 1) * (this.end - this.start) / box.width;
      this.setFade(name, inside(start[name] + (name === "fadeIn" ? by : -by)));
    }, (cancelled) => {
      if (cancelled) {
        this.draft = void 0;
        this.requestUpdate();
      } else
        this.commitFade();
    });
  }
  onGripKeydown(e) {
    const name = e.currentTarget.dataset.fade, bends = name.endsWith("Bend"), { key } = e;
    if (e.ctrlKey || e.metaKey || e.altKey || !/^(Arrow|Page|Home|End)/.test(key))
      return;
    e.preventDefault();
    e.stopPropagation();
    const rtl = this.matches(":dir(rtl)"), forward = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
    const step = bends ? 0.1 : this.sequence?.smallestStep ?? 1, value = this.fades[name];
    const way = name === "fadeOut" ? -1 : 1;
    const by = { [forward]: way, [back]: -way, ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[key];
    const next = key === "Home" ? bends ? -1 : 0 : key === "End" ? Infinity : Math.round((value + by * step) * 1e6) / 1e6;
    this.setFade(name, next);
    this.commitFade();
  }
  grip(name, x) {
    const bends = name.endsWith("Bend"), pause = !!this.state.nested, first = name.startsWith("fadeIn"), fades = this.fades, value = fades[name];
    const line = this.i18n.t(pause ? first ? "sequenceFadeDown" : "sequenceFadeUp" : first ? "sequenceFadeIn" : "sequenceFadeOut");
    const gain = fadeGain(0.5, value);
    return html`<span class="grip ${bends ? "bend" : "length"} ${bends ? "" : first ? "in" : "out"}" part="fade" role="slider" tabindex="0" data-fade=${name}
      aria-label=${bends ? this.i18n.t("sequenceBend", { fade: line }) : line} aria-valuemin=${bends ? -1 : 0} aria-valuemax=${part(this.limit(name))} aria-valuenow=${part(value)}
      aria-valuetext=${bends ? this.i18n.t("sequenceBendValue", { percent: new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(gain) }) : this.sequence?.timeInWords(value) ?? nothing}
      aria-orientation=${bends ? "vertical" : "horizontal"} style=${styleMap(bends ? { "--_bk-sequence-clip-grip-y": `${part(100 * (1 - gain))}%` } : { "--_bk-sequence-clip-grip-x": `${part(100 * x)}%` })}
      @pointerdown=${this.onGripPointerdown} @keydown=${this.onGripKeydown} @click=${(e) => e.stopPropagation()} @dblclick=${(e) => e.stopPropagation()}></span>`;
  }
  /** The grips of the fades, in a selected clip that the user can change. */
  grips() {
    const { selected, locked, group, nested } = this.state, length = this.end - this.start;
    if (!selected || locked || this.fixed || group || !(nested || this.fadeable) || !(length > 0))
      return nothing;
    const { start, end } = this.span, { fadeIn, fadeOut } = this.fades, from = fadeIn / (end - start || 1), width = fadeOut / (end - start || 1);
    const slope = (name, x, w) => w > 0 ? html`<span class="slope" style=${styleMap({ "--_bk-sequence-clip-grip-x": `${part(100 * x)}%`, "--_bk-sequence-clip-grip-w": `${part(100 * w)}%` })}>${this.grip(name, x)}</span>` : nothing;
    return html`<span class="grips">${slope("fadeInBend", 0, from)}${this.grip("fadeIn", from)}${this.grip("fadeOut", 1 - width)}${slope("fadeOutBend", 1 - width, width)}</span>`;
  }
  /** The moments between the two ends. While the user trims the start, they keep their times. */
  lines() {
    const { preview } = this, length = this.end - this.start;
    if (!this.moments.length || this.state.group || !(length > 0))
      return nothing;
    const span = preview && Math.abs(preview.end - preview.start - length) > 1e-9 ? preview : this, from = span === this ? this.start : this.origin;
    const shown = this.moments.map((moment) => ({ ...moment, place: (from + moment.at - span.start) / (span.end - span.start) })).filter(({ place }) => place >= 0 && place <= 1);
    return html`<span class="moments" aria-hidden="true">${shown.map(({ at, label, weak, place }) => html`<span class="moment ${weak ? "weak" : ""} ${at === this.hit ? "hit" : ""}" part="moment" title=${label || nothing} style=${styleMap({ "--_bk-sequence-clip-at": part(place) })}></span>`)}</span>`;
  }
  render() {
    const { locked, muted, times, selected, tabbable, ripple, hint, group, partly, nested } = this.state, label = group ? this.state.groupLabel ?? "" : this.label;
    return html`<div class="clip ${muted ? "muted" : ""} ${locked ? "locked" : ""} ${locked || ripple || this.fixed ? "" : "movable"} ${selected ? "selected" : ""} ${this.slots.has("") && !group ? "filled" : ""} ${this.shownPictures.length ? "pictured" : ""} ${this.slots.has("media") && !group ? "sounding" : ""} ${this.slim ? "slim" : ""} ${group ? "group" : ""} ${partly ? "partly" : ""} ${nested ? "nested" : ""} ${this.incoming ? "replacing" : ""}" part="base" role="gridcell" tabindex=${tabbable ? "0" : "-1"} aria-selected=${selected ? "true" : "false"} data-bk-leaves-space title=${label || nothing}
        aria-label=${[label, times].filter(Boolean).join(", ") || nothing} aria-description=${hint || nothing} aria-readonly=${locked || this.fixed ? "true" : nothing}>
      ${this.row()}<slot name="media" ?hidden=${!!group} style=${styleMap(this.mediaBox())}></slot>${group ? html`<span class="count" part="count" aria-hidden="true">${group.clips.length}</span>` : nothing}${this.slopes()}
      <span class="bar"><slot name="start"></slot><span class="label" part="label">${label}</span><slot name="end"></slot></span>
      <div class="content" part="content" aria-hidden="true" ?hidden=${!this.slots.has("") || !!group}><slot></slot></div>
      ${this.grips()}
    </div>${this.lines()}${this.preview && !this.preview.inRow && !nested ? html`<span class="origin" part="origin"></span>` : nothing}${locked || this.fixed || group ? nothing : (ripple ? ["end"] : ["start", "end"]).map((edge) => html`<span class="edge ${edge} ${selected ? "selected" : ""}" part="edge" data-edge=${edge} aria-hidden="true"></span>`)}${this.incoming ? html`<span class="replace ${this.incoming.held ? "held" : ""}" part="replace" aria-hidden="true"><span class="with"><bk-icon name="swap-horiz"></bk-icon>${this.incoming.label ? html`<span>${this.incoming.label}</span>` : nothing}</span></span>` : nothing}`;
  }
}
define("bk-sequence-clip", BkSequenceClip);
export {
  BkSequenceClip,
  fadeGain2 as fadeGain
};
//# sourceMappingURL=bk-sequence-clip.js.map
