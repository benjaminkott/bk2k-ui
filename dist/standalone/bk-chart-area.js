import "./chunks/lit-CE6ENMV5.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/i18n-CkStqZHT.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-Dj0XLP24.js";
import "./chunks/i18n-C01S1Xe_.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-Z9fhsxPC.js";
import "./chunks/frame-Ddck5i8K.js";
import "./chunks/brush-BTMECdyC.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-C8-fDNAc.js";
import "./chunks/summary-BQpfacQC.js";
import "./bk-chart-legend.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/compare-CNDQujtZ.js";
import { t } from "./chunks/define-Bsyxro1s.js";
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
