import "./chunks/tokens-B-dk20vn.js";
import { a, u as n } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { r } from "./chunks/state-C-udOcvX.js";
// dist/components/bk-app-state.js
var e = class extends i {
	static properties = { storageKey: {
		attribute: "storage-key",
		reflect: !0
	} };
	static styles = n`:host { display: contents; }`;
	release;
	connectedCallback() {
		super.connectedCallback(), this.release = r(this).hold();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.release?.();
	}
	get state() {
		return r(this).handle;
	}
	get ready() {
		return r(this).ready;
	}
	useAdapter(a, n = "local") {
		r(this).useAdapter(a, n);
	}
	reset(a, n = "local") {
		r(this).reset(a, n);
	}
	snapshot(a = "local") {
		return r(this).snapshot(a);
	}
	render() {
		return a`<slot></slot>`;
	}
};
t("bk-app-state", e);
export { e as BkAppState };
