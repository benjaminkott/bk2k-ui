import "./chunks/tokens-B-dk20vn.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/arrow-right-D7mIa3R6.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/host-vars-DdccxEVF.js";
import { a, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as r } from "./chunks/define-DGRS8iyw.js";
import { c, t as o } from "./chunks/i18n-B_REup1t.js";
import { t as s } from "./chunks/announcer-ChnNRclB.js";
import { i as e } from "./chunks/events-CslF_ewR.js";
import { n } from "./chunks/slots-BPZzc_Aq.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-text.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/neurology-CiRhi7uF.js";
// dist/i18n/parts/en/components/bk-message-reasoning.js
c("en", "components/bk-message-reasoning", {
	reasoningBusy: "Thinking…",
	reasoningDone: "Thought for {duration}",
	reasoningDoneNoTime: "Thoughts"
});
// dist/components/bk-message-reasoning.js
var d = class extends i {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		busy: {
			type: Boolean,
			reflect: !0
		},
		duration: { type: Number },
		open: {
			type: Boolean,
			reflect: !0
		},
		label: {}
	};
	chosen = null;
	rich = !1;
	i18n = new o(this);
	slots = new n(this);
	constructor() {
		super(), this.busy = !1, this.open = !1;
	}
	static styles = [l, u`
    :host { display: block; min-width: 0; }
    bk-disclosure { --bk-disclosure-fg: var(--bk-message-reasoning-fg, var(--bk-text-faint)); --bk-disclosure-hover-fg: var(--bk-text-muted); }
    .text { color: var(--bk-message-reasoning-text-fg, var(--bk-text-muted)); font-size: var(--bk-message-reasoning-font-size, var(--bk-type-small)); white-space: pre-line; }
    /* Elements lay out their own text; white space between them is no line break. */
    .text.rich { white-space: normal; }
    .label { display: inline; }
    .actions { display: flex; flex-wrap: wrap; gap: var(--bk-space-cluster); margin-block-start: var(--bk-space-1); }
  `];
	get text() {
		if (this.label) return this.label;
		if (this.busy) return this.i18n.t("reasoningBusy");
		if (this.duration === void 0 || !Number.isFinite(this.duration)) return this.i18n.t("reasoningDoneNoTime");
		let a = new Intl.NumberFormat(this.i18n.locale, {
			style: "unit",
			unit: "second",
			unitDisplay: "short",
			maximumFractionDigits: 0
		}).format(this.duration);
		return this.i18n.t("reasoningDone", { duration: a });
	}
	willUpdate(a) {
		a.has("busy") && (a.get("busy") !== void 0 || this.busy) && (this.open = this.chosen ?? this.busy);
	}
	updated(a) {
		let t = a.get("busy");
		a.has("busy") && (t !== void 0 || this.busy) && s(this.text);
	}
	onToggle(a) {
		this.chosen = this.open = a.newState === "open", e(this, this.open);
	}
	onSlot(a) {
		let t = a.target.assignedElements().length > 0;
		t !== this.rich && (this.rich = t, this.requestUpdate());
	}
	render() {
		return a`<bk-disclosure part="disclosure" variant="thread" ?open=${this.open} @toggle=${this.onToggle}>
      <bk-icon slot="start" name="neurology"></bk-icon>
      <bk-text slot="summary" class="label" part="label" variant="inherit" ?shimmer=${this.busy}>${this.text}</bk-text>
      <div class="text ${this.rich ? "rich" : ""}"><slot @slotchange=${this.onSlot}></slot></div>
    </bk-disclosure>
    <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
	}
};
r("bk-message-reasoning", d);
export { d as BkMessageReasoning };
