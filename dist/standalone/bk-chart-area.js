import "./chunks/lit-DhzMfPbw.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/i18n-Bkei1H2i.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-YxpjTc_x.js";
import "./chunks/i18n-BWRsusml.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-DjKywGc7.js";
import "./chunks/frame-B2Ihqrm5.js";
import "./chunks/brush-16rlcxBK.js";
import "./chunks/scale-CeYZrZOH.js";
import "./chunks/marks-CUL8bQAZ.js";
import "./chunks/summary-BO0td6FH.js";
import "./bk-chart-legend.js";
import "./chunks/state-Dlor7ZAx.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/compare-DGPeqUw7.js";
import "./chunks/grid-BV0_DQ5v.js";
import { t as e } from "./chunks/define-CYsaBO-m.js";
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
