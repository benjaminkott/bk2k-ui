import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { base } from "../internal/styles.js";
import type { BkSequence } from "./bk-sequence.js";

/** A number for CSS. An exponent (1e-7) is no number there in a product with a percentage in every browser. */
const part = (n: number) => (Number.isFinite(n) ? String(Number(n.toFixed(9))) : "0");

/** What the sequence tells a gap: the length of the lane, and whether clips move now. */
interface GapState {
  basis: number;
  busy: boolean;
}

/**
 * The empty time between two clips of a `<bk-sequence-track>`, with a button of the app in its middle, for example "Close gap".
 *
 * ```html
 * <bk-sequence-track value="film" label="Film">
 *   <bk-sequence-clip value="a" label="Bridge" start="0" end="60"></bk-sequence-clip>
 *   <bk-sequence-gap start="60" end="90"><bk-button size="sm" icon="compress" label="Close gap"></bk-button></bk-sequence-gap>
 *   <bk-sequence-clip value="b" label="Desk" start="90" end="150"></bk-sequence-clip>
 * </bk-sequence-track>
 * ```
 *
 * - **When the button shows**: under the pointer and with the keyboard focus. With `marked` it always shows: use it for a gap that is a mistake, for example a
 *   black picture. On a device without hover it always shows too. In a gap that is narrower than the button, it does not show: the user zooms in.
 * - **The gap is an empty place**: a press beside the button does what it does on the lane. A clip that the user drags here lies above the gap. While clips
 *   move, the button hides.
 * - **The app has the times**: it sets `start` and `end`, and removes the element when the gap closes.
 *
 * @slot - One small button (`size="sm"`), with an icon and a `label`.
 * @cssprop --bk-sequence-gap-bg - Background of the gap (default none).
 * @a11y A `gridcell` of its track. The button is a tab stop of its own, and the track scrolls to it.
 * @tag bk-sequence-gap
 */
export class BkSequenceGap extends BkElement {
  static properties = {
    start: { type: Number },
    end: { type: Number },
    marked: { type: Boolean, reflect: true },
  };

  /** The end of the clip before the gap, in the unit of the sequence. */
  declare start: number;
  /** The start of the clip after the gap. */
  declare end: number;
  /** The button always shows. */
  declare marked: boolean;

  private internals = this.attachInternals();
  private state: GapState = { basis: 1, busy: false };

  constructor() {
    super();
    this.start = 0;
    this.end = 0;
    this.marked = false;
    this.internals.role = "gridcell";
  }

  static styles = [base, css`
    /* Below the clips and the places of the lane. The gap has the height of the track, so a low track does not cut the button. The background has the height of the clips. */
    :host {
      --_bk-sequence-gap-x: round(calc(100% * var(--_bk-sequence-gap-from, 0)), 1px);
      display: grid; grid-template-rows: 100%; place-items: center; overflow: clip; container-type: inline-size; position: absolute; z-index: -1; inset-block: 0; padding-block: var(--bk-space-1); inset-inline-start: var(--_bk-sequence-gap-x);
      inline-size: max(calc(round(calc(100% * var(--_bk-sequence-gap-to, 0)), 1px) - var(--_bk-sequence-gap-x) - var(--bk-border-width)), 0px);
      background: var(--bk-sequence-gap-bg, none) content-box;
    }
    /* Far from the view, the browser leaves out the content: see the clip. */
    :host(:not(:state(near))) { content-visibility: auto; }
    /* The focus ring is outside the button. */
    :host(:focus-within) { overflow: visible; }
    .content { display: flex; pointer-events: none; opacity: 0; }
    ::slotted(*) { pointer-events: auto; scroll-margin-inline-start: var(--_bk-sequence-head, 0px); }
    :host(:is([marked], :focus-within)) .content:not(.busy) { opacity: 1; }
    @media (hover: hover) { :host(:hover) .content:not(.busy) { opacity: 1; } }
    @media (hover: none) { .content:not(.busy) { opacity: 1; } }
    .busy ::slotted(*) { pointer-events: none; }
    @container (inline-size < 2rem) { .content { display: none; } }
  `];

  /** The sequence gives the gap its state. @internal */
  setSequenceState(state: Partial<GapState>) {
    const next = { ...this.state, ...state };
    if (next.basis === this.state.basis && next.busy === this.state.busy) return;
    this.state = next;
    this.requestUpdate();
  }

  private near = false;
  /** The sequence tells whether the gap is in the view or near it. Nothing renders. @internal */
  setSequenceNear(near: boolean) {
    if (near === this.near) return;
    this.near = near;
    if (near) this.internals.states.add("near"); else this.internals.states.delete("near");
  }

  protected updated(changed: PropertyValues) {
    const { basis } = this.state;
    setHostVars(this, { "--_bk-sequence-gap-from": part(this.start / basis), "--_bk-sequence-gap-to": part(this.end / basis) });
    if (changed.size) this.closest<BkSequence>("bk-sequence")?.itemChanged?.(this.parentElement);
  }

  render() {
    return html`<div class="content ${this.state.busy ? "busy" : ""}"><slot></slot></div>`;
  }
}

define("bk-sequence-gap", BkSequenceGap);

declare global {
  interface HTMLElementTagNameMap { "bk-sequence-gap": BkSequenceGap; }
}
