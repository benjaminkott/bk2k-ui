import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { c as e, lt as t } from "./base-BHYrK8c5.js";
import { r } from "./state-C5jUTwtS.js";
import { ot as n } from "./common-DByvcmBg.js";
// dist/i18n/parts/en/internal/value-answer.js
e("en", "internal/value-answer", { valueRefusedStays: "{label}: {refused} refused. The value is {value}." });
// dist/internal/value-answer.js
var i = {
	pending: {
		type: Boolean,
		reflect: !0
	},
	refused: {}
}, a = class {
	host;
	loader;
	constructor(e) {
		this.host = e, this.loader = new n(e);
	}
	get waits() {
		return this.loader.visible;
	}
	update(e, t, n) {
		this.loader.set(this.host.pending), e.has("refused") && this.host.refused && r(t.t("valueRefusedStays", n()));
	}
}, o = t`
  .waits { text-decoration: underline dotted; text-decoration-thickness: var(--bk-indicator-width); text-underline-offset: 0.2em; }
`, 
// dist/internal/wheel.js
s = class {
	aimed = !1;
	rolled = 0;
	move = (e) => {
		(e.movementX || e.movementY) && (this.aimed = !0);
	};
	leave = () => {
		this.aimed = !1, this.rolled = 0;
	};
	take(e) {
		let t = e.currentTarget;
		if (e.ctrlKey || e.metaKey || !(this.aimed || t.getRootNode().activeElement === t)) return 0;
		e.preventDefault();
		let r = Math.abs(e.deltaX) > Math.abs(e.deltaY), n = r && !e.shiftKey ? t.matches(":dir(rtl)") ? -e.deltaX : e.deltaX : -(r ? e.deltaX : e.deltaY), i = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? n : n * 40;
		if (i * this.rolled < 0 && (this.rolled = 0), this.rolled += i, Math.abs(this.rolled) < 50) return 0;
		let a = Math.sign(this.rolled) * Math.max(1, Math.round(Math.abs(this.rolled) / 100));
		return this.rolled = 0, a;
	}
};
export { o as i, a as n, i as r, s as t };
