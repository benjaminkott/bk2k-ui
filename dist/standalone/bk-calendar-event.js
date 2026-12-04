import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-CPJ_o_GO.js";
// dist/components/bk-calendar-event.js
var i = class extends n {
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
		}
	};
	constructor() {
		super(), this.start = "", this.end = "", this.tone = "accent", this.disabled = !1;
	}
	static styles = t`:host { display: none; }`;
	render() {
		return e``;
	}
};
r("bk-calendar-event", i);
export { i as BkCalendarEvent };
