import { css, html, isServer, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { setHostVars } from "../internal/host-vars.js";
import type { ClipGroup } from "../internal/sequence-groups.js";
import type { Stretch } from "../internal/sequence-edit.js";
import { bendAt, fadeGain, fadePaths, fitFades, trimFades, type SequenceFades } from "../internal/sequence-fades.js";
import { roundToStep } from "../internal/sequence-time.js";
import { followPointer } from "../internal/slider.js";
import { cssUrl, pictureRuns } from "../internal/picture-row.js";
import { keptLength } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import { LocalizeController } from "../i18n.js";
import type { BkSequence } from "./bk-sequence.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/swap-horiz.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-sequence-clip.js";
import "#bk/i18n/parts/de/components/bk-sequence-clip.js";
// end of texts

/** A number for CSS. An exponent (1e-7) is no number there in a product with a percentage in every browser. */
const part = (n: number) => (Number.isFinite(n) ? String(Number(n.toFixed(9))) : "0");

export { fadeGain, type SequenceFades } from "../internal/sequence-fades.js";

/** The detail of `fade`: the clip with its new fades. */
export interface SequenceFadeDetail extends SequenceFades {
  clip: BkSequenceClip;
}

/** What a grip of a fade changes: a length, or a bend. */
type FadePart = keyof SequenceFades;

/** A moment in a clip, for example a hit or a cut. Clips snap to it. */
export interface SequenceMoment {
  /** The time from the start of the clip, in the unit of the sequence. */
  at: number;
  /** What happens there. It is the tooltip, and assistive technology reads it with the clip. */
  label?: string;
  /** A less important moment: it shows smaller. */
  weak?: boolean;
}

/** What the sequence tells a clip: the state of its track, and its times in words. */
interface ClipState {
  locked: boolean;
  muted: boolean;
  times: string;
  selected: boolean;
  tabbable: boolean;
  /** The clips of the track follow each other: only the end can change. */
  ripple: boolean;
  /** The width of the lane, in units: the place of the clip is a part of it. */
  basis: number;
  /** How the keyboard changes the clip. Empty for a clip that cannot change. */
  hint: string;
  /** For a selected clip: the time before and after it that its edges can use, and the length of the neighbours there. Undefined without a neighbour. */
  gapBefore?: number;
  gapAfter?: number;
  keepBefore?: number;
  keepAfter?: number;
  /** A button of the app is in the gap there: the edge has the time up to the middle of the button. */
  buttonBefore?: boolean;
  buttonAfter?: boolean;
  /** The clip shows a group of narrow clips: its name, and how much of it is selected. */
  group?: ClipGroup;
  groupLabel?: string;
  partly?: boolean;
  /** The clip is in another clip (`within`): the tone of that clip. */
  nested?: string;
  /** The clip is in the group of another clip and does not show. */
  gathered?: boolean;
}

// Only the host reads its place. Without the inheritance, a new place does not make the browser compute the styles of the content again.
if (!isServer) for (const name of ["from", "to", "x"]) {
  try { CSS.registerProperty({ name: `--_bk-sequence-clip-${name}`, syntax: "*", inherits: false }); } catch { /* A second copy of the library registered it. */ }
}

/** A proposed time, and the place on another track: how far down the clip goes, and how much of its old lane is left below it (px). */
interface ClipPreview extends Stretch {
  down?: number;
  below?: number;
  /** Px for one unit. */
  unit?: number;
  /** How far the content goes with a trim of the start that keeps the start in its place (a `shifting` track). */
  slip?: number;
  /** A clip that stays beside its neighbours, on a `ripple` or `shifting` track: no outline at the old place and no shadow. */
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
 * - **Sound**: `<bk-audio-waveform slot="media" variant="wave">` fills the clip behind the name, over the full height and in the colour of the clip. The
 *   user sees the beats and the quiet places. It stays visible, but weak, under a pause and under the name. While the user trims the clip, the wave keeps its
 *   scale and its time. A clip narrower than `--bk-space-12` shows no name.
 * - **Pictures**: `pictures` fills the clip behind the name. One address repeats over the length. Several addresses, for example stills of a recording,
 *   spread over the length, and a narrow clip leaves some out. They have the height of the clip and the ratio of the first picture. The name has a
 *   plate on them. A clip narrower than `--bk-space-12` shows no name.
 * - **Move**: the user drags the clip, or picks it up with Enter, and the sequence fires `move` or `trim`. During the change, the clip shows itself at the proposed time and a dashed
 *   outline at the old one. `start` and `end` do not change. A `fixed` clip and the clips of a locked track do not change.
 * - **Trim**: the user drags an edge, or clicks it for a menu of steps. For a cut of a longer recording, `room-before` and `room-after` say how much
 *   material is left: the edge stops there. After a `trim` the app sets them again.
 * - **Pause**: `within` names the clip of the same track that is silent during this one. It shows as a fade in that clip: a line goes down to the bottom, and up again at the end.
 *   Here `fade-in` is the length of the way down, at the start, and `fade-out` the length of the way up. The name is the tooltip. The pause moves with the outer clip and
 *   never leaves it. It does not stop the other clips of the track, but two pauses in one clip stop each other. The edges of the outer clip stop at its pauses.
 *   A selected pause has six grips: the two upper ends (where the fade starts and where the sound is back), the two lower ends (where the silence starts and
 *   ends), and the middle of each line, which bends it. Each end moves alone: a `trim` of a pause has its new `fadeIn` and `fadeOut`.
 * - **Fades**: `fade-in` and `fade-out` are lengths, `fade-in-bend` and `fade-out-bend` bend the lines to curves (-1 to 1). With `fadeable` the user changes them with
 *   grips, and the clip fires `fade`. A pause always has the grips. `fadeGain(t, bend)` is the loudness on the line, for the sound of the app.
 * - **Moments**: `moments` shows small lines at times in the clip, for example the hits of a sound. The other clips snap to them.
 * - **Anchor**: with `anchor`, a clip that moves snaps with this time in it, not with its ends: the loudest moment of a sound goes to the moment in the picture.
 * - **Limits**: `earliest` and `latest` keep a clip in a part of the time, for example in its shot. It cannot move or trim past them, also on another
 *   track. A line shows where it stops.
 * - **Replace**: with `replaceable`, the user can drop one new item of the same `kind` onto the clip. The clip shows that the item replaces it, and the sequence fires `replace`.
 * - **Name**: it stays in view while the clip is longer than the view.
 * - **Groups**: in a sequence with `gather`, the first of several narrow clips side by side shows all of them, with their number and their pictures. The others are hidden.
 * - **Colour**: `tone`, or a class of the app with the tokens `--bk-sequence-clip-*` for its kinds of clips.
 *
 * @slot - Content below the name: pictures, a waveform.
 * @slot media - A `<bk-audio-waveform variant="wave">` that fills the clip behind the name.
 * @slot start - An icon before the name.
 * @slot end - Marks after the name.
 * @csspart base - The box of the clip.
 * @csspart origin - The outline at the old time while the user moves or trims the clip.
 * @csspart edge - The grip at the start and at the end, to trim the clip.
 * @csspart label - The name.
 * @csspart count - The number of clips in a narrow group.
 * @csspart content - The box of the content.
 * @csspart moment - The line of one of the `moments`.
 * @csspart curve - The line of a pause, or of the fades of a `fadeable` clip.
 * @csspart fade - A grip of a fade.
 * @csspart replace - The mark above the clip while a new item is there that replaces it.
 * @csspart pictures - The row of the `pictures`.
 * @cssprop --bk-sequence-clip-bg - Background (default the soft colour of `tone`).
 * @cssprop --bk-sequence-clip-fg - Text colour (default the text colour of `tone`).
 * @cssprop --bk-sequence-clip-border - Colour of the border (default the solid colour of `tone`, weak).
 * @cssprop --bk-sequence-clip-selected - Colour of the ring of a selected clip (default --bk-text).
 * @cssprop --bk-sequence-clip-moment - Colour of the `moments` (default the text colour of the clip).
 * @cssprop --bk-sequence-clip-plate-bg - Background of the name on `pictures` (default --bk-media-control-bg).
 * @cssprop --bk-sequence-clip-plate-fg - Text colour of the name on `pictures` (default --bk-on-media).
 * @cssprop --bk-sequence-clip-radius - Corner radius (default --bk-radius-sm).
 * @cssprop --bk-sequence-clip-replace-border - Border of the mark of a clip that a new item replaces (default --bk-accent-solid).
 * @cssprop --bk-sequence-clip-replace-bg - Background of the name of the new item there (default --bk-accent-solid).
 * @cssprop --bk-sequence-clip-replace-fg - Text colour of this name (default --bk-on-accent).
 * @fires {CustomEvent<SequenceFadeDetail>} fade - The user changed a fade with its grip. `detail` is `{ clip, fadeIn, fadeOut, fadeInBend, fadeOutBend }`. Set them in your data (a sequence with `uncontrolled` sets them itself). Cancelable, bubbles, composed.
 * @keyboard Tab - In a selected clip with fades: to its grips.
 * @keyboard ←, →, PageUp, PageDown, Home, End - On a grip of a length: one step, ten steps, no fade, or the longest one.
 * @keyboard ↑, ↓, Home, End - On a grip of a bend: louder or quieter on the way, or the largest bend.
 * @a11y A `gridcell` with the name and the times in words, and `aria-selected`. For a clip in another one, the name also has the name of that clip. Its description names the key that picks it up, and the `moments` with a label. In a locked track, or with `fixed`, it is read-only. The keys are those of `bk-sequence`.
 * @tag bk-sequence-clip
 */
export class BkSequenceClip extends BkElement {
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
    replaceable: { type: Boolean, reflect: true },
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
  /** The `value` of the clip on the same track where this one is a pause. */
  declare within: string;
  /** The time from the start of the clip that snaps while the clip moves. Default: its two ends snap. */
  declare anchor: number | undefined;
  /** Moments in the clip. After a new start, the app sets their times again: they count from the start. */
  declare moments: readonly SequenceMoment[];
  /** The addresses of pictures that fill the clip: one repeats, several spread over the length. */
  declare pictures: readonly string[];
  /** Length of the fade at the start, shown as a ramp. */
  declare fadeIn: number;
  /** Length of the fade at the end, shown as a ramp. */
  declare fadeOut: number;
  /** Bends the fade at the start: `0` (default) is a straight line, up to `1` is louder on the way, down to `-1` is quieter. */
  declare fadeInBend: number;
  /** Bends the fade at the end, as `fade-in-bend`. */
  declare fadeOutBend: number;
  /** The user can change the fades of the selected clip. A pause does not need it. */
  declare fadeable: boolean;
  /** The user can drop a new item of the same `kind` onto the clip to replace it. */
  declare replaceable: boolean;

  private internals = this.attachInternals();
  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private state: ClipState = { locked: false, muted: false, times: "", selected: false, tabbable: false, ripple: false, basis: 1, hint: "" };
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
  get selected() { return this.state.selected; }

  /** The clip that this one is a part of. @internal */
  get outer(): BkSequenceClip | undefined {
    if (!this.within) return undefined;
    return this.siblings().find((clip) => clip !== this && clip.value === this.within && !clip.within);
  }

  /** The clips that are parts of this one. @internal */
  get parts(): BkSequenceClip[] {
    return this.value && !this.within ? this.siblings().filter((clip) => clip.within === this.value && clip.outer === this) : [];
  }

  /** The times that the parts need. @internal */
  get filled() {
    const { parts } = this;
    return parts.length ? { start: Math.min(...parts.map((c) => c.start)), end: Math.max(...parts.map((c) => c.end)) } : undefined;
  }

  private siblings() { return ([...(this.parentElement?.children ?? [])] as HTMLElement[]).filter((el): el is BkSequenceClip => el.localName === "bk-sequence-clip"); }

  /** Focuses the clip. */
  focus(options?: FocusOptions) {
    this.renderRoot?.querySelector<HTMLElement>(".clip")?.focus(options);
  }

  /** The sequence gives the clip its state. @internal */
  setSequenceState(state: ClipState) {
    if (([...Object.keys(state), "group", "gathered", "nested"] as (keyof ClipState)[]).every((key) => state[key] === this.state[key])) return;
    this.state = state;
    if (state.gathered) this.internals.states.add("gathered"); else this.internals.states.delete("gathered");
    if (state.nested) this.internals.states.add("nested"); else this.internals.states.delete("nested");
    this.requestUpdate();
  }

  /** The sequence shows the clip at a proposed time, or at its own again. @internal */
  setSequencePreview(preview: ClipPreview | undefined) {
    if ((["start", "end", "down", "below", "inRow", "unit", "slip"] as const).every((key) => preview?.[key] === this.preview?.[key])) return;
    this.preview = preview;
    this.requestUpdate();
  }
  /** The time where the clip shows during a change. A clip that the user moves shows at two places, or on another track: it is never far from the view. @internal */
  get previewSpan(): Stretch | undefined {
    const { preview } = this;
    return preview && (preview.inRow && !this.state.group ? preview : { start: -Infinity, end: Infinity });
  }

  private near = false;
  /** The sequence tells whether the clip is in the view or near it. Nothing renders. @internal */
  setSequenceNear(near: boolean) {
    if (near === this.near) return;
    this.near = near;
    if (near) this.internals.states.add("near"); else this.internals.states.delete("near");
  }

  private slides = false;
  /** The sequence tells whether the clip crosses the start of the view, or comes near it. Only then the name slides along. Nothing renders. @internal */
  setSequenceSlides(slides: boolean) {
    if (slides === this.slides) return;
    this.slides = slides;
    if (slides) this.internals.states.add("slides"); else this.internals.states.delete("slides");
  }

  /** The time where something snaps now. A moment there shows larger. */
  private hit: number | undefined;
  /** The sequence tells where something snaps. @internal */
  setSequenceSnap(time: number | undefined) {
    const hit = time === undefined ? undefined : this.moments.find(({ at }) => Math.abs(this.start + at - time) < 1e-6)?.at;
    if (hit === this.hit) return;
    this.hit = hit;
    this.requestUpdate();
  }

  /** A new item that replaces the clip: its name, and `held` when the keyboard moves it. */
  private incoming: { label: string; held: boolean } | undefined;
  /** The sequence tells that a new item is above the clip. @internal */
  setSequenceTarget(incoming: { label: string; held: boolean } | undefined) {
    if (incoming?.label === this.incoming?.label && incoming?.held === this.incoming?.held) return;
    this.incoming = incoming;
    this.requestUpdate();
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.watch();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.ro.disconnect();
    this.watched = null;
  }

  private watched: Element | null = null;
  /** Follows the size of the pictures, or of a group or a clip with a sound. Another clip measures nothing. */
  private watch() {
    const box = this.isConnected ? this.renderRoot.querySelector(".pictures") ?? (this.state.group || this.slots.has("media") ? this.renderRoot.querySelector(".clip") : null) : null;
    if (box === this.watched) return;
    this.ro.disconnect();
    this.watched = box;
    if (box) this.ro.observe(box);
    else if (this.slim) { this.slim = false; this.requestUpdate(); }
  }

  /** The pictures and the times that show: those of the clip, or of its group. */
  private get shownPictures() { return this.state.group?.pictures ?? this.pictures; }
  /** The time where the content starts while the user trims the clip. */
  private get origin() { return this.start + (this.preview?.slip ?? 0); }
  private get span(): Stretch {
    const { group } = this.state, { preview } = this;
    if (!group) return preview ?? this;
    // A group moves as a whole.
    const by = preview ? preview.start - this.start : 0;
    return { start: group.start + by, end: group.end + by };
  }

  private measure({ width, height }: { width: number; height: number }) {
    const before = this.shape(), slim = this.slim;
    this.box = { width, height };
    this.slim = width < keptLength(this, "--bk-space-12", 48);
    // A zoom changes the width on each frame. The row changes only when a picture more or less has a place.
    // While the first picture loads, its ratio is on the way: the row waits for it and renders once.
    if (slim !== this.slim || (!this.loadsRatio && before !== this.shape())) this.requestUpdate();
  }

  /** Width of one picture in the row, px. */
  private get tile() { return Math.max(1, Math.round(this.box.height * (this.ratio || 16 / 9))); }

  private runs() {
    if (this.state.group) return pictureRuns(this.shownPictures.length, this.box.width / this.tile);
    const { start, end } = this.preview ?? this, length = this.end - this.start, part = (time: number) => (length > 0 ? (time - this.origin) / length : 0);
    return pictureRuns(this.pictures.length, this.box.width / this.tile, part(start), length > 0 ? part(end) : 1);
  }

  /** What the row shows, as a text to compare. */
  private shape() { return `${this.tile} ${this.runs().map(({ index, times }) => `${index}x${times}`).join()}`; }

  /** The picture that gave the ratio. */
  private first: string | undefined;
  private loadsRatio = false;
  /** The ratio of the first picture. */
  private async readRatio() {
    const [src] = this.shownPictures, image = new Image();
    image.src = src;
    this.loadsRatio = true;
    const known = await image.decode().then(() => image.naturalHeight > 0, () => false);
    if (this.shownPictures[0] !== src) return;
    this.loadsRatio = false;
    if (known) this.ratio = image.naturalWidth / image.naturalHeight;
    // Without a box, the first measurement renders the row.
    if (this.box.width) this.requestUpdate();
  }

  protected updated(changed: PropertyValues) {
    this.watch();
    const [first] = this.shownPictures;
    if (first !== this.first) {
      this.first = first;
      this.loadsRatio = false;
      if (first) void this.readRatio();
    }
    const { start, end } = this.span, { group, basis } = this.state, old = group ?? this, unit = this.preview?.unit ?? 0, length = end - start || 1;
    const x = (time: number) => Math.round(time * unit);
    const lifted = this.preview && !this.preview.inRow;
    setHostVars(this, {
      "--_bk-sequence-clip-from": part(start / basis), "--_bk-sequence-clip-to": part(end / basis),
      "--_bk-sequence-clip-old-x": unit ? `${x(old.start) - x(start)}px` : "", "--_bk-sequence-clip-old-w": unit ? `${x(old.end) - x(old.start)}px` : "", "--_bk-sequence-clip-down": this.preview?.down ? `${this.preview.down}px` : "", "--_bk-sequence-clip-below": this.preview?.below ? `${this.preview.below}px` : "",
      ...Object.fromEntries((["gap-before", "gap-after", "keep-before", "keep-after"] as const).map((name) => {
        const value = this.state[name.replace(/-./, (c) => c[1].toUpperCase()) as "gapBefore"];
        return [`--_bk-sequence-clip-${name}`, value === undefined ? "" : part(value / length)];
      })),
      "--_bk-sequence-clip-button-before": this.state.buttonBefore ? "calc(var(--bk-control-sm) / 2 + var(--bk-border-width))" : "", "--_bk-sequence-clip-button-after": this.state.buttonAfter ? "calc(var(--bk-control-sm) / 2 + var(--bk-border-width))" : "",
      "--_bk-sequence-clip-z": this.state.nested ? (lifted ? "4" : "3") : lifted ? "3" : this.state.selected ? "2" : "", "--_bk-sequence-clip-shadow": lifted && !this.state.nested ? "var(--bk-layer-overlay-shadow)" : "",
      ...Object.fromEntries((["soft", "text", "solid"] as const).map((name) => [`--_bk-sequence-clip-${name}`, this.state.nested ? `var(--bk-${this.state.nested}-${name})` : ""])),
    });
    if (changed.size) this.closest<BkSequence>("bk-sequence")?.itemChanged?.(this.parentElement);
  }

  /** The place of the sound in the clip while the user trims it, as parts of the length that shows. */
  private mediaBox() {
    const { preview } = this, length = this.end - this.start, now = preview ? preview.end - preview.start : 0;
    if (!preview || !(now > 0) || Math.abs(now - length) < 1e-9) return {};
    return { "--_bk-sequence-clip-media-at": part((this.origin - preview.start) / now), "--_bk-sequence-clip-media-span": part(length / now) };
  }

  private row() {
    const pictures = this.shownPictures;
    if (!pictures.length) return nothing;
    const cut = this.box.width < this.tile;
    return html`<div class="pictures" part="pictures" aria-hidden="true">${this.runs().map(({ index, times }) => html`<span class="run ${cut ? "cut" : ""}" style=${styleMap({ inlineSize: cut ? "100%" : `${times * this.tile}px`, backgroundImage: cssUrl(pictures[index]), backgroundSize: `${this.tile}px 100%` })}></span>`)}</div>`;
  }

  /** The fades while the user changes them. */
  private draft: SequenceFades | undefined;
  /** The fades that show, for the length that shows. */
  private get fades(): SequenceFades {
    const { preview } = this, { fadeIn, fadeOut, fadeInBend, fadeOutBend } = this.draft ?? this, fades = { fadeIn, fadeOut, fadeInBend, fadeOutBend };
    // A trim of a pause moves one upper end. The silence stays.
    if (preview && this.state.nested && Math.abs(preview.end - preview.start - (this.end - this.start)) > 1e-9) return trimFades(fades, this, preview);
    return fitFades(fades, this.span.end - this.span.start);
  }

  /** The fades of a pause after a trim to these times. @internal */
  trimmedFades(now: Stretch): Pick<SequenceFades, "fadeIn" | "fadeOut"> {
    const { fadeIn, fadeOut } = trimFades({ fadeIn: this.fadeIn, fadeOut: this.fadeOut, fadeInBend: 0, fadeOutBend: 0 }, this, now), short = (n: number) => Number(n.toFixed(6));
    return { fadeIn: short(fadeIn), fadeOut: short(fadeOut) };
  }

  /** The lines of the fades, and the quiet area above them. */
  private slopes() {
    const { nested } = this.state, fades = this.fades, edits = !!nested || this.fadeable;
    if (this.state.group || (!edits && !fades.fadeIn && !fades.fadeOut)) return nothing;
    const { line, quiet } = fadePaths(fades, this.span.end - this.span.start, !!nested);
    return html`<svg class="shade" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class=${nested ? "silence" : "ramp"} d=${quiet}></path></svg>
      ${edits && (nested || fades.fadeIn || fades.fadeOut) ? html`<svg class="curve" part="curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d=${line}></path></svg>` : nothing}`;
  }

  private get sequence() { return this.closest<BkSequence>("bk-sequence"); }

  /** The largest value of a grip. The two fades share the length of the clip. */
  private limit(name: FadePart) {
    if (name.endsWith("Bend")) return 1;
    const { fadeIn, fadeOut } = this.fades;
    return this.end - this.start - (name === "fadeIn" ? fadeOut : fadeIn);
  }

  /** Shows a new value of a grip. */
  private setFade(name: FadePart, value: number) {
    const max = this.limit(name), min = name.endsWith("Bend") ? -1 : 0;
    this.draft = { ...this.fades, [name]: Math.min(max, Math.max(min, value)) };
    this.requestUpdate();
  }

  /** Asks the app for the fades that show. */
  private commitFade() {
    const { draft } = this;
    if (!draft) return;
    const fades = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, Number(value.toFixed(6))])) as unknown as SequenceFades;
    const before = fitFades({ fadeIn: this.fadeIn, fadeOut: this.fadeOut, fadeInBend: this.fadeInBend, fadeOutBend: this.fadeOutBend }, this.end - this.start);
    const changed = (Object.keys(fades) as FadePart[]).some((key) => Math.abs(fades[key] - before[key]) > 1e-6);
    if (changed && emitDetail<SequenceFadeDetail>(this, "fade", { clip: this, ...fades }, true)) {
      if (this.sequence?.uncontrolled) Object.assign(this, fades);
      // The app renders its new data before the next frame. So the line does not jump back in between.
      else { requestAnimationFrame(() => { if (this.draft === draft) { this.draft = undefined; this.requestUpdate(); } }); return; }
    }
    this.draft = undefined;
    this.requestUpdate();
  }

  private onGripPointerdown(e: PointerEvent) {
    e.stopPropagation(); // no drag of the clip
    if (e.button !== 0) return;
    e.preventDefault();
    const grip = e.currentTarget as HTMLElement, name = grip.dataset.fade as FadePart, bends = name.endsWith("Bend"), rtl = this.matches(":dir(rtl)");
    grip.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    const start = this.fades, step = this.sequence?.smallestStep ?? 0;
    const inside = (value: number) => (step ? roundToStep(value, step) : value);
    followPointer(e, grip, (x, y) => {
      // The clip can scroll or zoom during the drag: its box is read for each move.
      const box = this.renderRoot.querySelector(".clip")!.getBoundingClientRect();
      if (bends) {
        if (Math.abs(y - e.clientY) < 2 && !this.draft) return;
        this.setFade(name, bendAt(1 - (y - box.top) / box.height));
        return;
      }
      const by = ((x - e.clientX) * (rtl ? -1 : 1) * (this.end - this.start)) / box.width;
      this.setFade(name, inside(start[name] + (name === "fadeIn" ? by : -by)));
    }, (cancelled) => {
      if (cancelled) { this.draft = undefined; this.requestUpdate(); } else this.commitFade();
    });
  }

  private onGripKeydown(e: KeyboardEvent) {
    const name = (e.currentTarget as HTMLElement).dataset.fade as FadePart, bends = name.endsWith("Bend"), { key } = e;
    if (e.ctrlKey || e.metaKey || e.altKey || !/^(Arrow|Page|Home|End)/.test(key)) return;
    // The keys of the grip do not go to the sequence.
    e.preventDefault();
    e.stopPropagation();
    const rtl = this.matches(":dir(rtl)"), forward = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
    const step = bends ? 0.1 : this.sequence?.smallestStep ?? 1, value = this.fades[name];
    // On the time axis, an arrow moves the grip its own way: at the end of a clip, forward makes the fade shorter.
    const way = name === "fadeOut" ? -1 : 1;
    const by = ({ [forward]: way, [back]: -way, ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 } as Record<string, number>)[key];
    const next = key === "Home" ? (bends ? -1 : 0) : key === "End" ? Infinity : Math.round((value + by * step) * 1e6) / 1e6;
    this.setFade(name, next);
    this.commitFade();
  }

  private grip(name: FadePart, x: number) {
    const bends = name.endsWith("Bend"), pause = !!this.state.nested, first = name.startsWith("fadeIn"), fades = this.fades, value = fades[name];
    const line = this.i18n.t(pause ? (first ? "sequenceFadeDown" : "sequenceFadeUp") : first ? "sequenceFadeIn" : "sequenceFadeOut");
    const gain = fadeGain(0.5, value);
    return html`<span class="grip ${bends ? "bend" : "length"} ${bends ? "" : first ? "in" : "out"}" part="fade" role="slider" tabindex="0" data-fade=${name}
      aria-label=${bends ? this.i18n.t("sequenceBend", { fade: line }) : line} aria-valuemin=${bends ? -1 : 0} aria-valuemax=${part(this.limit(name))} aria-valuenow=${part(value)}
      aria-valuetext=${bends ? this.i18n.t("sequenceBendValue", { percent: new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(gain) }) : this.sequence?.timeInWords(value) ?? nothing}
      aria-orientation=${bends ? "vertical" : "horizontal"} style=${styleMap(bends ? { "--_bk-sequence-clip-grip-y": `${part(100 * (1 - gain))}%` } : { "--_bk-sequence-clip-grip-x": `${part(100 * x)}%` })}
      @pointerdown=${this.onGripPointerdown} @keydown=${this.onGripKeydown} @click=${(e: Event) => e.stopPropagation()} @dblclick=${(e: Event) => e.stopPropagation()}></span>`;
  }

  /** The grips of the fades, in a selected clip that the user can change. */
  private grips() {
    const { selected, locked, group, nested } = this.state, length = this.end - this.start;
    if (!selected || locked || this.fixed || group || !(nested || this.fadeable) || !(length > 0)) return nothing;
    const { start, end } = this.span, { fadeIn, fadeOut } = this.fades, from = fadeIn / (end - start || 1), width = fadeOut / (end - start || 1);
    const slope = (name: FadePart, x: number, w: number) => (w > 0 ? html`<span class="slope" style=${styleMap({ "--_bk-sequence-clip-grip-x": `${part(100 * x)}%`, "--_bk-sequence-clip-grip-w": `${part(100 * w)}%` })}>${this.grip(name, x)}</span>` : nothing);
    return html`<span class="grips">${slope("fadeInBend", 0, from)}${this.grip("fadeIn", from)}${this.grip("fadeOut", 1 - width)}${slope("fadeOutBend", 1 - width, width)}</span>`;
  }

  /** The moments between the two ends. While the user trims the start, they keep their times. */
  private lines() {
    const { preview } = this, length = this.end - this.start;
    if (!this.moments.length || this.state.group || !(length > 0)) return nothing;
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

declare global {
  interface HTMLElementTagNameMap { "bk-sequence-clip": BkSequenceClip; }
}
