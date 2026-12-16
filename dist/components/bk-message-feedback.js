import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-tooltip.js";
import "../icons/set/group.js";
import "../icons/set/thumb-down.js";
import "../icons/set/thumb-down-fill.js";
import "../icons/set/thumb-up.js";
import "../icons/set/thumb-up-fill.js";
import "#bk/i18n/parts/en/components/bk-message-feedback.js";
import "#bk/i18n/parts/de/components/bk-message-feedback.js";
import "#bk/i18n/parts/load/components/bk-message-feedback.js";
class BkMessageFeedback extends LitElement {
  static properties = {
    value: { reflect: true, useDefault: true },
    label: {},
    goodLabel: { attribute: "good-label" },
    badLabel: { attribute: "bad-label" },
    disabled: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals = this.attachInternals();
  constructor() {
    super();
    this.value = "";
    this.disabled = false;
  }
  static styles = [base, interactive, css`
    :host { display: inline-flex; align-items: center; gap: var(--bk-space-1); min-width: 0; }
    /* A rating stays in view in the actions row of a bk-message, which hides its actions until hover. The important
       declaration of the own shadow root wins over the ::slotted rule of the message. */
    :host(:state(rated)) { opacity: 1 !important; }
    .group { display: inline-flex; gap: var(--bk-space-0); }
    button {
      display: inline-grid; place-items: center; margin: 0; padding: 0; border: 0; background: transparent; font: inherit;
      inline-size: var(--bk-message-feedback-size, var(--bk-control-sm)); block-size: var(--bk-message-feedback-size, var(--bk-control-sm));
      border-radius: var(--bk-message-feedback-radius, var(--bk-radius-control, var(--bk-radius-sm)));
      color: var(--bk-message-feedback-fg, var(--bk-text-muted)); --bk-icon-size: var(--bk-control-icon-sm, var(--bk-icon-sm));
    }
    button[aria-checked="true"] {
      background: var(--bk-message-feedback-selected-bg, var(--bk-selected)); color: var(--bk-message-feedback-selected-fg, var(--bk-text));
      --_bk-interactive-hover: var(--bk-message-feedback-selected-bg, var(--bk-selected));
    }
    .comment[hidden] { display: none; }
    @media (forced-colors: active) { button[aria-checked="true"] { outline: var(--bk-border-width) solid Highlight; } }
  `];
  choose(value, toggle) {
    if (this.disabled)
      return;
    const next = toggle && this.value === value ? "" : value;
    if (next === this.value)
      return;
    this.value = next;
    emit(this, "change");
  }
  onKeydown(e) {
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (!keys.includes(e.key))
      return;
    e.preventDefault();
    const current = e.target.dataset.value;
    const next = current === "up" ? "down" : "up";
    this.choose(next, false);
    this.updateComplete.then(() => this.renderRoot.querySelector(`[data-value="${next}"]`)?.focus());
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    this.value ? this.internals.states.add("rated") : this.internals.states.delete("rated");
  }
  renderButton(value) {
    const checked = this.value === value;
    const tabbable = this.value ? checked : value === "up";
    const name = value === "up" ? this.goodLabel || this.i18n.t("feedbackGood") : this.badLabel || this.i18n.t("feedbackBad");
    const icon = value === "up" ? checked ? "thumb-up-fill" : "thumb-up" : checked ? "thumb-down-fill" : "thumb-down";
    return html`<bk-tooltip content=${name}><button class="interactive" part=${value === "up" ? "good" : "bad"} role="radio" type="button" data-value=${value}
      aria-checked=${String(checked)} aria-label=${name} tabindex=${tabbable ? "0" : "-1"} ?disabled=${this.disabled}
      @click=${() => this.choose(value, true)}><bk-icon name=${icon}></bk-icon></button></bk-tooltip>`;
  }
  render() {
    return html`<div class="group" part="group" role="radiogroup" aria-label=${this.label || this.i18n.t("feedbackLabel")} @keydown=${this.onKeydown}>
      ${this.renderButton("up")}${this.renderButton("down")}
    </div>
    <span class="comment" ?hidden=${!this.value || !this.slots.has("comment")}><slot name="comment"></slot></span>${nothing}`;
  }
}
define("bk-message-feedback", BkMessageFeedback);
export {
  BkMessageFeedback
};
//# sourceMappingURL=bk-message-feedback.js.map
