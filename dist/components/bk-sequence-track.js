import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { setHostVars } from "../internal/host-vars.js";
import { lightDom } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base, srOnly, srOnlyRules } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-sequence-track.js";
import "#bk/i18n/parts/de/components/bk-sequence-track.js";
import "#bk/i18n/parts/load/components/bk-sequence-track.js";
class BkSequenceTrack extends LitElement {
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
    shifting: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  drag = {};
  state = { narrow: false, top: void 0 };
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
  get clips() {
    return [...lightDom(this)?.children ?? []].filter((el) => el.localName === "bk-sequence-clip").sort((a, b) => a.start - b.start || a.end - b.end);
  }
  /** The gaps with a button of the app. @internal */
  get gaps() {
    return [...lightDom(this)?.children ?? []].filter((el) => el.localName === "bk-sequence-gap");
  }
  laneWidth = "";
  /** The width of the lane at this zoom. It changes on each frame of a zoom, so the track does not render. @internal */
  setSequenceLane(px) {
    this.laneWidth = `${px}px`;
    this.sizeLane();
  }
  sizeLane() {
    const lane = this.renderRoot?.querySelector(".lane");
    if (lane && lane.style.inlineSize !== this.laneWidth)
      lane.style.inlineSize = this.laneWidth;
  }
  /** The sequence gives the track its state. @internal */
  setSequenceState(state) {
    if (state.narrow === this.state.narrow && state.top === this.state.top)
      return;
    this.state = state;
    this.requestUpdate();
  }
  /** The sequence shows what a move of clips does to the track. @internal */
  setSequenceDrag(drag) {
    if (drag.target === this.drag.target && drag.away === this.drag.away && JSON.stringify(drag.places ?? []) === JSON.stringify(this.drag.places ?? []))
      return;
    this.drag = drag;
    this.requestUpdate();
  }
  get sequence() {
    return this.parentElement?.localName === "bk-sequence" ? this.parentElement : null;
  }
  updated(changed) {
    this.sizeLane();
    setHostVars(this, { "--_bk-sequence-track-top": this.state.top === void 0 ? "" : `${this.state.top}px` });
    if (changed.size)
      this.sequence?.itemChanged?.(this, true);
  }
  render() {
    const t = (key) => this.i18n.t(key);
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
export {
  BkSequenceTrack
};
//# sourceMappingURL=bk-sequence-track.js.map
