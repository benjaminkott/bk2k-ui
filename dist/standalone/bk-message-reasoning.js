import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/i18n-CHlNIJFG.js";
import { t as i } from "./chunks/announcer-haFcvqbe.js";
import { t as a } from "./chunks/define-WVebaTDP.js";
import { i as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/slots-CS9tU4ID.js";
import { t as c } from "./chunks/styles-QDmRJ8kG.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-CmSCZCNg.js";
import "./bk-text.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/neurology-C-8vsuJV.js";
// dist/components/bk-message-reasoning.js
var l = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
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
	i18n = new r(this);
	slots = new s(this);
	constructor() {
		super(), this.busy = !1, this.open = !1;
	}
	static styles = [c, t`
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
		let e = new Intl.NumberFormat(this.i18n.locale, {
			style: "unit",
			unit: "second",
			unitDisplay: "short",
			maximumFractionDigits: 0
		}).format(this.duration);
		return this.i18n.t("reasoningDone", { duration: e });
	}
	willUpdate(e) {
		e.has("busy") && (e.get("busy") !== void 0 || this.busy) && (this.open = this.chosen ?? this.busy);
	}
	updated(e) {
		let t = e.get("busy");
		e.has("busy") && (t !== void 0 || this.busy) && i(this.text);
	}
	onToggle(e) {
		this.chosen = this.open = e.newState === "open", o(this, this.open);
	}
	onSlot(e) {
		let t = e.target.assignedElements().length > 0;
		t !== this.rich && (this.rich = t, this.requestUpdate());
	}
	render() {
		return e`<bk-disclosure part="disclosure" variant="thread" ?open=${this.open} @toggle=${this.onToggle}>
      <bk-icon slot="start" name="neurology"></bk-icon>
      <bk-text slot="summary" class="label" part="label" variant="inherit" ?shimmer=${this.busy}>${this.text}</bk-text>
      <div class="text ${this.rich ? "rich" : ""}"><slot @slotchange=${this.onSlot}></slot></div>
    </bk-disclosure>
    <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
	}
};
a("bk-message-reasoning", l);
export { l as BkMessageReasoning };
