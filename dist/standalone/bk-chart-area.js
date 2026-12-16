import "./chunks/lit-DhzMfPbw.js";
import "./chunks/tokens-B_UORkn_.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/i18n-DfLHF1bm.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-BcU_KQVr.js";
import "./chunks/i18n--3PU-A7O.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-DjKywGc7.js";
import "./chunks/frame-BV175M5B.js";
import "./chunks/brush-DmaD_GT9.js";
import "./chunks/scale-CeYZrZOH.js";
import "./chunks/marks-Do7VY4XW.js";
import "./chunks/summary-CLeSVu4Q.js";
import "./bk-chart-legend.js";
import "./chunks/state-Dlor7ZAx.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/compare-DGPeqUw7.js";
import "./chunks/grid-BV0_DQ5v.js";
import { t as e } from "./chunks/define-DqLHte68.js";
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
