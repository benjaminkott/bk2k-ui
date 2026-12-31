import "./chunks/tokens-B-dk20vn.js";
import { n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
// dist/components/bk-chart-mark.js
var e = class extends i {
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
	static styles = r`:host { display: none; }`;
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
t("bk-chart-mark", e);
export { e as BkChartMark };
