import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/i18n-mkIVIZ0d.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./chunks/format-BbXwMXuW.js";
import "./chunks/guard-D9sIvZbg.js";
import "./chunks/frame-UCRlEW2H.js";
import "./chunks/brush-kRDKxpLq.js";
import "./chunks/scale-OaxuIBya.js";
import "./chunks/marks-B3iV0Ct-.js";
import "./chunks/summary-DyyF7rRU.js";
import "./bk-chart-legend.js";
import "./chunks/icons-shared-CPoecUeC.js";
import { K as e } from "./chunks/base-BmP-RTiA.js";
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
