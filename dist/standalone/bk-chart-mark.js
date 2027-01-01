import "./chunks/look-DOEVNJBy.js";
import { K as e, Y as t, ct as n, tt as r } from "./chunks/base-DaKMC_vQ.js";
// dist/components/bk-chart-mark.js
var i = class extends t {
	static properties = {
		axis: {
			reflect: !0,
			useDefault: !0
		},
		value: {},
		from: {},
		to: {},
		label: {},
		short: {},
		active: {
			type: Boolean,
			reflect: !0
		},
		tone: {
			reflect: !0,
			useDefault: !0
		}
	};
	constructor() {
		super(), this.axis = "value", this.tone = "neutral", this.active = !1;
	}
	static styles = n`:host { display: none; }`;
	chart;
	updated() {
		this.notify();
	}
	connectedCallback() {
		super.connectedCallback(), this.notify();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.chart?.requestUpdate?.(), this.chart = void 0;
	}
	notify() {
		this.chart = this.parentElement ?? void 0, this.chart?.requestUpdate?.();
	}
	render() {
		return r;
	}
};
e("bk-chart-mark", i);
export { i as BkChartMark };
