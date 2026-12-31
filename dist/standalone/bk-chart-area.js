import "./chunks/lit-CE6ENMV5.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/i18n-B_REup1t.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-Dj0XLP24.js";
import "./chunks/i18n-BoLYGHaZ.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-Z9fhsxPC.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/frame-BHZ1YTRe.js";
import "./chunks/brush-CM0xJrLZ.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-CN9HJH8u.js";
import "./chunks/summary-Dcd84kco.js";
import "./bk-chart-legend.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/compare-CNDQujtZ.js";
import { t } from "./chunks/define-DGRS8iyw.js";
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
