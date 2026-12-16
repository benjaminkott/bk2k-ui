import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "#bk/i18n/parts/en/components/bk-message-branches.js";
import "#bk/i18n/parts/de/components/bk-message-branches.js";
import "#bk/i18n/parts/load/components/bk-message-branches.js";
class BkMessageBranches extends LitElement {
  static properties = {
    index: { type: Number, reflect: true, useDefault: true },
    count: { type: Number, reflect: true, useDefault: true },
    label: {}
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  constructor() {
    super();
    this.index = 1;
    this.count = 1;
    this.internals.role = "group";
  }
  static styles = [base, css`
    :host { display: inline-flex; align-items: center; gap: var(--bk-space-0); }
    :host(:state(single)) { display: none; }
    .position {
      min-inline-size: 3ch; text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap;
      font-size: var(--bk-message-branches-font-size, var(--bk-text-xs)); color: var(--bk-message-branches-fg, var(--bk-text-muted));
    }
  `];
  get clamped() {
    const count = Math.max(0, Math.floor(this.count || 0));
    return { count, index: Math.min(Math.max(1, Math.floor(this.index || 1)), Math.max(1, count)) };
  }
  /** Moves by `delta` versions like the user. It fires `change`. */
  step(delta) {
    const { count, index } = this.clamped;
    const next = Math.min(Math.max(1, index + delta), Math.max(1, count));
    if (next === index)
      return;
    this.index = next;
    emit(this, "change");
  }
  willUpdate() {
    this.internals.ariaLabel = this.label || this.i18n.t("branchesLabel");
    if (this.clamped.count < 2)
      this.internals.states.add("single");
    else
      this.internals.states.delete("single");
  }
  render() {
    const { count, index } = this.clamped;
    return html`<bk-button part="previous" variant="ghost" size="sm" icon="chevron-left" label=${this.i18n.t("branchPrevious")}
        disabled-reason=${index <= 1 ? this.i18n.t("branchFirst") : nothing} @click=${() => this.step(-1)}></bk-button>
      <span class="position" part="position" role="status">${this.i18n.t("branchPosition", { index, count })}</span>
      <bk-button part="next" variant="ghost" size="sm" icon="chevron-right" label=${this.i18n.t("branchNext")}
        disabled-reason=${index >= count ? this.i18n.t("branchLast") : nothing} @click=${() => this.step(1)}></bk-button>`;
  }
}
define("bk-message-branches", BkMessageBranches);
export {
  BkMessageBranches
};
//# sourceMappingURL=bk-message-branches.js.map
