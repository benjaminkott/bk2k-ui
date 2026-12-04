import { g as e, l as t, t as n, u as r } from "./chunks/define-ck1XlDEh.js";
// dist/components/bk-chart-mark.js
var i = class extends t {
	static properties = {
		axis: { reflect: !0 },
		value: {},
		from: {},
		to: {},
		label: {},
		tone: { reflect: !0 }
	};
	constructor() {
		super(), this.axis = "value", this.tone = "neutral";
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
		return r;
	}
};
n("bk-chart-mark", i);
export { i as BkChartMark };
