import "./tokens-B-dk20vn.js";
import { a as e, n as t } from "./lit-CE6ENMV5.js";
import { o, s } from "./define-DhPnT8na.js";
var i = (e) => e.nodeType === Node.ELEMENT_NODE ? !e.hasAttribute("hidden") : !!e.textContent?.trim(), a = class {
	host;
	known = [];
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostUpdate() {
		this.known = this.read();
	}
	get changed() {
		let e = this.read();
		return e.length !== this.known.length || e.some((e, t) => e !== this.known[t]);
	}
	read() {
		let e = [];
		for (let t of o(this.host)?.childNodes ?? []) t.nodeType === Node.TEXT_NODE ? e.push(t.data) : t instanceof HTMLSlotElement && t.getRootNode() instanceof ShadowRoot ? e.push(t, t.slot, ...t.assignedNodes({ flatten: !0 })) : t.nodeType === Node.ELEMENT_NODE && e.push(t, t.slot);
		return e;
	}
}, n = class {
	host;
	filled = /* @__PURE__ */ new Map();
	blanks = /* @__PURE__ */ new Map();
	early = /* @__PURE__ */ new Map();
	seen = /* @__PURE__ */ new Set();
	hiddenObserver = s(() => this.refreshAll());
	constructor(e) {
		this.host = e, e.addController(this);
	}
	has(e = "") {
		return this.filled.get(e) ?? this.fromChildren(e) === "filled";
	}
	blank(e = "") {
		return this.blanks.get(e) ?? this.fromChildren(e) === "blank";
	}
	fromChildren(e) {
		let t = this.early.get(e);
		if (t !== void 0) return t;
		let s = this.host.isConnected ? o(this.host) : null;
		if (!s) return "";
		let a = !1, n = !1;
		for (let t of s.childNodes) {
			let o = t.nodeType === Node.ELEMENT_NODE ? t : void 0;
			if (!(o ? o.slot !== e : e || t.nodeType !== Node.TEXT_NODE) && (a = !0, o instanceof HTMLSlotElement && o.getRootNode() instanceof ShadowRoot ? o.assignedNodes({ flatten: !0 }).some(i) : o ? !o.hasAttribute("hidden") : t.textContent?.trim())) {
				n = !0;
				break;
			}
		}
		let r = n ? "filled" : a ? "blank" : "";
		return this.early.set(e, r), r;
	}
	updated = !1;
	hostUpdated() {
		if (!this.updated || this.early.size) {
			this.updated = !0;
			for (let e of this.host.shadowRoot?.querySelectorAll("slot") ?? []) {
				if (this.filled.has(e.name)) continue;
				let t = this.early.get(e.name);
				t === void 0 ? this.read(e) : (this.filled.set(e.name, t === "filled"), this.blanks.set(e.name, t === "blank"), this.update(e));
			}
			this.early.clear();
		}
	}
	read(e) {
		let t = e.assignedNodes().length > 0 && e.assignedNodes({ flatten: !0 }).some(i), o = !t && e.assignedNodes().length > 0;
		return !!this.filled.get(e.name) === t && !!this.blanks.get(e.name) === o && this.filled.has(e.name) ? !1 : (this.filled.set(e.name, t), this.blanks.set(e.name, o), !0);
	}
	onSlotChange = (e) => {
		let t = e.target;
		t instanceof HTMLSlotElement && (this.seen.has(t) ? this.observeAssigned() : (this.seen.add(t), this.observe(t)), this.update(t));
	};
	observeAssigned() {
		this.hiddenObserver.disconnect();
		for (let e of this.seen) this.observe(e);
	}
	observe(e) {
		for (let t of e.assignedNodes({ flatten: !0 })) t.nodeType === Node.ELEMENT_NODE && this.hiddenObserver.observe(t, {
			attributes: !0,
			attributeFilter: ["hidden"]
		});
	}
	refreshAll() {
		for (let e of this.seen) this.update(e);
	}
	update(e) {
		this.read(e) && this.host.requestUpdate();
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
function r(o, s) {
	return e`<slot>${s}</slot>${o.blank() ? s : t}`;
}
export { n, r, a as t };
