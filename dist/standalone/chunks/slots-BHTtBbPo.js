import { a as e, n as t } from "./lit-D8x-qXgH.js";
// dist/internal/slots.js
function n(e) {
	return e.assignedNodes({ flatten: !0 }).some((e) => e.nodeType === Node.ELEMENT_NODE || !!e.textContent?.trim());
}
var r = class {
	host;
	filled = /* @__PURE__ */ new Set();
	blanks = /* @__PURE__ */ new Set();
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
		if (!(t instanceof HTMLSlotElement)) return;
		let r = n(t), i = !r && t.assignedNodes().length > 0;
		(this.filled.has(t.name) !== r || this.blanks.has(t.name) !== i) && (r ? this.filled.add(t.name) : this.filled.delete(t.name), i ? this.blanks.add(t.name) : this.blanks.delete(t.name), this.host.requestUpdate());
	};
	hostConnected() {
		this.host.shadowRoot?.addEventListener("slotchange", this.onSlotChange);
	}
	hostDisconnected() {
		this.host.shadowRoot?.removeEventListener("slotchange", this.onSlotChange);
	}
};
function i(n, r) {
	return e`<slot>${r}</slot>${n.blank() ? r : t}`;
}
export { i as n, r as t };
