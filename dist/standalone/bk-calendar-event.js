import "./chunks/look-DOEVNJBy.js";
import { K as e, Y as t, ct as n, it as r } from "./chunks/base-BmP-RTiA.js";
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
		return r``;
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
e("bk-calendar-event", i);
export { i as BkCalendarEvent };
