import "./chunks/tokens-B-dk20vn.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { c, t as o } from "./chunks/i18n-B_REup1t.js";
import { t as s } from "./chunks/events-CslF_ewR.js";
import { n as e } from "./chunks/slots-BPZzc_Aq.js";
import { t as l, y as r } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-tooltip.js";
import "./chunks/group-Bid22iXi.js";
import "./chunks/thumb-down-BqK5ctq2.js";
import "./chunks/thumb-down-fill-D-WH0l1l.js";
import "./chunks/thumb-up-DgBZfMIX.js";
import "./chunks/thumb-up-fill-BrSrKs95.js";
// dist/i18n/parts/en/components/bk-message-feedback.js
c("en", "components/bk-message-feedback", {
	feedbackBad: "Bad answer",
	feedbackGood: "Good answer",
	feedbackLabel: "Rate this answer"
});
// dist/components/bk-message-feedback.js
var d = class extends i {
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
	i18n = new o(this);
	slots = new e(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.value = "", this.disabled = !1;
	}
	static styles = [
		l,
		r,
		u`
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
	choose(a, n) {
		if (this.disabled) return;
		let u = n && this.value === a ? "" : a;
		u !== this.value && (this.value = u, s(this, "change"));
	}
	onKeydown(a) {
		if (![
			"ArrowLeft",
			"ArrowRight",
			"ArrowUp",
			"ArrowDown"
		].includes(a.key)) return;
		a.preventDefault();
		let n = a.target.dataset.value === "up" ? "down" : "up";
		this.choose(n, !1), this.updateComplete.then(() => this.renderRoot.querySelector(`[data-value="${n}"]`)?.focus());
	}
	willUpdate(a) {
		super.willUpdate(a), this.value ? this.internals.states.add("rated") : this.internals.states.delete("rated");
	}
	renderButton(n) {
		let u = this.value === n, i = this.value ? u : n === "up", t = n === "up" ? this.goodLabel || this.i18n.t("feedbackGood") : this.badLabel || this.i18n.t("feedbackBad"), c = n === "up" ? u ? "thumb-up-fill" : "thumb-up" : u ? "thumb-down-fill" : "thumb-down";
		return a`<bk-tooltip content=${t}><button class="interactive" part=${n === "up" ? "good" : "bad"} role="radio" type="button" data-value=${n}
      aria-checked=${String(u)} aria-label=${t} tabindex=${i ? "0" : "-1"} ?disabled=${this.disabled}
      @click=${() => this.choose(n, !0)}><bk-icon name=${c}></bk-icon></button></bk-tooltip>`;
	}
	render() {
		return a`<div class="group" part="group" role="radiogroup" aria-label=${this.label || this.i18n.t("feedbackLabel")} @keydown=${this.onKeydown}>
      ${this.renderButton("up")}${this.renderButton("down")}
    </div>
    <span class="comment" ?hidden=${!this.value || !this.slots.has("comment")}><slot name="comment"></slot></span>${n}`;
	}
};
t("bk-message-feedback", d);
export { d as BkMessageFeedback };
