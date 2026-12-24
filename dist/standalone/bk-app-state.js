import "./chunks/tokens-Chigt90c.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-BakTEp2d.js";
import { r } from "./chunks/state-CaskPMOf.js";
// dist/components/bk-app-state.js
var e = class extends t {
	static properties = { storageKey: {
		attribute: "storage-key",
		reflect: !0
	} };
	static styles = n`:host { display: contents; }`;
	get state() {
		return r(this).handle;
	}
	get ready() {
		return r(this).ready;
	}
	useAdapter(a, t = "local") {
		r(this).useAdapter(a, t);
	}
	reset(a, t = "local") {
		r(this).reset(a, t);
	}
	snapshot(a = "local") {
		return r(this).snapshot(a);
	}
	render() {
		return a`<slot></slot>`;
	}
};
i("bk-app-state", e);
export { e as BkAppState };
