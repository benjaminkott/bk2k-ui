// dist/internal/state.js
function e(e, t = "") {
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
var t = () => ({ write() {} }), n = (e, t) => `${t}\u0000${e}`, r = (e, t) => {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || typeof t != "object" || e === null || t === null) return !1;
	try {
		return JSON.stringify(e) === JSON.stringify(t);
	} catch {
		return !1;
	}
}, i = class {
	namespace;
	onChange;
	values = /* @__PURE__ */ new Map();
	seen = /* @__PURE__ */ new Map();
	listeners = /* @__PURE__ */ new Map();
	adapters = /* @__PURE__ */ new Map();
	unwatch = /* @__PURE__ */ new Map();
	loads = /* @__PURE__ */ new Set();
	handle;
	constructor(n, r) {
		this.namespace = n, this.onChange = r, this.handle = Object.freeze({
			get: this.get.bind(this),
			set: this.set.bind(this),
			update: this.update.bind(this),
			subscribe: this.subscribe.bind(this)
		}), this.useAdapter(e("local", n), "local"), this.useAdapter(e("session", n), "session"), this.useAdapter(t(), "memory");
	}
	get ready() {
		return Promise.all([...this.loads]).then(() => void 0);
	}
	get(e, t = "local") {
		this.see(e, t);
		let r = n(e, t);
		if (this.values.has(r)) return this.values.get(r);
		let i = this.adapters.get(t)?.read;
		return i ? i(e) : void 0;
	}
	set(e, t, i = "local") {
		if (r(this.get(e, i), t)) return;
		let a = this.adapters.get(i);
		a?.read || this.values.set(n(e, i), t), a?.write(e, t), this.notify(e, t, i);
	}
	update(e, t, n = "local") {
		this.set(e, t(this.get(e, n)), n);
	}
	subscribe(e, t, r = "local") {
		this.see(e, r);
		let i = n(e, r), a = this.listeners.get(i);
		return a || this.listeners.set(i, a = /* @__PURE__ */ new Set()), a.add(t), () => {
			a.delete(t), a.size || this.listeners.delete(i);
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
	external(e, t, i) {
		this.see(e, i);
		let a = n(e, i);
		if (!this.adapters.get(i)?.read) {
			if (this.values.has(a) && r(this.values.get(a), t)) return;
			this.values.set(a, t);
		}
		this.notify(e, t, i);
	}
	notify(e, t, r) {
		for (let i of [...this.listeners.get(n(e, r)) ?? []]) i(t);
		this.onChange?.({
			key: e,
			value: t,
			scope: r
		});
	}
}, a = /* @__PURE__ */ new WeakMap(), o;
function s(e) {
	let t = e;
	for (; t;) {
		if (t instanceof Element && t.localName === "bk-app") return t;
		t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
	}
	return null;
}
function c(e) {
	let t = a.get(e);
	return t || (t = new i(e.getAttribute("storage-key") ?? "", (t) => e.dispatchEvent(new CustomEvent("change", {
		bubbles: !0,
		composed: !0,
		detail: t
	}))), a.set(e, t)), t;
}
function l() {
	return o ??= new i("");
}
function u(e) {
	let t = s(e);
	return (t ? c(t) : l()).handle;
}
var d = class {
	host;
	keyOf;
	opts;
	state;
	key;
	off;
	own = !1;
	constructor(e, t, n = {}) {
		this.host = e, this.keyOf = t, this.opts = n, e.addController(this);
	}
	get value() {
		return this.sync(), !this.key || !this.state ? this.opts.fallback : this.state.get(this.key, this.opts.scope) ?? this.opts.fallback;
	}
	set(e) {
		if (this.sync(), this.key && this.state) {
			this.own = !0;
			try {
				this.state.set(this.key, e, this.opts.scope);
			} finally {
				this.own = !1;
			}
			this.host.requestUpdate();
		}
	}
	update(e) {
		this.set(e(this.value));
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
		let e = this.state ??= u(this.host), t = (typeof this.keyOf == "function" ? this.keyOf() : this.keyOf) || void 0;
		t === this.key && this.off || (this.off?.(), this.off = void 0, this.key = t, t && (this.off = e.subscribe(t, (e) => {
			this.own || (this.opts.onChange?.(e), this.host.requestUpdate());
		}, this.opts.scope), this.opts.onChange?.(e.get(t, this.opts.scope))));
	}
};
export { e as i, u as n, c as r, d as t };
