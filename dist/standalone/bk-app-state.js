import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-CB91Ehn2.js";
import { K as e, Y as t, ct as n, it as r } from "./chunks/base-BmP-RTiA.js";
import { M as i } from "./chunks/parts-Ck7O1K0a.js";
// dist/components/bk-app-state.js
var a = class extends t {
	static properties = { storageKey: {
		attribute: "storage-key",
		reflect: !0
	} };
	static styles = n`:host { display: contents; }`;
	release;
	connectedCallback() {
		super.connectedCallback(), this.release = i(this).hold();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.release?.();
	}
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
e("bk-app-state", a);
export { a as BkAppState };
