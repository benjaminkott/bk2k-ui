import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { r as i } from "./chunks/state-AHewhyNZ.js";
// dist/components/bk-app.js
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
		return n`<slot></slot>`;
	}
};
r("bk-app", a);
export { a as BkApp };
