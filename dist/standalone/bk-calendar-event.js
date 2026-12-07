import "./chunks/tokens-bv_cwaDR.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-Bn9pvQ8I.js";
// dist/components/bk-calendar-event.js
var i = class extends t {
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
	static styles = n`:host { display: none; }`;
	render() {
		return e``;
	}
	updated() {
		let e = this.parentElement;
		(e?.localName === "bk-calendar-week" || e?.localName === "bk-calendar-month") && e.requestUpdate();
	}
};
r("bk-calendar-event", i);
export { i as BkCalendarEvent };
