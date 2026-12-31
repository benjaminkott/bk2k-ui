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
			} catch {}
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
var r = (e, t) => `${t}\0${e}`, i = (e, t) => {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || typeof t != "object" || e === null || t === null) return !1;
	try {
		return JSON.stringify(e) === JSON.stringify(t);
	} catch {
		return !1;
	}
}, a = class {
	namespace;
	onChange;
	values = /* @__PURE__ */ new Map();
	seen = /* @__PURE__ */ new Map();
	listeners = /* @__PURE__ */ new Map();
	adapters = /* @__PURE__ */ new Map();
	unwatch = /* @__PURE__ */ new Map();
	users = 0;
	loads = /* @__PURE__ */ new Set();
	handle;
	constructor(e, r) {
		this.namespace = e, this.onChange = r, this.handle = Object.freeze({
			get: this.get.bind(this),
			set: this.set.bind(this),
			update: this.update.bind(this),
			subscribe: this.subscribe.bind(this)
		}), this.useAdapter(t("local", e), "local"), this.useAdapter(t("session", e), "session"), this.useAdapter({ write() {} }, "memory"), this.useAdapter(n(), "url");
	}
	get ready() {
		return Promise.all([...this.loads]).then(() => void 0);
	}
	get(e, t = "local") {
		this.see(e, t);
		let n = r(e, t);
		if (this.values.has(n)) return this.values.get(n);
		let i = this.adapters.get(t)?.read;
		return i ? i(e) : void 0;
	}
	set(e, t, n = "local") {
		if (i(this.get(e, n), t)) return;
		let a = this.adapters.get(n);
		a?.read || this.values.set(r(e, n), t), a?.write(e, t), this.notify(e, t, n);
	}
	update(e, t, n = "local") {
		this.set(e, t(this.get(e, n)), n);
	}
	subscribe(e, t, n = "local") {
		this.see(e, n);
		let i = r(e, n), a = this.listeners.get(i);
		a || this.listeners.set(i, a = /* @__PURE__ */ new Set()), a.add(t);
		let o = this.hold();
		return () => {
			o(), a.delete(t), a.size || this.listeners.delete(i);
		};
	}
	hold() {
		if (!this.users++) for (let e of this.adapters.keys()) this.watch(e);
		let e = !0;
		return () => {
			if (e && (e = !1, !--this.users)) {
				for (let e of this.unwatch.values()) e();
				this.unwatch.clear();
			}
		};
	}
	watch(e) {
		this.unwatch.get(e)?.();
		let t = this.users ? this.adapters.get(e)?.watch?.((t, n) => this.external(t, n, e)) : void 0;
		t ? this.unwatch.set(e, t) : this.unwatch.delete(e);
	}
	useAdapter(e, t = "local") {
		this.adapters.set(t, e), this.watch(t);
		for (let e of [...this.values.keys()]) e.startsWith(`${t}\0`) && this.values.delete(e);
		if (!e.load) return;
		let n = Promise.resolve(e.load()).then((n) => {
			if (this.adapters.get(t) === e) for (let [e, r] of Object.entries(n ?? {})) this.external(e, r, t);
		}).catch(() => {}).finally(() => this.loads.delete(n));
		this.loads.add(n);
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
		let a = r(e, n);
		if (!this.adapters.get(n)?.read) {
			if (this.values.has(a) && i(this.values.get(a), t)) return;
			this.values.set(a, t);
		}
		this.notify(e, t, n);
	}
	notify(e, t, n) {
		for (let i of [...this.listeners.get(r(e, n)) ?? []]) i(t);
		this.onChange?.({
			key: e,
			value: t,
			scope: n
		});
	}
}, o = /* @__PURE__ */ new WeakMap(), s;
function c(e) {
	let t = o.get(e);
	return t || (t = new a(e.getAttribute("storage-key") ?? "", (t) => e.dispatchEvent(new CustomEvent("change", {
		bubbles: !0,
		detail: t
	}))), o.set(e, t)), t;
}
function l(e) {
	let t = function(e) {
		let t = e;
		for (; t;) {
			if (t instanceof Element && t.localName === "bk-app-state") return t;
			t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
		}
		return null;
	}(e);
	return (t ? c(t) : s ??= new a("")).handle;
}
var u = class {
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
		let e = this.state ??= l(this.host), t = (typeof this.keyOf == "function" ? this.keyOf() : this.keyOf) || void 0, n = this.scope;
		t === this.key && n === this.bound && this.off || (this.off?.(), this.off = void 0, this.key = t, this.bound = n, t && (this.off = e.subscribe(t, (e) => {
			this.own || (this.opts.onChange?.(e), this.host.requestUpdate());
		}, n), this.opts.onChange?.(e.get(t, n))));
	}
};
export { t as a, n as i, l as n, c as r, u as t };
