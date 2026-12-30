import "./lit-CE6ENMV5.js";
// dist/internal/layout.js
var e = /* @__PURE__ */ new Set(), t = !1;
function n() {
	t = !1;
	let n = [...e];
	e.clear();
	let r = n.map((e) => e.measure());
	for (let e of r) e();
}
var r = class {
	host;
	read;
	promise;
	resolve;
	reject;
	constructor(e, t) {
		this.host = e, this.read = t, e.addController(this);
	}
	get done() {
		return this.promise ?? Promise.resolve();
	}
	request = () => {
		this.host.isConnected && !this.promise && (this.promise = new Promise((e, t) => {
			this.resolve = e, this.reject = t;
		}), e.add(this), t || (t = !0, CSS.supports("selector(:active-view-transition)") && document.documentElement.matches(":active-view-transition") ? setTimeout(n) : requestAnimationFrame(n)));
	};
	measure() {
		try {
			let e = this.host.isConnected ? this.read() : () => {};
			return () => {
				try {
					e(), this.finish();
				} catch (e) {
					this.finish(e);
				}
			};
		} catch (e) {
			return () => this.finish(e);
		}
	}
	finish(e) {
		let t = this.resolve, n = this.reject;
		this.promise = void 0, this.resolve = void 0, this.reject = void 0, e === void 0 ? t?.() : n?.(e);
	}
	hostDisconnected() {
		e.delete(this) && this.finish();
	}
}, i = /* @__PURE__ */ new WeakMap(), a;
function o(e, t) {
	a ??= new ResizeObserver((e) => {
		let t = /* @__PURE__ */ new Set();
		for (let { target: n } of e) for (let e of i.get(n) ?? []) t.add(e);
		let n = [...t].map((e) => e());
		for (let e of n) e();
	});
	let n = i.get(e);
	n ? n.add(t) : i.set(e, /* @__PURE__ */ new Set([t])), a.observe(e);
}
function s(e, t) {
	let n = i.get(e);
	n?.delete(t) && !n.size && (i.delete(e), a?.unobserve(e));
}
export { s as n, o as r, r as t };
