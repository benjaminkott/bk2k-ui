import "./chunks/tokens-Chigt90c.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/arrow-right-D7mIa3R6.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/host-vars-DdccxEVF.js";
import { a, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as e } from "./chunks/i18n-D3y5_9G0.js";
import { t as o } from "./chunks/announcer-6tMlCOq1.js";
import { t as s } from "./chunks/define-BakTEp2d.js";
import { i } from "./chunks/events-CslF_ewR.js";
import { t as r } from "./chunks/slots-BZFhndBA.js";
import { t as n } from "./chunks/styles-X0gPQvC3.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./bk-text.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/neurology-CiRhi7uF.js";
// dist/i18n/parts/load/components/bk-message-reasoning.js
l("en", "components/bk-message-reasoning", {
	reasoningBusy: "Thinking…",
	reasoningDone: "Thought for {duration}",
	reasoningDoneNoTime: "Thoughts"
}), c("components/bk-message-reasoning", { de: () => import("./chunks/bk-message-reasoning-m0mzoTue.js") });
// dist/components/bk-message-reasoning.js
var d = class extends t {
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
	i18n = new e(this);
	slots = new r(this);
	constructor() {
		super(), this.busy = !1, this.open = !1;
	}
	static styles = [n, u`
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
		a.has("busy") && (t !== void 0 || this.busy) && o(this.text);
	}
	onToggle(a) {
		this.chosen = this.open = a.newState === "open", i(this, this.open);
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
s("bk-message-reasoning", d);
export { d as BkMessageReasoning };
