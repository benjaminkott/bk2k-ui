import "./lit-CE6ENMV5.js";
// dist/internal/layout.js
var e = /* @__PURE__ */ new Set(), t = !1;
function n() {
	t = !0, CSS.supports("selector(:active-view-transition)") && document.documentElement.matches(":active-view-transition") ? setTimeout(r) : requestAnimationFrame(r);
}
function r() {
	t = !1;
	let n = [...e];
	e.clear();
	let r = n.map((e) => e.measure());
	for (let e of r) e();
}
function i(r) {
	let i = { measure() {
		try {
			return a(r());
		} catch (e) {
			return reportError(e), () => {};
		}
	} };
	return e.add(i), t || n(), () => {
		e.delete(i);
	};
}
var a = (e) => () => {
	try {
		e();
	} catch (e) {
		reportError(e);
	}
}, o = class {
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
		}), e.add(this), t || n());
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
}, s = /* @__PURE__ */ new WeakMap(), c;
function l(e, t) {
	c ??= new ResizeObserver((e) => {
		let t = /* @__PURE__ */ new Set();
		for (let { target: n } of e) for (let e of s.get(n) ?? []) t.add(e);
		let n = [...t].map((e) => e());
		for (let e of n) e();
	});
	let n = s.get(e);
	n ? n.add(t) : s.set(e, /* @__PURE__ */ new Set([t])), c.observe(e);
}
function u(e, t) {
	let n = s.get(e);
	n?.delete(t) && !n.size && (s.delete(e), c?.unobserve(e));
}
export { l as i, i as n, u as r, o as t };
