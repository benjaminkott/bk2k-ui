import "./chunks/tokens-CMJc0nX-.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/define-C0eNrWwq.js";
import { r as i } from "./chunks/state-Dlor7ZAx.js";
// dist/components/bk-app-state.js
var a = class extends t {
	static properties = { storageKey: {
		attribute: "storage-key",
		reflect: !0
	} };
	static styles = n`:host { display: contents; }`;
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
		return e`<slot></slot>`;
	}
};
r("bk-app-state", a);
export { a as BkAppState };
