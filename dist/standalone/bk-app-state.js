import { g as e, l as t, p as n, t as r } from "./chunks/define-ck1XlDEh.js";
import { r as i } from "./chunks/state-XYmTmnOw.js";
// dist/components/bk-app-state.js
var a = class extends t {
	static properties = { storageKey: {
		attribute: "storage-key",
		reflect: !0
	} };
	static styles = e`:host { display: contents; }`;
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
		return n`<slot></slot>`;
	}
};
r("bk-app-state", a);
export { a as BkAppState };
