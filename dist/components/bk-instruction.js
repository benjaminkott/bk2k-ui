import { css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/check.js";
class BkInstruction extends BkElement {
  static properties = {
    icon: {},
    value: {},
    done: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true }
  };
  slots = new SlotController(this);
  constructor() {
    super();
    this.done = false;
    this.size = "md";
  }
  static styles = [base, css`
    :host { display: block; container-type: inline-size; --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-h1)); --_bk-instruction-value: var(--bk-instruction-value-color, var(--bk-accent-text)); }
    :host([size="sm"]) { --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-h3)); }
    :host([size="lg"]) { --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-display)); }
    :host([done]) { --_bk-instruction-value: var(--bk-instruction-done-color, var(--bk-success-text)); }
    .line {
      display: flex; align-items: center; column-gap: var(--bk-instruction-gap, var(--bk-space-inline)); text-wrap: balance;
      font-size: max(var(--bk-type-body), min(var(--_bk-instruction-size), 9.5cqi)); line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading);
      font-family: var(--bk-font-heading, inherit); font-weight: var(--bk-instruction-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); color: var(--bk-instruction-color, var(--bk-text));
    }
    :host([done]) .line { color: var(--bk-instruction-done-color, var(--bk-success-text)); }
    bk-icon { --bk-icon-size: 1.1em; flex: none; color: var(--_bk-instruction-value); }
    /* A value that has no room beside the text goes below it as a whole. It breaks only when it is wider than the line. */
    .words { flex: 0 1 auto; min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--bk-instruction-gap, var(--bk-space-inline)); }
    .words > * { min-width: 0; overflow-wrap: break-word; }
    .value { color: var(--_bk-instruction-value); font-variant-numeric: tabular-nums; }
    .detail { display: block; margin-block-start: var(--bk-space-components); }
    .detail[hidden] { display: none; }
  `];
  render() {
    const icon = this.done ? "check" : this.icon;
    return html`<div class="line" part="line" role="status">${icon ? html`<bk-icon part="icon" name=${icon}></bk-icon>` : nothing}<span class="words"><span><slot></slot></span>${this.value ? html`<span class="value" part="value" aria-live="off">${this.value}</span>` : nothing}</span></div><slot name="detail" class="detail" ?hidden=${!this.slots.has("detail")}></slot>`;
  }
}
define("bk-instruction", BkInstruction);
export {
  BkInstruction
};
//# sourceMappingURL=bk-instruction.js.map
