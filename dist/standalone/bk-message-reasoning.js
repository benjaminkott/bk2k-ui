import { o as e, p as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/i18n-Da_0Hx4k.js";
import { t as a } from "./chunks/announcer-haFcvqbe.js";
import { i as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/slots-CS9tU4ID.js";
import { t as c } from "./chunks/styles-cWiQpthe.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-ClvvbaBL.js";
import "./bk-text.js";
// dist/components/bk-message-reasoning.js
var l = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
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
	i18n = new i(this);
	slots = new s(this);
	constructor() {
		super(), this.busy = !1, this.open = !1;
	}
	static styles = [c, t`
    :host { display: block; min-width: 0; }
    bk-disclosure { --bk-disclosure-fg: var(--bk-message-reasoning-fg, var(--bk-text-faint)); --bk-disclosure-hover-fg: var(--bk-text-muted); }
    .text { color: var(--bk-message-reasoning-text-fg, var(--bk-text-muted)); font-size: var(--bk-message-reasoning-font-size, var(--bk-type-small)); white-space: pre-line; }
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
		e.has("busy") && (this.open = this.chosen ?? this.busy);
	}
	updated(e) {
		let t = e.get("busy");
		e.has("busy") && (t !== void 0 || this.busy) && a(this.text);
	}
	onToggle(e) {
		this.chosen = this.open = e.newState === "open", o(this, this.open);
	}
	render() {
		return r`<bk-disclosure part="disclosure" variant="thread" ?open=${this.open} @toggle=${this.onToggle}>
      <bk-icon slot="start" name="neurology"></bk-icon>
      <bk-text slot="summary" class="label" part="label" variant="inherit" ?shimmer=${this.busy}>${this.text}</bk-text>
      <div class="text"><slot></slot></div>
    </bk-disclosure>
    <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
	}
};
n("bk-message-reasoning", l);
export { l as BkMessageReasoning };
