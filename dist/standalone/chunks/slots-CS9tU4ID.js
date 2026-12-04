// dist/internal/slots.js
function e(e) {
	return e.assignedNodes({ flatten: !0 }).some((e) => e.nodeType === Node.ELEMENT_NODE || !!e.textContent?.trim());
}
var t = class {
	host;
	filled = /* @__PURE__ */ new Set();
	constructor(e) {
		this.host = e, e.addController(this);
	}
	has(e = "") {
		return this.filled.has(e);
	}
	onSlotChange = (t) => {
		let n = t.target;
		if (!(n instanceof HTMLSlotElement)) return;
		let r = this.filled.has(n.name), i = e(n);
		r !== i && (i ? this.filled.add(n.name) : this.filled.delete(n.name), this.host.requestUpdate());
	};
	hostConnected() {
		this.host.shadowRoot?.addEventListener("slotchange", this.onSlotChange);
	}
	hostDisconnected() {
		this.host.shadowRoot?.removeEventListener("slotchange", this.onSlotChange);
	}
};
export { t };
