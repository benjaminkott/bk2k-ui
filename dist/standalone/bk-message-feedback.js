import { g as e, l as t, p as n, t as r, u as i } from "./chunks/define-ck1XlDEh.js";
import { t as a } from "./chunks/i18n-CW5us3ys.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/slots-CS9tU4ID.js";
import { t as c, v as l } from "./chunks/styles-BeN4emrq.js";
import "./chunks/bk-icon-BY8i2KiX.js";
import "./bk-tooltip.js";
// dist/components/bk-message-feedback.js
var u = class extends t {
	static properties = {
		value: { reflect: !0 },
		label: {},
		goodLabel: { attribute: "good-label" },
		badLabel: { attribute: "bad-label" },
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new a(this);
	slots = new s(this);
	constructor() {
		super(), this.value = "", this.disabled = !1;
	}
	static styles = [
		c,
		l,
		e`
    :host { display: inline-flex; align-items: center; gap: var(--bk-space-1); min-width: 0; }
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
  `
	];
	choose(e, t) {
		if (this.disabled) return;
		let n = t && this.value === e ? "" : e;
		n !== this.value && (this.value = n, o(this, "change"));
	}
	onKeydown(e) {
		if (![
			"ArrowLeft",
			"ArrowRight",
			"ArrowUp",
			"ArrowDown"
		].includes(e.key)) return;
		e.preventDefault();
		let t = e.target.dataset.value === "up" ? "down" : "up";
		this.choose(t, !1), this.updateComplete.then(() => this.renderRoot.querySelector(`[data-value="${t}"]`)?.focus());
	}
	updated() {
		this.value ? this.dataset.reveal = "false" : delete this.dataset.reveal;
	}
	renderButton(e) {
		let t = this.value === e, r = this.value ? t : e === "up", i = e === "up" ? this.goodLabel || this.i18n.t("feedbackGood") : this.badLabel || this.i18n.t("feedbackBad"), a = `thumb-${e}${t ? "-fill" : ""}`;
		return n`<bk-tooltip content=${i}><button class="interactive" part=${e === "up" ? "good" : "bad"} role="radio" type="button" data-value=${e}
      aria-checked=${String(t)} aria-label=${i} tabindex=${r ? "0" : "-1"} ?disabled=${this.disabled}
      @click=${() => this.choose(e, !0)}><bk-icon name=${a}></bk-icon></button></bk-tooltip>`;
	}
	render() {
		return n`<div class="group" part="group" role="radiogroup" aria-label=${this.label || this.i18n.t("feedbackLabel")} @keydown=${this.onKeydown}>
      ${this.renderButton("up")}${this.renderButton("down")}
    </div>
    <span class="comment" ?hidden=${!this.value || !this.slots.has("comment")}><slot name="comment"></slot></span>${i}`;
	}
};
r("bk-message-feedback", u);
export { u as BkMessageFeedback };
