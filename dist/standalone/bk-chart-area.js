import "./chunks/lit-D8x-qXgH.js";
import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/i18n-C25ICsGB.js";
import "./chunks/styles-R5Ao6OjN.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-CZqtr7kC.js";
import "./chunks/i18n-B58oO5_u.js";
import "./chunks/format-DEwvmPPd.js";
import "./chunks/frame-Br9xXKSl.js";
import "./chunks/brush-BLuiAq5L.js";
import "./chunks/scale-BcW5wHaU.js";
import "./chunks/marks-D18vB9yo.js";
import "./chunks/summary-CJPd_PAF.js";
import "./bk-chart-legend.js";
import "./chunks/state-D6tbJjnn.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/compare-DGPeqUw7.js";
import "./chunks/grid-BV0_DQ5v.js";
import { t as e } from "./chunks/define-CbD8c8_C.js";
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
