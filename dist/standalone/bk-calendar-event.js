import "./chunks/tokens-B-dk20vn.js";
import { a as e, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
// dist/components/bk-calendar-event.js
var n = class extends i {
	static properties = {
		start: {},
		end: {},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		fixed: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.start = "", this.end = "", this.tone = "accent", this.disabled = !1, this.fixed = !1;
	}
	static styles = r`:host { display: none; }`;
	render() {
		return e``;
	}
	drawn = !1;
	updated() {
		if (!this.drawn) {
			this.drawn = !0;
			return;
		}
		let e = this.parentElement;
		(e?.localName === "bk-calendar-week" || e?.localName === "bk-calendar-month") && e.requestUpdate();
	}
};
t("bk-calendar-event", n);
export { n as BkCalendarEvent };
