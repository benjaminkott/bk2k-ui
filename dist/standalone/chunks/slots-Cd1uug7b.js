import "./tokens-yUStV4Ic.js";
import { a as e, n } from "./lit-CE6ENMV5.js";
import { a as t } from "./define-C1_30Ewy.js";
var r = class {
	host;
	filled = /* @__PURE__ */ new Set();
	blanks = /* @__PURE__ */ new Set();
	seen = /* @__PURE__ */ new Set();
	hiddenObserver = t(() => this.refreshAll());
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
		let n = e.target;
		n instanceof HTMLSlotElement && (this.seen.add(n), this.observeAssigned(), this.update(n));
	};
	observeAssigned() {
		this.hiddenObserver.disconnect();
		for (let e of this.seen) for (let n of e.assignedNodes({ flatten: !0 })) n.nodeType === Node.ELEMENT_NODE && this.hiddenObserver.observe(n, {
			attributes: !0,
			attributeFilter: ["hidden"]
		});
	}
	refreshAll() {
		for (let e of this.seen) this.update(e);
	}
	update(e) {
		let n = e.assignedNodes({ flatten: !0 }).some((e) => e.nodeType === Node.ELEMENT_NODE ? !e.hasAttribute("hidden") : !!e.textContent?.trim()), t = !n && e.assignedNodes().length > 0;
		(this.filled.has(e.name) !== n || this.blanks.has(e.name) !== t) && (n ? this.filled.add(e.name) : this.filled.delete(e.name), t ? this.blanks.add(e.name) : this.blanks.delete(e.name), this.host.requestUpdate());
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
function i(t, r) {
	return e`<slot>${r}</slot>${t.blank() ? r : n}`;
}
export { i as n, r as t };
