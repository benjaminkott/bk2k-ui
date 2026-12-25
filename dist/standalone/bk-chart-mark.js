import "./chunks/tokens-yUStV4Ic.js";
import { n, t, u as e } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-C1_30Ewy.js";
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
		return n;
	}
};
r("bk-chart-mark", i);
export { i as BkChartMark };
