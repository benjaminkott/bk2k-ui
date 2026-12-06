import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/i18n-DFfGgd3d.js";
import { t as a } from "./chunks/define-BITyXiYW.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/slots-BHTtBbPo.js";
import { t as c, v as l } from "./chunks/styles-CaeyhYDA.js";
import "./chunks/bk-icon-roNHOibW.js";
import "./bk-tooltip.js";
import "./chunks/group-RW5fFMy-.js";
import "./chunks/thumb-down-zHkW2GuY.js";
import "./chunks/thumb-down-fill-DGfb7M8L.js";
import "./chunks/thumb-up-D_tQr4Rm.js";
import "./chunks/thumb-up-fill-CcBmA2Qs.js";
// dist/components/bk-message-feedback.js
var u = class extends n {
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
	i18n = new i(this);
	slots = new s(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.value = "", this.disabled = !1;
	}
	static styles = [
		c,
		l,
		r`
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
	willUpdate(e) {
		super.willUpdate(e), this.value ? this.internals.states.add("rated") : this.internals.states.delete("rated");
	}
	renderButton(t) {
		let n = this.value === t, r = this.value ? n : t === "up", i = t === "up" ? this.goodLabel || this.i18n.t("feedbackGood") : this.badLabel || this.i18n.t("feedbackBad"), a = t === "up" ? n ? "thumb-up-fill" : "thumb-up" : n ? "thumb-down-fill" : "thumb-down";
		return e`<bk-tooltip content=${i}><button class="interactive" part=${t === "up" ? "good" : "bad"} role="radio" type="button" data-value=${t}
      aria-checked=${String(n)} aria-label=${i} tabindex=${r ? "0" : "-1"} ?disabled=${this.disabled}
      @click=${() => this.choose(t, !0)}><bk-icon name=${a}></bk-icon></button></bk-tooltip>`;
	}
	render() {
		return e`<div class="group" part="group" role="radiogroup" aria-label=${this.label || this.i18n.t("feedbackLabel")} @keydown=${this.onKeydown}>
      ${this.renderButton("up")}${this.renderButton("down")}
    </div>
    <span class="comment" ?hidden=${!this.value || !this.slots.has("comment")}><slot name="comment"></slot></span>${t}`;
	}
};
a("bk-message-feedback", u);
export { u as BkMessageFeedback };
