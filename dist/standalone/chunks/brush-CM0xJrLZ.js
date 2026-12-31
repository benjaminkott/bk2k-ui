import "./intl-B_XMJ9rF.js";
import "./lit-CE6ENMV5.js";
import "./resolve-length-CwcuUiH_.js";
import "./tokens-B-dk20vn.js";
import "./define-DGRS8iyw.js";
import "./directive-CwRgozUW.js";
import "./guard-Cd8hr6Ei.js";
import "./style-map-BYZZXTL2.js";
import "./styles-BzahBZEO.js";
import "./i18n-B_REup1t.js";
import "./i18n-BoLYGHaZ.js";
import "./chart-tokens-Dj0XLP24.js";
import { i as e, r } from "./format-Z9fhsxPC.js";
import { s } from "./frame-BHZ1YTRe.js";
// dist/charts/fields.js
var t = { fromAttribute(e) {
	return (e ?? "").split(/\s+/).filter(Boolean).map((e) => ({ key: e }));
} };
function i(e) {
	return (e ?? []).map((e) => typeof e == "string" ? { key: e } : e).filter((e) => e && e.key);
}
var a = (e) => e.label || e.key;
function o(t, i, a) {
	let o = i?.[a.key];
	if (o instanceof Date) return r(t, o.getTime());
	let n = s(o);
	return n === null ? o == null || o === "" ? "–" : String(o) : e(t, n, a.format);
}
// dist/charts/brush.js
var n = class {
	apply;
	anchor = null;
	head = 0;
	down = null;
	moved = !1;
	constructor(e) {
		this.apply = e;
	}
	get selecting() {
		return this.anchor !== null;
	}
	get span() {
		return this.anchor === null ? null : [Math.min(this.anchor, this.head), Math.max(this.anchor, this.head)];
	}
	pointerDown(e) {
		this.down = e, this.moved = !1;
	}
	pointerMove(e) {
		return this.down !== null && e !== this.down && !this.moved && (this.moved = !0, this.anchor === null && (this.anchor = this.down)), this.anchor !== null && e !== this.head && (this.head = e, !0);
	}
	pointerUp(e) {
		this.down !== null && (this.down = null, this.moved ? this.commit(e) : this.anchor === null ? (this.anchor = e, this.head = e) : this.commit(e));
	}
	extend(e, r) {
		this.anchor ??= e, this.head = r;
	}
	follow(e) {
		this.anchor !== null && (this.head = e);
	}
	commit(e = this.head) {
		if (this.anchor === null) return !1;
		let r = Math.min(this.anchor, e), s = Math.max(this.anchor, e);
		return this.cancel(), s > r && this.apply(r, s), !0;
	}
	cancel() {
		let e = this.anchor !== null;
		return this.anchor = null, this.down = null, this.moved = !1, e;
	}
};
export { t as a, i, a as n, o as r, n as t };
