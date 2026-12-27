import "./chunks/lit-CE6ENMV5.js";
import "./chunks/tokens-DZe6--6p.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/i18n-CdtuYB5A.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-biCjrwTm.js";
import "./chunks/i18n-L67h1_M6.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-Z9fhsxPC.js";
import "./chunks/frame-Dp-8ZVOZ.js";
import "./chunks/brush-vkY4-Y4r.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-BFze-oGM.js";
import "./chunks/summary-yiKg79Qe.js";
import "./bk-chart-legend.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/compare-CNDQujtZ.js";
import { t } from "./chunks/define-Dq2bu-mJ.js";
import { BkChartLine as e } from "./bk-chart-line.js";
// dist/components/bk-chart-area.js
var n = class extends e {
	static properties = {
		...e.properties,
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
t("bk-chart-area", n);
export { n as BkChartArea };
