import "./chunks/lit-CE6ENMV5.js";
import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/i18n-PfFKELlG.js";
import "./chunks/styles-BFPFCrrC.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-Ddj4-nHh.js";
import "./chunks/i18n-BwRPzBYY.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-Z9fhsxPC.js";
import "./chunks/frame-Byi_xgvN.js";
import "./chunks/brush-DwSfuj4R.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-By8er41T.js";
import "./chunks/summary-DC03iLQ2.js";
import "./bk-chart-legend.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/compare-CNDQujtZ.js";
import { t } from "./chunks/define-C1_30Ewy.js";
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
