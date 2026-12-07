import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-text.js";
import "../icons/set/label.js";
import "../icons/set/neurology.js";
import "#bk/i18n/parts/en/components/bk-message-reasoning.js";
import "#bk/i18n/parts/de/components/bk-message-reasoning.js";
import "#bk/i18n/parts/load/components/bk-message-reasoning.js";
class BkMessageReasoning extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    busy: { type: Boolean, reflect: true },
    duration: { type: Number },
    open: { type: Boolean, reflect: true },
    label: {}
  };
  /** The choice of the user has priority over `busy`. */
  chosen = null;
  /** The thought is elements (markdown), not plain text. */
  rich = false;
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  constructor() {
    super();
    this.busy = false;
    this.open = false;
  }
  static styles = [base, css`
    :host { display: block; min-width: 0; }
    bk-disclosure { --bk-disclosure-fg: var(--bk-message-reasoning-fg, var(--bk-text-faint)); --bk-disclosure-hover-fg: var(--bk-text-muted); }
    .text { color: var(--bk-message-reasoning-text-fg, var(--bk-text-muted)); font-size: var(--bk-message-reasoning-font-size, var(--bk-type-small)); white-space: pre-line; }
    /* Elements lay out their own text; white space between them is no line break. */
    .text.rich { white-space: normal; }
    .label { display: inline; }
    .actions { display: flex; flex-wrap: wrap; gap: var(--bk-space-cluster); margin-block-start: var(--bk-space-1); }
  `];
  get text() {
    if (this.label)
      return this.label;
    if (this.busy)
      return this.i18n.t("reasoningBusy");
    if (this.duration === void 0 || !Number.isFinite(this.duration))
      return this.i18n.t("reasoningDoneNoTime");
    const duration = new Intl.NumberFormat(this.i18n.locale, { style: "unit", unit: "second", unitDisplay: "short", maximumFractionDigits: 0 }).format(this.duration);
    return this.i18n.t("reasoningDone", { duration });
  }
  willUpdate(changed) {
    if (changed.has("busy") && (changed.get("busy") !== void 0 || this.busy))
      this.open = this.chosen ?? this.busy;
  }
  updated(changed) {
    const was = changed.get("busy");
    if (changed.has("busy") && (was !== void 0 || this.busy))
      announce(this.text);
  }
  onToggle(e) {
    this.chosen = this.open = e.newState === "open";
    emitToggle(this, this.open);
  }
  onSlot(e) {
    const rich = e.target.assignedElements().length > 0;
    if (rich !== this.rich) {
      this.rich = rich;
      this.requestUpdate();
    }
  }
  render() {
    return html`<bk-disclosure part="disclosure" variant="thread" ?open=${this.open} @toggle=${this.onToggle}>
      <bk-icon slot="start" name="neurology"></bk-icon>
      <bk-text slot="summary" class="label" part="label" variant="inherit" ?shimmer=${this.busy}>${this.text}</bk-text>
      <div class="text ${this.rich ? "rich" : ""}"><slot @slotchange=${this.onSlot}></slot></div>
    </bk-disclosure>
    <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
  }
}
define("bk-message-reasoning", BkMessageReasoning);
export {
  BkMessageReasoning
};
//# sourceMappingURL=bk-message-reasoning.js.map
