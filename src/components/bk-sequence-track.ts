import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { setHostVars } from "../internal/host-vars.js";
import { lightDom } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base, srOnly, srOnlyRules } from "../internal/styles.js";
import type { BkSequence } from "./bk-sequence.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
import type { BkSequenceGap } from "./bk-sequence-gap.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-sequence-track.js";
import "#bk/i18n/parts/de/components/bk-sequence-track.js";
import "#bk/i18n/parts/load/components/bk-sequence-track.js";
// end of texts

/** What the sequence tells a track: a narrow view, and the place of a pinned track below the ruler (px). */
interface TrackState {
  narrow: boolean;
  top: number | undefined;
}

/** What happens to a track while the user moves clips: one comes from another track, or one of its own is above another track (`over` a pinned one). */
interface TrackDrag {
  target?: boolean;
  away?: "over" | "beside";
  /** Where new items from outside go, as parts of the lane. `held`: the keyboard moves them. */
  places?: { start: number; end: number; label: string; held: boolean }[];
}

/**
 * One track of a `<bk-sequence>`: a head with the name and the controls, and a lane with `<bk-sequence-clip>`s.
 *
 * ```html
 * <bk-sequence-track value="words" label="Words">
 *   <bk-button slot="actions" size="sm" variant="ghost" icon="visibility" label="Hide Words"></bk-button>
 *   <bk-sequence-clip value="w1" label="Title" start="0" end="60"></bk-sequence-clip>
 * </bk-sequence-track>
 * ```
 *
 * - **Name**: always set `label`. It is the name for assistive technology, also when `heading` shows other content. For a head that shows only the
 *   icon in `start`, put an empty element into `heading`.
 * - **Hide, mute, lock**: the app puts the buttons in `actions`, changes its data and sets `muted` (it makes the clips silent), `invisible` (it hides
 *   them in the picture) or `locked` (the user cannot change them). `muted` and `invisible` show the clips weak. Assistive technology reads "muted",
 *   "hidden" and "locked" with the name.
 * - **Clips of other tracks**: `accept` names the `kind`s of clips that can come from another track, separated by spaces. Without it, the track keeps
 *   its own clips and takes no other one. With `overlapping` clips can lie over each other. Without it, they stop at their neighbours.
 * - **Ripple**: with `ripple` the clips follow each other, as the shots of a film. The user changes only the end of a clip, one clip at a time, and all clips
 *   after it shift by the same length. The end does not stop at the next clip or at the `duration`. No clip moves, and no clip of another track comes here.
 * - **Shifting**: with `shifting` a trim leaves no gap and does not stop at the next clip: all clips after the clip shift by the change of its length. A trim of the
 *   start keeps the clip in its place and cuts its content there. Unlike with `ripple`, the clips still move, also to other tracks. A trim changes one clip of the track.
 * - **Gaps**: a `<bk-sequence-gap>` between two clips has a button of the app, for example to close the gap.
 * - **Pinned**: a `pinned` track stays below the ruler while the other tracks scroll.
 * - **Narrow**: in a sequence narrower than `--bk-breakpoint-sm`, the head shows only the `start` slot (without it, the name).
 *   The app then gives the controls of a track another place, for example a menu.
 *
 * i18n keys: `sequenceLocked`, `sequenceMuted`, `sequenceHidden`.
 *
 * @slot - The `<bk-sequence-clip>`s and the `<bk-sequence-gap>`s, in any order.
 * @slot start - An icon before the name.
 * @slot heading - Rich content that shows instead of `label`, for example a `<bk-input-inline>` to rename the track. The name for assistive technology stays the `label`.
 * @slot actions - Buttons at the end of the head.
 * @csspart head - The head.
 * @csspart lane - The lane of the clips.
 * @csspart place - The place where a new clip from outside lands.
 * @cssprop --bk-sequence-track-place-border - Border of this place (default --bk-accent-solid).
 * @cssprop --bk-sequence-track-place-bg - Background of this place (default --bk-accent-soft).
 * @cssprop --bk-sequence-track-place-fg - Text colour of this place (default --bk-accent-text).
 * @cssprop --bk-sequence-track-height - Height of the track (default --bk-space-12; sm --bk-control-md, lg --bk-space-16; it grows with the root font size).
 * @cssprop --bk-sequence-track-bg - Background of the head and of a pinned track: clips scroll below them (default --bk-layer-sticky-bg).
 * @cssprop --bk-sequence-track-line - Colour of the line between two tracks (default --bk-line).
 * @cssprop --bk-sequence-track-target - Background of the lane while a clip of another track is above it (default --bk-accent-soft).
 * @a11y A `row`. The `label` is the name of its `rowheader`, with "locked", "muted" and "hidden". Without a `label`, the content of `heading` is the name. The controls are one cell, and each clip is a cell.
 * @tag bk-sequence-track
 */
export class BkSequenceTrack extends BkElement {
  static properties = {
    value: { reflect: true, useDefault: true },
    label: {},
    size: { reflect: true, useDefault: true },
    muted: { type: Boolean, reflect: true },
    invisible: { type: Boolean, reflect: true },
    locked: { type: Boolean, reflect: true },
    pinned: { type: Boolean, reflect: true },
    accept: {},
    overlapping: { type: Boolean, reflect: true },
    ripple: { type: Boolean, reflect: true },
    shifting: { type: Boolean, reflect: true },
  };

  /** Identity of the track in the data of the app. */
  declare value: string;
  /** Name of the track. Assistive technology reads it also when `heading` shows other content. */
  declare label: string;
  /** Height: `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** The app makes the clips silent. */
  declare muted: boolean;
  /** The app hides the clips in the picture. */
  declare invisible: boolean;
  /** The user cannot change the clips. */
  declare locked: boolean;
  /** The track stays below the ruler while the others scroll. */
  declare pinned: boolean;
  /** The `kind`s of clips that the user can move here from another track, separated by spaces. */
  declare accept: string;
  /** The clips can lie over each other. */
  declare overlapping: boolean;
  /** The clips follow each other: a new end of one shifts all clips after it. */
  declare ripple: boolean;

  /** A new length of a clip shifts all clips after it. The clips still move. */
  declare shifting: boolean;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private drag: TrackDrag = {};
  private state: TrackState = { narrow: false, top: undefined };

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.size = "md";
    this.muted = false;
    this.invisible = false;
    this.locked = false;
    this.pinned = false;
    this.accept = "";
    this.overlapping = false;
    this.ripple = false;
    this.shifting = false;
  }

  static styles = [base, srOnly, css`
    /* The height grows with the text of the user: 36px is the height of a control. At the root font size of 16px it is the space step. */
    :host { display: block; --_bk-sequence-track-h: var(--bk-sequence-track-height, calc(var(--bk-space-12) + 36 * (var(--bk-text-px) - 1px))); --_bk-sequence-track-surface: var(--bk-sequence-track-bg, var(--bk-layer-sticky-bg)); }
    :host([size="sm"]) { --_bk-sequence-track-h: var(--bk-sequence-track-height, var(--bk-control-md)); }
    :host([size="lg"]) { --_bk-sequence-track-h: var(--bk-sequence-track-height, calc(var(--bk-space-16) + 36 * (var(--bk-text-px) - 1px))); }
    :host([pinned]) { position: sticky; z-index: 2; inset-block-start: calc(var(--_bk-sequence-ruler, 0px) + var(--_bk-sequence-track-top, 0px)); background: var(--_bk-sequence-track-surface); }
    .row { display: flex; block-size: var(--_bk-sequence-track-h); border-block-end: var(--bk-border-width) solid var(--bk-sequence-track-line, var(--bk-line)); }
    .head {
      position: sticky; inset-inline-start: 0; z-index: 1; flex: none; inline-size: var(--_bk-sequence-head, var(--bk-width-sm)); overflow: clip;
      display: flex; align-items: center; gap: var(--bk-space-inline); padding-inline: var(--bk-space-3) var(--bk-space-1-5);
      background: var(--_bk-sequence-track-surface); border-inline-end: var(--bk-border-width) solid var(--bk-sequence-track-line, var(--bk-line));
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight); color: var(--bk-text);
    }
    .name { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .start { flex: none; display: flex; color: var(--bk-text-muted); }
    .actions { flex: none; display: flex; align-items: center; }
    .narrow { padding-inline: var(--bk-space-1); justify-content: center; }
    .narrow .actions { display: none; }
    .narrow .name { font-size: var(--bk-text-xs); text-align: center; }
    /* The icon stands for the name. The name stays for assistive technology. */
    .icon-only .name { ${srOnlyRules} }
    /* The lane starts at the time 0. The clips place themselves in it. */
    .lane { position: relative; isolation: isolate; flex: none; margin-inline-start: calc(var(--_bk-sequence-start, 0px) - var(--_bk-sequence-head, 0px)); }
    .target { background: var(--bk-sequence-track-target, var(--bk-accent-soft)); }
    /* A clip of this lane shows above another track. So the lane is above the heads too, and it ends where they begin. */
    .away { z-index: 1; clip-path: inset(-100vmax -100vmax -100vmax var(--_bk-sequence-cut, 0px)); }
    .away:dir(rtl) { clip-path: inset(-100vmax var(--_bk-sequence-cut, 0px) -100vmax -100vmax); }
    .over { z-index: 3; }
    .place {
      --_bk-sequence-track-x: round(calc(100% * var(--_bk-sequence-track-from)), 1px);
      position: absolute; z-index: 3; inset-block: var(--bk-space-1); inset-inline-start: var(--_bk-sequence-track-x); pointer-events: none; overflow: clip;
      inline-size: max(calc(round(calc(100% * var(--_bk-sequence-track-to)), 1px) - var(--_bk-sequence-track-x)), var(--bk-space-0));
      display: grid; align-items: center; padding-inline: var(--bk-space-2); border: var(--bk-space-0) dashed var(--bk-sequence-track-place-border, var(--bk-accent-solid)); border-radius: var(--bk-radius-sm);
      background: linear-gradient(var(--bk-sequence-track-place-bg, var(--bk-accent-soft)) 0 0), var(--_bk-sequence-track-surface); color: var(--bk-sequence-track-place-fg, var(--bk-accent-text));
      font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-weight: var(--bk-weight-medium);
    }
    .place span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }
    .held { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];

  /** The clips of the track, in the order of the time. */
  get clips(): BkSequenceClip[] {
    return ([...(lightDom(this)?.children ?? [])] as HTMLElement[]).filter((el): el is BkSequenceClip => el.localName === "bk-sequence-clip").sort((a, b) => a.start - b.start || a.end - b.end);
  }

  /** The gaps with a button of the app. @internal */
  get gaps(): BkSequenceGap[] {
    return ([...(lightDom(this)?.children ?? [])] as HTMLElement[]).filter((el): el is BkSequenceGap => el.localName === "bk-sequence-gap");
  }

  private laneWidth = "";
  /** The width of the lane at this zoom. It changes on each frame of a zoom, so the track does not render. @internal */
  setSequenceLane(px: number) {
    this.laneWidth = `${px}px`;
    this.sizeLane();
  }
  private sizeLane() {
    const lane = this.renderRoot?.querySelector<HTMLElement>(".lane");
    if (lane && lane.style.inlineSize !== this.laneWidth) lane.style.inlineSize = this.laneWidth;
  }

  /** The sequence gives the track its state. @internal */
  setSequenceState(state: TrackState) {
    if (state.narrow === this.state.narrow && state.top === this.state.top) return;
    this.state = state;
    this.requestUpdate();
  }

  /** The sequence shows what a move of clips does to the track. @internal */
  setSequenceDrag(drag: TrackDrag) {
    if (drag.target === this.drag.target && drag.away === this.drag.away && JSON.stringify(drag.places ?? []) === JSON.stringify(this.drag.places ?? [])) return;
    this.drag = drag;
    this.requestUpdate();
  }

  private get sequence() { return this.parentElement?.localName === "bk-sequence" ? this.parentElement as BkSequence : null; }

  protected updated(changed: PropertyValues) {
    this.sizeLane();
    setHostVars(this, { "--_bk-sequence-track-top": this.state.top === undefined ? "" : `${this.state.top}px` });
    if (changed.size) this.sequence?.itemChanged?.(this, true);
  }

  render() {
    const t = (key: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(key);
    const { narrow } = this.state, icon = this.slots.has("start");
    const notes = [this.locked ? t("sequenceLocked") : "", this.muted ? t("sequenceMuted") : "", this.invisible ? t("sequenceHidden") : ""].filter(Boolean).join(", ");
    return html`<div class="row" role="row">
      <div class="head ${narrow ? "narrow" : ""} ${narrow && icon ? "icon-only" : ""}" part="head">
        <span class="start" ?hidden=${!icon} aria-hidden="true"><slot name="start"></slot></span>
        <span class="name" role="rowheader" aria-label=${this.label && this.slots.has("heading") ? [this.label, notes].filter(Boolean).join(", ") : nothing} title=${this.label || nothing}><slot name="heading">${this.label}</slot>${notes ? html`<span class="sr-only">, ${notes}</span>` : nothing}</span>
        <span class="actions" role=${this.slots.has("actions") && !narrow ? "gridcell" : nothing} ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></span>
      </div>
      <div class="lane ${this.drag.target ? "target" : ""} ${this.drag.away ? `away ${this.drag.away}` : ""}" part="lane"><slot @slotchange=${() => this.sequence?.itemChanged?.(this)}></slot>${this.drag.places?.map(({ start, end, label, held }) => html`<div class="place ${held ? "held" : ""}" part="place" aria-hidden="true" style=${styleMap({ "--_bk-sequence-track-from": String(start), "--_bk-sequence-track-to": String(end) })}><span>${label}</span></div>`)}</div>
    </div>`;
  }
}

define("bk-sequence-track", BkSequenceTrack);

declare global {
  interface HTMLElementTagNameMap { "bk-sequence-track": BkSequenceTrack; }
}
