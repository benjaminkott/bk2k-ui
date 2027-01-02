import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { G as e, X as s, _ as n, at as l, c, lt as a, q as o, t, tt as i } from "./chunks/base-BHYrK8c5.js";
import { r, y as u } from "./chunks/state-C5jUTwtS.js";
import "./bk-disclosure.js";
import "./chunks/common-DByvcmBg.js";
import "./bk-text.js";
import "./chunks/neurology-mQxDn5WE.js";
// dist/i18n/parts/en/components/bk-message-reasoning.js
c("en", "components/bk-message-reasoning", {
	reasoningBusy: "Thinking…",
	reasoningDone: "Thought for {duration}",
	reasoningDoneNoTime: "Thoughts"
});
// dist/components/bk-message-reasoning.js
var d = class extends s {
	static shadowRootOptions = {
		...i.shadowRootOptions,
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
	slots = new e(this);
	constructor() {
		super(), this.busy = !1, this.open = !1;
	}
	static styles = [n, a`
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
		let s = e.get("busy");
		e.has("busy") && (s !== void 0 || this.busy) && r(this.text);
	}
	onToggle(e) {
		this.chosen = this.open = e.newState === "open", u(this, this.open);
	}
	onSlot(e) {
		let s = e.target.assignedElements().length > 0;
		s !== this.rich && (this.rich = s, this.requestUpdate());
	}
	render() {
		return l`<bk-disclosure part="disclosure" variant="thread" ?open=${this.open} @toggle=${this.onToggle}>
      <bk-icon slot="start" name="neurology"></bk-icon>
      <bk-text slot="summary" class="label" part="label" variant="inherit" ?shimmer=${this.busy}>${this.text}</bk-text>
      <div class="text ${this.rich ? "rich" : ""}"><slot @slotchange=${this.onSlot}></slot></div>
    </bk-disclosure>
    <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
	}
};
o("bk-message-reasoning", d);
export { d as BkMessageReasoning };
