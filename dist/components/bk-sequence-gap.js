import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { base } from "../internal/styles.js";
const part = (n) => Number.isFinite(n) ? String(Number(n.toFixed(9))) : "0";
class BkSequenceGap extends BkElement {
  static properties = {
    start: { type: Number },
    end: { type: Number },
    marked: { type: Boolean, reflect: true }
  };
  internals = this.attachInternals();
  state = { basis: 1, busy: false };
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
  setSequenceState(state) {
    const next = { ...this.state, ...state };
    if (next.basis === this.state.basis && next.busy === this.state.busy)
      return;
    this.state = next;
    this.requestUpdate();
  }
  near = false;
  /** The sequence tells whether the gap is in the view or near it. Nothing renders. @internal */
  setSequenceNear(near) {
    if (near === this.near)
      return;
    this.near = near;
    if (near)
      this.internals.states.add("near");
    else
      this.internals.states.delete("near");
  }
  updated(changed) {
    const { basis } = this.state;
    setHostVars(this, { "--_bk-sequence-gap-from": part(this.start / basis), "--_bk-sequence-gap-to": part(this.end / basis) });
    if (changed.size)
      this.closest("bk-sequence")?.itemChanged?.(this.parentElement);
  }
  render() {
    return html`<div class="content ${this.state.busy ? "busy" : ""}"><slot></slot></div>`;
  }
}
define("bk-sequence-gap", BkSequenceGap);
export {
  BkSequenceGap
};
//# sourceMappingURL=bk-sequence-gap.js.map
