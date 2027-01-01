import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Dij-JSZL.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import { K as e, W as i, Y as n, _ as l, c, ct as a, et as o, it as s, t } from "./chunks/base-s3v2ML2a.js";
import { r, y as u } from "./chunks/state-C5jUTwtS.js";
import "./bk-disclosure.js";
import "./chunks/common-_JV9Pund.js";
import "./bk-text.js";
import "./chunks/neurology-qAy2144n.js";
// dist/i18n/parts/en/components/bk-message-reasoning.js
c("en", "components/bk-message-reasoning", {
	reasoningBusy: "Thinking…",
	reasoningDone: "Thought for {duration}",
	reasoningDoneNoTime: "Thoughts"
});
// dist/components/bk-message-reasoning.js
var d = class extends n {
	static shadowRootOptions = {
		...o.shadowRootOptions,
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
	i18n = new t(this);
	slots = new i(this);
	constructor() {
		super(), this.busy = !1, this.open = !1;
	}
	static styles = [l, a`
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
		let i = e.get("busy");
		e.has("busy") && (i !== void 0 || this.busy) && r(this.text);
	}
	onToggle(e) {
		this.chosen = this.open = e.newState === "open", u(this, this.open);
	}
	onSlot(e) {
		let i = e.target.assignedElements().length > 0;
		i !== this.rich && (this.rich = i, this.requestUpdate());
	}
	render() {
		return s`<bk-disclosure part="disclosure" variant="thread" ?open=${this.open} @toggle=${this.onToggle}>
      <bk-icon slot="start" name="neurology"></bk-icon>
      <bk-text slot="summary" class="label" part="label" variant="inherit" ?shimmer=${this.busy}>${this.text}</bk-text>
      <div class="text ${this.rich ? "rich" : ""}"><slot @slotchange=${this.onSlot}></slot></div>
    </bk-disclosure>
    <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
	}
};
e("bk-message-reasoning", d);
export { d as BkMessageReasoning };
