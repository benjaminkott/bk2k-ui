import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-B4VP6NqQ.js";
import "./chunks/i18n-Ca-uj8Cl.js";
import "./chunks/parts-BT-EPJbj.js";
import "./chunks/format-BlQTdxzQ.js";
import "./chunks/guard-V6dIYZkP.js";
import "./chunks/frame-CgOQlodY.js";
import "./chunks/brush-P63FQ_Vb.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-DrNclrxN.js";
import "./chunks/summary-DVaTU3An.js";
import "./bk-chart-legend.js";
import "./chunks/icons-shared-BTLH2kHh.js";
import { K as e } from "./chunks/base-DaKMC_vQ.js";
import { BkChartLine as t } from "./bk-chart-line.js";
// dist/components/bk-chart-area.js
var n = class extends t {
	static properties = {
		...t.properties,
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	get defaultVariant() {
		return "stacked";
	}
	get filled() {
		return !0;
	}
	get stackMode() {
		return this.variant === "percent" ? "percent" : "stacked";
	}
};
e("bk-chart-area", n);
export { n as BkChartArea };
