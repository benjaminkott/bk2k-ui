import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { cssUrl, pictureRuns } from "../internal/picture-row.js";
import { keptLength } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
const part = (n) => Number.isFinite(n) ? String(Number(n.toFixed(9))) : "0";
class BkSequenceClip extends LitElement {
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
    fadeOut: { type: Number, attribute: "fade-out" }
  };
  internals = this.attachInternals();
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
    this.pictures = [];
    this.fadeIn = 0;
    this.fadeOut = 0;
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
    /* The surface of the track below the soft colour: the lines of the marks do not run through the name. */
    :host { background: var(--_bk-sequence-track-surface); z-index: var(--_bk-sequence-clip-z, auto); border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm)); box-shadow: var(--_bk-sequence-clip-shadow, none); }
    :host(:focus-within) { z-index: var(--_bk-sequence-clip-z, 1); }
    .movable { cursor: var(--_bk-sequence-cursor, grab); }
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
    /* A selected clip has edges of the full target size. They leave a neighbour its own target size, or a shorter neighbour whole. */
    .edge.selected { touch-action: none; inline-size: calc(var(--_bk-sequence-clip-hit) + var(--_bk-sequence-clip-out)); }
    .edge.selected.start {
      --_bk-sequence-clip-out: min(max(0px, var(--bk-target-min) - var(--_bk-sequence-clip-hit)), 100% * var(--_bk-sequence-clip-gap-before, 1000) + max(0px, 100% * var(--_bk-sequence-clip-keep-before, 0) - var(--bk-target-min)));
      inset-inline-start: calc(-1 * var(--_bk-sequence-clip-out));
    }
    .edge.selected.end {
      --_bk-sequence-clip-out: min(max(0px, var(--bk-target-min) - var(--_bk-sequence-clip-hit)), 100% * var(--_bk-sequence-clip-gap-after, 1000) + max(0px, 100% * var(--_bk-sequence-clip-keep-after, 0) - var(--bk-target-min)));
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
    /* The row sets the picture and the px on each run, without a variable: the browser would resolve the address again on each frame of a zoom. */
    .run { flex: none; background-repeat: repeat-x; }
    /* A clip narrower than its picture shows the middle of it. */
    .run.cut { background-position-x: 50%; }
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
    /* A group looks like a pile: a second line inside its edge. */
    .group::after { content: ""; position: absolute; inset: var(--bk-space-0); border: var(--bk-border-width) solid var(--_bk-sequence-clip-edge); border-radius: inherit; pointer-events: none; }
    .group.pictured::after { border-color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); }
    .count { display: none; }
    .slim .count { position: relative; align-self: center; display: block; padding-inline: var(--bk-space-1); border-radius: var(--bk-radius-xs); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
    .pictured .count { background: var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); }
    .slim.group { justify-content: center; }
    .partly { border-color: var(--bk-sequence-clip-selected, var(--bk-text)); }
    .pictured ~ .edge::after { color: var(--bk-sequence-clip-plate-fg, var(--bk-on-media)); box-shadow: 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-plate-bg, var(--bk-media-control-bg)); }
    .fade { position: absolute; inset-block: 0; inline-size: round(calc(100% * var(--_bk-sequence-clip-fade)), 1px); background: color-mix(in oklch, var(--_bk-sequence-clip-solid) 30%, transparent); }
    .in { --_bk-sequence-clip-fade: var(--_bk-sequence-clip-fade-in); inset-inline-start: 0; clip-path: polygon(0 0, 100% 0, 0 100%); }
    .out { --_bk-sequence-clip-fade: var(--_bk-sequence-clip-fade-out); inset-inline-end: 0; clip-path: polygon(0 0, 100% 0, 100% 100%); }
    :host(:dir(rtl)) .fade { scale: -1 1; }
    @media (forced-colors: active) { .clip { border-color: CanvasText; } .origin { border-color: CanvasText; } .edge::after { background: CanvasText; } .clip.selected { border-color: Highlight; box-shadow: inset 0 0 0 var(--bk-border-width) Highlight; } .fade { background: GrayText; } }
  `];
  /** The clip is in the `selection` of the sequence. */
  get selected() {
    return this.state.selected;
  }
  /** Focuses the clip. */
  focus(options) {
    this.renderRoot?.querySelector(".clip")?.focus(options);
  }
  /** The sequence gives the clip its state. @internal */
  setSequenceState(state) {
    if ([...Object.keys(state), "group", "gathered"].every((key) => state[key] === this.state[key]))
      return;
    this.state = state;
    if (state.gathered)
      this.internals.states.add("gathered");
    else
      this.internals.states.delete("gathered");
    this.requestUpdate();
  }
  /** The sequence shows the clip at a proposed time, or at its own again. @internal */
  setSequencePreview(preview) {
    if (["start", "end", "down", "below", "inRow", "unit"].every((key) => preview?.[key] === this.preview?.[key]))
      return;
    this.preview = preview;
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
  /** Follows the size of the pictures, or of a group. Another clip measures nothing. */
  watch() {
    const box = this.isConnected ? this.renderRoot.querySelector(".pictures") ?? (this.state.group ? this.renderRoot.querySelector(".clip") : null) : null;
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
    if (slim !== this.slim || before !== this.shape())
      this.requestUpdate();
  }
  /** Width of one picture in the row, px. */
  get tile() {
    return Math.max(1, Math.round(this.box.height * (this.ratio || 16 / 9)));
  }
  runs() {
    if (this.state.group)
      return pictureRuns(this.shownPictures.length, this.box.width / this.tile);
    const { start, end } = this.preview ?? this, length = this.end - this.start, part2 = (time) => length > 0 ? (time - this.start) / length : 0;
    return pictureRuns(this.pictures.length, this.box.width / this.tile, part2(start), length > 0 ? part2(end) : 1);
  }
  /** What the row shows, as a text to compare. */
  shape() {
    return `${this.tile} ${this.runs().map(({ index, times }) => `${index}x${times}`).join()}`;
  }
  /** The picture that gave the ratio. */
  first;
  /** The ratio of the first picture. */
  async readRatio() {
    const [src] = this.shownPictures, image = new Image();
    image.src = src;
    try {
      await image.decode();
    } catch {
      return;
    }
    if (this.shownPictures[0] !== src || !image.naturalHeight)
      return;
    this.ratio = image.naturalWidth / image.naturalHeight;
    this.requestUpdate();
  }
  updated(changed) {
    this.watch();
    const [first] = this.shownPictures;
    if (first !== this.first) {
      this.first = first;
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
      "--_bk-sequence-clip-z": lifted ? "3" : this.state.selected ? "2" : "",
      "--_bk-sequence-clip-shadow": lifted ? "var(--bk-layer-overlay-shadow)" : "",
      "--_bk-sequence-clip-fade-in": part(this.fadeIn / length),
      "--_bk-sequence-clip-fade-out": part(this.fadeOut / length)
    });
    if (changed.size)
      this.closest("bk-sequence")?.itemChanged?.();
  }
  row() {
    const pictures = this.shownPictures;
    if (!pictures.length)
      return nothing;
    const cut = this.box.width < this.tile;
    return html`<div class="pictures" part="pictures" aria-hidden="true">${this.runs().map(({ index, times }) => html`<span class="run ${cut ? "cut" : ""}" style=${styleMap({ inlineSize: cut ? "100%" : `${times * this.tile}px`, backgroundImage: cssUrl(pictures[index]), backgroundSize: `${this.tile}px 100%` })}></span>`)}</div>`;
  }
  render() {
    const { locked, muted, times, selected, tabbable, ripple, hint, group, partly } = this.state, label = group ? this.state.groupLabel ?? "" : this.label;
    return html`<div class="clip ${muted ? "muted" : ""} ${locked ? "locked" : ""} ${locked || ripple || this.fixed ? "" : "movable"} ${selected ? "selected" : ""} ${this.slots.has("") && !group ? "filled" : ""} ${this.shownPictures.length ? "pictured" : ""} ${this.slim ? "slim" : ""} ${group ? "group" : ""} ${partly ? "partly" : ""}" part="base" role="gridcell" tabindex=${tabbable ? "0" : "-1"} aria-selected=${selected ? "true" : "false"} data-bk-leaves-space title=${label || nothing}
        aria-label=${[label, times].filter(Boolean).join(", ") || nothing} aria-description=${hint || nothing} aria-readonly=${locked || this.fixed ? "true" : nothing}>
      ${this.row()}${group ? html`<span class="count" part="count" aria-hidden="true">${group.clips.length}</span>` : nothing}${this.fadeIn > 0 && !group ? html`<span class="fade in"></span>` : nothing}${this.fadeOut > 0 && !group ? html`<span class="fade out"></span>` : nothing}
      <span class="bar"><slot name="start"></slot><span class="label" part="label">${label}</span><slot name="end"></slot></span>
      <div class="content" part="content" aria-hidden="true" ?hidden=${!this.slots.has("") || !!group}><slot></slot></div>
    </div>${this.preview && !this.preview.inRow ? html`<span class="origin" part="origin"></span>` : nothing}${locked || this.fixed || group ? nothing : (ripple ? ["end"] : ["start", "end"]).map((edge) => html`<span class="edge ${edge} ${selected ? "selected" : ""}" part="edge" data-edge=${edge} aria-hidden="true"></span>`)}`;
  }
}
define("bk-sequence-clip", BkSequenceClip);
export {
  BkSequenceClip
};
//# sourceMappingURL=bk-sequence-clip.js.map
