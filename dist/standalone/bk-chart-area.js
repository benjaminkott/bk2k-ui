import "./chunks/lit-D8x-qXgH.js";
import "./chunks/tokens-D0Kf98Cj.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/i18n-BcvrIcOe.js";
import "./chunks/styles-DzVYD2W_.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-gl4IRf_m.js";
import "./chunks/i18n-BoL_HsaT.js";
import "./chunks/format-DEwvmPPd.js";
import "./chunks/frame-j-aTIre0.js";
import "./chunks/brush-Luc36S2y.js";
import "./chunks/scale-BcW5wHaU.js";
import "./chunks/marks-n_kGUj2Q.js";
import "./chunks/summary-Dj_eUYLS.js";
import "./bk-chart-legend.js";
import "./chunks/state-D6tbJjnn.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/compare-DGPeqUw7.js";
import "./chunks/grid-BV0_DQ5v.js";
import { t as e } from "./chunks/define-CBhrubD1.js";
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
