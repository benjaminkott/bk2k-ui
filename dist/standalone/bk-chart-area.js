import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/i18n-BTuH5lqA.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/format-BmB3gwTs.js";
import "./chunks/guard-a55MLq9A.js";
import "./chunks/frame-9hK1Azf2.js";
import "./chunks/brush-B0pi2uML.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-7HArqRVV.js";
import "./chunks/summary-HPmCoQD4.js";
import "./bk-chart-legend.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { q as e } from "./chunks/base-BHYrK8c5.js";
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
