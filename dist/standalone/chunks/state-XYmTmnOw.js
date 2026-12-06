// dist/internal/state.js
var e = /* @__PURE__ */ new Set([
	"local",
	"session",
	"memory",
	"url"
]);
function t(e, t = "") {
	let n = t ? `bk:${t}:` : "bk:", r = () => e === "local" ? localStorage : sessionStorage;
	return {
		read(e) {
			try {
				let t = r().getItem(n + e);
				return t === null ? void 0 : JSON.parse(t);
			} catch {
				return;
			}
		},
		write(e, t) {
			try {
				t === void 0 ? r().removeItem(n + e) : r().setItem(n + e, JSON.stringify(t));
			} catch {}
		},
		watch: e === "local" ? (e) => {
			let t = (t) => {
				if (t.storageArea !== localStorage || !t.key?.startsWith(n)) return;
				let r = t.key.slice(n.length), i;
				try {
					i = t.newValue === null ? void 0 : JSON.parse(t.newValue);
				} catch {
					return;
				}
				e(r, i);
			};
			return window.addEventListener("storage", t), () => window.removeEventListener("storage", t);
		} : void 0
	};
}
function n(e = {}) {
	let t = e.param ?? ((e) => e.slice(e.indexOf(":") + 1)), n = (n) => !e.keys || e.keys.includes(t(n)), r = /* @__PURE__ */ new Map(), i = (i) => {
		if (!n(i)) return e.fallback?.read?.(i);
		if (typeof location > "u") return;
		let a = t(i);
		r.set(a, i);
		let o = new URLSearchParams(location.search).get(a);
		if (o !== null) try {
			return JSON.parse(o);
		} catch {
			return o;
		}
	};
	return {
		read: i,
		write(i, a) {
			if (!n(i)) return e.fallback?.write(i, a);
			if (typeof location > "u") return;
			let o = t(i);
			r.set(o, i);
			let s = new URL(location.href);
			if (a === void 0) s.searchParams.delete(o);
			else {
				let e = typeof a == "string" && (() => {
					try {
						return JSON.parse(a), !1;
					} catch {
						return !0;
					}
				})();
				s.searchParams.set(o, e ? a : JSON.stringify(a));
			}
			s.href !== location.href && history[e.history === "push" ? "pushState" : "replaceState"](history.state, "", s);
		},
		watch(t) {
			let n = () => {
				for (let e of r.values()) t(e, i(e));
			};
			window.addEventListener("popstate", n);
			let a = e.fallback?.watch?.(t);
			return () => {
				window.removeEventListener("popstate", n), a?.();
			};
		}
	};
}
var r = () => ({ write() {} }), i = (e, t) => `${t}\u0000${e}`, a = (e, t) => {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || typeof t != "object" || e === null || t === null) return !1;
	try {
		return JSON.stringify(e) === JSON.stringify(t);
	} catch {
		return !1;
	}
}, o = class {
	namespace;
	onChange;
	values = /* @__PURE__ */ new Map();
	seen = /* @__PURE__ */ new Map();
	listeners = /* @__PURE__ */ new Map();
	adapters = /* @__PURE__ */ new Map();
	unwatch = /* @__PURE__ */ new Map();
	loads = /* @__PURE__ */ new Set();
	handle;
	constructor(e, i) {
		this.namespace = e, this.onChange = i, this.handle = Object.freeze({
			get: this.get.bind(this),
			set: this.set.bind(this),
			update: this.update.bind(this),
			subscribe: this.subscribe.bind(this)
		}), this.useAdapter(t("local", e), "local"), this.useAdapter(t("session", e), "session"), this.useAdapter(r(), "memory"), this.useAdapter(n(), "url");
	}
	get ready() {
		return Promise.all([...this.loads]).then(() => void 0);
	}
	get(e, t = "local") {
		this.see(e, t);
		let n = i(e, t);
		if (this.values.has(n)) return this.values.get(n);
		let r = this.adapters.get(t)?.read;
		return r ? r(e) : void 0;
	}
	set(e, t, n = "local") {
		if (a(this.get(e, n), t)) return;
		let r = this.adapters.get(n);
		r?.read || this.values.set(i(e, n), t), r?.write(e, t), this.notify(e, t, n);
	}
	update(e, t, n = "local") {
		this.set(e, t(this.get(e, n)), n);
	}
	subscribe(e, t, n = "local") {
		this.see(e, n);
		let r = i(e, n), a = this.listeners.get(r);
		return a || this.listeners.set(r, a = /* @__PURE__ */ new Set()), a.add(t), () => {
			a.delete(t), a.size || this.listeners.delete(r);
		};
	}
	useAdapter(e, t = "local") {
		this.unwatch.get(t)?.(), this.adapters.set(t, e);
		let n = e.watch?.((e, n) => this.external(e, n, t));
		n ? this.unwatch.set(t, n) : this.unwatch.delete(t);
		for (let e of [...this.values.keys()]) e.startsWith(`${t}\u0000`) && this.values.delete(e);
		if (!e.load) return;
		let r = Promise.resolve(e.load()).then((n) => {
			if (this.adapters.get(t) === e) for (let [e, r] of Object.entries(n ?? {})) this.external(e, r, t);
		}).catch(() => {}).finally(() => this.loads.delete(r));
		this.loads.add(r);
	}
	reset(e, t = "local") {
		for (let n of e === void 0 ? [...this.seen.get(t) ?? []] : [e]) this.set(n, void 0, t);
	}
	snapshot(e = "local") {
		let t = {};
		for (let n of this.seen.get(e) ?? []) {
			let r = this.get(n, e);
			r !== void 0 && (t[n] = r);
		}
		return t;
	}
	see(e, t) {
		let n = this.seen.get(t);
		n || this.seen.set(t, n = /* @__PURE__ */ new Set()), n.add(e);
	}
	external(e, t, n) {
		this.see(e, n);
		let r = i(e, n);
		if (!this.adapters.get(n)?.read) {
			if (this.values.has(r) && a(this.values.get(r), t)) return;
			this.values.set(r, t);
		}
		this.notify(e, t, n);
	}
	notify(e, t, n) {
		for (let r of [...this.listeners.get(i(e, n)) ?? []]) r(t);
		this.onChange?.({
			key: e,
			value: t,
			scope: n
		});
	}
}, s = /* @__PURE__ */ new WeakMap(), c;
function l(e) {
	let t = e;
	for (; t;) {
		if (t instanceof Element && t.localName === "bk-app-state") return t;
		t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
	}
	return null;
}
function u(e) {
	let t = s.get(e);
	return t || (t = new o(e.getAttribute("storage-key") ?? "", (t) => e.dispatchEvent(new CustomEvent("change", {
		bubbles: !0,
		composed: !0,
		detail: t
	}))), s.set(e, t)), t;
}
function d() {
	return c ??= new o("");
}
function f(e) {
	let t = l(e);
	return (t ? u(t) : d()).handle;
}
var p = class {
	host;
	keyOf;
	opts;
	state;
	key;
	off;
	own = !1;
	bound;
	constructor(e, t, n = {}) {
		this.host = e, this.keyOf = t, this.opts = n, e.addController(this);
	}
	get value() {
		return this.sync(), !this.key || !this.state ? this.opts.fallback : this.state.get(this.key, this.scope) ?? this.opts.fallback;
	}
	set(e) {
		if (this.sync(), this.key && this.state) {
			this.own = !0;
			try {
				this.state.set(this.key, e, this.scope);
			} finally {
				this.own = !1;
			}
			this.host.requestUpdate();
		}
	}
	update(e) {
		this.set(e(this.value));
	}
	get scope() {
		if (this.opts.scope) return this.opts.scope;
		let t = this.host.getAttribute("persist-scope");
		return t && e.has(t) ? t : void 0;
	}
	hostConnected() {
		this.state = void 0, this.key = void 0, this.sync();
	}
	hostDisconnected() {
		this.off?.(), this.off = void 0;
	}
	hostUpdate() {
		this.sync();
	}
	sync() {
		if (!this.host.isConnected) return;
		let e = this.state ??= f(this.host), t = (typeof this.keyOf == "function" ? this.keyOf() : this.keyOf) || void 0, n = this.scope;
		t === this.key && n === this.bound && this.off || (this.off?.(), this.off = void 0, this.key = t, this.bound = n, t && (this.off = e.subscribe(t, (e) => {
			this.own || (this.opts.onChange?.(e), this.host.requestUpdate());
		}, n), this.opts.onChange?.(e.get(t, n))));
	}
};
export { t as a, n as i, f as n, u as r, p as t };
