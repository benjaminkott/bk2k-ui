import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-YuB8hGS8.js";
import "./chunks/i18n-Ca-uj8Cl.js";
import "./chunks/parts-QQiPdDw7.js";
import "./chunks/format-BvM0MAPi.js";
import "./chunks/guard-k6ipLRmC.js";
import "./chunks/frame-DDu6LOGb.js";
import "./chunks/brush-DfVCGL4m.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-CE6kg8-z.js";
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
