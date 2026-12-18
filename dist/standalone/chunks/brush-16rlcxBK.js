import "./intl-B_XMJ9rF.js";
import "./lit-DhzMfPbw.js";
import "./directive-CwRgozUW.js";
import "./style-map-B97Ikipr.js";
import "./styles-QZza-cKi.js";
import "./i18n-Bkei1H2i.js";
import "./i18n-BWRsusml.js";
import "./tokens-CMJc0nX-.js";
import "./chart-tokens-YxpjTc_x.js";
import { i as e, r as t } from "./format-DjKywGc7.js";
import { s as n } from "./frame-B2Ihqrm5.js";
// dist/charts/fields.js
var r = { fromAttribute(e) {
	return (e ?? "").split(/\s+/).filter(Boolean).map((e) => ({ key: e }));
} };
function i(e) {
	return (e ?? []).map((e) => typeof e == "string" ? { key: e } : e).filter((e) => e && e.key);
}
var a = (e) => e.label || e.key;
function o(r, i, a) {
	let o = i?.[a.key];
	if (o instanceof Date) return t(r, o.getTime());
	let s = n(o);
	return s === null ? o == null || o === "" ? "–" : String(o) : e(r, s, a.format);
}
// dist/charts/brush.js
var s = class {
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
	extend(e, t) {
		this.anchor ??= e, this.head = t;
	}
	follow(e) {
		this.anchor !== null && (this.head = e);
	}
	commit(e = this.head) {
		if (this.anchor === null) return !1;
		let t = Math.min(this.anchor, e), n = Math.max(this.anchor, e);
		return this.cancel(), n > t && this.apply(t, n), !0;
	}
	cancel() {
		let e = this.anchor !== null;
		return this.anchor = null, this.down = null, this.moved = !1, e;
	}
};
export { r as a, i, a as n, o as r, s as t };
