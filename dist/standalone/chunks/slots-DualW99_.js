import "./tokens-oFJsUuMP.js";
import { a as e, n as t } from "./lit-D8x-qXgH.js";
import { a as n } from "./define-CbD8c8_C.js";
// dist/internal/slots.js
function r(e) {
	return e.assignedNodes({ flatten: !0 }).some((e) => e.nodeType === Node.ELEMENT_NODE ? !e.hasAttribute("hidden") : !!e.textContent?.trim());
}
var i = class {
	host;
	filled = /* @__PURE__ */ new Set();
	blanks = /* @__PURE__ */ new Set();
	seen = /* @__PURE__ */ new Set();
	hiddenObserver = n(() => this.refreshAll());
	constructor(e) {
		this.host = e, e.addController(this);
	}
	has(e = "") {
		return this.filled.has(e);
	}
	blank(e = "") {
		return this.blanks.has(e);
	}
	onSlotChange = (e) => {
		let t = e.target;
		t instanceof HTMLSlotElement && (this.seen.add(t), this.observeAssigned(), this.update(t));
	};
	observeAssigned() {
		this.hiddenObserver.disconnect();
		for (let e of this.seen) for (let t of e.assignedNodes({ flatten: !0 })) t.nodeType === Node.ELEMENT_NODE && this.hiddenObserver.observe(t, {
			attributes: !0,
			attributeFilter: ["hidden"]
		});
	}
	refreshAll() {
		for (let e of this.seen) this.update(e);
	}
	update(e) {
		let t = r(e), n = !t && e.assignedNodes().length > 0;
		(this.filled.has(e.name) !== t || this.blanks.has(e.name) !== n) && (t ? this.filled.add(e.name) : this.filled.delete(e.name), n ? this.blanks.add(e.name) : this.blanks.delete(e.name), this.host.requestUpdate());
	}
	hostConnected() {
		this.host.shadowRoot?.addEventListener("slotchange", this.onSlotChange), this.seen.size && queueMicrotask(() => {
			this.host.isConnected && (this.observeAssigned(), this.refreshAll());
		});
	}
	hostDisconnected() {
		this.host.shadowRoot?.removeEventListener("slotchange", this.onSlotChange), this.hiddenObserver.disconnect();
	}
};
function a(n, r) {
	return e`<slot>${r}</slot>${n.blank() ? r : t}`;
}
export { a as n, i as t };
