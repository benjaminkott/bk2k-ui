import { l as e, n as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-CPJ_o_GO.js";
// dist/components/bk-chart-mark.js
var i = class extends n {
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
	static styles = e`:host { display: none; }`;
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
		return t;
	}
};
r("bk-chart-mark", i);
export { i as BkChartMark };
