import "./chunks/lit-DhzMfPbw.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/i18n-BWeHhopH.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-YxpjTc_x.js";
import "./chunks/i18n-BaOnOaXI.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-DjKywGc7.js";
import "./chunks/frame-M7T1OIv0.js";
import "./chunks/brush-CgO_kppy.js";
import "./chunks/scale-CeYZrZOH.js";
import "./chunks/marks-BB8u7EXC.js";
import "./chunks/summary-R_7yu7PR.js";
import "./bk-chart-legend.js";
import "./chunks/state-Dlor7ZAx.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/compare-DGPeqUw7.js";
import { t as e } from "./chunks/define-C0eNrWwq.js";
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
