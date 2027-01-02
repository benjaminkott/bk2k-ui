import "./chunks/look-DOEVNJBy.js";
import { X as e, at as t, lt as n, q as r } from "./chunks/base-BHYrK8c5.js";
// dist/components/bk-calendar-event.js
var i = class extends e {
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
		return t``;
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
r("bk-calendar-event", i);
export { i as BkCalendarEvent };
