import { a as e, f as t, t as n } from "./chunks/define-DuHOzgPA.js";
import { t as r } from "./chunks/i18n-1ETkcsDi.js";
import { n as i, t as a } from "./chunks/bar-CxHL3M_K.js";
import { t as o } from "./chunks/styles-DGcyDZbc.js";
import { t as s } from "./chunks/slots-CS9tU4ID.js";
import { n as c } from "./chunks/format-C0w17pfR.js";
// dist/components/bk-progress.js
var l = class extends e {
	static properties = {
		value: { type: Number },
		max: { type: Number },
		label: {},
		showValue: {
			type: Boolean,
			attribute: "show-value"
		},
		hideLabel: {
			type: Boolean,
			attribute: "hide-label",
			reflect: !0
		},
		tone: { reflect: !0 },
		size: { reflect: !0 }
	};
	constructor() {
		super(), this.max = 100, this.label = "", this.showValue = !1, this.hideLabel = !1, this.tone = "accent", this.size = "md";
	}
	static styles = [
		o,
		a("progress"),
		t`
    .indeterminate .bar { width: 40%; transform: none; animation: slide 1.4s var(--bk-ease) infinite; }
    @keyframes slide { from { translate: -100% 0; } to { translate: 250% 0; } }
    @media (prefers-reduced-motion: reduce) { .indeterminate .bar { animation-duration: 3s; } }
  `
	];
	i18n = new r(this);
	slots = new s(this);
	get pct() {
		if (!(this.value === void 0 || this.value === null || Number.isNaN(this.value))) return Math.min(1, Math.max(0, this.value / (this.max || 100)));
	}
	willUpdate(e) {
		(e.has("value") || e.has("max")) && this.style.setProperty("--_p", String(this.pct ?? 0));
	}
	render() {
		let e = this.pct, t = e === void 0 ? void 0 : c(this.i18n.locale, e);
		return i({
			role: "progressbar",
			label: this.hideLabel ? "" : this.label,
			fallbackName: this.hideLabel && this.label || this.i18n.t("progress"),
			shown: this.showValue ? t : void 0,
			tone: this.tone,
			trackClass: e === void 0 ? "indeterminate" : "",
			min: 0,
			max: e === void 0 ? void 0 : this.max,
			now: e === void 0 ? void 0 : this.value,
			valueText: t,
			hasExtra: this.slots.has()
		});
	}
};
n("bk-progress", l);
export { l as BkProgress };
