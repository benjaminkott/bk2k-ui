import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { E as ee, G as te, I as ne, J as ae, Q as i, S as a, T as o, X, Y, _, at as u, c as e, ct as f, d, it as p, lt as t, nt as m, ot as n, r as h, t as v, tt, x } from "./base-BHYrK8c5.js";
import { g } from "./state-C5jUTwtS.js";
import { i as y, lt, n as r, r as oe } from "./common-DByvcmBg.js";
// dist/internal/state.js
var b = /* @__PURE__ */ new Set([
	"local",
	"session",
	"memory",
	"url"
]);
function l(e, t = "") {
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
function S(e = {}) {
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
			let X = new URL(location.href);
			if (a === void 0) X.searchParams.delete(o);
			else {
				let e = typeof a == "string" && (() => {
					try {
						return JSON.parse(a), !1;
					} catch {
						return !0;
					}
				})();
				X.searchParams.set(o, e ? a : JSON.stringify(a));
			}
			X.href !== location.href && history[e.history === "push" ? "pushState" : "replaceState"](history.state, "", X);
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
var C = (e, t) => `${t}\0${e}`, w = (e, t) => {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || typeof t != "object" || e === null || t === null) return !1;
	try {
		return JSON.stringify(e) === JSON.stringify(t);
	} catch {
		return !1;
	}
}, T = class {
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
	constructor(e, t) {
		this.namespace = e, this.onChange = t, this.handle = Object.freeze({
			get: this.get.bind(this),
			set: this.set.bind(this),
			update: this.update.bind(this),
			subscribe: this.subscribe.bind(this)
		}), this.useAdapter(l("local", e), "local"), this.useAdapter(l("session", e), "session"), this.useAdapter({ write() {} }, "memory"), this.useAdapter(S(), "url");
	}
	get ready() {
		return Promise.all([...this.loads]).then(() => void 0);
	}
	get(e, t = "local") {
		this.see(e, t);
		let n = C(e, t);
		if (this.values.has(n)) return this.values.get(n);
		let r = this.adapters.get(t)?.read;
		return r ? r(e) : void 0;
	}
	set(e, t, n = "local") {
		if (w(this.get(e, n), t)) return;
		let r = this.adapters.get(n);
		r?.read || this.values.set(C(e, n), t), r?.write(e, t), this.notify(e, t, n);
	}
	update(e, t, n = "local") {
		this.set(e, t(this.get(e, n)), n);
	}
	subscribe(e, t, n = "local") {
		this.see(e, n);
		let r = C(e, n), i = this.listeners.get(r);
		i || this.listeners.set(r, i = /* @__PURE__ */ new Set()), i.add(t);
		let a = this.hold();
		return () => {
			a(), i.delete(t), i.size || this.listeners.delete(r);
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
		let r = C(e, n);
		if (!this.adapters.get(n)?.read) {
			if (this.values.has(r) && w(this.values.get(r), t)) return;
			this.values.set(r, t);
		}
		this.notify(e, t, n);
	}
	notify(e, t, n) {
		for (let r of [...this.listeners.get(C(e, n)) ?? []]) r(t);
		this.onChange?.({
			key: e,
			value: t,
			scope: n
		});
	}
}, E = /* @__PURE__ */ new WeakMap(), se;
function D(e) {
	let t = E.get(e);
	return t || (t = new T(e.getAttribute("storage-key") ?? "", (t) => e.dispatchEvent(new CustomEvent("change", {
		bubbles: !0,
		detail: t
	}))), E.set(e, t)), t;
}
function O(e) {
	let t = function(e) {
		let t = e;
		for (; t;) {
			if (t instanceof Element && t.localName === "bk-app-state") return t;
			t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
		}
		return null;
	}(e);
	return (t ? D(t) : se ??= new T("")).handle;
}
var ce = class {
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
		let e = this.host.getAttribute("persist-scope");
		return e && b.has(e) ? e : void 0;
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
		let e = this.state ??= O(this.host), t = (typeof this.keyOf == "function" ? this.keyOf() : this.keyOf) || void 0, n = this.scope;
		t === this.key && n === this.bound && this.off || (this.off?.(), this.off = void 0, this.key = t, this.bound = n, t && (this.off = e.subscribe(t, (e) => {
			this.own || (this.opts.onChange?.(e), this.host.requestUpdate());
		}, n), this.opts.onChange?.(e.get(t, n))));
	}
};
// dist/internal/scroll.js
function k(e, t) {
	if (e) for (let n = N(e); n && n !== t; n = N(n)) {
		if (!(n instanceof HTMLElement) || !P(n)) continue;
		let t = n.getBoundingClientRect(), r = e.getBoundingClientRect(), i = getComputedStyle(n), a = (e) => Number.parseFloat(e) || 0, o = t.top + n.clientTop + a(i.scrollPaddingTop), X = t.left + n.clientLeft + a(i.scrollPaddingLeft), Y = t.top + n.clientTop + n.clientHeight - a(i.scrollPaddingBottom), _ = t.left + n.clientLeft + n.clientWidth - a(i.scrollPaddingRight);
		r.top < o ? n.scrollTop -= o - r.top : r.bottom > Y && (n.scrollTop += Math.min(r.bottom - Y, r.top - o)), r.left < X ? n.scrollLeft -= X - r.left : r.right > _ && (n.scrollLeft += Math.min(r.right - _, r.left - X));
	}
}
var A = /* @__PURE__ */ new WeakMap();
function j(e, t) {
	A.get(e)?.(), A.set(e, lt(() => () => {
		A.delete(e), e.isConnected && k(t(), e);
	}));
}
function le(e, t) {
	let { scroller: n, top: r } = M(e);
	if (!n) return;
	let i = e.getBoundingClientRect(), a = Math.min(i.bottom - t, i.top - r);
	a > 0 && (n.scrollTop += a);
}
function ue(e, t) {
	let { scroller: n } = M(e), r = t - e.getBoundingClientRect().top;
	n && r > 0 && (n.scrollTop -= r);
}
function M(e) {
	let t = N(e);
	for (; t && !(t instanceof HTMLElement && t !== document.body && t !== document.documentElement && P(t));) t = N(t);
	let n = t ?? document.scrollingElement;
	if (!n) return {
		scroller: n,
		top: 0,
		bottom: 0
	};
	let r = t ? t.getBoundingClientRect().top : 0, i = getComputedStyle(n), a = (e) => Number.parseFloat(e) || 0;
	return {
		scroller: n,
		top: r + a(i.scrollPaddingTop),
		bottom: r + n.clientHeight - a(i.scrollPaddingBottom)
	};
}
function N(e) {
	if (e.assignedSlot) return e.assignedSlot;
	if (e.parentElement) return e.parentElement;
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t.host : null;
}
function P(e) {
	if (e.scrollHeight <= e.clientHeight && e.scrollWidth <= e.clientWidth) return !1;
	let t = getComputedStyle(e);
	return /(auto|scroll)/.test(t.overflowY + t.overflowX);
}
// dist/internal/own-text.js
function de(e, t = "") {
	return Array.from(e.childNodes).filter((e) => e.nodeType === Node.TEXT_NODE || e.nodeType === Node.ELEMENT_NODE && !e.hasAttribute("slot")).map((e) => e.textContent ?? "").join(t);
}
// dist/internal/intl.js
var F = /* @__PURE__ */ new Map();
function I(e, t) {
	let n = F.get(e);
	return n || F.set(e, n = t()), n;
}
function L(e, t) {
	return I(`n|${e}|${JSON.stringify(t)}`, () => {
		try {
			return new Intl.NumberFormat(e, t);
		} catch {
			return new Intl.NumberFormat("en", t);
		}
	});
}
function R(e, t) {
	return I(`d|${e}|${JSON.stringify(t)}`, () => {
		try {
			return new Intl.DateTimeFormat(e, t);
		} catch {
			return new Intl.DateTimeFormat("en", t);
		}
	});
}
function z(e, t, n = 0) {
	return L(e, {
		style: "percent",
		maximumFractionDigits: n
	}).format(Number.isFinite(t) ? t : 0);
}
var B = /^\d{4}-\d{2}-\d{2}$/, 
// dist/internal/host-vars.js
V = /* @__PURE__ */ new WeakMap();
function H(e, t) {
	let n = e.shadowRoot;
	if (!n || typeof CSSStyleSheet > "u") return;
	let r = V.get(e);
	r || V.set(e, r = { vars: /* @__PURE__ */ new Map() });
	let i = !1;
	for (let [e, n] of Object.entries(t)) r.vars.get(e) !== n && (r.vars.set(e, n), i = !0);
	let a = () => `:host(:not(#_)) { ${[...r.vars].filter(([, e]) => e).map(([e, t]) => `${e}: ${t};`).join(" ")} }`;
	if (f) r.sheet ??= new CSSStyleSheet(), n.adoptedStyleSheets.includes(r.sheet) || (n.adoptedStyleSheets = [...n.adoptedStyleSheets, r.sheet]), i && r.sheet.replaceSync(a());
	else {
		if (!r.style) {
			r.style = document.createElement("style");
			let e = globalThis.litNonce;
			e !== void 0 && r.style.setAttribute("nonce", e);
		}
		if (r.style.parentNode !== n) {
			let e = n.firstChild;
			for (; e instanceof HTMLStyleElement;) e = e.nextSibling;
			n.insertBefore(r.style, e);
		}
		(i || !r.style.textContent) && (r.style.textContent = a());
	}
}
// node_modules/lit-html/directive-helpers.js
var { I: et } = n, U = (e) => e, W = () => document.createComment(""), re = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new et(r.insertBefore(W(), i), r.insertBefore(W(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = U(e).nextSibling;
				U(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, nt = (e, t, n = e) => (e._$AI(t, n), e), rt = {}, G = (e, t = rt) => e._$AH = t, it = (e) => e._$AH, at = (e) => {
	e._$AR(), e._$AA.remove();
}, 
// node_modules/lit-html/directives/live.js
ot = r(class extends oe {
	constructor(e) {
		if (super(e), e.type !== y.PROPERTY && e.type !== y.ATTRIBUTE && e.type !== y.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (e.strings !== void 0) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === p || t === m) return t;
		let n = e.element, r = e.name;
		if (e.type === y.PROPERTY) {
			if (t === n[r]) return p;
		} else if (e.type === y.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return p;
		} else if (e.type === y.ATTRIBUTE && n.getAttribute(r) === t + "") return p;
		return G(e), t;
	}
}), 
// dist/internal/late.js
st = class {
	parts;
	loaded = !1;
	promise;
	tags;
	constructor(e, ...t) {
		this.parts = e, this.tags = t;
		for (let n of t) e[n] && ae.add(n);
	}
	start() {
		if (!this.loaded) return this.promise ??= Promise.all(this.tags.map((e) => this.load(e))).then(() => {
			this.loaded = !0;
		}, (e) => {
			this.loaded = !0, console.error(e);
		}), this.promise;
	}
	load(e) {
		if (customElements.get(e)) return;
		let t = this.parts[e];
		if (t) return t();
		Y.has(e) || (Y.add(e), console.warn(`@bk2k/ui: a feature needs <${e}>, but no code defines it. Add: import "@bk2k/ui/${e}.js";`));
	}
};
function ct(...e) {
	let t = e.filter((e) => !!e);
	return t.length ? Promise.all(t) : void 0;
}
// dist/internal/number.js
function K(e) {
	if (!Number.isFinite(e) || e <= 0) return 0;
	let [t, n] = String(e).split("e"), r = (t.split(".")[1] ?? "").length - Number(n ?? 0);
	return Math.max(0, r);
}
function ie(e, t, n, r) {
	let i = Math.min(t, n), a = Math.max(t, n), o = Math.min(a, Math.max(i, e));
	if (r > 0) {
		let e = Number.isFinite(i) ? i : 0;
		(o = e + Math.round((o - e) / r) * r) > a && (o -= r), o < i && (o += r), o = Number(o.toFixed(Math.max(K(r), K(Math.abs(e)))));
	}
	return Math.min(a, Math.max(i, o));
}
function ut(e, t = 2) {
	if (!(e > 0)) return { maximumFractionDigits: t };
	let n = K(e);
	return {
		minimumFractionDigits: n,
		maximumFractionDigits: n
	};
}
function dt(e, t) {
	let n = new Intl.NumberFormat(t).formatToParts(-12345.6), r = n.find((e) => e.type === "decimal")?.value ?? ".", i = n.find((e) => e.type === "group")?.value ?? ",", a = e.trim().replace(/[−‒–]/g, "-").replace(/[\s  ]/g, "");
	if (!a) return NaN;
	if (!a.includes(r) && i !== r) {
		let e = a.lastIndexOf(i);
		e >= 0 && !/^\d{3}(\D|$)/.test(a.slice(e + 1)) && a.indexOf(i) === e && (a = `${a.slice(0, e)}${r}${a.slice(e + 1)}`);
	}
	a = a.split(i).join("").replace(r, ".");
	let o = a.match(/-?\d*\.?\d+(?:e[-+]?\d+)?|-?\d+\.?/i);
	return o ? Number(o[0]) : NaN;
}
// dist/i18n/parts/en/internal/form-control.js
e("en", "internal/form-control", {
	checkRequired: "Select this option to continue.",
	emailInvalid: "Enter an email address, for example name@example.com.",
	fileRequired: "Select a file.",
	invalidValue: "Enter a valid value.",
	optional: "optional",
	patternInvalid: "Enter the value in the requested format.",
	required: "required",
	selectOption: "Select one of these options.",
	stepInvalid: "Enter a valid value, for example {low} or {high}.",
	textTooLong: {
		by: "max",
		one: "Enter at most {max} character.",
		other: "Enter at most {max} characters."
	},
	textTooShort: {
		by: "min",
		one: "Enter at least {min} character.",
		other: "Enter at least {min} characters."
	},
	urlInvalid: "Enter a web address, for example https://example.com.",
	valueOverflow: "Enter {max} or less.",
	valueRequired: "Enter a value.",
	valueUnderflow: "Enter {min} or more."
});
// dist/internal/form-control.js
var q = /* @__PURE__ */ new WeakSet(), J = 0, c = (e) => {
	J++;
	try {
		return e();
	} finally {
		J--;
	}
};
if (typeof HTMLFormElement < "u" && !HTMLFormElement.prototype.checkValidity.bkQuiet) {
	let e = HTMLFormElement.prototype.checkValidity, t = function() {
		return c(() => e.call(this));
	};
	t.bkQuiet = !0, HTMLFormElement.prototype.checkValidity = t;
}
var s = class extends X {
	static formAssociated = !0;
	static shadowRootOptions = {
		...tt.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		name: {
			reflect: !0,
			useDefault: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		required: {
			type: Boolean,
			reflect: !0
		},
		invalid: {
			type: Boolean,
			reflect: !0
		},
		validationText: { state: !0 },
		externalLabel: { state: !0 }
	};
	internals;
	fieldsetDisabled = !1;
	customError = "";
	_touched = !1;
	_dirty = !1;
	baseline;
	lastText;
	userEdit = !1;
	bkLocale = new v(this);
	bkHintSlot = new te(this);
	hasSlotted(e) {
		return this.bkHintSlot.has(e);
	}
	constructor() {
		super(), this.internals = this.attachInternals(), this.name = "", this.disabled = !1, this.required = !1, this.invalid = !1, this.validationText = "", this.externalLabel = "", this.addEventListener("input", this.bkTrackEdit, !0), this.addEventListener("change", this.bkTrackEdit, !0), this.addEventListener("focusout", this.bkTrackTouched), this.addEventListener("invalid", (e) => {
			if (e.preventDefault(), J) return;
			this.invalid = !0, this.validationText = this.internals.validationMessage;
			let t = this.internals.form ?? this;
			q.has(t) || (q.add(t), queueMicrotask(() => q.delete(t)), this.focus());
		});
	}
	get touched() {
		return this._touched;
	}
	get dirty() {
		return this._dirty;
	}
	bkTrackEdit = () => {
		this.userEdit = !0, setTimeout(() => {
			this.userEdit = !1;
		}, 0);
	};
	bkTrackTouched = (e) => {
		let t = e.relatedTarget;
		t && (this.contains(t) || this.shadowRoot?.contains(t)) || this._touched || (this._touched = !0, this._dirty && !this.internals.validity.valid && !this.invalid && (this.invalid = !0, this.validationText = this.internals.validationMessage), this.bkSyncStates());
	};
	bkSyncStates() {
		let e = this.internals.states;
		if (!e) return;
		let t = this.internals.validity.valid, n = (t, n) => n ? e.add(t) : e.delete(t);
		n("touched", this._touched), n("dirty", this._dirty), n("user-invalid", !t && (this._touched || this.invalid)), n("user-valid", t && (this._touched || this._dirty));
	}
	fieldHint(e) {
		return e || this.bkHintSlot.has("hint");
	}
	fieldHintText(e) {
		return this.bkHintSlot.has("hint") ? [...i(this)?.querySelectorAll(":scope > [slot='hint']") ?? []].map((e) => e.textContent ?? "").join(" ").replace(/\s+/g, " ").trim() : e ?? "";
	}
	formState(e) {
		return typeof e == "string" ? e : void 0;
	}
	computeValidity() {
		let e = this.control;
		if (!e?.validity) return {
			flags: {},
			message: ""
		};
		let t = {};
		for (let n of [
			"valueMissing",
			"typeMismatch",
			"patternMismatch",
			"tooLong",
			"tooShort",
			"rangeUnderflow",
			"rangeOverflow",
			"stepMismatch",
			"badInput"
		]) e.validity[n] && (t[n] = !0);
		return {
			flags: t,
			message: Object.keys(t).length ? this.validityText(t, e) : ""
		};
	}
	validityText(e, t) {
		let n = this.bkLocale.locale, r = (e, t) => d(n, e, t), i = t.type === "number" || t.type === "range", a = (e) => new Intl.NumberFormat(n, { maximumFractionDigits: 10 }).format(e), o = (e) => i && e !== "" && Number.isFinite(Number(e)) ? a(Number(e)) : e;
		if (e.valueMissing) return r(t.type === "checkbox" ? "checkRequired" : t.type === "radio" ? "selectOption" : t.type === "file" ? "fileRequired" : "valueRequired");
		if (e.typeMismatch) return r(t.type === "email" ? "emailInvalid" : t.type === "url" ? "urlInvalid" : "invalidValue");
		if (e.tooShort) return r("textTooShort", { min: t.minLength });
		if (e.tooLong) return r("textTooLong", { max: t.maxLength });
		if (e.patternMismatch) return r("patternInvalid");
		if (e.rangeUnderflow) return r("valueUnderflow", { min: o(t.min) });
		if (e.rangeOverflow) return r("valueOverflow", { max: o(t.max) });
		if (e.stepMismatch && i) {
			let e = Number(t.step) || 1, n = t.min !== "" && Number.isFinite(Number(t.min)) ? Number(t.min) : 0, i = Math.max(K(e), K(Math.abs(n))), o = Number((n + Math.floor((Number(t.value) - n) / e) * e).toFixed(i));
			return r("stepInvalid", {
				low: a(o),
				high: a(Number((o + e).toFixed(i)))
			});
		}
		return r("invalidValue");
	}
	get form() {
		return this.internals.form;
	}
	get labels() {
		return this.internals.labels;
	}
	get validity() {
		return this.internals.validity;
	}
	get validationMessage() {
		return this.internals.validationMessage;
	}
	get willValidate() {
		return this.internals.willValidate;
	}
	checkValidity() {
		return c(() => this.internals.checkValidity());
	}
	reportValidity() {
		return this.internals.reportValidity();
	}
	setCustomValidity(e) {
		this.customError = e, this.syncValidity();
	}
	get isDisabled() {
		return this.disabled || this.fieldsetDisabled;
	}
	get requiredText() {
		return d(h(this), "required");
	}
	get optionalText() {
		return d(h(this), "optional");
	}
	get forwardedName() {
		return this.externalLabel || this.getAttribute("aria-label") || void 0;
	}
	connectedCallback() {
		super.connectedCallback(), queueMicrotask(() => {
			let e = [...this.internals.labels ?? []].map((e) => e.textContent?.trim()).filter(Boolean).join(" ");
			e !== this.externalLabel && (this.externalLabel = e);
		});
	}
	updated(e) {
		super.updated(e);
		let t = this.formValue();
		this.internals.setFormValue(t, this.formState(t));
		let n = typeof t == "string" ? t : t === null ? "" : void 0;
		n !== void 0 && (this.userEdit ? this._dirty = n !== (this.baseline ?? "") : n !== this.lastText && (this.baseline = n, this._dirty = !1), this.lastText = n, this.userEdit && n !== void 0 && (this.userEdit = !1)), this.syncValidity();
	}
	syncValidity() {
		let { flags: e, message: t } = this.computeValidity();
		this.customError && (e.customError = !0);
		let n = this.control ?? void 0;
		Object.keys(e).length ? (this.internals.setValidity(e, this.customError || t || d(h(this), "invalidValue"), n), this.invalid && (this.validationText = this.internals.validationMessage)) : (this.internals.setValidity({}), this.invalid && (this.invalid = !1, this.validationText = "")), this.bkSyncStates();
	}
	formResetCallback() {
		this.resetValue(), this.invalid = !1, this.validationText = "", this._touched = !1, this._dirty = !1;
		let e = this.formValue();
		this.baseline = this.lastText = typeof e == "string" ? e : "", this.userEdit = !1, this.bkSyncStates();
	}
	shouldUpdate(e) {
		return e.has("disabled") && this.toggleAttribute("disabled", !!this.disabled), super.shouldUpdate(e);
	}
	formDisabledCallback(e) {
		this.fieldsetDisabled = e, this.requestUpdate();
	}
	formStateRestoreCallback(e) {
		typeof e == "string" && this.restoreValue(e);
	}
};
// dist/internal/field.js
function Z(e) {
	return u`<span class="req"><span aria-hidden="true">*</span><span class="sr-only"> (${e})</span></span>`;
}
function Q(e) {
	let t = u`<div class="hint" part="hint" id="hint" ?hidden=${!e.hint || !!e.error}><slot name="hint">${typeof e.hint == "string" ? e.hint : m}</slot></div>`, n = e.error ? u`<div class="error" part="error" id="error">${e.error}</div>${t}` : t;
	return u`<div class="field" part="field">
    ${e.label ? u`<div class="label-row"><label class="label" part="label" id="label" for=${e.labelFor}>${e.label}${e.required ? Z(e.requiredText || "required") : e.optional ? function(e) {
		return u`<span class="opt"> (${e})</span>`;
	}(e.optionalText || "optional") : m}</label><slot name="label-end"></slot>${e.labelAction ?? m}</div>` : m}
    ${e.control}
    ${e.footEnd ? u`<div class="foot">${n}<div class="foot-end">${e.footEnd}</div></div>` : n}
  </div>`;
}
var $ = (e, t) => t ? "error" : e ? "hint" : void 0;
// dist/i18n/parts/en/internal/text-field.js
e("en", "internal/text-field", {
	clear: "Clear",
	close: "Close"
});
// dist/internal/text-field.js
var en = t`
  /* --_bk-text-field-font-size does not inherit from a field around this one: each field sets its own. */
  :host { display: block; --_bk-text-field-font-size: initial; --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-body)); }
  :host([size="sm"]) { --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-small)); }
  :host([size="lg"]) { --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-lead)); }
  input, textarea {
    flex: 1; min-width: 0; width: 100%; padding: 0; margin: 0; border: 0; outline: 0; background: none;
    color: inherit; font: inherit; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px));
  }
  bk-icon.lead, ::slotted(bk-icon) { color: var(--bk-text-muted); --bk-icon-size: var(--bk-field-icon-size, var(--_bk-control-icon)); }
  .affix {
    flex: none; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px)); color: var(--bk-field-affix-color, var(--bk-text-muted));
    white-space: nowrap; user-select: none; cursor: text;
  }
  .action {
    --_bk-interactive-hover: var(--bk-field-button-hover-bg, var(--bk-hover));
    --_bk-interactive-pressed: var(--bk-field-button-pressed-bg, var(--bk-pressed));
    --_bk-text-field-size: var(--bk-field-button-size, var(--_bk-control-box-button-size));
    flex: none; display: grid; place-items: center; width: var(--_bk-text-field-size); height: var(--_bk-text-field-size); padding: 0; margin: 0; border: 0;
    border-radius: var(--bk-field-button-radius, var(--_bk-control-box-button-radius)); background: transparent;
    color: var(--bk-field-button-fg, var(--bk-text-muted)); font: inherit;
  }
  .action bk-icon { color: inherit; --bk-icon-size: var(--bk-field-icon-size, var(--_bk-control-icon)); }
  /* Two buttons side by side are one group: the gap of the box is for the text. The
     microphone keeps the gap: a button of the app in the slot "end" stands beside it. */
  .action + .action:not(.dictate) { margin-inline-start: calc(var(--bk-space-0) - var(--bk-field-gap-inline, var(--bk-space-inline))); }
  /* The visible button keeps its size. On a coarse pointer the hit area grows up and down only: buttons sit side by side. */
  .action { position: relative; }
  .action::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
  /* Focus shows once: a focused button inside the box rings itself, the box stays calm. */
  .box:has(.action:focus) {
    border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
  }
  @media (forced-colors: active) { .action { color: ButtonText; } .action:disabled { color: GrayText; } }
`, tn = class extends s {
	static fieldLayout = !0;
	static properties = {
		...s.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		hint: {},
		error: {},
		icon: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		prefixText: { attribute: "prefix" },
		suffixText: { attribute: "suffix" },
		clearable: {
			type: Boolean,
			reflect: !0
		},
		clearLabel: { attribute: "clear-label" },
		labelPosition: {
			attribute: "label-position",
			reflect: !0,
			useDefault: !0
		}
	};
	static styles = [
		_,
		o,
		ee,
		x,
		a,
		ne,
		en
	];
	get leadIcon() {
		return this.icon;
	}
	i18n = new v(this);
	constructor() {
		super(), this.optional = !1, this.label = "", this.hint = "", this.error = "", this.size = "md", this.clearable = !1, this.labelPosition = "top";
	}
	get changeable() {
		return !this.isDisabled;
	}
	get errorText() {
		return this.error || this.validationText;
	}
	get showInvalid() {
		return this.invalid || !!this.error;
	}
	get boxClass() {
		return this.showInvalid ? "box has-error" : "box";
	}
	get showAffixes() {
		return !0;
	}
	descriptionIds(...e) {
		let t = this.showAffixes;
		return [
			t && this.prefixText ? "prefix" : void 0,
			t && this.suffixText ? "suffix" : void 0,
			$(this.fieldHint(this.hint), this.errorText),
			...e
		].filter(Boolean).join(" ") || void 0;
	}
	clear() {
		if (!this.filled || !this.changeable) return;
		let e = this.emptyValue() !== !1;
		this.focus(), e && (g(this, "input"), g(this, "change"));
	}
	keepFocus(e) {
		e.preventDefault();
	}
	onAffixPointerdown = (e) => {
		e.preventDefault(), this.focus();
	};
	onClear = () => this.clear();
	get hasLead() {
		if (this.leadIcon || this.showAffixes && this.prefixText) return !0;
		let e = i(this);
		return !!e && [...e.children].some((e) => e.slot === "start");
	}
	renderStart() {
		let e = this.leadIcon;
		return u`<slot name="start">${e ? u`<bk-icon class="lead" name=${e}></bk-icon>` : m}</slot>`;
	}
	renderEnd() {
		return u`<slot name="end"></slot>`;
	}
	renderPrefix() {
		return this.showAffixes && this.prefixText ? u`<span class="affix" part="prefix" id="prefix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.prefixText}</span>` : m;
	}
	renderSuffix() {
		return this.showAffixes && this.suffixText ? u`<span class="affix" part="suffix" id="suffix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.suffixText}</span>` : m;
	}
	get hasClear() {
		return this.clearable;
	}
	get clearTabbable() {
		return !1;
	}
	renderClear() {
		return this.hasClear && this.filled && this.changeable ? u`<button class="action interactive clear" part="clear-button" type="button" tabindex=${this.clearTabbable ? "0" : "-1"}
          aria-label=${this.clearLabel || this.i18n.t("clear")} @pointerdown=${this.keepFocus} @click=${this.onClear}><bk-icon name="close"></bk-icon></button>` : m;
	}
	renderField(e, t = {}) {
		return Q({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.errorText,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: t.labelFor ?? "control",
			control: e,
			footEnd: t.footEnd
		});
	}
};
export { ce as A, L as C, k as D, ue as E, D as M, S as N, j as O, l as P, z as S, le as T, re as _, s as a, I as b, K as c, ct as d, ot as f, nt as g, G as h, Z as i, O as j, M as k, ut as l, at as m, $ as n, dt as o, it as p, Q as r, ie as s, tn as t, st as u, H as v, de as w, R as x, B as y };
