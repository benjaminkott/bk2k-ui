import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-_JV9Pund.js";
import "./chunks/i18n-yWptGl5P.js";
import "./chunks/parts-Dij-JSZL.js";
import "./chunks/format-C8ofRLEE.js";
import "./chunks/guard-Ft5dnAg_.js";
import "./chunks/frame-DydNTUPa.js";
import "./chunks/brush-Dv-1Rokt.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-p1XffeZJ.js";
import "./chunks/summary-CE_wqjc9.js";
import "./bk-chart-legend.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import { K as e } from "./chunks/base-s3v2ML2a.js";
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
