import { O as ie } from "./look-DOEVNJBy.js";
// node_modules/@lit/reactive-element/css-tag.js
var f = globalThis, p = f.ShadowRoot && (f.ShadyCSS === void 0 || f.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ce = Symbol(), i = /* @__PURE__ */ new WeakMap(), a = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== ce) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (p && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = i.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && i.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, o = (e) => new a(typeof e == "string" ? e : e + "", void 0, ce), s = (e, ...t) => new a(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, ce), c = (e, t) => {
	if (p) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = f.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, l = p ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return o(t);
})(e) : e, 
// node_modules/@lit/reactive-element/reactive-element.js
{ is: u, defineProperty: d, getOwnPropertyDescriptor: ee, getOwnPropertyNames: te, getOwnPropertySymbols: ne, getPrototypeOf: re } = Object, e = globalThis, t = e.trustedTypes, ae = t ? t.emptyScript : "", n = e.reactiveElementPolyfillSupport, m = (e, t) => e, h = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ae : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, oe = (e, t) => !u(e, t), se = {
	attribute: !0,
	type: String,
	converter: h,
	reflect: !1,
	useDefault: !1,
	hasChanged: oe
};
Symbol.metadata ??= Symbol("metadata"), e.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var g = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = se) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && d(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = ee(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? se;
	}
	static _$Ei() {
		if (this.hasOwnProperty(m("elementProperties"))) return;
		let e = re(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(m("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(m("properties"))) {
			let e = this.properties, t = [...te(e), ...ne(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(l(e));
		} else e !== void 0 && t.push(l(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return c(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? h : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? h : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? oe)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			(e = this.shouldUpdate(t)) ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
g.elementStyles = [], g.shadowRootOptions = { mode: "open" }, g[m("elementProperties")] = /* @__PURE__ */ new Map(), g[m("finalized")] = /* @__PURE__ */ new Map(), n?.({ ReactiveElement: g }), (e.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var r = globalThis, le = (e) => e, _ = r.trustedTypes, ue = _ ? _.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, v = "$lit$", y = `lit$${Math.random().toFixed(9).slice(2)}$`, b = "?" + y, de = `<${b}>`, x = document, S = () => x.createComment(""), C = (e) => e === null || typeof e != "object" && typeof e != "function", w = Array.isArray, et = (e) => w(e) || typeof e?.[Symbol.iterator] == "function", T = "[ 	\n\f\r]", E = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, tt = /-->/g, nt = />/g, D = RegExp(`>|${T}(?:([^\\s"'>=/]+)(${T}*=${T}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), rt = /'/g, it = /"/g, at = /^(?:script|style|textarea|title)$/i, ot = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), st = ot(1), ct = ot(2), O = Symbol.for("lit-noChange"), k = Symbol.for("lit-nothing"), lt = /* @__PURE__ */ new WeakMap(), A = x.createTreeWalker(x, 129);
function ut(e, t) {
	if (!w(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ue === void 0 ? t : ue.createHTML(t);
}
var dt = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = E;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === E ? c[1] === "!--" ? o = tt : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = D) : (at.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = D) : o = nt : o === D ? c[0] === ">" ? (o = i ?? E, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? D : c[3] === "\"" ? it : rt) : o === it || o === rt ? o = D : o === tt || o === nt ? o = E : (o = D, i = void 0);
		let d = o === D && e[t + 1].startsWith("/>") ? " " : "";
		a += o === E ? n + de : l >= 0 ? (r.push(s), n.slice(0, l) + v + n.slice(l) + y + d) : n + y + (l === -2 ? t : d);
	}
	return [ut(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, j = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = dt(t, n);
		if (this.el = e.createElement(l, r), A.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = A.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(v)) {
					let t = u[o++], n = i.getAttribute(e).split(y), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? tn : r[1] === "?" ? nn : r[1] === "@" ? rn : P
					}), i.removeAttribute(e);
				} else e.startsWith(y) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (at.test(i.tagName)) {
					let e = i.textContent.split(y), t = e.length - 1;
					if (t > 0) {
						i.textContent = _ ? _.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], S()), A.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], S());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === b) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(y, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += y.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = x.createElement("template");
		return n.innerHTML = e, n;
	}
};
function M(e, t, n = e, r) {
	if (t === O) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = C(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = M(e, i._$AS(e, t.values), i, r)), t;
}
var en = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? x).importNode(t, !0);
		A.currentNode = r;
		let i = A.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new N(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new an(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = A.nextNode(), a++);
		}
		return A.currentNode = x, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, N = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = k, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = M(this, e, t), C(e) ? e === k || e == null || e === "" ? (this._$AH !== k && this._$AR(), this._$AH = k) : e !== this._$AH && e !== O && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? et(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== k && C(this._$AH) ? this._$AA.nextSibling.data = e : this.T(x.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = j.createElement(ut(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new en(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = lt.get(e.strings);
		return t === void 0 && lt.set(e.strings, t = new j(e)), t;
	}
	k(t) {
		w(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(S()), this.O(S()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = le(e).nextSibling;
			le(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, P = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = k, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = k;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = M(this, e, t, 0), (a = !C(e) || e !== this._$AH && e !== O) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = M(this, r[n + o], t, o)) === O && (s = this._$AH[o]), a ||= !C(s) || s !== this._$AH[o], s === k ? e = k : e !== k && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === k ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, tn = class extends P {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === k ? void 0 : e;
	}
}, nn = class extends P {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== k);
	}
}, rn = class extends P {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = M(this, e, t, 0) ?? k) === O) return;
		let n = this._$AH, r = e === k && n !== k || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== k && (n === k || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, an = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		M(this, e);
	}
}, on = {
	M: v,
	P: y,
	A: b,
	C: 1,
	L: dt,
	R: en,
	D: et,
	V: M,
	I: N,
	H: P,
	N: nn,
	U: rn,
	B: tn,
	F: an
};
(0, r.litHtmlPolyfillSupport)?.(j, N), (r.litHtmlVersions ??= []).push("3.3.3");
var sn = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new N(t.insertBefore(S(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, 
// node_modules/lit-element/lit-element.js
F = globalThis, I = class extends g {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = sn(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return O;
	}
};
I._$litElement$ = !0, I.finalized = !0, F.litElementHydrateSupport?.({ LitElement: I }), (0, F.litElementPolyfillSupport)?.({ LitElement: I }), (F.litElementVersions ??= []).push("4.2.2");
// dist/internal/server.js
function cn(e) {
	return new ln(e);
}
var L = /* @__PURE__ */ new WeakMap(), R, ln = class {
	callback;
	targets = /* @__PURE__ */ new Set();
	constructor(e) {
		this.callback = e;
	}
	observe(e) {
		if (this.targets.has(e)) return;
		this.targets.add(e), R ??= new ResizeObserver(un);
		let t = L.get(e);
		t ? (t.add(this), R.unobserve(e)) : L.set(e, /* @__PURE__ */ new Set([this])), R.observe(e);
	}
	unobserve(e) {
		if (!this.targets.delete(e)) return;
		let t = L.get(e);
		t?.delete(this) && !t.size && (L.delete(e), R?.unobserve(e));
	}
	disconnect() {
		for (let e of [...this.targets]) this.unobserve(e);
	}
	run(e) {
		let t = e.filter((e) => this.targets.has(e.target));
		return t.length ? this.callback(t, this) : void 0;
	}
};
function un(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) for (let e of L.get(n.target) ?? []) {
		let r = t.get(e);
		r ? r.push(n) : t.set(e, [n]);
	}
	let n = (e) => {
		try {
			return e();
		} catch (e) {
			reportError(e);
		}
	}, r = [...t].map(([e, t]) => n(() => e.run(t)));
	for (let e of r) typeof e == "function" && n(e);
}
function z(e) {
	return new MutationObserver(e);
}
function dn(e, t, n = 1) {
	let r = (t, n) => t === e || n > 0 && !!t && r(t.parentNode, n - 1);
	return z((e) => {
		let i = e.filter((e) => r(e.target, e.type === "childList" ? n - 1 : n));
		i.length && t(i);
	});
}
function B(e) {
	return e;
}
var er = /* @__PURE__ */ new WeakSet(), tr = "hydrate-internals-", 
// dist/internal/element.js
nr = class extends I {
	scheduleUpdate() {
		let e = this.renderParts?.(), t = this.hasUpdated ? void 0 : this.languageLoad?.(), n = e && t ? Promise.all([e, t]) : e ?? t;
		return n ? n.then(() => super.scheduleUpdate()) : super.scheduleUpdate();
	}
	getUpdateComplete() {
		return this.settling ? this.settled() : super.getUpdateComplete();
	}
	renderDone() {
		return super.getUpdateComplete();
	}
	async settled() {
		let e;
		do
			e = await this.renderDone(), await this.settling();
		while (this.isUpdatePending);
		return e;
	}
}, 
// dist/internal/elements.js
rr = "accordion accordion-item action-bar alert alert-offline app-state attachment audio-level audio-player audio-recorder audio-waveform avatar avatar-group badge bar brand breadcrumbs button button-copy button-group button-share button-shutter button-top button-value calendar calendar-event calendar-month calendar-week card carousel carousel-controls carousel-item chart-area chart-bar chart-bar-list chart-bridge chart-bullet chart-calendar chart-deviation chart-donut chart-funnel chart-heatmap chart-histogram chart-legend chart-levels chart-line chart-mark chart-scatter chart-sparkline chart-stacked-bar chart-tracker chart-waterfall checkbox checkbox-group chip chip-group cluster code code-diff code-stack color-panel columns combobox command-menu command-palette composer delta diagram dialog disclosure divider drawer drop-target empty-state error-summary facts facts-item feature fieldset filter-bar float folder-browser footnote footnotes footnotes-item form-guard form-row form-steps grid icon icon-tile image-areas image-compare image-crop image-crops image-editor image-focus image-strip image-tile image-tile-add image-viewer input-code input-color input-date input-date-range input-dial input-duration input-file input-group input-inline input-month input-number input-rating input-rich input-search input-shortcut input-slider input-slider-range input-tags input-text input-time input-time-zone input-week instruction item item-group json json-browser kbd kbd-shortcuts keypad keypad-key lightbox lines link listbox listbox-columns listbox-item listbox-search listbox-transfer load-more logo logo-wall menu menu-bar menu-context menu-divider menu-item menu-label menu-list message message-approval message-branches message-citation message-feedback message-list message-rail message-reasoning message-source message-tool message-tool-group meter model-viewer nav nav-divider nav-group nav-item nav-period nav-toc number overflow page-cta page-footer page-footer-column page-header page-hero page-pager page-section pagination pane panel passcode picture popover popover-help presence-cursor preview progress prose qr-code radio radio-group rating scale scroll segmented segmented-item select select-cascade select-tree sequence sequence-clip sequence-gap sequence-track shell-app shell-centered shell-sites skeleton sortable spinner split split-grid stack stage stat stat-group status-dot steps steps-item surface swatch swatch-group swatch-palette switch table tabs tabs-item tabs-panel tasks tasks-item tasks-tray testimonial text time time-countdown time-relative timeline timeline-item toast toast-group toolbar tooltip transform transport tree tree-item video visually-hidden zoom";
// dist/internal/define.js
function ir(e, t) {
	ie(), W || typeof document > "u" || (clearTimeout(U), U = setTimeout(sr, V)), customElements.get(e) || (function(e) {
		let t = e.prototype;
		if (er.has(t)) return;
		er.add(t);
		let n = t.createRenderRoot;
		t.createRenderRoot = function() {
			let e = this.shadowRoot;
			if (!e) return n.call(this);
			for (let e of this.getAttributeNames()) e.startsWith(tr) && (this.removeAttribute(e.slice(18)), this.removeAttribute(e));
			return e.replaceChildren(), c(e, this.constructor.elementStyles), e;
		};
	}(t), customElements.define(e, t));
}
var V = 2e3, H = /* @__PURE__ */ new Set(), ar = /* @__PURE__ */ new Set(), or, U, W = !1;
function sr() {
	if (document.readyState !== "complete") {
		U = setTimeout(sr, V);
		return;
	}
	W = !0;
	let e = () => {
		W = !1, cr();
	};
	typeof requestIdleCallback == "function" ? requestIdleCallback(e, { timeout: V }) : setTimeout(e, 0);
}
function cr(e = document) {
	or ??= new Set(rr.split(" ").map((e) => `bk-${e}`));
	for (let t of e.querySelectorAll("*")) {
		let n = t.localName;
		if (n.startsWith("bk-") && or.has(n)) {
			if (customElements.get(n)) t.shadowRoot && cr(t.shadowRoot);
			else {
				if (H.has(n) || e !== document && ar.has(n)) continue;
				H.add(n), console.warn(`@bk2k/ui: <${n}> is in the page, but no code defines it. Add: import "@bk2k/ui/${n}.js";`, t);
			}
		}
	}
}
var lr = (e) => e.nodeType === Node.ELEMENT_NODE ? !e.hasAttribute("hidden") : !!e.textContent?.trim(), ur = class {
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
		for (let t of B(this.host)?.childNodes ?? []) t.nodeType === Node.TEXT_NODE ? e.push(t.data) : t instanceof HTMLSlotElement && t.getRootNode() instanceof ShadowRoot ? e.push(t, t.slot, ...t.assignedNodes({ flatten: !0 })) : t.nodeType === Node.ELEMENT_NODE && e.push(t, t.slot);
		return e;
	}
}, dr = class {
	host;
	filled = /* @__PURE__ */ new Map();
	blanks = /* @__PURE__ */ new Map();
	early = /* @__PURE__ */ new Map();
	seen = /* @__PURE__ */ new Set();
	hiddenObserver = z(() => this.refreshAll());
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
		let n = this.host.isConnected ? B(this.host) : null;
		if (!n) return "";
		let r = !1, i = !1;
		for (let t of n.childNodes) {
			let n = t.nodeType === Node.ELEMENT_NODE ? t : void 0;
			if (!(n ? n.slot !== e : e || t.nodeType !== Node.TEXT_NODE) && (r = !0, n instanceof HTMLSlotElement && n.getRootNode() instanceof ShadowRoot ? n.assignedNodes({ flatten: !0 }).some(lr) : n ? !n.hasAttribute("hidden") : t.textContent?.trim())) {
				i = !0;
				break;
			}
		}
		let a = i ? "filled" : r ? "blank" : "";
		return this.early.set(e, a), a;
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
		let t = e.assignedNodes().length > 0 && e.assignedNodes({ flatten: !0 }).some(lr), n = !t && e.assignedNodes().length > 0;
		return !!this.filled.get(e.name) === t && !!this.blanks.get(e.name) === n && this.filled.has(e.name) ? !1 : (this.filled.set(e.name, t), this.blanks.set(e.name, n), !0);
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
function ei(e, t) {
	return st`<slot>${t}</slot>${e.blank() ? t : k}`;
}
// dist/internal/styles.js
var ti = s`
  color: var(--bk-text-heading, inherit);
  font-family: var(--bk-font-heading, inherit); font-style: var(--bk-style-heading, normal);
  text-transform: var(--bk-transform-heading, none); font-feature-settings: var(--bk-features-heading, normal);
  /* A long word (a German compound) breaks with a hyphen in the language of the page. Short words never break. */
  hyphens: var(--bk-hyphens-heading, auto); hyphenate-limit-chars: 12 5 5;
`, ni = s`
  color: var(--bk-text-heading, inherit);
  font-family: var(--bk-font-display, var(--bk-font-heading, inherit)); font-style: var(--bk-style-display, var(--bk-style-heading, normal));
  text-transform: var(--bk-transform-display, var(--bk-transform-heading, none));
  font-feature-settings: var(--bk-features-display, var(--bk-features-heading, normal));
  hyphens: var(--bk-hyphens-display, var(--bk-hyphens-heading, auto)); hyphenate-limit-chars: 12 5 5;
`, ri = s`
  :host { box-sizing: border-box; font-family: var(--bk-font); }
  /* Like the browser: hidden="until-found" keeps the box (content-visibility: hidden), so find-in-page reaches it
     and a closing panel can animate. */
  :host([hidden]:not([hidden="until-found"])), [hidden]:not([hidden="until-found"]) { display: none !important; }
  /* Every box of the shadow tree is border-box, also when the CSS of an app makes the host content-box: a part with a
     size of 100% and a border then stays inside the host. */
  *, *::before, *::after { box-sizing: border-box; }
  :host, * { scrollbar-width: var(--bk-scrollbar-width, thin); }
  /* A popover opens in the top layer but inherits from where its trigger stands (a cell with
     text-align: end, an uppercase label, a bold heading). Its text starts fresh; the component's
     own rules still win (zero specificity). */
  :where([popover]), :host(:where([popover])) {
    text-align: start; text-indent: 0; text-transform: none; letter-spacing: normal; word-spacing: normal;
    white-space: normal; font-style: normal; font-weight: var(--bk-weight-regular);
  }
  /* The header of bk-shell-app can be the title bar of an app window. The window takes each click in a drag region, also
     on an element that is above it: an overlay takes its area out of the region. */
  :where([popover], dialog), :host(:where([popover])) { -webkit-app-region: no-drag; app-region: no-drag; }
`, ii = s`
  :host {
    text-align: start;
    --_bk-page-section-items: initial;
    --_bk-page-section-justify: initial;
  }
`, ai = s`
  ::slotted(*) { min-inline-size: 0; }
  ::slotted(:is(h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol)) { margin-block: 0; }
`, oi = o("\n  .bk-grip {\n    position: absolute; top: 50%; left: 50%; translate: -50% -50%; z-index: 1; pointer-events: none;\n    inline-size: var(--bk-space-1-5); block-size: var(--bk-space-6); border-radius: var(--bk-radius-full);\n    background: var(--_bk-grip-color, var(--bk-accent-solid)); opacity: 0;\n  }\n  [aria-orientation=\"horizontal\"] > .bk-grip { inline-size: var(--bk-space-6); block-size: var(--bk-space-1-5); }\n  :focus-visible > .bk-grip { opacity: 1; outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }\n  @media (forced-colors: active) { .bk-grip { background: Highlight; } }\n"), si = s`${oi}`, ci = s`
  .focusable:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
`, li = s`
  .footer ::slotted(:is(div, section, article, aside, nav, form, h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol,
    bk-stack, bk-lines, bk-grid, bk-bar, bk-composer, bk-progress:not([variant="ring"]), bk-meter:not([variant="ring"]))) { flex: 1 1 100%; min-width: 0; }
  .footer ::slotted(:is(h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol)) { margin-block: 0; }
`, ui = s`
  :host {
    --_bk-heading-rule-pad: calc(var(--bk-heading-rule, 0px) + min(var(--bk-heading-rule, 0px) * 1000, var(--bk-heading-rule-gap, var(--bk-space-3))));
  }
  .heading {
    --_bk-heading-rule-w: var(--bk-heading-rule, 0px);
    --_bk-heading-rule-l: var(--bk-heading-rule-length, calc(2 * var(--bk-space-16)));
    --_bk-heading-rule-c: var(--bk-heading-rule-start, var(--bk-accent-solid));
    --_bk-heading-rule-e: var(--bk-heading-rule-end, var(--_bk-heading-rule-c));
    --_bk-heading-rule-m: var(--bk-heading-rule-mid, color-mix(in oklab, var(--_bk-heading-rule-c), var(--_bk-heading-rule-e)));
    --_bk-heading-rule-dash: var(--bk-heading-rule-dash, 100%);
    position: relative;
    padding-block-end: var(--_bk-heading-rule-pad);
    /* Below the rule the same room as above it: the text under the heading follows at the gap of the lines, so the
       heading adds the rest. A transparent border, because the rule stands on the edge of the padding and stays. */
    border-block-end: min(var(--bk-heading-rule, 0px) * 1000, max(0px, var(--bk-heading-rule-gap, var(--bk-space-3)) - var(--bk-space-lines))) solid transparent;
  }
  /* The track: a hairline across the heading, on the bottom edge of the rule. It is a pseudo-element, not a
     background of the heading: a heading with a background reads as a surface whose text touches its edge. */
  .heading::before {
    content: ""; position: absolute; inset-inline: 0; inset-block-end: 0;
    block-size: min(var(--_bk-heading-rule-w), var(--bk-border-width));
    background: var(--bk-heading-rule-track, transparent);
  }
  .heading::after {
    content: ""; position: absolute; inset-block-end: 0;
    inset-inline-start: 0;
    inline-size: var(--_bk-heading-rule-l); block-size: var(--_bk-heading-rule-w);
    background: linear-gradient(to right in oklab, var(--_bk-heading-rule-c), var(--_bk-heading-rule-m), var(--_bk-heading-rule-e));
    mask: repeating-linear-gradient(to right, #000 0 var(--_bk-heading-rule-dash), transparent 0 calc(2 * var(--_bk-heading-rule-dash)));
  }
  :host(:dir(rtl)) .heading::after {
    background: linear-gradient(to left in oklab, var(--_bk-heading-rule-c), var(--_bk-heading-rule-m), var(--_bk-heading-rule-e));
    mask: repeating-linear-gradient(to left, #000 0 var(--_bk-heading-rule-dash), transparent 0 calc(2 * var(--_bk-heading-rule-dash)));
  }
  /* Centred: the rule fades from the centre to both ends, and the dashes start at the centre.
     A component that selects its alignment itself (bk-page-hero) marks a centred heading with the class centred. */
  :host([align="center"]) .heading::after, .centred .heading::after {
    inset-inline-start: round(calc((100% - var(--_bk-heading-rule-l)) / 2), 1px);
    background: linear-gradient(to right, var(--_bk-heading-rule-e), var(--_bk-heading-rule-c), var(--_bk-heading-rule-e));
    mask: repeating-linear-gradient(to right, #000 0 var(--_bk-heading-rule-dash), transparent 0 calc(2 * var(--_bk-heading-rule-dash)));
    mask-position: calc(var(--_bk-heading-rule-l) / 2 - var(--_bk-heading-rule-dash) / 2) 0;
  }
  @media (forced-colors: active) { .heading::after { forced-color-adjust: none; background: CanvasText; } }
`, di = s`
  position: absolute; inset-block-start: 0; inset-inline-start: 0;
  width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
`, ea = s`
  position: static; inset: auto; width: auto; height: auto; margin: 0;
  overflow: visible; clip-path: none; white-space: inherit;
`, ta = (e) => s`
  @keyframes bk-contain-scroll { from, to { overscroll-behavior: contain; } }
  @supports (animation-timeline: scroll()) {
    ${o(e)} { animation: bk-contain-scroll linear both; animation-timeline: scroll(self); }
  }
  @supports not (animation-timeline: scroll()) {
    ${o(e)} { overscroll-behavior: contain; }
  }
`, na = s`
  .sr-only { ${di} }
`, ra = s`
  ${na}
  .field { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-field-gap, var(--bk-space-1)); min-width: 0; } /* long values ellipsize instead of widening the field */
  /* A field grid shares the label, box and message tracks through the host's subgrid. Outside one,
     the host has no row template and the field keeps its intrinsic rows. */
  .field-root { display: var(--_bk-field-root-display, block); grid-template-rows: subgrid; grid-row: 1 / -1; row-gap: 0; min-width: 0; }
  .field { grid-template-rows: var(--_bk-field-grid-template, none); grid-row: var(--_bk-field-grid-span, auto); row-gap: var(--_bk-field-grid-gap, var(--bk-field-gap, var(--bk-space-1))); }
  .field > .label-row { grid-row: 1; align-self: var(--_bk-field-label-align, normal); padding-block-end: var(--_bk-field-label-pad, 0px); }
  .field > :not(.label-row, .hint, .error, .foot) { grid-row: var(--_bk-field-box-row, auto); align-self: var(--_bk-field-box-align, normal); }
  .field > :is(.hint, .error, .foot) { grid-row: var(--_bk-field-message-row, auto); padding-block-start: var(--_bk-field-message-pad, 0px); }
  /* An inner control (for example a picker inside a field) starts its own layout. */
  .field > * > * {
    --_bk-field-root-display: initial; --_bk-field-grid-template: initial; --_bk-field-grid-span: initial; --_bk-field-grid-gap: initial;
    --_bk-field-label-align: initial; --_bk-field-box-align: initial; --_bk-field-label-pad: initial; --_bk-field-message-pad: initial;
    --_bk-field-box-row: initial; --_bk-field-message-row: initial;
  }
  /* Label, hint and error set their own line, in whole pixels: an inherited 1.5 × 13px puts the control on half a pixel. */
  .label {
    font-size: var(--bk-field-label-size, var(--bk-label-size, var(--bk-type-small))); line-height: var(--bk-line-height-body);
    font-weight: var(--bk-field-label-weight, var(--bk-label-weight, var(--bk-weight-medium)));
    font-family: var(--bk-font-label, inherit);
    text-transform: var(--bk-label-transform, none); letter-spacing: var(--bk-label-tracking, normal);
    color: var(--bk-field-label-color, var(--bk-label-color, var(--bk-text)));
  }
  /* The label and the label-end slot (a bk-popover-help) share one row. The slotted control reaches over the line above
     and below instead of making the row taller, so a field with help lines up with one without. */
  .label-row { display: flex; align-items: center; gap: var(--bk-space-1); min-width: 0; }
  .label-row ::slotted(*) { margin-block: min(0px, calc((1lh - var(--bk-control-sm)) / 2)); }
  .req { color: var(--bk-field-required-color, var(--bk-danger-text)); margin-inline-start: var(--bk-space-0); }
  .opt { color: var(--bk-field-optional-color, var(--bk-text-muted)); font-weight: var(--bk-weight-regular); text-transform: none; letter-spacing: normal; }
  .hint { font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-field-hint-color, var(--bk-text-muted)); }
  .error { font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-field-error-color, var(--bk-danger-text)); }
  .foot { display: flex; align-items: baseline; justify-content: flex-end; gap: var(--bk-space-inline); }
  .foot > :not(.foot-end) { flex: 1; min-width: 0; }
  :host([label-position="start"]) .field {
    /* The control keeps at least half of a narrow field (a cell of a grid), and the label wraps first. */
    grid-template-columns: minmax(0, var(--bk-field-label-width, var(--bk-measure-min))) minmax(min(50%, var(--bk-measure-min)), 1fr);
    column-gap: var(--bk-field-label-gap, var(--bk-space-3));
  }
  :host([label-position="start"]) .field > * { align-self: start; }
  :host([label-position="start"]) .field > .label-row { grid-column: 1; grid-row: 1; align-items: start; }
  :host([label-position="start"]) .field > :not(.label-row) { grid-column: 2; }
  :host([label-position="start"]) .label {
    padding-block-start: max(0px, round(down, calc((var(--_bk-control-box-h, var(--bk-control-md)) - var(--bk-line-height-body)) / 2), 1px));
  }
  .foot-end { flex: none; font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-field-hint-color, var(--bk-text-muted)); }
`, ia = s`
  :host { inline-size: var(--bk-field-width,); max-inline-size: min(var(--bk-field-width,), 100%); }
  :host > * { --bk-field-width: initial; }
`, aa = s`
  :host {
    --_bk-control-box-h: var(--bk-field-height-md, var(--bk-control-md));
    --_bk-control-box-inset: var(--bk-field-button-inset, var(--bk-space-1));
  }
  :host([size="sm"]) {
    --_bk-control-box-h: var(--bk-field-height-sm, var(--bk-control-sm));
    --_bk-control-box-inset: var(--bk-field-button-inset, var(--bk-space-0));
  }
  :host([size="lg"]) {
    --_bk-control-box-h: var(--bk-field-height-lg, var(--bk-control-lg));
    --_bk-control-box-inset: var(--bk-field-button-inset, var(--bk-space-1-5));
  }
  .box {
    --_bk-control-box-bw: var(--bk-field-border-width, var(--bk-border-width));
    --_bk-control-box-button-size: calc(var(--_bk-control-box-h) - 2 * var(--_bk-control-box-bw) - 2 * var(--_bk-control-box-inset));
    --_bk-control-box-button-radius: max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-control-box-bw) - var(--_bk-control-box-inset)));
  }
  .box {
    display: flex; align-items: center; gap: var(--bk-field-gap-inline, var(--bk-space-inline));
    min-height: var(--bk-field-height-md, var(--bk-control-md));
    padding-inline: var(--bk-field-padding-md, var(--bk-space-3));
    background: var(--bk-field-bg, var(--bk-field-surface)); color: var(--bk-field-fg, var(--bk-text));
    border: var(--bk-field-border-width, var(--bk-border-width)) solid var(--bk-field-border, var(--bk-line-strong));
    border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
    box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
    font-size: max(1em, var(--bk-field-font-min, 0px)); /* on touch: at least 16px, or iOS zooms in on focus */
    transition: border-color var(--bk-duration-fast), box-shadow var(--bk-duration-fast);
  }
  @media (hover: hover) { :host(:not([disabled])) .box:hover:not(:focus-within) { border-color: var(--bk-field-border-hover, var(--bk-line-hover)); } }
  /* A field shows focus on any focus, since you type into it: a strong border and a soft halo around it. */
  .box:focus-within, .box:focus-visible {
    outline: none;
    border-color: var(--bk-field-border-focus, var(--bk-focus-color, var(--bk-accent-ring)));
    box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus)), var(--bk-field-shadow, var(--bk-shadow-control));
  }
  @media (forced-colors: active) { .box:focus-within, .box:focus-visible { outline: 2px solid Highlight; outline-offset: 1px; } }
  :host([size="sm"]) .box {
    min-height: var(--bk-field-height-sm, var(--bk-control-sm));
    padding-inline: var(--bk-field-padding-sm, var(--bk-space-2)); font-size: max(var(--bk-type-small), var(--bk-field-font-min, 0px));
  }
  :host([size="lg"]) .box {
    min-height: var(--bk-field-height-lg, var(--bk-control-lg));
    padding-inline: var(--bk-field-padding-lg, var(--bk-space-4)); font-size: max(var(--bk-type-lead), var(--bk-field-font-min, 0px));
  }
  .box.has-error { border-color: var(--bk-danger-solid); }
  :host([disabled]) .box { opacity: var(--bk-disabled-opacity); cursor: not-allowed; background: var(--bk-field-disabled-bg, var(--bk-layer-sunken-bg)); }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; color: var(--bk-text-muted); }
  ::placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); opacity: 1; }
`, oa = s`
  .count {
    display: inline-grid; place-items: center; min-width: var(--bk-count-size); height: var(--bk-count-size); padding: 0 var(--bk-count-padding); flex: none;
    border-radius: var(--bk-radius-full); font-size: var(--bk-text-2xs); font-weight: var(--bk-weight-semibold);
    font-variant-numeric: tabular-nums; line-height: 1;
    background: var(--bk-count-bg); color: var(--bk-count-fg);
  }
  .count.selected, [aria-selected="true"] .count, [aria-current="page"] .count {
    background: var(--bk-count-selected-bg); color: var(--bk-count-selected-fg);
  }
`, sa = s`
  :host { --_bk-control-icon: var(--bk-control-icon-md); }
  :host([size="sm"]) { --_bk-control-icon: var(--bk-control-icon-sm); }
  :host([size="lg"]) { --_bk-control-icon: var(--bk-control-icon-lg); }
`, ca = s`
  .interactive { cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast), border-color var(--bk-duration-fast); }
  @media (hover: hover) { .interactive:hover:not([aria-disabled="true"]):not(:disabled) { background-color: var(--_bk-interactive-hover, var(--bk-hover)); } }
  .interactive:active:not([aria-disabled="true"]):not(:disabled) { background-color: var(--_bk-interactive-pressed, var(--bk-pressed)); }
  .interactive.filled { background: var(--_bk-interactive-bg); }
  @media (hover: hover) {
    .interactive.filled:hover:not([aria-disabled="true"]):not(:disabled) {
      background-color: var(--_bk-interactive-bg);
      background-image: linear-gradient(var(--_bk-interactive-hover, var(--bk-hover)), var(--_bk-interactive-hover, var(--bk-hover)));
    }
  }
  .interactive.filled:active:not([aria-disabled="true"]):not(:disabled) {
    background-color: var(--_bk-interactive-bg);
    background-image: linear-gradient(var(--_bk-interactive-pressed, var(--bk-pressed)), var(--_bk-interactive-pressed, var(--bk-pressed)));
  }
  .interactive:focus { outline: none; }
  .interactive:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--_bk-interactive-focus-offset, var(--bk-focus-offset)); }
  .interactive:disabled, .interactive[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
`, la = s`
  [popover] {
    --_bk-popup-shift: 0 calc(-1 * var(--bk-space-1));
    opacity: 0; translate: var(--_bk-popup-shift);
    transition: opacity var(--bk-duration-fast) var(--bk-ease), translate var(--bk-duration-fast) var(--bk-ease),
      overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
  }
  [popover][data-side="top"] { --_bk-popup-shift: 0 var(--bk-space-1); }
  [popover][data-side="left"] { --_bk-popup-shift: var(--bk-space-1) 0; }
  [popover][data-side="right"] { --_bk-popup-shift: calc(-1 * var(--bk-space-1)) 0; }
  [popover]:popover-open { opacity: 1; translate: 0 0; }
  @starting-style { [popover]:popover-open { opacity: 0; translate: var(--_bk-popup-shift); } }
  @media (prefers-reduced-motion: reduce) { [popover], [popover]:popover-open { translate: none; } }
`, ua = s`
  [popover] {
    box-sizing: border-box; margin: 0; padding: var(--_bk-popup-padding, var(--bk-space-1));
    max-width: min(var(--_bk-popup-max-width, 100vw), calc(100vw - 2 * var(--bk-space-2)));
    max-height: min(var(--_bk-popup-max-height, 100dvh), calc(100dvh - 2 * var(--bk-space-2)));
    overflow: auto; overscroll-behavior: contain;
    background: var(--_bk-popup-bg, var(--bk-layer-overlay-bg)); color: var(--_bk-popup-fg, var(--bk-text));
    border: var(--bk-border-width) solid var(--_bk-popup-border, var(--bk-layer-overlay-border));
    border-radius: var(--_bk-popup-radius, var(--bk-radius-md));
    /* A popup of rows (menu, list of options, nav flyout) uses this radius: concentric with the rows, so the corners
       of a highlighted row and of the frame keep one distance. */
    --_bk-popup-row-radius: calc(var(--bk-row-radius) + var(--_bk-popup-padding, var(--bk-space-1)) + var(--bk-border-width));
    box-shadow: var(--_bk-popup-shadow, var(--bk-layer-overlay-shadow)); font-family: var(--bk-font);
    /* The rows of a popup do not take the start column of a card around it. */
    --_bk-card-start-size: initial; --_bk-card-start-gap: initial;
  }
  @media (forced-colors: active) { [popover] { border-color: CanvasText; } }
`, da = s`
  .group-label {
    padding: var(--_bk-group-label-padding, var(--bk-space-2) var(--bk-row-pad-inline) var(--bk-space-1));
    font-size: var(--_bk-group-label-size, var(--bk-group-label-size, var(--bk-text-xs)));
    font-weight: var(--_bk-group-label-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium))));
    font-family: var(--bk-font-label, inherit);
    text-transform: var(--bk-group-label-transform, var(--bk-label-transform, none));
    letter-spacing: var(--bk-group-label-tracking, var(--bk-label-tracking, normal));
    color: var(--_bk-group-label-color, var(--bk-group-label-color, var(--bk-text-muted)));
    line-height: var(--bk-line-height-tight); user-select: none;
  }
`;
function eo(e) {
	let t = (t, n) => `@container (max-width: ${t}px) { ${e(`:host(:is(${n.map((e) => `[collapse="${e}"]`).join(", ")}))`)} }`;
	return o([
		t(480, ["sm"]),
		t(640, ["", "md"]),
		t(960, ["lg"])
	].join("\n"));
}
var to = "position: absolute; inset-block-start: 0; inset-inline-start: 0; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap;", no = [
	1,
	2,
	3,
	4,
	5,
	6,
	7,
	8
], ro = o(no.map((e) => `:host([hue="${e}"]) {
  --_bk-hue-solid: var(--bk-hue-${e}-solid); --_bk-hue-on: var(--bk-on-hue-${e});
  --_bk-hue-soft: var(--bk-hue-${e}-soft); --_bk-hue-text: var(--bk-hue-${e}-text);
}`).join("\n")), io = o(`:host(:is(${no.map((e) => `[hue="${e}"]`).join(", ")}))`), 
// dist/icons/brands.js
G = (e) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${e}</svg>`, ao = {
	windows: G("<path d=\"M3 3h8.4v8.4H3zM12.6 3H21v8.4h-8.4zM3 12.6h8.4V21H3zM12.6 12.6H21V21h-8.4z\"/>"),
	linux: G("<path fill-rule=\"evenodd\" d=\"M12 3.5c3.9 0 6.6 4 6.6 9s-2.7 8.6-6.6 8.6-6.6-3.6-6.6-8.6 2.7-9 6.6-9Zm0 6.2c-2.2 0-3.9 2.4-3.9 5.4s1.7 4.9 3.9 4.9 3.9-1.9 3.9-4.9-1.7-5.4-3.9-5.4ZM10.2 6.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3.6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z\"/><path d=\"M10.4 9.2h3.2L12 11.2z\"/><path d=\"M5.6 20.4c0-.8 1.2-1.4 2.7-1.4s2.7.6 2.7 1.4-1.2 1.4-2.7 1.4-2.7-.6-2.7-1.4Zm7.4 0c0-.8 1.2-1.4 2.7-1.4s2.7.6 2.7 1.4-1.2 1.4-2.7 1.4-2.7-.6-2.7-1.4Z\"/>"),
	macos: G("<path transform=\"translate(3 3) scale(.75)\" d=\"M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701\"/>"),
	bluesky: G("<path d=\"M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026\"/>"),
	github: G("<path d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/>"),
	linkedin: G("<path d=\"M19.5 2h-15A2.5 2.5 0 0 0 2 4.5v15A2.5 2.5 0 0 0 4.5 22h15a2.5 2.5 0 0 0 2.5-2.5v-15A2.5 2.5 0 0 0 19.5 2ZM8.3 18.6H5.6V9.7h2.7v8.9ZM7 8.5a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2Zm11.6 10.1h-2.7v-4.3c0-1-.1-2.4-1.5-2.4s-1.7 1.1-1.7 2.3v4.4H10V9.7h2.6v1.2c.4-.7 1.3-1.4 2.6-1.4 2.8 0 3.4 1.8 3.4 4.2v4.9Z\"/>"),
	mastodon: G("<path d=\"M23.268 5.313c-.35-2.578-2.617-4.61-5.304-5.004C17.51.242 15.792 0 11.813 0h-.03c-3.98 0-4.835.242-5.288.309C3.882.692 1.496 2.518.917 5.127.64 6.412.61 7.837.661 9.143c.074 1.874.088 3.745.26 5.611.118 1.24.325 2.47.62 3.68.55 2.237 2.777 4.098 4.96 4.857 2.336.792 4.849.923 7.256.38.265-.061.527-.132.786-.213.585-.184 1.27-.39 1.774-.753a.057.057 0 0 0 .023-.043v-1.809a.052.052 0 0 0-.02-.041.053.053 0 0 0-.046-.01 20.282 20.282 0 0 1-4.709.545c-2.73 0-3.463-1.284-3.674-1.818a5.593 5.593 0 0 1-.319-1.433.053.053 0 0 1 .066-.054c1.517.363 3.072.546 4.632.546.376 0 .75 0 1.125-.01 1.57-.044 3.224-.124 4.768-.422.038-.008.077-.015.11-.024 2.435-.464 4.753-1.92 4.989-5.604.008-.145.03-1.52.03-1.67.002-.512.167-3.63-.024-5.545zm-3.748 9.195h-2.561V8.29c0-1.309-.55-1.976-1.67-1.976-1.23 0-1.846.79-1.846 2.35v3.403h-2.546V8.663c0-1.56-.617-2.35-1.848-2.35-1.112 0-1.668.668-1.67 1.977v6.218H4.822V8.102c0-1.31.337-2.35 1.011-3.12.696-.77 1.608-1.164 2.74-1.164 1.311 0 2.302.5 2.962 1.498l.638 1.06.638-1.06c.66-.999 1.65-1.498 2.96-1.498 1.13 0 2.043.395 2.74 1.164.675.77 1.012 1.81 1.012 3.12z\"/>"),
	rss: G("<path d=\"M19.199 24C19.199 13.467 10.533 4.8 0 4.8V0c13.165 0 24 10.835 24 24h-4.801zM3.291 17.415c1.814 0 3.293 1.479 3.293 3.295 0 1.813-1.485 3.29-3.301 3.29C1.47 24 0 22.526 0 20.71s1.475-3.294 3.291-3.295zM15.909 24h-4.665c0-6.169-5.075-11.245-11.244-11.245V8.09c8.727 0 15.909 7.184 15.909 15.91z\"/>"),
	youtube: G("<path d=\"M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z\"/>")
}, 
// dist/icons/registry.js
K = new Map(Object.entries(ao)), q = /* @__PURE__ */ new Set();
function oo(e) {
	for (let [t, n] of Object.entries(e)) K.set(t, n);
	for (let e of q) e();
}
function so(e) {
	return K.get(e);
}
function co() {
	return [...K.keys()].sort();
}
function lo(e) {
	return q.add(e), () => q.delete(e);
}
// dist/i18n/load.js
var uo = { de: () => import("../i18n-de.js") }, 
// dist/i18n.js
es = {
	showMore: "Show more",
	showLess: "Show less",
	timerLeft: "{time} left",
	timerEnded: "Time has ended",
	offline: "You are offline. The app saves your changes when the connection is back.",
	backOnline: "Back online",
	qrCode: "QR code",
	play: "Play",
	playMedia: "Play: {label}",
	cropFrame: "Crop area",
	cropHelp: "The arrow keys move the picture. Plus and minus zoom. Zero resets the crop. Shift makes the steps larger. A click in the picture moves the centre of the crop there.",
	cropHelpFree: "The arrow keys move the crop. Shift and the arrow keys change its width or height. Plus and minus zoom the picture behind the crop. Zero selects the whole picture.",
	cropStatusFree: "Crop of {width} by {height} pixels, {x} pixels from the left and {y} pixels from the top.",
	cropStatus: "Zoom {zoom} percent. The centre of the crop is {x} percent from the left and {y} percent from the top.",
	close: "Close",
	dismiss: "Dismiss",
	options: "Options",
	loading: "Loading…",
	more: "More",
	selectAll: "Select all",
	loadingMore: "Loading more…",
	remove: "Remove",
	removeItem: "Remove {item}",
	removed: "Removed",
	restore: "Restore",
	restoreItem: "Restore {item}",
	viewItem: "View {item}",
	selectItem: "Select {item}",
	attachmentUploading: "Uploading…",
	attachmentFailed: "Cannot attach the file.",
	notifications: "Notifications",
	toastsMore: {
		one: "{count} more notification",
		other: "{count} more notifications"
	},
	avatar: "Avatar",
	logo: "Logo",
	moreCount: {
		one: "Show {count} more person",
		other: "Show {count} more people"
	},
	morePeople: "More people",
	presence_online: "online",
	presence_away: "away",
	presence_busy: "busy",
	presence_offline: "offline",
	avatarActive: "active",
	progress: "Progress",
	progressAmount: "{value} of {max}",
	progressEta: "About {time} left",
	breadcrumb: "Breadcrumb",
	sites: "Sites",
	footerLegal: "Legal",
	required: "required",
	optional: "optional",
	selectRequired: "Select an item in the list.",
	selectOption: "Select one of these options.",
	invalidValue: "Enter a valid value.",
	checkRequired: "Select this option to continue.",
	emailInvalid: "Enter an email address, for example name@example.com.",
	urlInvalid: "Enter a web address, for example https://example.com.",
	patternInvalid: "Enter the value in the requested format.",
	textTooShort: {
		by: "min",
		one: "Enter at least {min} character.",
		other: "Enter at least {min} characters."
	},
	textTooLong: {
		by: "max",
		one: "Enter at most {max} character.",
		other: "Enter at most {max} characters."
	},
	valueUnderflow: "Enter {min} or more.",
	valueOverflow: "Enter {max} or less.",
	stepInvalid: "Enter a valid value, for example {low} or {high}.",
	checkAtLeastOne: "Check at least one option.",
	checkAtLeast: {
		by: "min",
		one: "Check at least {min} option.",
		other: "Check at least {min} options."
	},
	checkAtMost: {
		by: "max",
		one: "Check at most {max} option.",
		other: "Check at most {max} options."
	},
	errorSummaryHeading: "There is a problem",
	errorSummaryEntry: "{label}: {message}",
	dialog: "Dialog",
	confirm: "Confirm",
	cancel: "Cancel",
	imageStrip: "Pictures",
	imageStripPinned: "Compared",
	imageViewer: "Image viewer",
	imageEditor: "Image editor",
	editorCrop: "Crop",
	editorAdjust: "Adjust",
	editorFilters: "Filters",
	editorZoomIn: "Zoom in",
	editorZoomOut: "Zoom out",
	editorSize: "{width} × {height}",
	editorLight: "Light",
	editorColour: "Colour",
	editorEffects: "Effects",
	editorHighlights: "Highlights",
	editorShadows: "Shadows",
	editorWarmth: "Warmth",
	editorVignette: "Vignette",
	editorBefore: "Before",
	editorAfter: "After",
	editorFilterOriginal: "Original",
	editorFilterVivid: "Vivid",
	editorFilterWarm: "Warm",
	editorFilterCool: "Cool",
	editorFilterFade: "Fade",
	editorFilterVintage: "Vintage",
	editorFilterMono: "Mono",
	editorFilterNoir: "Noir",
	editorTool: "Tool",
	editorCompare: "Compare",
	editorCompareEdited: "Edited",
	editorCompareSlider: "Divider",
	editorCompareSide: "Side by side",
	editorFormat: "Format",
	editorFormatFree: "Free",
	editorFormatSquare: "Square",
	editorRotateLeft: "Rotate left",
	editorRotateRight: "Rotate right",
	editorFlipX: "Flip horizontally",
	editorFlipY: "Flip vertically",
	editorStraighten: "Straighten",
	editorBrightness: "Brightness",
	editorContrast: "Contrast",
	editorSaturation: "Saturation",
	editorUndo: "Undo",
	editorRedo: "Redo",
	editorReset: "Reset",
	editorResetCrop: "Reset the crop",
	editorResetFilters: "Remove the filter",
	editorResetAdjust: "Reset the adjustments",
	editorResetFocus: "Reset the focus",
	editorFocus: "Focus",
	editorFocusX: "From the left",
	editorFocusY: "From the top",
	editorFocusHint: "Put the point on the part of the picture that every crop shows.",
	editorFocusHelp: "The arrow keys move the focus. Shift and the arrow keys move it further. A click in the picture sets the focus there.",
	editorFormatOriginal: "Original",
	editorSwapRatio: "Swap width and height",
	editorStrength: "Strength",
	editorTarget: "Crop for",
	editorTargetPicture: "Main",
	editorAuto: "Follows the focus",
	editorFollowFocus: "Follow the focus",
	editorTurn: "Rotate and flip",
	imageCompare: "Image comparison",
	compareBefore: "Before",
	compareAfter: "After",
	compareDivider: "Divider between {before} and {after}",
	compareShown: "{item}: {percent}",
	compareShow: "Picture to show",
	compareZoomHelp: "Plus and Minus zoom. The 0 key shows the whole picture. The arrow keys pan.",
	previousImage: "Previous image",
	nextImage: "Next image",
	zoomIn: "Zoom in",
	zoomOut: "Zoom out",
	zoomFit: "Fit to view",
	zoomActual: "Actual size",
	zoomLevel: "Zoom level",
	zoom: "Zoom",
	zoomAtMax: "The zoom is at its largest level.",
	zoomAtMin: "The zoom is at its smallest level.",
	zoomInvalid: "Enter a valid zoom level in percent.",
	imageError: "Cannot load the image.",
	pictureRetry: "Try again",
	openPicture: "Open picture",
	selectPicture: "Select picture",
	addPicture: "Add picture",
	imageCounter: "{index} of {total}",
	openImage: "Open image {index}",
	video: "Video",
	pause: "Pause",
	mute: "Mute",
	captions: "Captions",
	fullscreen: "Full screen",
	exitFullscreen: "Exit full screen",
	videoSeek: "Position",
	videoTime: "{current} of {duration}",
	videoError: "Cannot play the video.",
	transport: "Playback",
	transportStart: "Go to the start",
	transportBack: "Go one step back",
	transportForward: "Go one step forward",
	transportEnd: "Go to the end",
	audio: "Audio",
	audioWaveform: "Waveform",
	audioEmpty: "No sound",
	audioMark: "{label}: {from} to {to}",
	audioMarkAt: "{label}: at {from}",
	audioError: "Cannot play the sound.",
	audioLevel: "Level",
	audioQuiet: "Too quiet",
	audioGood: "Good",
	audioLoud: "Too loud",
	sequence: "Sequence",
	sequencePosition: "Position",
	sequenceFrames: {
		one: "{count} frame",
		other: "{count} frames"
	},
	sequenceTracks: "Tracks",
	sequenceClipTimes: "{from} to {to}, length {length}",
	sequenceLocked: "locked",
	sequenceMuted: "muted",
	sequenceHidden: "hidden",
	sequenceClip: "Clip",
	sequenceWithin: "in {item}",
	sequenceMoments: "Moments: {items}.",
	sequenceFadeIn: "Fade in",
	sequenceFadeOut: "Fade out",
	sequenceFadeDown: "Fade to silence",
	sequenceFadeUp: "Fade from silence",
	sequenceBend: "{fade}, curve",
	sequenceBendValue: "{percent} loud in the middle",
	sequenceClipHint: "Press Enter to move or trim.",
	sequenceClipHintEnd: "Press Enter to trim the end.",
	sequencePickedUpEnd: "{item} picked up. Trim the end with Shift and the arrow keys. The clips after it follow. Press Enter to finish.",
	sequenceOnlyEnd: "Only the end changes on this track. Use Shift and the arrow keys.",
	sequencePickedUp: {
		one: "{item} picked up. Move it with the arrow keys. Trim the end with Shift or the start with Alt and the arrow keys. Press Enter to finish.",
		other: "{count} clips picked up. Move them with the arrow keys. Trim the end with Shift or the start with Alt and the arrow keys. Press Enter to finish."
	},
	sequenceTarget: "{from} to {to}.",
	sequenceStopsAt: "Stops at {item}.",
	sequenceStopsStart: "Stops at the start.",
	sequenceStopsEnd: "Stops at the end.",
	sequenceStopsShortest: "Shortest length.",
	sequenceAt: "At {item}.",
	sequenceOnTrack: "Track {track}. {from} to {to}.",
	sequenceNoTrack: "No other track in this direction takes the clips.",
	sequenceMovedTrack: {
		one: "{item} moved to {from} on the track {track}.",
		other: "{count} clips moved. {item} starts at {from} on the track {track}."
	},
	sequenceStopsLimit: "Stops at the limit of the clip.",
	sequenceNoTarget: "No target in this direction.",
	sequenceStopsMaterial: "No more material.",
	sequenceEdgeStart: "Start of {item}",
	sequenceEdgeEnd: "End of {item}",
	sequenceStepEarlier: "One step earlier",
	sequenceStepLater: "One step later",
	sequenceSecondEarlier: "One second earlier",
	sequenceSecondLater: "One second later",
	sequenceToPosition: "To the position",
	sequenceFinishFirst: "Press Enter to finish this change first.",
	sequenceMoved: {
		one: "{item} moved to {from}.",
		other: "{count} clips moved. {item} starts at {from}."
	},
	sequenceTrimmed: {
		one: "{item} trimmed. It is from {from} to {to}.",
		other: "{count} clips trimmed. {item} is from {from} to {to}."
	},
	sequenceStays: {
		one: "{item} stays at {from} to {to}.",
		other: "{count} clips keep their times."
	},
	sequenceCancelled: {
		one: "Cancelled. {item} stays at {from} to {to}.",
		other: "Cancelled. {count} clips keep their times."
	},
	sequenceInterrupted: {
		one: "Cancelled. {item} has changed.",
		other: "Cancelled. The clips have changed."
	},
	sequenceInsertHere: "Add here",
	sequenceInsert: {
		one: "Place for {item}",
		other: "Place for {count} clips"
	},
	sequenceInsertPickedUp: {
		one: "{item} picked up. Choose the place with the arrow keys. Press Enter to insert.",
		other: "{count} clips picked up. Choose the place with the arrow keys. Press Enter to insert."
	},
	sequenceInserted: {
		one: "{item} inserted at {from} on the track {track}.",
		other: "{count} clips inserted. {item} starts at {from} on the track {track}."
	},
	sequenceInsertedNew: {
		one: "{item} inserted at {from} on a new track.",
		other: "{count} clips inserted. {item} starts at {from} on a new track."
	},
	sequenceInsertCancelled: {
		one: "Cancelled. {item} is not inserted.",
		other: "Cancelled. The {count} clips are not inserted."
	},
	sequenceMovedNew: {
		one: "{item} moved to {from} on a new track.",
		other: "{count} clips moved. {item} starts at {from} on a new track."
	},
	sequenceNewTrack: "New track.",
	sequenceNewTrackAbove: "New track above {track}.",
	sequenceNewTrackBelow: "New track below {track}.",
	sequenceNoPlace: "No place in this direction.",
	sequenceReplaceHint: "Choose a clip to replace with Shift and the arrow keys.",
	sequenceReplaceHere: "Press Enter to replace {item}, {from} to {to}.",
	sequenceReplaceNone: "No clip to replace in this direction.",
	sequenceReplaced: "{by} replaces {item}.",
	sequenceGroup: {
		one: "{count} clip",
		other: "{count} clips"
	},
	sequenceGroupHint: "Press Enter to zoom in.",
	transform: "Picture",
	transformHint: "Move with the arrow keys. Change the size with Alt and the arrow keys. Turn with Page Up and Page Down.",
	transformHintLocked: "Locked.",
	transformInvalid: "{item} is not valid.",
	transformPlace: "{item}: centre at {x}, {y}, {width} by {height} pixels, {angle} degrees.",
	recorder: "Recorder",
	recordStart: "Record",
	recordAgain: "Record again",
	recordStop: "Stop",
	recordReady: "Ready",
	recordStarting: "Waiting for the microphone…",
	recordRefused: "No access to the microphone",
	recordRefusedHint: "Allow the microphone for this page in the settings of the browser. Then record again.",
	recordSoon: "Get ready",
	recordOn: "Recording",
	recordRecorded: "Recorded",
	recordChecking: "Checking…",
	recordAccepted: "Accepted",
	recordRejected: "Not accepted",
	recordTake: "Take {take}",
	recordTakeOf: "Take {take} of {takes}",
	chooseDate: "Select date",
	previousMonth: "Previous month",
	nextMonth: "Next month",
	previousYear: "Previous year",
	nextYear: "Next year",
	today: "Today",
	selectMonthYear: "Select month and year",
	dateUnderflow: "Select {date} or later.",
	dateOverflow: "Select {date} or earlier.",
	dateInvalid: "Enter a valid date.",
	previousYears: "Earlier years",
	nextYears: "Later years",
	dateFormatDay: "dd",
	dateFormatMonth: "mm",
	dateFormatYear: "yyyy",
	rangeStartDate: "start date",
	rangeEndDate: "end date",
	rangeStartChosen: "Start date {date}. Now select the end date.",
	rangeChosen: "Selected: {range}",
	chooseDateRange: "Select date range",
	dateRangeInvalid: "Enter a start date and an end date.",
	calendarLegend: "Legend",
	calendarMonthMoveInstructions: "To move the event, press {keys}. Choose the day with the arrow keys and press Enter.",
	calendarWeekMoveInstructions: "To move the event, press {keys}. Choose the time with the arrow keys and press Enter. To change the end, use Shift and the up or down arrow.",
	calendarMovePickedUp: "{item} picked up. Choose the new time with the arrow keys.",
	calendarMoveTarget: "{item}, {when}.",
	calendarMoved: "{item} moved to {when}.",
	calendarMoveCancelled: "Move cancelled. {item} stays at its time.",
	dateRangeRelativeInvalid: "Enter two dates or a relative range such as now-15m to now.",
	dateRangeOrder: "The start must be before the end.",
	recentRanges: "Recent",
	startTime: "Start time",
	endTime: "End time",
	cascadeColumn: "Level {n}",
	cascadeBack: "Back",
	transferAvailable: "Available",
	transferChosen: "Added",
	transferAdd: "Add selected",
	transferAddAll: "Add all",
	transferRemove: "Remove selected",
	transferRemoveAll: "Remove all",
	transferMoveUp: "Move up",
	transferMoveDown: "Move down",
	transferMoved: {
		one: "{label} moved to {list}",
		other: "{count} items moved to {list}"
	},
	transferReordered: "{label} moved to position {position} of {count}",
	weekView: "Week view",
	weekPrevious: "Previous week",
	weekNext: "Next week",
	eventsMore: {
		one: "+{count} more",
		other: "+{count} more"
	},
	eventsMoreLabel: {
		one: "Show {count} more event, {date}",
		other: "Show {count} more events, {date}"
	},
	eventCount: {
		one: "{count} event",
		other: "{count} events"
	},
	allDay: "All day",
	noEvents: "No events",
	chooseMonth: "Select month",
	chooseWeek: "Select week",
	monthInvalid: "Enter a valid month.",
	weekInvalid: "Enter a valid week.",
	monthUnderflow: "Select {month} or later.",
	monthOverflow: "Select {month} or earlier.",
	weekUnderflow: "Select {week} or later.",
	weekOverflow: "Select {week} or earlier.",
	weekOfYear: "Week {week}, {year}",
	dateFormatWeek: "ww",
	timeHours: "Hours",
	timeMinutes: "Minutes",
	timeSeconds: "Seconds",
	timeDayPeriod: "AM/PM",
	timeEmpty: "empty",
	timeInvalid: "Enter a complete time.",
	timeUnderflow: "Select {time} or later.",
	timeOverflow: "Select {time} or earlier.",
	timeStep: "Select a valid time, for example {time}.",
	durationUnderflow: "Enter {duration} or more.",
	durationOverflow: "Enter {duration} or less.",
	durationStep: "Enter a valid duration, for example {duration}.",
	chooseColor: "Select colour",
	colorPicker: "Colour picker",
	colorArea: "Saturation and brightness",
	colorArea2d: "2D slider",
	colorAreaValue: "saturation {saturation}, brightness {brightness}",
	hue: "Hue",
	alpha: "Opacity",
	colorValue: "Colour value",
	colorFormat: "Colour format",
	colorSwatches: "Swatches",
	colorSwatch: "Colour {value}",
	eyedropper: "Select a colour on the screen",
	noColor: "No colour",
	colorRequired: "Select a colour.",
	colorInvalid: "Enter a valid colour.",
	moreInformation: "More information",
	carousel: "Carousel",
	slideOf: "Slide {n} of {m}",
	slidesOf: "Slides {from} to {to} of {m}",
	slides: "Slides",
	previousSlide: "Previous slide",
	nextSlide: "Next slide",
	goToSlide: "Go to slide {n}",
	pauseSlides: "Pause automatic slide show",
	playSlides: "Start automatic slide show",
	rating: "Rating",
	ratingOf: "{value} of {max}",
	takePicture: "Take a picture",
	recordVideo: "Record a video",
	stopRecording: "Stop the recording",
	cancelTimer: "Cancel the timer",
	timerStarted: {
		one: "The timer runs: {count} second",
		other: "The timer runs: {count} seconds"
	},
	timerCancelled: "Timer cancelled",
	scaleGoal: "{value}, goal {goal}",
	scaleEmpty: "No value",
	scaleStale: "{value}, out of date",
	cropsLabel: "Crops",
	cropsHelp: "The arrow keys move the crop. Shift and the arrow keys change its width or height. Zero selects the largest crop.",
	cropsStatus: "{name}: {width} wide and {height} high, {x} from the left, {y} from the top",
	areasLabel: "Areas",
	areasHelp: "The arrow keys move the point. Enter adds a point after it. Delete removes it.",
	areasHelpFixed: "The arrow keys move the point.",
	areaPoint: "Point {number} of {count}",
	areaPointAdded: "Point added. The area has {count} points.",
	areaPointCurve: "Make a curve",
	areaPointCorner: "Make a corner",
	areaCurves: "Make all points curves",
	areaCorners: "Make all points corners",
	areaHandleIn: "Curve before the point",
	areaHandleOut: "Curve after the point",
	areaDraw: "Draw an area",
	areaDrawHelp: "Each click sets a point. Press and drag for a curve. A click on the first point or Enter closes the area. Backspace takes the last point back. Escape stops.",
	areaPointAdd: "Add a point",
	areaPointRemove: "Remove the point",
	areaPointRemoved: "Point removed. The area has {count} points.",
	sliderReset: "Reset to {value}",
	valueRefused: "{value} refused",
	valueRefusedStays: "{label}: {refused} refused. The value is {value}.",
	focusArea: "Focus area",
	focusAreaValue: "{x} from the left, {y} from the top",
	focusSeeking: "Focusing…",
	focusLocked: "In focus",
	focusFailed: "Cannot focus",
	chartLevels: "Brightness of the picture, from dark to bright",
	chartShadows: "Shadows",
	chartHighlights: "Highlights",
	chartTooDark: "{share} too dark",
	chartTooBright: "{share} too bright",
	ratedOf: "Rated {value} out of {max}",
	codeCharacter: "Character {n} of {m}",
	resizeSheet: "Drag or tap to resize. Drag down to close.",
	moveWindow: "Move window",
	resizeWindow: "Resize window",
	share: "Share",
	copyLink: "Copy link",
	linkCopied: "Link copied",
	backToTop: "Back to top",
	switchOn: "On",
	switchOff: "Off",
	week: "Week",
	weekNumber: "Wk",
	weekNumberOf: "Week {n}",
	tabs: "Tabs",
	menu: "Menu",
	tabClose: "Close {item}",
	tabCloseHint: "Press Delete to close",
	menuItemRemove: "Remove {item}",
	menuItemRemoveHint: "Press Delete to remove",
	tabDot: "New activity",
	chipGroupMore: {
		one: "+{count} more",
		other: "+{count} more"
	},
	chipGroupLess: "Show less",
	buttonCount: "{count} new",
	buttonDot: "New activity",
	contextMenu: "Context menu",
	collapseSidebar: "Collapse sidebar",
	expandSidebar: "Expand sidebar",
	openNavigation: "Open navigation",
	closeNavigation: "Close navigation",
	skipToContent: "Skip to content",
	mainNavigation: "Main navigation",
	sidePanel: "Side panel",
	closePanel: "Close panel",
	resizePanel: "Resize side panel",
	navPanel: "Navigation panel",
	showNavPanel: "Show navigation panel",
	hideNavPanel: "Hide navigation panel",
	resizeNavPanel: "Resize navigation panel",
	navGroupToggle: "{label} items",
	menuFilter: "Filter",
	menuNoMatches: "No matches",
	menuBar: "Menu bar",
	tableOfContents: "On this page",
	tabAdd: "Add tab",
	splitBack: "Back",
	openSearch: "Search",
	searchShortcut: "Go to search",
	alertInfo: "Information",
	alertSuccess: "Success",
	alertWarning: "Warning",
	alertAttention: "Needs your attention",
	alertDanger: "Error",
	resizePane: "Resize pane {index}",
	resizeColumn: "Resize column {index}",
	resizeRow: "Resize row {index}",
	keypadAdd: "New key on place {place}",
	keypadChange: "Change {key}",
	keypadDelete: "Delete {key}",
	keyboardShortcuts: "Keyboard shortcuts",
	keyCtrl: "Ctrl",
	keyAlt: "Alt",
	keyShift: "Shift",
	keyMeta: "Win",
	keyEnter: "Enter",
	keyEscape: "Esc",
	keySpace: "Space",
	keyTab: "Tab",
	keyBackspace: "Backspace",
	keyDelete: "Del",
	keyCommand: "Command",
	keyOption: "Option",
	keyControl: "Control",
	shortcutPlaceholder: "Press the keys",
	shortcutRequired: "Press the keys for the shortcut.",
	shortcutSet: "Shortcut: {keys}",
	shortcutRemoved: "Shortcut removed",
	shortcutNeedsModifier: "Hold {keys} while you press the key.",
	shortcutKeyUnusable: "A shortcut cannot contain this key. Press another key.",
	meter: "Meter",
	edit: "Edit",
	editItem: "Edit {item}",
	unsavedHeading: "Discard changes?",
	unsavedMessage: "You have unsaved changes.",
	discardChanges: "Discard",
	keepEditing: "Keep editing",
	maskIncomplete: "Enter the complete value.",
	stepProgress: "Step {current} of {total}",
	stepBack: "Back",
	stepNext: "Next",
	stepSubmit: "Submit",
	searchFilters: {
		one: "{count} filter",
		other: "{count} filters"
	},
	searchQualifiers: "Qualifiers",
	searchSuggestions: "Suggestions",
	save: "Save",
	valueRequired: "Enter a value.",
	actionFailed: "Cannot complete the action.",
	decrease: "Decrease",
	increase: "Increase",
	clear: "Clear",
	showPassword: "Show password",
	characterCount: "{count} / {max}",
	characterCountLabel: ({ max: e }) => e === "" ? {
		one: "{count} character",
		other: "{count} characters"
	} : "{count} of {max} characters",
	charactersLeft: {
		one: "{left} character left",
		other: "{left} characters left"
	},
	valuesAtMost: {
		by: "max",
		one: "Enter at most {max} value.",
		other: "Enter at most {max} values."
	},
	valueCountLabel: ({ max: e }) => e === "" ? {
		one: "{count} value",
		other: "{count} values"
	} : "{count} of {max} values",
	valuesLeft: {
		one: "{left} value left",
		other: "{left} values left"
	},
	comboboxLoading: "Loading…",
	comboboxNoResults: "No results",
	comboboxResults: {
		one: "{count} result",
		other: "{count} results"
	},
	comboboxSelected: "Selected: {items}",
	comboboxAdd: "Add “{query}”",
	rangeStart: "Minimum",
	rangeEnd: "Maximum",
	chartShowTable: "Show as table",
	chartShowChart: "Show as chart",
	chartData: "Chart data",
	chartLegend: "Legend",
	chartLegendLast: "Show another series before you hide this one.",
	chartCategory: "Category",
	chartValue: "Value",
	chartTotal: "Total",
	chartShare: "Share",
	chartReference: "Reference",
	chartNoData: "No data",
	chartMark: "{category}, {series}: {value}",
	chartNoValue: "no value",
	chartCategoryDetail: "{category}, {detail}",
	chartTrend: "Trend",
	chartSummary: "{label}: minimum {min}, maximum {max}, last {last}",
	chartRange: "Range",
	chartCount: "Count",
	chartMarkAt: "{label} at {value}",
	chartMarkRange: "{label} from {from} to {to}",
	chartPrevious: "Previous period",
	chartChange: "Change",
	chartBetter: "{change} better",
	chartWorse: "{change} worse",
	chartSummaryBridge: {
		one: "{label}: from {first} to {last} in one step.",
		other: "{label}: from {first} to {last} in {count} steps. Largest step: {top} ({change}).",
		by: "count"
	},
	diagramError: "Cannot draw the diagram: {message}",
	diagramZoom: "Enlarge the diagram: {title}",
	diagramSignYes: "yes, available",
	diagramSignPartly: "in part",
	diagramSignNo: "no, missing",
	diagramSignUnknown: "not known",
	diagramSignDot: "present",
	diagramSignRing: "planned",
	diagramSignPage: "in the page",
	diagramSignPanel: "in a panel next to the page",
	diagramSignBoth: "both",
	diagramSignForm: "in a form or dialog",
	diagramSignBar: "in the bar over the page",
	diagramSignNav: "in the navigation beside the page",
	diagramSignDocheader: "in the head of a module",
	diagramSignAny: "in the editing interface, filled for each case",
	diagramNew: "NEW",
	diagramChanged: "CHANGED",
	chartResetZoom: "Reset zoom",
	chartSelectionStart: "Range starts at {from}. Move to the end, then press Enter.",
	chartSelectionRange: "Range {from} to {to}. Press Enter to apply or Escape to cancel.",
	chartZoomed: "Showing {from} to {to}",
	chartSize: "Size",
	chartGroup: "Group",
	chartPoint: "{group}{x}, {y}",
	chartLess: "Less",
	chartMore: "More",
	chartDay: "{date}: {value}",
	chartDate: "Date",
	chartStatus: "Status",
	chartDetail: "Detail",
	chartStatusSuccess: "Success",
	chartStatusWarning: "Warning",
	chartStatusDanger: "Failure",
	chartStatusNeutral: "No data",
	chartCell: "{label}, {status}",
	chartSummaryUp: "{label} rose from {first} to {last} between {from} and {to}. Highest: {max} ({maxAt}).",
	chartSummaryDown: "{label} fell from {first} to {last} between {from} and {to}. Highest: {max} ({maxAt}).",
	chartSummaryBetter: "{label} improved from {first} to {last} between {from} and {to}. Best: {best} ({bestAt}).",
	chartSummaryWorse: "{label} worsened from {first} to {last} between {from} and {to}. Best: {best} ({bestAt}).",
	chartSummaryFlat: "{label} did not change. It was {last} between {from} and {to}.",
	chartSummaryCategories: {
		one: "{label}: one category, {top} with {max}.",
		other: "{label}: {count} categories. Highest: {top} ({max}). Lowest: {bottom} ({min}).",
		by: "count"
	},
	chartSummaryLayers: {
		one: "{label}: one layer, {top}. Total {first} at the start, {last} at the end.",
		other: "{label}: {count} layers. Largest: {top} ({share}). Total {first} at the start, {last} at the end.",
		by: "count"
	},
	chartSummaryPoints: {
		one: "{label}: one point.",
		other: "{label}: {count} points. {xLabel} from {xMin} to {xMax}, {yLabel} from {yMin} to {yMax}.",
		by: "count"
	},
	chartSummaryCells: {
		one: "{label}: one cell.",
		other: "{label}: {count} cells. Highest: {max} ({maxAt}). Lowest: {min} ({minAt}).",
		by: "count"
	},
	chartSummaryDays: {
		one: "{label}: one day with data, {total} in total.",
		other: "{label}: {total} on {count} days between {from} and {to}. Busiest day: {maxAt} ({max}).",
		by: "count"
	},
	chartSummaryTracker: {
		one: "{label}: one entry, {status}.",
		other: "{label}: {share} {status} in {count} entries. Latest: {latest}.",
		by: "count"
	},
	chartSummaryCompare: "Compared with {previous}: {change}.",
	chartPart: "{label}: {value} ({share})",
	chartStage: "Stage",
	chartFunnelStep: "Conversion from the previous stage",
	chartFunnelOverall: "Conversion from the first stage",
	chartFunnelFirst: "{stage}: {value}",
	chartFunnelMark: "{stage}: {value}, {step} of the previous stage, {overall} of the first stage",
	chartSummaryFunnel: {
		one: "{label}: one stage with {first}.",
		other: "{label}: {count} stages from {first} ({from}) to {last} ({to}). Overall conversion: {overall}. Largest drop: {drop} at {dropAt}.",
		by: "count"
	},
	chartSummaryMarks: "Marked: {marks}.",
	chartValueUnit: "{value} {unit}",
	chartBulletAbove: "{deviation} above",
	chartBulletBelow: "{deviation} below",
	chartBulletEqual: "the same",
	chartBulletBand: "Typical range",
	chartBulletRange: "{from} to {to}",
	chartBulletDeviation: "Deviation",
	chartBulletSummaryValue: "{label} {value}",
	chartBulletSummary: "{label} {value}, {reference} {target}, {deviation}",
	chartBulletSummaryBand: "{label} {value}, {reference} {target}, {deviation}. {band}: {from} to {to}",
	statUp: "Up",
	statDown: "Down",
	statFlat: "No change",
	deltaUp: "Up {value}",
	deltaDown: "Down {value}",
	deltaNew: "New",
	deltaRank: "#{rank}",
	deltaRankUp: {
		one: "Rank {to}, up one place from rank {from}",
		other: "Rank {to}, up {count} places from rank {from}",
		by: "count"
	},
	deltaRankDown: {
		one: "Rank {to}, down one place from rank {from}",
		other: "Rank {to}, down {count} places from rank {from}",
		by: "count"
	},
	deltaRankSame: "Rank {to}, no change",
	deltaRankNew: "Rank {to}, new",
	deltaRankTier: "{rank}, in the top {tier}",
	collapsePanel: "Collapse panel",
	expandPanel: "Expand panel",
	content: "Content",
	folderBrowserTrail: "Current folder",
	folderBrowserRoot: "Root folder",
	folderBrowserHidden: "Show the folders of the path",
	folderBrowserUp: "Up to “{folder}”",
	folderBrowserPlaces: "Go to",
	folderBrowserNoMatches: "No folder matches “{filter}”.",
	folderBrowserPickItem: "Use {name}",
	folderBrowserNew: "New folder",
	folderBrowserName: "Folder name",
	folderBrowserCreate: "Create folder “{name}”",
	folderBrowserCreating: "Creating folder…",
	folderBrowserNameEmpty: "Enter a name for the folder.",
	folderBrowserNameDots: "Enter a name other than “.” or “..”.",
	folderBrowserNameSlash: "Enter a name without “/” and “\\”.",
	folderBrowserList: "Folders in {folder}",
	folderBrowserEmpty: "This folder contains no folders.",
	details: "Details",
	table: "Table",
	tableSortedAscending: "Sorted by {column}, ascending",
	tableSortedDescending: "Sorted by {column}, descending",
	tableSelectRow: "Select {row}",
	tableSelectAll: "Select all rows",
	tableSelection: "Selection",
	tableExpandRow: "Expand {row}",
	tableCollapseRow: "Collapse {row}",
	tableExpandGroup: "Expand {group}",
	tableCollapseGroup: "Collapse {group}",
	tableResizeColumn: "Resize column {column}",
	tableColumnWidth: "{width} pixels",
	tableColumnWider: "Wider",
	tableColumnNarrower: "Narrower",
	tableColumnReset: "Reset width",
	tableFilterColumn: "Filter {column}",
	tableFilterColumnActive: "Filter {column} (active)",
	tableFilterApply: "Apply",
	tableFilterClear: "Clear filter",
	filtersActive: {
		"=0": "No filters active",
		one: "{count} filter active",
		other: "{count} filters active"
	},
	filterBarLabel: "Active filters",
	filterBarClear: "Clear all",
	tableColumnMenu: "Options for {column}",
	tableSortAscending: "Sort ascending",
	tableSortDescending: "Sort descending",
	tableSortBy: "Sort by",
	tablePinStart: "Pin to start",
	tablePinEnd: "Pin to end",
	tableUnpin: "Unpin",
	tableMoveLeft: "Move left",
	tableMoveRight: "Move right",
	tableHideColumn: "Hide column",
	tableColumns: "Columns",
	tableResetColumns: "Reset columns",
	tableColumnHidden: "{column} hidden",
	tableColumnShown: "{column} shown",
	tableColumnPinned: "{column} pinned",
	tableColumnUnpinned: "{column} unpinned",
	tableColumnsReset: "Columns reset",
	tableOrder: "Order",
	tableCopiedRows: {
		one: "{count} row copied",
		other: "{count} rows copied"
	},
	tableCellChanged: "{column} changed to {value}",
	tableYes: "Yes",
	tableNo: "No",
	tableRecommended: "Recommended",
	selectedCount: "{count} selected",
	opensInNewTab: "(opens in a new tab)",
	opensInNewTabNamed: "{label} (opens in a new tab)",
	unread: "Unread",
	editModeOn: "Edit mode on",
	editModeOff: "Edit mode off",
	listSearchPlaceholder: "Search",
	listSearchLabel: "Search",
	listSearchResults: {
		one: "{count} option",
		other: "{count} options"
	},
	listSearchNone: "No options found",
	listSearchReset: "Reset",
	listSearchApply: "Apply",
	clearSelection: "Clear selection",
	selectionActions: "Actions for the selection",
	commandPalette: "Command palette",
	openCommandPalette: "Open command palette",
	commandPlaceholder: "Search or run a command",
	commandResults: "Results",
	commandNoResults: "No results",
	commandNoResultsFor: "No results for “{query}”",
	commandResultCount: {
		one: "{count} result",
		other: "{count} results"
	},
	commandRecent: "Recent",
	commandNavigate: "to navigate",
	commandSelect: "to select",
	commandClose: "to close",
	stepDone: "completed",
	stepDoneChange: "completed, can be changed",
	stepCurrent: "current",
	stepPending: "pending",
	stepError: "failed",
	stepSkipped: "skipped",
	stepCancelled: "cancelled",
	stepOutput: "Output",
	taskPending: "queued",
	taskRunning: "running",
	taskWaiting: "waiting for you",
	taskDone: "done",
	taskError: "failed",
	taskSkipped: "skipped",
	taskCancelled: "cancelled",
	pagination: "Pagination",
	previousPage: "Previous",
	nextPage: "Next",
	pagerLabel: "More pages",
	periodNavLabel: "Period navigation",
	periodPrevious: "Previous period",
	periodNext: "Next period",
	periodCurrent: "Current period",
	pageNumber: "Page {page}",
	pageOf: "Page {page} of {pages}",
	paginationSummary: "{from}–{to} of {total}",
	loadMore: "Load more",
	loadMoreCount: "{count} of {total} loaded",
	loadMoreAll: {
		one: "The only entry is loaded",
		other: "All {total} entries are loaded"
	},
	loadMoreRetry: "Try again",
	paginationEmpty: "No items",
	copy: "Copy",
	copied: "Copied",
	copyFailed: "Cannot copy.",
	copyItem: "Copy {item}",
	copyItemLabel: "{label}: {item}",
	copyByHandHeading: "Copy the text",
	copyByHandLabel: "Text to copy",
	copyByHandKeys: "The browser does not let the page copy. Press {keys} to copy the selected text.",
	copyByHandTouch: "The browser does not let the page copy. Touch and hold the selected text, then select Copy.",
	copyByHandDone: "Done",
	jsonCopyValue: "Copy value",
	jsonCopyPath: "Copy path",
	jsonShowText: "Show as text",
	jsonEntries: {
		by: "n",
		one: "{count} entry",
		other: "{count} entries"
	},
	jsonItems: {
		by: "n",
		one: "{count} item",
		other: "{count} items"
	},
	jsonShowMore: "Show {count} more",
	jsonInvalid: "Not valid JSON",
	jsonSearch: "Search keys and values",
	jsonMatches: {
		by: "n",
		"=0": "No matches",
		one: "{count} match",
		other: "{count} matches"
	},
	jsonMatchOf: "{index} of {count}",
	jsonPreviousMatch: "Previous match",
	jsonNextMatch: "Next match",
	jsonOnlyMatches: "Show only matches",
	jsonExpandAll: "Expand all",
	jsonCollapseAll: "Collapse all",
	jsonCopyAll: "Copy all",
	jsonView: "View",
	jsonViewTree: "Tree",
	jsonViewRaw: "Raw",
	jsonValueView: "View of the value",
	jsonViewFormatted: "Formatted",
	jsonViewText: "Text",
	jsonViewTable: "Table",
	jsonSelected: "Selected value",
	jsonCharacters: {
		by: "n",
		one: "{count} character",
		other: "{count} characters"
	},
	fileDropPrompt: "Drop a file here or",
	fileDropPromptMany: "Drop files here or",
	fileBrowse: "select a file",
	fileBrowseMany: "select files",
	fileBrowseFolder: "select a folder",
	fileDropPromptFolders: "Drop files or folders here or",
	fileList: "Selected files",
	fileRequired: "Select a file.",
	fileTooLarge: "{name} is larger than {max}.",
	fileRetryItem: "Retry {item}",
	fileCount: {
		one: "{count} file",
		other: "{count} files"
	},
	fileCountOf: {
		by: "max",
		one: "{count} of {max} file",
		other: "{count} of {max} files"
	},
	fileRemoveAll: "Remove all",
	fileAdd: "Add",
	fileReplace: "Replace",
	fileMoveItem: "{position}: Move {item}",
	filesLeftOut: {
		one: "Cannot add {count} file. Remove a file to add this one.",
		other: "Cannot add {count} files. Remove files to add them."
	},
	filesSelected: {
		"=0": "No file selected",
		one: "{count} file selected",
		other: "{count} files selected"
	},
	sortableInstructions: "Press Space or Enter to pick up the item. Use the arrow keys to move it. Press Space or Enter to drop it, or Escape to cancel.",
	sortableHandle: "Move {item}",
	sortablePickedUp: "{item} picked up. Position {position} of {total}.",
	sortableMoved: "{item}, position {position} of {total}.",
	sortableMovedList: "{item}, in {list}, position {position} of {total}.",
	sortableDropped: "{item} dropped. Position {position} of {total}.",
	sortableDroppedList: "{item} dropped in {list}. Position {position} of {total}.",
	sortableCancelled: "Move cancelled. {item} is back at position {position} of {total}.",
	sortableMoveUp: "Move up",
	sortableMoveDown: "Move down",
	sortableMoveTop: "Move to top",
	sortableMoveBottom: "Move to bottom",
	sortableMoveToList: "Move to {list}",
	sortableListN: "list {n}",
	treeInstructionsMove: "To move the item, press {keys}. Choose a place with the arrow keys and press Enter.",
	treeInstructionsRename: "To rename the item, press F2.",
	treeInstructionsMoveRename: "To move the item, press {keys}. Choose a place with the arrow keys and press Enter. To rename it, press F2.",
	treeMovePickedUp: "{item} picked up. Choose a place with the arrow keys.",
	treeMoveBefore: "{item}, before {target}.",
	treeMoveAfter: "{item}, after {target}.",
	treeMoveInto: "{item}, into {target}.",
	treeMovedBefore: "{item} moved before {target}.",
	treeMovedAfter: "{item} moved after {target}.",
	treeMovedInto: "{item} moved into {target}.",
	treeMoveCancelled: "Move cancelled. {item} stays in its place.",
	treeRenameField: "New name for {item}",
	sizeWider: "Wider",
	sizeNarrower: "Narrower",
	sizeReset: "Reset size",
	sizeCollapse: "Collapse",
	sizeRestore: "Restore",
	panGroup: "Pan the image",
	panLeft: "Pan left",
	panRight: "Pan right",
	panUp: "Pan up",
	panDown: "Pan down",
	messageFromUser: "You",
	messageFromAssistant: "Assistant",
	messageFromSystem: "System",
	messageLabel: "{author}, {time}",
	messageSending: "Sending…",
	messageWriting: "Writing…",
	messageNotSent: "Not sent",
	messageRetry: "Retry",
	conversation: "Conversation",
	jumpToLatest: "Go to latest",
	newMessages: {
		one: "{count} new message",
		other: "{count} new messages"
	},
	pinnedPrompt: "Your message",
	messageRail: "Your messages",
	messageRailItem: "{time}: {text}",
	composerLabel: "Message",
	composerSend: "Send",
	composerStop: "Stop",
	dictate: "Dictate",
	dictateStop: "Stop dictation",
	dictationRecording: "Recording",
	composerCompletions: "Suggestions",
	diffNew: "new",
	diffDeleted: "deleted",
	diffRenamed: "renamed",
	diffRetry: "Try again",
	diffAdded: "added",
	diffRemoved: "removed",
	diffCounts: {
		by: "added",
		one: "{added} line added, {removed} removed",
		other: "{added} lines added, {removed} removed"
	},
	diffNoChanges: "No line changes",
	toolPending: "Pending",
	toolRunning: "Running",
	toolWaiting: "Waiting for you",
	toolDone: "Done",
	toolError: "Failed",
	toolDenied: "Denied",
	toolInput: "Input",
	toolOutput: "Result",
	toolGroupFailed: {
		one: "{count} step failed",
		other: "{count} steps failed"
	},
	approvalAllow: "Allow",
	approvalDeny: "Deny",
	approvalApproved: "You approved",
	approvalDenied: "You denied",
	reasoningBusy: "Thinking…",
	reasoningDone: "Thought for {duration}",
	reasoningDoneNoTime: "Thoughts",
	sourceN: "Source {index}: {name}",
	sourceIndex: "Source {index}",
	footnoteN: "Footnote {number}",
	footnoteBack: "Go back to reference {label}",
	footnoteAsOf: "As of {date}",
	footnotes: "Footnotes",
	feedbackLabel: "Rate this answer",
	feedbackGood: "Good answer",
	feedbackBad: "Bad answer",
	branchesLabel: "Versions",
	branchPrevious: "Previous version",
	branchNext: "Next version",
	branchPosition: "{index} of {count}",
	branchFirst: "This is the first version",
	branchLast: "This is the last version",
	composerTokenAdded: "{label} added",
	composerTokenRemoved: "{label} removed",
	richTextToolbar: "Formatting",
	richTextBlock: "Text style",
	richTextParagraph: "Paragraph",
	richTextBold: "Bold",
	richTextItalic: "Italic",
	richTextCode: "Code",
	richTextLink: "Link",
	richTextHeading2: "Heading 2",
	richTextHeading3: "Heading 3",
	richTextQuote: "Quote",
	richTextBulletedList: "Bulleted list",
	richTextNumberedList: "Numbered list",
	richTextLinkAddress: "Link address",
	richTextLinkApply: "Apply link",
	richTextLinkRemove: "Remove link",
	richTextLinkInvalid: "Enter a web address, an email address or a path.",
	richTextRequired: "Enter some text.",
	richTextTooLong: {
		by: "max",
		one: "Enter at most {max} character.",
		other: "Enter at most {max} characters."
	},
	codeMarkedLines: "Marked lines: {lines}",
	codeLineRange: "{from} to {to}",
	proseMarkdownView: "Markdown view",
	proseMarkdownSource: "Source",
	proseMarkdownPreview: "Preview",
	stackInternalFrames: {
		one: "{count} internal frame",
		other: "{count} internal frames"
	},
	waterfallStep: "Step",
	waterfallTime: "Time",
	waterfallDuration: "Duration",
	waterfallRange: "from {from} to {to}",
	modelViewer: "3D view",
	modelViewerHelp: "Drag the model, or turn and tilt it with the arrow keys. Scroll or press Plus and Minus to zoom. Home resets the view.",
	modelViewerStepHelp: "Page Up and Page Down show the previous or next model.",
	modelLoading: "Loading the model…",
	modelError: "Cannot load the model.",
	modelUnavailable: "Cannot show 3D models on this page.",
	modelCounter: "{index} of {total}",
	modelStatus: "{index} of {total} · {name}",
	previousModel: "Previous model",
	nextModel: "Next model",
	turnLeft: "Turn left",
	turnRight: "Turn right",
	tiltUp: "Tilt up",
	tiltDown: "Tilt down",
	resetView: "Reset view"
}, J = /* @__PURE__ */ new Map(), Y = /* @__PURE__ */ new Set(), ts = () => Y.forEach((e) => e());
function ns(e, t) {
	let n = e.toLowerCase();
	J.set(n, {
		...J.get(n),
		...t
	}), ts();
}
function rs(e, t) {
	let n = e.toLowerCase();
	J.set(n, {
		...t,
		...J.get(n)
	});
}
var is = 1e3, X = /* @__PURE__ */ new Set(), Z = /* @__PURE__ */ new Map();
async function as() {
	return Z.size ? (await Promise.all([...Z.values()].map((e) => e.load)), !0) : !1;
}
function os(e, t, n) {
	rs(e, n), X.add(e);
}
function ss(e, t) {
	X.add(e.toLowerCase()), rs(e, t), ts();
}
function cs(e) {
	let t = e.toLowerCase().split("-")[0], n = uo[t];
	if (!n || X.has(t)) return;
	let r = Z.get(t);
	if (!r) {
		let e = n().catch((e) => console.error(e)).then(() => {
			X.add(t), Z.delete(t);
		});
		r = {
			load: e,
			wait: Promise.race([e, new Promise((e) => setTimeout(e, is))])
		}, Z.set(t, r);
	}
	return r.wait;
}
function Q(e) {
	let t = e;
	for (; t;) {
		if (t instanceof Element) {
			let e = t.getAttribute("lang");
			if (e) return e;
		}
		t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
	}
	return globalThis.document?.documentElement.lang || "en";
}
var ls = /* @__PURE__ */ new Map();
function us(e, t) {
	let n = ls.get(e);
	if (!n) {
		try {
			n = new Intl.PluralRules(e);
		} catch {
			n = new Intl.PluralRules("en");
		}
		ls.set(e, n);
	}
	return n.select(t);
}
var ds = /* @__PURE__ */ new Set(["de", "en"]), $ = /* @__PURE__ */ new Set(), ec = /* @__PURE__ */ new Set();
function tc(e, t, n = {}) {
	let r = e.toLowerCase(), i = r.split("-")[0];
	cs(i), ds.has(i) && !J.has(i) && !$.has(i) && !uo[i] && ($.add(i), console.warn(`@bk2k/ui: the page is in "${i}", but its texts are not loaded. Add: import "@bk2k/ui/i18n/${i}.js";`));
	let a = [
		r,
		i,
		"en"
	].map((e) => [J.get(e)?.[t], e]).find(([e]) => e !== void 0);
	if (!a) return ec.add(t), $.has(`text:${t}`) || ($.add(`text:${t}`), console.warn(`@bk2k/ui: no loaded catalog contains the text "${t}" for "${e}". Import a catalog, for example: import "@bk2k/ui/i18n/en.js";`)), t;
	let [o, s] = a, c = typeof o == "function" ? o(n) : o;
	return (typeof c == "string" ? c : function(e, t, n) {
		let r = Number(n[e.by ?? "count"]);
		return Number.isFinite(r) ? e[`=${r}`] ?? e[us(t, r)] ?? e.other : e.other;
	}(c, s, n)).replace(/\{(\w+)\}/g, (e, t) => String(n[t] ?? `{${t}}`));
}
typeof MutationObserver < "u" && globalThis.document && new MutationObserver(ts).observe(document.documentElement, {
	attributes: !0,
	attributeFilter: ["lang"]
});
var nc = class {
	host;
	update = () => this.host.requestUpdate();
	constructor(e) {
		this.host = e, e.addController(this), e.languageLoad = () => cs(this.locale);
	}
	hostConnected() {
		Y.add(this.update);
	}
	hostDisconnected() {
		Y.delete(this.update);
	}
	known;
	rendering = !1;
	hostUpdate() {
		this.known = void 0, this.rendering = !0;
	}
	hostUpdated() {
		this.rendering = !1, this.known = void 0;
	}
	get locale() {
		return this.rendering ? this.known ??= Q(this.host) : Q(this.host);
	}
	t(e, t) {
		return tc(this.locale, e, t);
	}
};
export { z as $, oi as A, na as B, oa as C, ci as D, ia as E, ro as F, dr as G, ea as H, ca as I, ar as J, ei as K, ai as L, ui as M, ti as N, li as O, io as P, B as Q, la as R, sa as S, ra as T, to as U, di as V, ur as W, nr as X, H as Y, dn as Z, ri as _, us as a, st as at, ii as b, os as c, p as ct, tc as d, cn as et, so as f, ao as g, oo as h, ec as i, O as it, da as j, si as k, ns as l, s as lt, lo as m, es as n, k as nt, ss as o, on as ot, co as p, ir as q, Q as r, sn as rt, rs as s, ct as st, nc as t, I as tt, as as u, o as ut, eo as v, ni as w, aa as x, ta as y, ua as z };
