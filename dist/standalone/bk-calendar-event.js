import { g as e, l as t, p as n, t as r } from "./chunks/define-ck1XlDEh.js";
// dist/components/bk-calendar-event.js
var i = class extends t {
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
	static styles = e`:host { display: none; }`;
	render() {
		return n``;
	}
};
r("bk-calendar-event", i);
export { i as BkCalendarEvent };
