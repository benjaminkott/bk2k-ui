import "./chunks/lit-CE6ENMV5.js";
import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/i18n-D3y5_9G0.js";
import "./chunks/styles-X0gPQvC3.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-Ddj4-nHh.js";
import "./chunks/i18n-DjerCMi3.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-Z9fhsxPC.js";
import "./chunks/frame-nWrFOboP.js";
import "./chunks/brush-lPTa5B_t.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-Kz71xk6Y.js";
import "./chunks/summary-Cj1ripbv.js";
import "./bk-chart-legend.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/compare-CNDQujtZ.js";
import { t } from "./chunks/define-bCbYtSG7.js";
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
