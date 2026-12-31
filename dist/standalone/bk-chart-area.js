import "./chunks/lit-CE6ENMV5.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/i18n-CZhU98gG.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/chart-tokens-Dj0XLP24.js";
import "./chunks/i18n-oKbGCBne.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-Z9fhsxPC.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/frame-BKAD5AnG.js";
import "./chunks/brush-BrbKDHVN.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-CUqC7g-v.js";
import "./chunks/summary-L_goZJ4g.js";
import "./bk-chart-legend.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/compare-CNDQujtZ.js";
import { t } from "./chunks/define-DhPnT8na.js";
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
