import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-DByvcmBg.js";
import { X as e, at as t, lt as n, q as r } from "./chunks/base-BHYrK8c5.js";
import { M as i } from "./chunks/parts-wdcVs4U-.js";
// dist/components/bk-app-state.js
var a = class extends e {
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
		return t`<slot></slot>`;
	}
};
r("bk-app-state", a);
export { a as BkAppState };
