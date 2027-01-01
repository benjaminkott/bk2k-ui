import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { F as e, K as a, W as n, Y as r, _ as i, c, ct as o, it as s, t, tt as l } from "./chunks/base-s3v2ML2a.js";
import { g as u } from "./chunks/state-C5jUTwtS.js";
import "./chunks/common-_JV9Pund.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import "./chunks/thumb-down-ByjR6tIe.js";
import "./chunks/thumb-down-fill-BdcyQtxy.js";
import "./chunks/thumb-up-C7x4AN2g.js";
import "./chunks/thumb-up-fill-CHr_ZUsf.js";
// dist/i18n/parts/en/components/bk-message-feedback.js
c("en", "components/bk-message-feedback", {
	feedbackBad: "Bad answer",
	feedbackGood: "Good answer",
	feedbackLabel: "Rate this answer"
});
// dist/components/bk-message-feedback.js
var d = class extends r {
	static properties = {
		value: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		goodLabel: { attribute: "good-label" },
		badLabel: { attribute: "bad-label" },
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new t(this);
	slots = new n(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.value = "", this.disabled = !1;
	}
	static styles = [
		i,
		e,
		o`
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
  `
	];
	choose(e, a) {
		if (this.disabled) return;
		let n = a && this.value === e ? "" : e;
		n !== this.value && (this.value = n, u(this, "change"));
	}
	onKeydown(e) {
		if (![
			"ArrowLeft",
			"ArrowRight",
			"ArrowUp",
			"ArrowDown"
		].includes(e.key)) return;
		e.preventDefault();
		let a = e.target.dataset.value === "up" ? "down" : "up";
		this.choose(a, !1), this.updateComplete.then(() => this.renderRoot.querySelector(`[data-value="${a}"]`)?.focus());
	}
	willUpdate(e) {
		super.willUpdate(e), this.value ? this.internals.states.add("rated") : this.internals.states.delete("rated");
	}
	renderButton(e) {
		let a = this.value === e, n = this.value ? a : e === "up", r = e === "up" ? this.goodLabel || this.i18n.t("feedbackGood") : this.badLabel || this.i18n.t("feedbackBad"), i = e === "up" ? a ? "thumb-up-fill" : "thumb-up" : a ? "thumb-down-fill" : "thumb-down";
		return s`<bk-tooltip content=${r}><button class="interactive" part=${e === "up" ? "good" : "bad"} role="radio" type="button" data-value=${e}
      aria-checked=${String(a)} aria-label=${r} tabindex=${n ? "0" : "-1"} ?disabled=${this.disabled}
      @click=${() => this.choose(e, !0)}><bk-icon name=${i}></bk-icon></button></bk-tooltip>`;
	}
	render() {
		return s`<div class="group" part="group" role="radiogroup" aria-label=${this.label || this.i18n.t("feedbackLabel")} @keydown=${this.onKeydown}>
      ${this.renderButton("up")}${this.renderButton("down")}
    </div>
    <span class="comment" ?hidden=${!this.value || !this.slots.has("comment")}><slot name="comment"></slot></span>${l}`;
	}
};
a("bk-message-feedback", d);
export { d as BkMessageFeedback };
