// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: ee, getOwnPropertySymbols: te, getPrototypeOf: ne } = Object, f = globalThis, re = f.trustedTypes, ie = re ? re.emptyScript : "", ae = f.reactiveElementPolyfillSupport, p = (e, t) => e, m = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ie : null;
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
}, h = (e, t) => !l(e, t), g = {
	attribute: !0,
	type: String,
	converter: m,
	reflect: !1,
	useDefault: !1,
	hasChanged: h
};
Symbol.metadata ??= Symbol("metadata"), f.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var _ = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = g) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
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
		return this.elementProperties.get(e) ?? g;
	}
	static _$Ei() {
		if (this.hasOwnProperty(p("elementProperties"))) return;
		let e = ne(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(p("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(p("properties"))) {
			let e = this.properties, t = [...ee(e), ...te(e)];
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
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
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
		return s(e, this.constructor.elementStyles), e;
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
			let i = (n.converter?.toAttribute === void 0 ? m : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? m : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? h)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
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
_.elementStyles = [], _.shadowRootOptions = { mode: "open" }, _[p("elementProperties")] = /* @__PURE__ */ new Map(), _[p("finalized")] = /* @__PURE__ */ new Map(), ae?.({ ReactiveElement: _ }), (f.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var v = globalThis, y = (e) => e, b = v.trustedTypes, oe = b ? b.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, x = "$lit$", S = `lit$${Math.random().toFixed(9).slice(2)}$`, C = "?" + S, se = `<${C}>`, w = document, T = () => w.createComment(""), E = (e) => e === null || typeof e != "object" && typeof e != "function", D = Array.isArray, ce = (e) => D(e) || typeof e?.[Symbol.iterator] == "function", O = "[ 	\n\f\r]", k = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, A = /-->/g, le = />/g, j = RegExp(`>|${O}(?:([^\\s"'>=/]+)(${O}*=${O}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ue = /'/g, de = /"/g, fe = /^(?:script|style|textarea|title)$/i, pe = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), me = pe(1), he = pe(2), M = Symbol.for("lit-noChange"), N = Symbol.for("lit-nothing"), P = /* @__PURE__ */ new WeakMap(), F = w.createTreeWalker(w, 129);
function I(e, t) {
	if (!D(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return oe === void 0 ? t : oe.createHTML(t);
}
var L = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = k;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === k ? c[1] === "!--" ? o = A : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = j) : (fe.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = j) : o = le : o === j ? c[0] === ">" ? (o = i ?? k, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? j : c[3] === "\"" ? de : ue) : o === de || o === ue ? o = j : o === A || o === le ? o = k : (o = j, i = void 0);
		let d = o === j && e[t + 1].startsWith("/>") ? " " : "";
		a += o === k ? n + se : l >= 0 ? (r.push(s), n.slice(0, l) + x + n.slice(l) + S + d) : n + S + (l === -2 ? t : d);
	}
	return [I(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, R = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = L(t, n);
		if (this.el = e.createElement(l, r), F.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = F.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(x)) {
					let t = u[o++], n = i.getAttribute(e).split(S), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? U : r[1] === "?" ? ge : r[1] === "@" ? _e : H
					}), i.removeAttribute(e);
				} else e.startsWith(S) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (fe.test(i.tagName)) {
					let e = i.textContent.split(S), t = e.length - 1;
					if (t > 0) {
						i.textContent = b ? b.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], T()), F.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], T());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === C) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(S, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += S.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = w.createElement("template");
		return n.innerHTML = e, n;
	}
};
function z(e, t, n = e, r) {
	if (t === M) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = E(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = z(e, i._$AS(e, t.values), i, r)), t;
}
var B = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? w).importNode(t, !0);
		F.currentNode = r;
		let i = F.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new V(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new ve(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = F.nextNode(), a++);
		}
		return F.currentNode = w, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, V = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = N, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = z(this, e, t), E(e) ? e === N || e == null || e === "" ? (this._$AH !== N && this._$AR(), this._$AH = N) : e !== this._$AH && e !== M && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? ce(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== N && E(this._$AH) ? this._$AA.nextSibling.data = e : this.T(w.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = R.createElement(I(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new B(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = P.get(e.strings);
		return t === void 0 && P.set(e.strings, t = new R(e)), t;
	}
	k(t) {
		D(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(T()), this.O(T()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = y(e).nextSibling;
			y(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, H = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = N, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = N;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = z(this, e, t, 0), a = !E(e) || e !== this._$AH && e !== M, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = z(this, r[n + o], t, o), s === M && (s = this._$AH[o]), a ||= !E(s) || s !== this._$AH[o], s === N ? e = N : e !== N && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === N ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, U = class extends H {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === N ? void 0 : e;
	}
}, ge = class extends H {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== N);
	}
}, _e = class extends H {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = z(this, e, t, 0) ?? N) === M) return;
		let n = this._$AH, r = e === N && n !== N || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== N && (n === N || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, ve = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		z(this, e);
	}
}, ye = {
	M: x,
	P: S,
	A: C,
	C: 1,
	L,
	R: B,
	D: ce,
	V: z,
	I: V,
	H,
	N: ge,
	U: _e,
	B: U,
	F: ve
};
(0, v.litHtmlPolyfillSupport)?.(R, V), (v.litHtmlVersions ??= []).push("3.3.3");
var be = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new V(t.insertBefore(T(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, W = globalThis, G = class extends _ {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = be(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return M;
	}
};
G._$litElement$ = !0, G.finalized = !0, W.litElementHydrateSupport?.({ LitElement: G }), (0, W.litElementPolyfillSupport)?.({ LitElement: G }), (W.litElementVersions ??= []).push("4.2.2");
// dist/tokens.js
var K = [
	"#396ed6",
	"#eb6834",
	"#00a470",
	"#c08204",
	"#d86d96",
	"#008300",
	"#6250d6",
	"#e34948"
], q = {
	accent: "oklch(0.55 0.2 264)",
	neutral: "oklch(0.55 0.006 286)",
	success: "oklch(0.58 0.15 150)",
	warning: "oklch(0.78 0.15 75)",
	danger: "oklch(0.58 0.2 25)",
	info: "oklch(0.6 0.13 235)"
}, xe = {
	distance: [
		4,
		12,
		32
	],
	light: {
		contact: [
			.07,
			.07,
			.08
		],
		ambient: [
			.04,
			.12,
			.2
		],
		highlight: [
			0,
			0,
			0
		]
	},
	dark: {
		contact: [
			.3,
			.35,
			.4
		],
		ambient: [
			.4,
			.55,
			.7
		],
		highlight: [
			0,
			.06,
			.08
		]
	}
}, J = (e, t) => `calc(${e} - ${t} * max(0, cos((h - 190) * 1deg)))`;
function Se() {
	let e = (e) => e ? `${e}px` : "0", t = (e, t) => `light-dark(oklch(from var(--bk-neutral) 0.2 c h / calc(${e} * var(--bk-shadow-strength))), oklch(from var(--bk-neutral) 0.1 calc(c * 0.5) h / calc(${t} * var(--bk-shadow-strength))))`, { distance: n, light: r, dark: i } = xe;
	return n.map((n, a) => {
		let o = [`0 ${e(n / 4)} ${e(n / 2)} ${t(r.contact[a], i.contact[a])}`, `0 ${e(n)} ${e(n * 2.5)} ${e(-n / 2)} ${t(r.ambient[a], i.ambient[a])}`];
		return i.highlight[a] && o.unshift(`inset 0 1px 0 light-dark(transparent, oklch(from var(--bk-neutral) 1 0 h / calc(${i.highlight[a]} * min(1, var(--bk-shadow-strength)))))`), `    --bk-elev-${a + 1}: ${o.join(", ")};`;
	}).join("\n");
}
var Y = "calc(clamp(0, (c - 0.04) * 1000, 1) * (1 - var(--bk-accent-light)))", X = `calc(${Y} * clamp(0.5, l, ${J(.56, .06)}) + (1 - ${Y}) * clamp(0.66, max(l, 1.13 - l), 0.92))`, Z = (e) => `oklch(from ${e} calc(${Y} + (1 - ${Y}) * 0.18) calc(c * 0.2 * (1 - ${Y})) h)`, Q = (e) => `calc(l + ${e} - ${2 * e} * clamp(0, (0.6 - l) * 100, 1))`;
function Ce() {
	return K.map((e, t) => {
		let n = t + 1, r = `var(--bk-hue-${n})`;
		return [
			`    --bk-hue-${n}-solid: light-dark(oklch(from ${r} clamp(0.38, l, ${J(.5, .05)}) c h), oklch(from ${r} clamp(0.66, l, 0.8) c h));`,
			`    --bk-on-hue-${n}: light-dark(oklch(1 0 0), oklch(from ${r} 0.18 calc(c * 0.2) h));`,
			`    --bk-hue-${n}-soft: oklch(from var(--bk-hue-${n}-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.12 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));`,
			`    --bk-hue-${n}-text: light-dark(oklch(from ${r} calc(${J(.46, .04)} - 0.05 * var(--bk-contrast)) c h), oklch(from ${r} 0.84 c h));`
		].join("\n");
	}).join("\n");
}
var we = String.raw`
@layer bk.tokens {
  :root {
    color-scheme: light dark;

    /*
     * Base colours: the only colours an app needs to set. Any CSS colour works (also light-dark()).
     * Every other colour below is derived from these, per theme, with lightness clamped so text
     * and fills keep >= 4.5:1 contrast whatever the brand colour is.
     */
    --bk-accent: ${q.accent};
    --bk-neutral: ${q.neutral}; /* hue + chroma tint of all greys; chroma 0 = pure grey */
    --bk-success: ${q.success};
    --bk-warning: ${q.warning};
    --bk-danger: ${q.danger};
    --bk-info: ${q.info};
    /* Category colours: any CSS colour; the fills and texts below keep their contrast. */
${K.map((e, t) => `    --bk-hue-${t + 1}: ${e};`).join("\n")}

    /*
     * Elevation knobs: play with the whole depth model through three values.
     *   --bk-shadow-strength  0 = flat (no shadows), 1 = light, 1.5 = default (soft depth), 2 = deep
     *   --bk-surface-lift     dark mode: how much lighter each layer above the page gets (OKLCH L per level)
     *   --bk-layer-border     border colour of raised/overlay/modal layers (transparent = borderless)
     * Presets: applyElevation() in elevation.ts.
     */
    --bk-shadow-strength: 1.5;
    --bk-surface-lift: 0.06;
    /*
     * --bk-level  elevation level of the base under a subtree (0 = the page). A layered container
     *             (bk-surface layered) sets 1 on itself: its content steps up from its own colour.
     */
    --bk-level: 0;
    /*
     * Page lightness per theme (OKLCH L of --bk-bg): every surface and line steps from it, text keeps its
     * contrast. A darker dark page: --bk-bg-dark: 0.12; a paper-grey light page: --bk-bg-light: 0.95.
     */
    --bk-bg-light: 0.985;
    --bk-bg-dark: 0.15;
    /* Corners: every radius step scales with it (0 = square, 1 = medium, 1.4 = default, 1.8 = round) */
    --bk-radius-scale: 1.4;
    /*
     * Character knobs. Each one changes every component at once.
     *   --bk-space-scale    spacing: every space step (0.85 = compact, 1 = default, 1.2 = airy)
     *   --bk-section-scale  space between the bands of a page, --bk-space-section (1 = default,
     *                       1.5 = a site with more space between its topics)
     *   --bk-control-scale  height of controls and rows, apart from the text size
     *   --bk-line-strength  how strong lines and frames are (0.6 = quiet, 1 = default, 1.6 = strong)
     *   --bk-motion         length of transitions (0 = none, 1 = default, 1.5 = slower)
     *   --bk-contrast       0 = default, 1 = more contrast: lines at least twice as strong, darker
     *                       muted and faint text, stronger soft tints. prefers-contrast: more sets 1.
     *   --bk-tint           style of the soft tints (0 = translucent, 1 = light and vivid)
     *   --bk-control-shadow-strength  shadow of buttons, fields, checkboxes, switches (0 = flat
     *                       controls; popups and cards keep --bk-shadow-strength)
     *   --bk-line-translucent  0 = opaque lines in the page colour, 1 = translucent ink lines that
     *                       show on any surface
     *   --bk-accent-light   0 = dark accent fills with white text (light theme), 1 = light accent
     *                       fills with dark text
     *   --bk-current-tint   current nav item and checked segment: 0 = neutral, 1 = accent tint
     *   --bk-canvas-chroma  how much colour the canvas gives the light page and its surfaces
     *                       (0 = grey, 0.35 = default, a hint of the canvas; 1 = the full canvas)
     *   --bk-field-fill     field background: 0 = surface, 1 = page colour (a well)
     *   --bk-glow-strength  coloured glow under solid buttons (0 = none, 1 = clear)
     *   --bk-gradient       accent fills (solid accent buttons, solid accent chips, bars) run
     *                       from --bk-accent to --bk-accent-2 (0 = flat, 1 = gradient)
     *   --bk-gradient-angle direction of the accent gradients (default 120deg)
     * Optional, unset by default (components fall back to the default):
     *   --bk-radius-control    corners of buttons, fields, segmented controls (default --bk-radius-md)
     *   --bk-radius-chip       corners of chips (default --bk-radius-sm; a pill: --bk-radius-full)
     *   --bk-radius-container  corners of cards, surfaces, alerts, panels (default --bk-radius-lg)
     *   --bk-label-transform   field labels, fact labels, table heads, nav group labels (default none)
     *   --bk-label-tracking    their letter spacing (default normal)
     *   --bk-label-weight      their weight (default --bk-weight-medium)
     *   --bk-label-size, --bk-label-color  size and colour of field and fact labels
     *   --bk-group-label-transform|tracking|weight|size|color  labels over a group: nav group
     *                          labels, table heads, menu labels, listbox and command menu groups
     *                          (transform, tracking, weight fall back to the --bk-label-* knobs)
     *   --bk-control-weight    text weight of buttons, segments, tabs, chips (default medium)
     *   --bk-padding-container padding of cards (default --bk-space-5)
     *   --bk-radius-row        corners of rows: nav items, list and menu rows (default --bk-radius-sm)
     *   Type roles: display (hero, display text), heading, body, label (labels, eyebrows), mono.
     *   Each role takes optional knobs; an unset one falls back: display → heading → body.
     *   --bk-font-display|heading|label   font family (--bk-font is the body font)
     *   --bk-weight-display|heading|body  weight (heading default --bk-weight-semibold; body regular)
     *   --bk-style-display|heading        font-style: italic for an editorial look (default normal)
     *   --bk-transform-display|heading    text-transform (default none)
     *   --bk-features|-display|-heading   font-feature-settings of body, display and heading text
     *                                     (default normal): "ss01", "tnum", "case"
     *   The tracking and leading of each role are the declared --bk-tracking-* and --bk-leading-*.
     *   Components read the leading through --bk-line-height-*: the line in whole pixels.
     *   --bk-focus-color       colour of the keyboard focus ring and the focused field border
     *                          (default --bk-accent-solid)
     * Looks made of the knobs of form: looks.ts; palettes of the colours and their knobs: palettes.ts.
     */
    --bk-space-scale: 1;
    --bk-section-scale: 1;
    --bk-control-scale: 1;
    --bk-line-strength: 1;
    --bk-motion: 1;
    --bk-contrast: 0;
    --bk-tint: 0;
    --bk-control-shadow-strength: 1;
    --bk-line-translucent: 0;
    --bk-accent-light: 0;
    --bk-current-tint: 0;
    --bk-canvas-chroma: 0.35;
    --bk-field-fill: 0;
    --bk-glow-strength: 0;
    --bk-gradient: 0;
    --bk-gradient-angle: 120deg;

    /* Type */
    --bk-font: "Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
    --bk-font-mono: "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    --bk-text-scale: 1;

    /* Line heights and tracking. The sizes and type registers scale: they are in the scope block below. */
    --bk-leading: 1.5;
    --bk-leading-tight: 1.25;
    --bk-leading-solid: 1;
    --bk-leading-display: 1.1;
    --bk-leading-heading: 1.25;
    --bk-leading-body: var(--bk-leading);
    --bk-tracking-display: -0.02em;
    --bk-tracking-heading: -0.02em;
    --bk-tracking-body: 0;
    --bk-tracking-label: 0.06em; /* uppercase eyebrows and group labels */
    /* Measures: comfortable line lengths */
    --bk-measure-prose: 68ch;
    --bk-measure-lead: 56ch;
    --bk-measure-display: 24ch;
    --bk-measure-subtitle: 76ch; /* one-line subtitles under a page title */
    --bk-measure-min: 16ch;      /* narrowest a text column gets before its neighbour wraps below it */
    --bk-weight-regular: 400;
    --bk-weight-medium: 500;
    --bk-weight-semibold: 600;
    --bk-weight-bold: 700;

    /* Space: 4px grid */
    /* Role spacing: use these between things, the numbered steps inside things */
    /* Row padding: vertical padding of rows in lists, menus, tables, panels (--bk-row-pad below) */
    /* Selectable rows (listbox and select options, menu items, nav items, command-menu options) share one geometry. */

    /* Radius: the steps scale (scope block below) */
    --bk-radius-full: 999px;

    /* Lines: hairlines around things, bars that mark the current tab or nav item */
    --bk-border-width: 1px;
    --bk-indicator-width: 2px;

    /* Smallest interactive target (WCAG 2.5.8) */
    --bk-target-min: 24px;
    /* Safe areas of the device (notch, home bar, rounded corners), in logical directions. Regions at a screen edge
       (shell header, status bar, bottom nav, sheets, full dialogs, toasts, lightbox) pad themselves with them.
       They need viewport-fit=cover in the viewport meta tag; without it they are 0. */
    --bk-safe-top: env(safe-area-inset-top, 0px);
    --bk-safe-bottom: env(safe-area-inset-bottom, 0px);
    --bk-safe-start: env(safe-area-inset-left, 0px);
    --bk-safe-end: env(safe-area-inset-right, 0px);
    /* The height of the on-screen keyboard over the layout viewport (set by the viewport helper; 0 without it).
       Footers at the bottom edge (composer, sheet footers, action bar, bottom nav) lift by it. */
    --bk-keyboard-inset: 0px;
    /* A loading visual (spinner, skeleton, busy veil) shows after the delay and stays at least the minimum, so a fast
       answer does not flash. 0 turns it off. Read through a probe (internal/loading.ts). */
    --bk-loading-delay: 200ms;
    --bk-loading-min: 400ms;
    --bk-target-floor: 24px; /* the WCAG 2.5.8 minimum, also on touch: controls never get smaller, at any --bk-control-scale */

    /* Count badges in tabs, segments, nav items and buttons */
    --bk-count-size: 18px;
    --bk-count-padding: 5px;

    /*
     * Focus (the ring colour is derived, see below). Keyboard focus is an outline in the accent:
     * outside a standalone control (--bk-focus-offset), inside items of lists and menus that clip
     * their overflow (--bk-focus-offset-inset).
     */
    --bk-focus-width: 2px;
    --bk-focus-offset: 2px;
    /* Interaction states (see AGENTS.md "Interaction states") */
    --bk-disabled-opacity: 0.5;
    --bk-focus-offset-inset: -2px;

    /* Effects: backdrop-filter values. --bk-blur-scrim behind modals, --bk-glass under translucent sticky bars */
    --bk-blur-scrim: blur(3px);
    --bk-glass: blur(14px) saturate(1.4);

    /* Motion: easings (the durations scale with --bk-motion: scope block below) */
    --bk-ease: cubic-bezier(0.2, 0, 0, 1);
    --bk-ease-enter: cubic-bezier(0, 0, 0, 1);
    --bk-ease-exit: cubic-bezier(0.3, 0, 1, 1);
    --bk-ease-emphasized: cubic-bezier(0.05, 0.7, 0.1, 1);

    /* Layers (top-layer elements such as dialogs and popovers need none) */
    --bk-z-sticky: 10;
    --bk-z-dropdown: 100;

    /* Layout widths and heights */
    --bk-width-page: 1200px;
    --bk-width-narrow: 720px;   /* a reading column (bk-page-section width="narrow") */
    --bk-width-wide: 1440px;    /* bk-page-section width="wide" */
    --bk-width-sidebar: 248px;
    --bk-width-panel: 320px;
    --bk-dialog-width-sm: 400px;
    --bk-dialog-width-md: 560px;
    --bk-dialog-width-lg: 800px;
    --bk-drawer-size-sm: 320px;
    --bk-drawer-size-md: 400px;
    --bk-drawer-size-lg: 560px;
    --bk-avatar-size-xs: 20px;
    --bk-avatar-size-sm: 24px;
    --bk-avatar-size-md: 32px;
    --bk-avatar-size-lg: 40px;
    --bk-avatar-size-xl: 56px;
    /* Anchored popups. Widths: tooltip, menu and chart tooltip, popover and toast. Heights: select list, menu, popover */
    /* Below this viewport width a popover or menu opens as a bottom sheet (0 = never). Read once when it opens. */
    --bk-sheet-below: 40rem;
    --bk-popup-min-width: 180px;
    --bk-popup-width-sm: 280px;
    --bk-popup-width-md: 320px;
    --bk-popup-width-lg: 360px;
    --bk-popup-width-xl: 460px;  /* a menu of long entries: a name with a second line */
    --bk-popup-height-sm: 320px;
    --bk-popup-height-md: 360px;
    --bk-popup-height-lg: 480px;

    /*
     * App frame (bk-shell-app). The frame exists once per app, so its values are global; the shell
     * only reads them. Widths: --bk-width-sidebar, --bk-width-panel (aside), --bk-width-page (page
     * max width); header height: --bk-height-header (below the breakpoint of the shell the optional
     * --bk-height-header-narrow, unset: --bk-height-header). Unset optional ones fall back as noted.
     *   --bk-app-header-bg       header background (unset: --bk-app-bg); glass: --bk-surface-glass
     *   --bk-app-header-backdrop header backdrop-filter (unset: none); glass: --bk-glass
     *   --bk-app-header-shadow   shadow under the header (unset: none)
     *   --bk-app-header-width    width of the header content, in the middle (unset: the full width);
     *                            a site sets var(--bk-width-page): the header lines up with its sections
     *                            (not with a sidebar: the header then starts at the sidebar)
     *   --bk-app-centered-media-bg  media area of bk-shell-centered (unset: --bk-layer-sunken-bg)
     *   --bk-app-aside-bg        docked aside (unset: --bk-app-bg)
     *   --bk-app-aside-border    line before the aside (unset: --bk-line)
     *   --bk-app-footer-border   line above the footer (unset: --bk-line)
     *   --bk-app-footer-bg       footer background (unset: transparent)
     *   --bk-app-content-bg      background of the main content (unset: transparent, the app background)
     *   --bk-app-content-radius  its corner towards header and sidebar (unset: 0)
     *   --bk-app-footer-padding-inline  footer, for a page without padding of its own (unset: the page padding)
     *   --bk-app-statusbar-bg    status bar (unset: --bk-app-bg)
     *   --bk-app-bar-fg          text of footer and status bar (unset: --bk-text-muted)
     *   --bk-app-rail-width      collapsed sidebar (unset: icons stay where they are expanded)
     *   --bk-app-bottom-nav-*    bottom bar of nav-placement="bottom": bg (unset: the status bar bg), border
     *                            (unset: the status bar border), fg, current-fg, hover, pressed, height, icon-size,
     *                            font-size, gap (unset: the nav item values)
     */
    --bk-app-viewport-height: 100dvh; /* a frame the app lives in (embedded preview) sets its height */
    --bk-app-frame-width: none; /* centres the header content, and the body of an app with a sidebar */
    --bk-app-sidebar-bg: transparent;
    --bk-app-centered-width: var(--bk-dialog-width-sm); /* content column of bk-shell-centered */
  }


  /*
   * Derived colours. Declared on :root AND on every theme or scope root: the browser computes custom
   * properties where they are declared, so overriding a base colour on a subtree (data-theme or
   * data-bk-scope) re-derives everything inside it. Override any derived token directly if needed.
   */
  :root, [data-theme], [data-bk-scope] {
    /*
     * Sizes that scale with --bk-text-scale or --bk-radius-scale, and the tokens made from them. They are
     * declared here only, on every theme and scope root, so the knobs work on a subtree. To change one of
     * them for a subtree, set a knob, or set the token on the element that has data-theme or data-bk-scope:
     * a value from an ancestor does not pass a theme or scope root.
     */
    --bk-text-2xs: calc(11px * var(--bk-text-scale));
    --bk-text-xs: calc(12px * var(--bk-text-scale));
    --bk-text-sm: calc(13px * var(--bk-text-scale));
    --bk-text-md: calc(14px * var(--bk-text-scale));
    --bk-text-lg: calc(16px * var(--bk-text-scale));
    --bk-text-xl: calc(20px * var(--bk-text-scale));
    --bk-text-2xl: calc(24px * var(--bk-text-scale));
    --bk-text-3xl: calc(30px * var(--bk-text-scale));

    /* Type registers: name the role, not the size (headings, lead paragraphs, small print) */
    --bk-type-display: calc(40px * var(--bk-text-scale));
    --bk-type-h1: var(--bk-text-3xl);
    --bk-type-h2: var(--bk-text-2xl);
    --bk-type-h3: var(--bk-text-xl);
    --bk-type-page: var(--bk-text-2xl); /* title of an app page (page header): quieter than a document h1 */
    --bk-type-lead: var(--bk-text-lg);
    --bk-type-body: var(--bk-text-md);
    --bk-type-small: var(--bk-text-sm);
    --bk-heading-wrap: balance; /* text-wrap of headings: even lines, no single word on the last line */
    --bk-body-wrap: pretty; /* text-wrap of running text: no orphan on the last line */
    --bk-type-eyebrow: var(--bk-text-xs); /* uppercase eyebrows and group labels, with --bk-tracking-label */
    /*
     * Line heights in whole pixels: the leading of a role (--bk-leading-*) times the size of the text, rounded
     * up. A line of 19.5px puts all that follows on half a pixel, and edges and centred parts then blur. Use these
     * for line-height and for heights that follow a line; 1em is the size of the element that uses them.
     */
    --bk-line-height-body: round(up, calc(var(--bk-leading-body) * 1em), 1px);
    --bk-line-height-tight: round(up, calc(var(--bk-leading-tight) * 1em), 1px);
    --bk-line-height-heading: round(up, calc(var(--bk-leading-heading) * 1em), 1px);
    --bk-line-height-display: round(up, calc(var(--bk-leading-display) * 1em), 1px);
    --bk-row-height: calc(32px * var(--bk-text-scale) * var(--bk-control-scale)); /* minimum height of a selectable row at the default size */
    --bk-radius-xs: calc(4px * var(--bk-radius-scale));
    --bk-radius-sm: calc(6px * var(--bk-radius-scale));
    --bk-radius-md: calc(8px * var(--bk-radius-scale));
    --bk-radius-lg: calc(12px * var(--bk-radius-scale));
    --bk-radius-xl: calc(16px * var(--bk-radius-scale));
    /* Controls and icons are a whole, even number of pixels at every scale: an icon in the middle of a control then
       sits on whole pixels, and its lines are sharp (19.2px in 33.6px puts every icon on a different half pixel). */
    --bk-control-sm: max(round(calc(28px * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));
    --bk-control-md: max(round(calc(36px * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));
    --bk-control-lg: max(round(calc(44px * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));

    /* Icons grow with the text scale, like the controls they sit in */
    --bk-icon-xs: round(calc(12px * var(--bk-text-scale)), 2px);
    --bk-icon-sm: round(calc(16px * var(--bk-text-scale)), 2px);
    --bk-icon-md: round(calc(20px * var(--bk-text-scale)), 2px);
    --bk-icon-lg: round(calc(24px * var(--bk-text-scale)), 2px);
    /* Icons inside controls, per control size: every control of one size shows the same icon size */
    --bk-control-icon-sm: var(--bk-icon-sm);
    --bk-control-icon-md: var(--bk-icon-sm);
    --bk-control-icon-lg: var(--bk-icon-md);
    --bk-height-header: calc(var(--bk-control-md) + var(--bk-space-5)); /* 56px at the default scale */
    --bk-row-radius: var(--bk-radius-row, var(--bk-radius-sm));
    --bk-app-bar-font-size: var(--bk-type-small); /* footer, status bar */
    /* Space and motion (they scale with --bk-space-scale and --bk-motion), and the tokens made from them */
    --bk-space-1: calc(4px * var(--bk-space-scale));
    --bk-space-5: calc(20px * var(--bk-space-scale));
    --bk-space-2: calc(8px * var(--bk-space-scale));
    --bk-space-6: calc(24px * var(--bk-space-scale));
    --bk-duration-fast: calc(120ms * var(--bk-motion));
    --bk-space-16: calc(64px * var(--bk-space-scale));
    --bk-space-10: calc(40px * var(--bk-space-scale));
    --bk-space-12: calc(48px * var(--bk-space-scale));
    --bk-space-3: calc(12px * var(--bk-space-scale));
    --bk-space-4: calc(16px * var(--bk-space-scale));
    --bk-duration: calc(200ms * var(--bk-motion));
    --bk-duration-slow: calc(320ms * var(--bk-motion));
    --bk-space-8: calc(32px * var(--bk-space-scale));
    --bk-space-2-5: calc(10px * var(--bk-space-scale));
    --bk-space-1-5: calc(6px * var(--bk-space-scale));
    --bk-space-0: calc(2px * var(--bk-space-scale));
    --bk-space-inline: var(--bk-space-2);   /* icon to label, items in a row */
    --bk-space-cluster: var(--bk-space-2);  /* buttons in a group, chips */
    --bk-space-lines: var(--bk-space-1);    /* lines of one block: a caption and its content */
    --bk-space-flow: var(--bk-space-4);     /* paragraphs, form fields */
    --bk-space-components: var(--bk-space-6); /* cards, tables, figures in a page */
    --bk-space-section: round(calc(var(--bk-space-12) * var(--bk-section-scale)), 1px); /* page sections */
    --bk-row-pad: var(--bk-space-2); /* block padding of a row */
    --bk-row-pad-inline: var(--bk-space-2);
    --bk-row-gap: var(--bk-space-inline); /* icon, label and trailing content */
    --bk-row-spacing: var(--bk-space-0); /* between rows, so adjacent highlights stay apart */
    --bk-app-region-padding: var(--bk-space-4); /* header, sidebar, drawers; below the breakpoint the optional --bk-app-region-padding-narrow */
    --bk-app-header-gap: var(--bk-space-3);
    --bk-app-header-end-gap: var(--bk-space-cluster);
    --bk-app-nav-offset: var(--bk-space-4); /* top nav from the brand */
    --bk-app-bar-padding-block: var(--bk-space-2); /* status bar, sidebar footer, drawer footer */
    --bk-app-statusbar-padding-inline: var(--bk-app-region-padding); /* lines up with header and sidebar */
    --bk-app-statusbar-gap: var(--bk-space-4); /* facts side by side: clearly more than a word space */
    --bk-app-footer-padding-block: var(--bk-space-4);
    --bk-app-drawer-width: calc(var(--bk-width-sidebar) + var(--bk-space-8)); /* navigation drawer; the aside drawer is --bk-width-panel */
    --bk-app-drawer-gap: var(--bk-space-4);
    --bk-app-centered-gap: var(--bk-space-components);
    --bk-app-aside-padding: var(--bk-space-5);
    --bk-app-aside-min: 240px; /* an aside-resizable aside: the narrowest and widest the user can drag it */
    --bk-app-aside-max: 640px;
    --bk-app-page-padding-block-start: var(--bk-space-8);
    --bk-app-page-padding-block-end: var(--bk-space-8);
    --bk-app-page-padding-inline: var(--bk-space-8); /* also the footer's */
    --bk-app-page-padding-narrow: var(--bk-space-4);
    --bk-app-page-gap: var(--bk-space-components); /* between the parts of a page */
    /* Lightness of the base at this level: --bk-bg-light/-dark on the page; one level up, the colour
       of a raised surface (white in light mode, one lift lighter in dark mode). */
    --bk-base-light: calc(var(--bk-bg-light) + var(--bk-level) * (1 - var(--bk-bg-light)));
    --bk-base-dark: calc(var(--bk-bg-dark) + var(--bk-level) * var(--bk-surface-lift));
    /* Hue and chroma of the light page (--bk-canvas) and of the dark page and the text (--bk-ink); default: tints of the neutral.
       The formula caps the chroma, so a page stays a page (and its greys keep their contrast) with any colour.
       --bk-canvas-chroma scales it: by default the light page takes only a hint of the canvas. */
    --bk-canvas-tint: oklch(from var(--bk-canvas, oklch(from var(--bk-neutral) l calc(c * 0.15) h)) l calc(min(c, 0.035) * var(--bk-canvas-chroma)) h);
    --bk-ink-tint: oklch(from var(--bk-ink, oklch(from var(--bk-neutral) l calc(c * 0.5) h)) l min(c, 0.07) h);
    /*
     * The roles stay the same in both themes: the canvas is the page, the ink the text. A base colour
     * can be light-dark(light, dark): every formula takes the value of its theme.
     * The canvas as the dark page: little chroma, and least for yellow, olive and orange, which turn
     * brown and look dirty when they are dark. Cool hues (navy, petrol, violet) keep more.
     * A dark band (bk-page-section band="ink") sets --bk-dark-true: 1 and keeps the chroma of its colour.
     */
    --bk-canvas-dark: oklch(from var(--bk-canvas, oklch(from var(--bk-neutral) l calc(c * 0.5) h)) l calc(min(c, calc(0.035 + 0.035 * var(--bk-dark-true, 0))) * (var(--bk-dark-true, 0) + (1 - var(--bk-dark-true, 0)) * (1 - 0.8 * max(0, cos((h - 85) * 1deg))))) h);
    /* The dark values of some roles, in both themes: the dark theme takes them, and the media surfaces
       (--bk-media-*) take them in the light theme too. */
    --bk-dark-surface-modal: oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 2.5 * var(--bk-surface-lift)) min(calc(c * 1.3), 0.045) h);
    --bk-dark-text: oklch(from var(--bk-ink, oklch(from var(--bk-neutral) l calc(c * 0.5) h)) max(0.93, l) calc(min(c, 0.025) * (1 - 0.8 * max(0, cos((h - 85) * 1deg)))) h);
    --bk-dark-text-muted: oklch(from var(--bk-neutral) max(calc(0.74 + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.52)) calc(c * 0.8) h);
    /* Surfaces, page background up to floating layers */
    --bk-bg: light-dark(oklch(from var(--bk-canvas-tint) var(--bk-base-light) c h), oklch(from var(--bk-canvas-dark) var(--bk-base-dark) c h));
    --bk-surface: light-dark(oklch(from var(--bk-neutral) 1 0 h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + var(--bk-surface-lift)) min(calc(c * 1.2), 0.045) h));
    --bk-surface-2: light-dark(oklch(from var(--bk-canvas-tint) calc(var(--bk-base-light) - 0.02) min(calc(c * 1.67), 0.025) h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 0.08) min(calc(c * 1.3), 0.045) h));
    --bk-surface-3: light-dark(oklch(from var(--bk-canvas-tint) calc(var(--bk-base-light) - 0.055) min(calc(c * 2.33), 0.03) h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 0.13) min(calc(c * 1.5), 0.045) h));
    --bk-surface-float: light-dark(oklch(from var(--bk-neutral) 1 0 h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 2 * var(--bk-surface-lift)) min(calc(c * 1.3), 0.045) h));
    --bk-surface-modal: light-dark(oklch(from var(--bk-neutral) 1 0 h), var(--bk-dark-surface-modal));
    --bk-scrim: light-dark(oklch(from var(--bk-neutral) 0.2 c h / 0.4), oklch(0 0 0 / 0.6));

    /* Fill behind progress: meter, progress bar, switch when off */
    --bk-track: var(--bk-surface-3);

    /* Count badges */
    --bk-count-bg: var(--bk-surface-3);
    --bk-count-fg: var(--bk-text-muted);
    --bk-count-selected-bg: var(--bk-accent-soft);
    --bk-count-selected-fg: var(--bk-accent-text);

    /* Text */
    /* Headings take the ink in light (its own colour, at most L 0.3), the text colour in dark. */
    --bk-text-heading: light-dark(oklch(from var(--bk-ink, var(--bk-text)) min(l, 0.3) min(c, 0.12) h), var(--bk-text));
    /* Text in light takes the ink; text in dark the canvas. Muted text in dark stays clear of a lighter dark page. */
    --bk-text: light-dark(oklch(from var(--bk-ink-tint) 0.22 min(calc(c * 1.6), 0.09) h), var(--bk-dark-text));
    --bk-text-muted: light-dark(oklch(from var(--bk-neutral) min(calc(0.46 - 0.1 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.525)) c h), var(--bk-dark-text-muted));
    --bk-text-faint: light-dark(oklch(from var(--bk-neutral) min(calc(0.53 - 0.12 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.455)) calc(c * 0.8) h), oklch(from var(--bk-neutral) max(calc(0.64 + 0.14 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) calc(c * 0.8) h)); /* >= 4.5:1 on surface: placeholders */

    /* Lines. --bk-line-strength-used: the line strength in effect; --bk-contrast: 1 makes it at least 2. */
    --bk-line-strength-used: calc(var(--bk-line-strength) + var(--bk-contrast) * max(0, 2 - var(--bk-line-strength)));
    --bk-line: light-dark(oklch(from var(--bk-neutral) calc((var(--bk-base-light) - 0.075 * var(--bk-line-strength-used)) + (0.2 - (var(--bk-base-light) - 0.075 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.35) h / calc(1 - var(--bk-line-translucent) * (1 - 0.075 * var(--bk-line-strength-used) / (var(--bk-base-light) - 0.2)))), oklch(from var(--bk-neutral) calc((var(--bk-base-dark) + 0.14 * var(--bk-line-strength-used)) + (0.98 - (var(--bk-base-dark) + 0.14 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.65) h / calc(1 - var(--bk-line-translucent) * (1 - 0.14 * var(--bk-line-strength-used) / (0.98 - var(--bk-base-dark))))));
    --bk-line-strong: light-dark(oklch(from var(--bk-neutral) min(calc(0.64 - 0.14 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.345)) calc(c * 0.7) h), oklch(from var(--bk-neutral) max(calc(0.53 + 0.12 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.39)) calc(c * 0.8) h)); /* >= 3:1 on surface: the border of fields, checkboxes, outline buttons and segmented tracks */
    --bk-line-mid: light-dark(oklch(from var(--bk-neutral) calc((var(--bk-base-light) - 0.145 * var(--bk-line-strength-used)) + (0.2 - (var(--bk-base-light) - 0.145 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.5) h / calc(1 - var(--bk-line-translucent) * (1 - 0.145 * var(--bk-line-strength-used) / (var(--bk-base-light) - 0.2)))), oklch(from var(--bk-neutral) calc((var(--bk-base-dark) + 0.23 * var(--bk-line-strength-used)) + (0.98 - (var(--bk-base-dark) + 0.23 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.8) h / calc(1 - var(--bk-line-translucent) * (1 - 0.23 * var(--bk-line-strength-used) / (0.98 - var(--bk-base-dark)))))); /* frames of elements identified by their content: keycaps, dashed areas, table cells */
    /* Scroll bars: thin, no arrow buttons, in line colours. scrollbar-color inherits, also into shadow roots;
       the block sets it here so a theme or scope root computes it again. */
    --bk-scrollbar-thumb: var(--bk-line-mid);
    --bk-scrollbar-track: transparent;
    scrollbar-color: var(--bk-scrollbar-thumb) var(--bk-scrollbar-track);
    --bk-line-hover: light-dark(oklch(from var(--bk-neutral) calc(var(--bk-base-light) - 0.3) calc(c * 0.8) h), oklch(from var(--bk-neutral) calc(var(--bk-base-dark) + 0.34) calc(c * 0.8) h)); /* hovered border of fields, checkboxes, switches: clearly stronger than --bk-line-strong */

    --bk-line-ink: light-dark(oklch(from var(--bk-neutral) 0.2 c h / calc(0.16 + 0.14 * var(--bk-contrast))), oklch(1 0 0 / calc(0.18 + 0.14 * var(--bk-contrast)))); /* edge over content: a colour stays clean, white shows on a light page and black on a dark one */

    /* Interaction overlays, layered over any surface */
    --bk-hover: light-dark(oklch(from var(--bk-neutral) 0.2 c h / 0.05), oklch(1 0 0 / 0.06));
    --bk-thumb: oklch(1 0 0); /* knobs on tracks (switch) */
    --bk-pressed: light-dark(oklch(from var(--bk-neutral) 0.2 c h / 0.1), oklch(1 0 0 / 0.11));
    /* Neutral selected state (current row, chosen item): stronger than hover, never reads as the accent */
    --bk-selected: light-dark(oklch(from var(--bk-neutral) 0.2 c h / 0.08), oklch(1 0 0 / 0.1));

    /* Translucent surface for sticky bars; pair with backdrop-filter: var(--bk-glass) */
    --bk-surface-glass: oklch(from var(--bk-surface) l c h / 0.78);

    /* Media viewer (lightbox, video): dark in both themes, so photos look the same in light and dark.
       The surfaces take the colours of the dark theme of the app (its canvas, ink and lightness knobs). */
    --bk-media-backdrop: oklch(from var(--bk-canvas-dark) var(--bk-bg-dark) c h / 0.94);
    --bk-on-media: var(--bk-dark-text);
    --bk-on-media-muted: var(--bk-dark-text-muted);
    --bk-media-control-bg: oklch(from var(--bk-dark-surface-modal) l c h / 0.72); /* buttons over media, with --bk-glass */
    --bk-media-line: light-dark(transparent, var(--bk-line)); /* edge of a media surface: a dark page is as dark as the surface */

    /*
     * Elevation. One light straight above: a level at distance d casts a contact shadow
     * (y d/4, blur d/2) and an ambient one (y d, blur 2.5d, spread -d/2); d = 4, 12, 32px.
     * Intensity grows with the level and is stronger in dark, where floating layers also get a
     * 1px inset highlight on their top edge (transparent in light, so the value stays one list).
     */
${Se()}

    /*
     * Layers: what components use. Each bundles background, border and shadow, so you restyle the whole
     * depth model here (or with the knobs above) and every component follows.
     *   sunken   wells, tracks, disabled fields      raised   cards, panels, segmented thumb
     *   base     the page                            overlay  menus, popovers, listboxes, toasts
     *   sticky   app header / sidebar bars           modal    dialogs, drawers, command palette
     */
    --bk-layer-border: var(--bk-line);
    --bk-layer-sunken-bg: var(--bk-surface-2);
    --bk-layer-base-bg: var(--bk-bg);
    --bk-layer-sticky-bg: var(--bk-surface);
    --bk-layer-sticky-border: var(--bk-line);
    --bk-layer-raised-bg: var(--bk-surface);
    --bk-layer-raised-border: var(--bk-layer-border);
    --bk-layer-raised-shadow: var(--bk-elev-1);
    --bk-layer-overlay-bg: var(--bk-surface-float);
    --bk-layer-overlay-border: var(--bk-layer-border);
    --bk-layer-overlay-shadow: var(--bk-elev-2);
    --bk-layer-modal-bg: var(--bk-surface-modal);
    --bk-layer-modal-border: var(--bk-layer-border);
    --bk-layer-modal-shadow: var(--bk-elev-3);

    /* App frame surfaces (the rest of --bk-app-* is with the sizes above) */
    --bk-app-bg: var(--bk-layer-base-bg);
    --bk-app-header-border: var(--bk-line);
    --bk-app-sidebar-border: var(--bk-line);
    --bk-app-statusbar-border: var(--bk-line);

    /* Rings: shadows used as outlines (field focus halo, separation between overlapping items) */
    /* knob results: current item, field background */
    --bk-current-bg: color-mix(in oklch, var(--bk-surface-3), var(--bk-accent-soft) calc(var(--bk-current-tint) * 100%));
    --bk-current-fg: color-mix(in oklch, var(--bk-text), var(--bk-accent-text) calc(var(--bk-current-tint) * 100%));
    --bk-field-surface: color-mix(in oklch, var(--bk-surface), var(--bk-bg) calc(var(--bk-field-fill) * 100%));
    --bk-ring-focus: 0 0 0 3px oklch(from var(--bk-focus-color, var(--bk-accent-ring)) l c h / 0.14);
    /* The colour of the hint at the edge of a scroll area that has more content (bk-scroll): a shadow colour, not a box-shadow */
    --bk-shadow-edge: light-dark(oklch(from var(--bk-neutral) 0.2 c h / calc(0.2 * var(--bk-shadow-strength))), oklch(0 0 0 / calc(0.45 * var(--bk-shadow-strength))));
    /* The small shadow of controls (fields, outline buttons, checkboxes): they sit a little above the surface */
    --bk-shadow-control: 0 1px 2px light-dark(oklch(from var(--bk-neutral) 0.2 c h / calc(0.06 * var(--bk-shadow-strength) * var(--bk-control-shadow-strength))), oklch(0 0 0 / calc(0.3 * var(--bk-shadow-strength) * var(--bk-control-shadow-strength))));
    --bk-ring-separator: 0 0 0 2px var(--bk-layer-raised-bg);

    /*
     * Each base colour X gives:
     *   --bk-X-solid   fill (buttons, solid chips, switch track, progress)
     *   --bk-on-X      text/icons on the solid fill
     *   --bk-X-hover   solid fill on hover
     *   --bk-X-soft    tinted background (soft chips, selected rows)
     *   --bk-X-text    readable text in that colour on surfaces
     */
    --bk-accent-solid: light-dark(oklch(from var(--bk-accent) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${J(.56, .06)} + (0.92 - ${J(.56, .06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent) ${X} c h));
    /* focus ring and focused field border: the fill, darker when the fill is light (>= 3:1 on the page) */
    --bk-accent-ring: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.32 * var(--bk-accent-light)) c h), oklch(from var(--bk-accent-solid) max(l, calc(var(--bk-base-dark) + 0.48)) c h));
    --bk-on-accent: light-dark(oklch(from var(--bk-accent) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${Z("var(--bk-accent)")});
    --bk-accent-hover: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-solid) ${Q(.05)} c h));
    --bk-accent-soft: oklch(from var(--bk-accent-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-text: light-dark(oklch(from var(--bk-accent) calc(min(l, ${J(.48, .04)}) - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-accent) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));

    /* Press state of solid fills and links */
    --bk-accent-active: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-solid) ${Q(.09)} c h));
    /*
     * Second accent: an optional base colour --bk-accent-2 (default: the accent). Same formulas and
     * the same limits as the accent, so --bk-on-accent stays readable on both ends of the gradient.
     */
    --bk-accent-2-solid: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${J(.56, .06)} + (0.92 - ${J(.56, .06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent-2, var(--bk-accent)) ${X} c h));
    --bk-on-accent-2: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${Z("var(--bk-accent-2, var(--bk-accent))")});
    --bk-accent-2-hover: light-dark(oklch(from var(--bk-accent-2-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-2-solid) ${Q(.05)} c h));
    --bk-accent-2-active: light-dark(oklch(from var(--bk-accent-2-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-2-solid) ${Q(.09)} c h));
    --bk-accent-2-soft: oklch(from var(--bk-accent-2-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-2-text: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) calc(min(l, ${J(.48, .04)}) - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-accent-2, var(--bk-accent)) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    /* Third accent: an optional base colour --bk-accent-3 (default: the second accent). The formulas of the accent. */
    --bk-accent-3-solid: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${J(.56, .06)} + (0.92 - ${J(.56, .06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) ${X} c h));
    --bk-on-accent-3: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${Z("var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent)))")});
    --bk-accent-3-hover: light-dark(oklch(from var(--bk-accent-3-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-3-solid) ${Q(.05)} c h));
    --bk-accent-3-active: light-dark(oklch(from var(--bk-accent-3-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-3-solid) ${Q(.09)} c h));
    --bk-accent-3-soft: oklch(from var(--bk-accent-3-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-3-text: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) calc(min(l, ${J(.48, .04)}) - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    /* Gradients from the accent to the second accent (fills: --bk-on-accent on top; text: on surfaces) */
    --bk-accent-gradient: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-solid), var(--bk-accent-2-solid));
    --bk-accent-gradient-hover: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-hover), var(--bk-accent-2-hover));
    /* Accent fill: flat, or the gradient with --bk-gradient: 1 (background shorthand values) */
    --bk-accent-fill: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-solid), color-mix(in oklch, var(--bk-accent-solid), var(--bk-accent-2-solid) calc(var(--bk-gradient) * 100%)));
    --bk-accent-fill-hover: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-hover), color-mix(in oklch, var(--bk-accent-hover), var(--bk-accent-2-hover) calc(var(--bk-gradient) * 100%)));
    --bk-accent-gradient-text: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-text), var(--bk-accent-2-text));
    --bk-link: var(--bk-accent-text);
    --bk-link-hover: light-dark(oklch(from var(--bk-accent-text) calc(l - 0.08) c h), oklch(from var(--bk-accent-text) calc(l + 0.06) c h));

    --bk-success-solid: light-dark(oklch(from var(--bk-success) clamp(0.38, l, 0.5) c h), oklch(from var(--bk-success) clamp(0.66, l, 0.8) c h));
    --bk-on-success: light-dark(oklch(1 0 0), oklch(from var(--bk-success) 0.18 calc(c * 0.2) h));
    --bk-success-hover: light-dark(oklch(from var(--bk-success-solid) calc(l - 0.05) c h), oklch(from var(--bk-success-solid) calc(l + 0.05) c h));
    --bk-success-soft: oklch(from var(--bk-success-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-success-text: light-dark(oklch(from var(--bk-success) calc(0.42 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-success) 0.82 c h));

    /* Warning fills stay bright in both themes, so their text is dark in both */
    --bk-warning-solid: light-dark(oklch(from var(--bk-warning) clamp(0.7, l, 0.84) c h), oklch(from var(--bk-warning) clamp(0.74, l, 0.86) c h));
    --bk-on-warning: oklch(from var(--bk-warning) 0.22 calc(c * 0.3) h);
    --bk-warning-hover: oklch(from var(--bk-warning-solid) calc(l - 0.05) c h);
    --bk-warning-soft: oklch(from var(--bk-warning-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.12 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-warning-text: light-dark(oklch(from var(--bk-warning) calc(0.45 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-warning) 0.86 c h));

    --bk-danger-solid: light-dark(oklch(from var(--bk-danger) clamp(0.38, l, ${J(.54, .05)}) c h), oklch(from var(--bk-danger) clamp(0.66, l, 0.8) c h));
    --bk-on-danger: light-dark(oklch(1 0 0), oklch(from var(--bk-danger) 0.18 calc(c * 0.2) h));
    --bk-danger-hover: light-dark(oklch(from var(--bk-danger-solid) calc(l - 0.05) c h), oklch(from var(--bk-danger-solid) calc(l + 0.05) c h));
    --bk-danger-soft: oklch(from var(--bk-danger-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-danger-text: light-dark(oklch(from var(--bk-danger) calc(0.46 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-danger) 0.8 c h));

    --bk-info-solid: light-dark(oklch(from var(--bk-info) clamp(0.38, l, 0.5) c h), oklch(from var(--bk-info) clamp(0.66, l, 0.8) c h));
    --bk-on-info: light-dark(oklch(1 0 0), oklch(from var(--bk-info) 0.18 calc(c * 0.2) h));
    --bk-info-hover: light-dark(oklch(from var(--bk-info-solid) calc(l - 0.05) c h), oklch(from var(--bk-info-solid) calc(l + 0.05) c h));
    --bk-info-soft: oklch(from var(--bk-info-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-info-text: light-dark(oklch(from var(--bk-info) calc(0.44 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-info) 0.84 c h));

    /*
     * Attention: an optional base colour --bk-attention (default: the accent) for "this waits for
     * you" (a question, an approval, something new), apart from warning (a risk). Same formulas and
     * limits as the other status colours, so white text on its fill keeps >= 4.5:1.
     */
    --bk-attention-solid: light-dark(oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) clamp(0.38, l, ${J(.5, .05)}) c h), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) clamp(0.66, l, 0.8) c h));
    --bk-on-attention: light-dark(oklch(1 0 0), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) 0.18 calc(c * 0.2) h));
    --bk-attention-hover: light-dark(oklch(from var(--bk-attention-solid) calc(l - 0.05) c h), oklch(from var(--bk-attention-solid) calc(l + 0.05) c h));
    --bk-attention-soft: oklch(from var(--bk-attention-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-attention-text: light-dark(oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) calc(${J(.46, .04)} - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) 0.84 c h));

    /* Neutral as a tone (solid/soft buttons): a fill in the text colour, the surface on top */
    --bk-neutral-solid: light-dark(oklch(from var(--bk-neutral) 0.28 calc(c * 0.8) h), oklch(from var(--bk-neutral) 0.9 calc(c * 0.35) h));
    --bk-on-neutral: light-dark(oklch(1 0 0), oklch(from var(--bk-neutral) 0.17 calc(c * 0.5) h));
    --bk-neutral-hover: light-dark(oklch(from var(--bk-neutral-solid) calc(l + 0.08) c h), oklch(from var(--bk-neutral-solid) calc(l - 0.06) c h));
    --bk-neutral-soft: oklch(from var(--bk-neutral-solid) l c h / calc(0.09 * (1 + 0.8 * var(--bk-contrast))));
    --bk-neutral-text: var(--bk-text);

    /* Category colours (the hue attribute of chips, badges, avatars, icon tiles) */
${Ce()}

    /* Generic text on any solid status fill except warning (an accent fill has its own --bk-on-accent) */
    --bk-on-solid: light-dark(oklch(1 0 0), oklch(from var(--bk-neutral) 0.17 calc(c * 0.5) h));

    --bk-focus-ring: var(--bk-focus-width) solid var(--bk-focus-color, var(--bk-accent-ring));
  }

  /* scrollbar-width does not inherit: every element of the light DOM (components set it in their shadow roots). */
  :root, :root * { scrollbar-width: var(--bk-scrollbar-width, thin); }

  :root[data-theme="light"], [data-theme="light"] { color-scheme: light; }
  :root[data-theme="dark"], [data-theme="dark"] { color-scheme: dark; }

  /* Also on the scope roots: they compute the durations again from --bk-motion. */
  @media (prefers-reduced-motion: reduce) {
    :root, [data-theme], [data-bk-scope] { --bk-duration-fast: 0ms; --bk-duration: 0ms; --bk-duration-slow: 0ms; }
  }

  /* More contrast: the knob, so every derived colour follows (an app can also set it). */
  @media (prefers-contrast: more) {
    :root { --bk-contrast: 1; }
  }

  /* A modal is open (bk-dialog sets the attribute): the page does not scroll behind it and does not jump. */
  html[data-bk-scroll-locked] { overflow: hidden; scrollbar-gutter: stable; }

  /* Touch: every target is at least 44px (WCAG 2.5.5). Components extend the hit area, not the visible control. */
  @media (pointer: coarse) {
    :root { --bk-target-min: 44px; --bk-field-font-min: 16px; } /* iOS zooms into a field with text below 16px */
  }
}
`;
function Te(e = globalThis.document) {
	if (!e?.head || e.querySelector("[data-bk-tokens]")) return;
	let t = e.createElement("style");
	t.setAttribute("data-bk-tokens", ""), t.textContent = we, e.head.prepend(t);
}
// dist/internal/server.js
function Ee(e) {
	return new ResizeObserver(e);
}
function De(e) {
	return new MutationObserver(e);
}
function Oe(e) {
	return e;
}
var $ = /* @__PURE__ */ new WeakSet(), ke = "hydrate-internals-";
function Ae(e) {
	let t = e.prototype;
	if ($.has(t)) return;
	$.add(t);
	let n = t.createRenderRoot;
	t.createRenderRoot = function() {
		let e = this.shadowRoot;
		if (!e) return n.call(this);
		for (let e of this.getAttributeNames()) e.startsWith(ke) && (this.removeAttribute(e.slice(18)), this.removeAttribute(e));
		return e.replaceChildren(), s(e, this.constructor.elementStyles), e;
	};
}
// dist/internal/define.js
function je(e, t) {
	Te(), customElements.get(e) || (Ae(t), customElements.define(e, t));
}
export { a as _, Te as a, we as c, be as d, M as f, o as g, he as h, Ee as i, G as l, ye as m, Oe as n, q as o, me as p, De as r, K as s, je as t, N as u };
