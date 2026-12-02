import { o as e, p as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
// dist/components/bk-calendar-event.js
var i = class extends e {
	static properties = {
		start: {},
		end: {},
		tone: { reflect: !0 },
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.start = "", this.end = "", this.tone = "accent", this.disabled = !1;
	}
	static styles = t`:host { display: none; }`;
	render() {
		return r``;
	}
};
n("bk-calendar-event", i);
export { i as BkCalendarEvent };
