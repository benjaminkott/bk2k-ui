import { o as e, p as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { r as i } from "./chunks/state-XYmTmnOw.js";
// dist/components/bk-app-state.js
var a = class extends e {
	static properties = { storageKey: {
		attribute: "storage-key",
		reflect: !0
	} };
	static styles = t`:host { display: contents; }`;
	get state() {
		return i(this).handle;
	}
	get ready() {
		return i(this).ready;
	}
	useAdapter(e, t = "local") {
		i(this).useAdapter(e, t);
	}
	reset(e, t = "local") {
		i(this).reset(e, t);
	}
	snapshot(e = "local") {
		return i(this).snapshot(e);
	}
	render() {
		return r`<slot></slot>`;
	}
};
n("bk-app-state", a);
export { a as BkAppState };
