import { t as e } from "./grid-step-BLtfN_eZ.js";
// dist/internal/results-keys.js
var t = "bk-radio, bk-item[tabindex], a[href], [tabindex='0']";
function n(e) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e.querySelectorAll("*")) {
		if (!(r.localName.includes("-") && r.localName !== "bk-button" && r.href || r.matches(t)) || r.disabled || !r.checkVisibility()) continue;
		let i = r.parentElement;
		for (; i && i !== e && !n.has(i);) i = i.parentElement;
		i && i !== e || n.add(r);
	}
	return [...n];
}
var r = (e) => !e.defaultPrevented && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey, i = class {
	host;
	root;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostConnected() {
		this.host.hasUpdated && this.bind();
	}
	hostUpdated() {
		this.bind();
	}
	hostDisconnected() {
		this.unbind();
	}
	bind() {
		let e = this.host.resultsId && this.host.isConnected ? this.host.getRootNode() : void 0;
		e !== this.root && (this.unbind(), this.root = e, e?.addEventListener("keydown", this.onLeave, !0), e?.addEventListener("keydown", this.onMove));
	}
	unbind() {
		this.root?.removeEventListener("keydown", this.onLeave, !0), this.root?.removeEventListener("keydown", this.onMove), this.root = void 0;
	}
	get container() {
		let e = this.host.resultsId;
		return e ? this.host.getRootNode().getElementById?.(e) ?? null : null;
	}
	enter(e) {
		if (e.key !== "ArrowDown" || !r(e)) return !1;
		let t = this.container, i = t && n(t)[0];
		return i ? (e.preventDefault(), (i.localName === "bk-radio" ? i.closest("bk-radio-group") ?? i : i).focus(), !0) : !1;
	}
	resultsAt(e) {
		let t = e.target, r = this.container;
		if (!r || r === t || !r.contains(t)) return;
		let i = n(r);
		return i.includes(t) ? {
			target: t,
			results: i
		} : void 0;
	}
	onLeave = (e) => {
		if (e.key !== "ArrowUp" || !r(e)) return;
		let t = this.resultsAt(e);
		if (!t) return;
		let { top: n } = t.target.getBoundingClientRect();
		t.results.some((e) => e.getBoundingClientRect().bottom <= n + 1) || (e.preventDefault(), e.stopPropagation(), this.host.focus());
	};
	onMove = (t) => {
		if (!t.key.startsWith("Arrow") || !r(t)) return;
		let n = this.resultsAt(t);
		if (!n || n.target.localName === "bk-radio") return;
		let i = n.results.filter((e) => e.localName !== "bk-radio"), { top: a } = n.target.getBoundingClientRect();
		if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !i.some((e) => e !== n.target && Math.abs(e.getBoundingClientRect().top - a) < 2)) return;
		let o = e(i, n.target, t.key, n.target.matches(":dir(rtl)"));
		o && (t.preventDefault(), o.focus());
	};
};
export { i as t };
