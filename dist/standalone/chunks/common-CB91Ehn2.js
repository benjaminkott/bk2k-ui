import "./look-DOEVNJBy.js";
import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { $, K as t, S, U as i, W as a, Y as o, Z as s, _ as c, c as n, ct as u, d, et as p, f, h as r, it as h, m as ee, ot as g, rt as _, t as te, tt as v, x as ne, z as re } from "./base-BmP-RTiA.js";
import { g as ie, i as ae, s as oe, v as se } from "./state-C5jUTwtS.js";
// dist/internal/late/bk-icon.js
var ce = { icons: () => import("./load-DQSiKtIQ.js") }, 
// dist/components/bk-icon.js
le = class extends o {
	static properties = {
		name: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		size: { reflect: !0 },
		spin: {
			type: Boolean,
			reflect: !0,
			useDefault: !0
		},
		tone: { reflect: !0 },
		muted: {
			type: Boolean,
			reflect: !0
		}
	};
	off;
	internals = this.attachInternals();
	constructor() {
		super(), this.name = "", this.label = "", this.muted = !1, this.spin = !1;
	}
	static styles = [c, u`
    :host {
      display: inline-flex; flex: none; vertical-align: middle;
      width: var(--bk-icon-size, 1em); height: var(--bk-icon-size, 1em);
      /* currentColor on color is the colour of the text around it. */
      --_bk-icon-c: currentColor; color: var(--bk-icon-color, var(--_bk-icon-c));
    }
    :host([muted]) { --_bk-icon-c: var(--bk-text-muted); }
    :host([tone="neutral"]) { --_bk-icon-c: var(--bk-text); }
    :host([tone="accent"]) { --_bk-icon-c: var(--bk-accent-text); }
    :host([tone="info"]) { --_bk-icon-c: var(--bk-info-text); }
    :host([tone="success"]) { --_bk-icon-c: var(--bk-success-text); }
    :host([tone="warning"]) { --_bk-icon-c: var(--bk-warning-text); }
    :host([tone="danger"]) { --_bk-icon-c: var(--bk-danger-text); }
    :host([tone="attention"]) { --_bk-icon-c: var(--bk-attention-text); }
    :host([size="xs"]) { --bk-icon-size: var(--bk-icon-xs); }
    :host([size="sm"]) { --bk-icon-size: var(--bk-icon-sm); }
    :host([size="md"]) { --bk-icon-size: var(--bk-icon-md); }
    :host([size="lg"]) { --bk-icon-size: var(--bk-icon-lg); }
    :host([size="xl"]) { --bk-icon-size: var(--bk-icon-xl); }
    svg { width: 100%; height: 100%; display: block; }
    /* An SVG with its own fill (a stroke icon has fill="none") keeps it; its stroke stays as the SVG sets it. */
    svg:not([fill]) { fill: currentColor; }
    :host([spin]) svg { animation: bk-icon-spin var(--bk-icon-spin-duration, calc(3 * var(--bk-duration-slow))) linear infinite; }
    @keyframes bk-icon-spin { to { transform: rotate(1turn); } }
    @media (prefers-reduced-motion: reduce) { :host([spin]) svg { animation: none; } }
  `];
	willUpdate(e) {
		if (e.has("name") && this.name && !f(this.name) && et(this.name, this), !e.has("label")) return;
		let t = this.internals;
		t.role = this.label ? "img" : null, t.ariaLabel = this.label || null, t.ariaHidden = this.label ? null : "true";
	}
	connectedCallback() {
		super.connectedCallback(), this.off = ee(() => {
			f(this.name) !== this.shown && this.requestUpdate();
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.off?.();
	}
	shown;
	render() {
		return this.shown = f(this.name), function(e) {
			let t = f(e);
			if (!t) return;
			let n = tt.get(t);
			if (!n) {
				let e = t.replace("<svg", "<svg part=\"svg\" aria-hidden=\"true\" focusable=\"false\"");
				n = {
					_$litType$: 1,
					strings: Object.assign([e], { raw: [e] }),
					values: []
				}, tt.set(t, n);
			}
			return n;
		}(this.name) ?? v;
	}
}, ue = /* @__PURE__ */ new Set(), de = /* @__PURE__ */ new Set();
async function et(e, t) {
	if (ue.has(e)) return;
	ue.add(e);
	let n = await ce.icons?.()?.catch(() => void 0);
	if (f(e)) return;
	let r = n?.iconLoaders[e];
	r ? (de.add(e), r().catch(() => console.warn(`<bk-icon>: cannot load the icon "${e}".`, t))) : console.warn(`<bk-icon>: no code loaded the icon "${e}". For an icon of the core set, add: import "@bk2k/ui/icons/${e}.js"; for another icon, register it with registerIcons().`, t);
}
var tt = /* @__PURE__ */ new Map();
t("bk-icon", le);
// dist/internal/layout.js
var y = /* @__PURE__ */ new Set(), b = !1;
function nt() {
	b = !0, CSS.supports("selector(:active-view-transition)") && document.documentElement.matches(":active-view-transition") ? setTimeout(rt) : requestAnimationFrame(rt);
}
function rt() {
	b = !1;
	let e = [...y];
	y.clear();
	let t = e.map((e) => e.measure());
	for (let e of t) e();
}
function it(e) {
	let t = { measure() {
		try {
			return at(e());
		} catch (e) {
			return reportError(e), () => {};
		}
	} };
	return y.add(t), b || nt(), () => {
		y.delete(t);
	};
}
var at = (e) => () => {
	try {
		e();
	} catch (e) {
		reportError(e);
	}
}, ot = class {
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
		}), y.add(this), b || nt());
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
		y.delete(this) && this.finish();
	}
}, x = /* @__PURE__ */ new WeakMap(), st;
function ct(e, t) {
	st ??= new ResizeObserver((e) => {
		let t = /* @__PURE__ */ new Set();
		for (let { target: n } of e) for (let e of x.get(n) ?? []) t.add(e);
		let n = [...t].map((e) => e());
		for (let e of n) e();
	});
	let n = x.get(e);
	n ? n.add(t) : x.set(e, /* @__PURE__ */ new Set([t])), st.observe(e);
}
function lt(e, t) {
	let n = x.get(e);
	n?.delete(t) && !n.size && (x.delete(e), st?.unobserve(e));
}
// node_modules/lit-html/directives/if-defined.js
var m = (e) => e ?? v, 
// dist/internal/loading.js
ut = class {
	host;
	active = !1;
	visible = !1;
	shownAt = 0;
	timer = 0;
	times;
	leave;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	set(e) {
		if (e !== this.active) {
			if (this.active = e, this.stop(), e) {
				if (this.visible) return;
				let e = performance.now();
				this.leave = it(() => {
					this.leave = void 0, this.times = function(e) {
						if (!e.isConnected) return {
							delay: 200,
							min: 400
						};
						let t = getComputedStyle(e), n = (n, r) => {
							let i = t.getPropertyValue(n);
							return i.trim() ? dt(i) ?? en(e, n, r) : r;
						};
						return {
							delay: n("--bk-loading-delay", 200),
							min: n("--bk-loading-min", 400)
						};
					}(this.host);
					let t = this.times.delay - (performance.now() - e);
					return () => {
						t <= 0 ? this.show(!0) : this.timer = window.setTimeout(() => this.show(!0), t);
					};
				});
			} else if (this.visible) {
				let e = (this.times?.min ?? 400) - (performance.now() - this.shownAt);
				e <= 0 ? this.show(!1) : this.timer = window.setTimeout(() => this.show(!1), e);
			}
		}
	}
	stop() {
		clearTimeout(this.timer), this.leave?.(), this.leave = void 0;
	}
	hostDisconnected() {
		this.stop(), this.visible = !1, this.shownAt = 0;
	}
	hostConnected() {
		this.active && !this.visible && (this.active = !1, this.set(!0));
	}
	show(e) {
		this.visible = e, e && (this.shownAt = performance.now()), this.host.requestUpdate();
	}
}, dt = (e) => {
	let [, t, n] = /^([\d.]+)(ms|s)?$/.exec(e.trim()) ?? [];
	return t === void 0 || !n && Number(t) ? void 0 : Number(t) * (n === "s" ? 1e3 : 1);
};
function en(e, t, n) {
	let r = document.createElement("span");
	r.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; transition-duration: var(${t}, ${n}ms)`, (e.shadowRoot ?? e).appendChild(r);
	let i = getComputedStyle(r).transitionDuration.split(",")[0].trim(), a = parseFloat(i);
	return r.remove(), Number.isFinite(a) ? i.endsWith("ms") ? a : a * 1e3 : n;
}
// dist/internal/popups.js
var C = [], tn = (e) => !!e.deref()?.matches(":popover-open"), 
// dist/internal/resolve-length.js
nn, rn = /* @__PURE__ */ new WeakMap(), an = /* @__PURE__ */ new WeakMap(), on = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver((e) => {
	for (let { target: t, contentRect: n } of e) {
		let e = an.get(t);
		if (!t.isConnected) {
			on.unobserve(t), e?.lengths.delete(e.value), t.remove();
			continue;
		}
		let r = e?.lengths.get(e.value);
		r && Math.abs(r.px - n.width) > .1 && (r.px = NaN);
	}
}), w = /* @__PURE__ */ new Map(), sn = /* @__PURE__ */ new Set([
	"calc",
	"min",
	"max",
	"round",
	"clamp",
	"up",
	"down",
	"nearest",
	"px",
	"rem"
]), cn = (e) => getComputedStyle(e.ownerDocument.documentElement).fontSize;
function ln(e, t) {
	let [, n, r] = /^var\((--[\w-]+)(?:,([^]*))?\)$/.exec(t.startsWith("--") ? `var(${t})` : t) ?? [];
	if (n) return un((getComputedStyle(e).getPropertyValue(n) || r || "").trim(), cn(e));
}
function un(e, t) {
	if (!(!e || /[^\w\s.,()*/+-]/.test(e) || (e.match(/[a-z]+/gi) ?? []).some((e) => !sn.has(e)))) return `${e}|${t}`;
}
var T = [];
function dn(e) {
	T.length || requestAnimationFrame(() => {
		let e = T;
		T = [];
		for (let t of e) t();
	}), T.push(e);
}
function er(e) {
	return e === "2xs" || e === "xs" || e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function tr(e) {
	return e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function E(e, t, n = 0) {
	if (typeof document > "u" || !e.isConnected) return n;
	let r = nn?.ownerDocument === e.ownerDocument ? nn : nn = e.ownerDocument.createElement("span");
	r.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; margin-left: ${t.startsWith("--") ? `var(${t})` : t}`, (e.shadowRoot ?? e).appendChild(r);
	let i = parseFloat(getComputedStyle(r).marginLeft);
	return r.remove(), Number.isFinite(i) ? i : n;
}
function D(e, t, n = 0) {
	if (!on || !e.shadowRoot || !e.isConnected) return E(e, t, n);
	let r = rn.get(e), i = r?.lengths.get(t);
	if (i && !Number.isNaN(i.px)) return i.px;
	let a = ln(e, t), o = (a === void 0 ? void 0 : w.get(a)) ?? E(e, t, NaN);
	if (Number.isNaN(o)) return n;
	if (a !== void 0 && w.set(a, o), i) return i.px = o, o;
	if (!r) {
		let t = e.ownerDocument.createElement("span");
		t.style.cssText = "position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; contain: strict; visibility: hidden; pointer-events: none", t.ariaHidden = "true";
		let n = e.shadowRoot;
		rn.set(e, r = {
			box: t,
			lengths: /* @__PURE__ */ new Map()
		}), dn(() => n.append(t));
	}
	let s = e.ownerDocument.createElement("span");
	s.style.cssText = `position: absolute; box-sizing: content-box; block-size: 0; width: ${t.startsWith("--") ? `var(${t})` : t}`;
	let { box: c } = r;
	return r.lengths.set(t, {
		px: o,
		ruler: s
	}), an.set(s, {
		lengths: r.lengths,
		value: t
	}), dn(() => {
		c.append(s), on.observe(s);
	}), o;
}
function nr(e, t, n = 0) {
	if (!e.isConnected) return n;
	let r = ln(e, t), i = (r === void 0 ? void 0 : w.get(r)) ?? E(e, t, NaN);
	return Number.isNaN(i) ? n : (r !== void 0 && w.set(r, i), i);
}
function rr(e, t) {
	let n = { ...t };
	if (!e.isConnected) return n;
	let r = getComputedStyle(e), i = cn(e), a = [];
	for (let o of Object.keys(t)) {
		let t = r.getPropertyValue(o).trim();
		if (!t) continue;
		let s = un(t, i), c = s === void 0 ? void 0 : w.get(s);
		if (c !== void 0) {
			n[o] = c;
			continue;
		}
		let $ = e.ownerDocument.createElement("span");
		$.style.marginLeft = `var(${o})`, a.push({
			name: o,
			key: s,
			part: $
		});
	}
	if (!a.length) return n;
	let o = e.ownerDocument.createElement("span");
	o.style.cssText = "position: absolute; visibility: hidden; pointer-events: none", o.append(...a.map((e) => e.part)), (e.shadowRoot ?? e).appendChild(o);
	for (let { name: e, key: t, part: r } of a) {
		let i = parseFloat(getComputedStyle(r).marginLeft);
		Number.isFinite(i) && (n[e] = i, t !== void 0 && w.set(t, i));
	}
	return o.remove(), n;
}
function ir(e, t, n = 0) {
	return D(e, `--bk-width-${t}`, n);
}
function ar(e, t, n = 0) {
	return D(e, `--bk-breakpoint-${t}`, n);
}
var O = 8, or = typeof CSS < "u" && !!CSS.supports?.("anchor-name: --a"), sr = 0, cr = /* @__PURE__ */ new WeakMap();
function lr(e, t = !1) {
	let [n, r] = String(e || "bottom-start").split("-");
	return {
		side: n === "start" ? t ? "right" : "left" : n === "end" ? t ? "left" : "right" : n === "top" || n === "left" || n === "right" ? n : "bottom",
		align: r === "start" || r === "end" ? r : "center"
	};
}
var ur = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
}, dr = {
	bottom: "marginTop",
	top: "marginBottom",
	right: "marginLeft",
	left: "marginRight"
};
function k(e, t, n) {
	return n.strategy === "css" || n.strategy !== "js" && or && t.getRootNode() === e.getRootNode();
}
function ei(e, t) {
	try {
		e.showPopover(t ? { source: t } : void 0);
	} catch {
		e.showPopover();
	}
	C = [...C.filter(tn), new WeakRef(e)];
}
function ti(e, t, n = {}, r) {
	let i = k(e, t, n) ? A(e, t, n) : void 0;
	return e.matches(":popover-open") || ei(e, r), i ?? A(e, t, n);
}
function ni(e, t) {
	return k(e, t, {}) ? "anchor-size(width)" : `${t.getBoundingClientRect().width}px`;
}
function ri(e, t) {
	e.style.minWidth = ni(e, t);
}
function A(e, t, n = {}) {
	let r = t.matches(":dir(rtl)"), { side: i, align: a } = lr(n.placement, r), o = n.offset ?? "var(--_bk-popup-offset, var(--bk-space-1))", s = k(e, t, n), c = e.style;
	if (c.position = "fixed", c.inset = "auto", c.margin = "0", e.dataset.side = i, s) {
		let e = cr.get(t);
		return e || cr.set(t, e = `--bk-anchor-${++sr}`), t.style.setProperty("anchor-name", e), c.setProperty("position-anchor", e), c.setProperty("position-area", function(e, t) {
			return e === "top" || e === "bottom" ? `${e} ${t === "start" ? "span-x-end" : t === "end" ? "span-x-start" : "center"}` : `${e} ${t === "start" ? "span-bottom" : t === "end" ? "span-top" : "center"}`;
		}(i, a)), c.setProperty("position-try-fallbacks", i === "top" || i === "bottom" ? "flip-block, flip-inline, flip-block flip-inline" : "flip-inline, flip-block, flip-inline flip-block"), c[dr[i]] = typeof o == "number" ? `${o}px` : o, () => {};
	}
	for (let e of [
		"position-anchor",
		"position-area",
		"position-try-fallbacks"
	]) c.removeProperty(e);
	let u = typeof o == "number" ? o : function(e, t) {
		let n = e.style, r = n.marginTop;
		n.marginTop = t;
		let i = parseFloat(getComputedStyle(e).marginTop);
		return n.marginTop = r, Number.isFinite(i) ? i : 0;
	}(e, o), d = () => {
		if (!t.isConnected || !e.isConnected) return;
		let n = function(e, t, n) {
			let { width: r, height: i } = t, { width: a, height: o } = n.viewport, s = n.offset, c = n.side, $ = {
				top: e.top,
				bottom: o - e.bottom,
				left: e.left,
				right: a - e.right
			}, u = c === "top" || c === "bottom" ? i + s : r + s;
			$[c] < u + O && $[ur[c]] > $[c] && (c = ur[c]);
			let d, p, f = (e, t, n) => Math.max(O, Math.min(e, n - t - O));
			if (c === "top" || c === "bottom") {
				p = c === "bottom" ? e.bottom + s : e.top - s - i;
				let t = n.rtl ? e.right - r : e.left, o = n.rtl ? e.left : e.right - r;
				d = n.align === "start" ? t : n.align === "end" ? o : e.left + (e.width - r) / 2, d = f(d, r, a);
			} else d = c === "right" ? e.right + s : e.left - s - r, p = n.align === "start" ? e.top : n.align === "end" ? e.bottom - i : e.top + (e.height - i) / 2, p = f(p, i, o);
			return {
				x: Math.round(d),
				y: Math.round(p),
				side: c
			};
		}(t.getBoundingClientRect(), {
			width: e.offsetWidth,
			height: e.offsetHeight
		}, {
			side: i,
			align: a,
			offset: u,
			rtl: r,
			viewport: {
				width: document.documentElement.clientWidth,
				height: window.innerHeight
			}
		});
		c.left = `${n.x}px`, c.top = `${n.y}px`, e.dataset.side !== n.side && (e.dataset.side = n.side);
	}, p = 0, f = () => {
		p ||= requestAnimationFrame(() => {
			p = 0, d();
		});
	};
	d();
	let S = {
		capture: !0,
		passive: !0
	};
	window.addEventListener("scroll", f, S), window.addEventListener("resize", f, { passive: !0 });
	let h = typeof ResizeObserver < "u" ? $(f) : void 0;
	return h?.observe(e), h?.observe(t), () => {
		cancelAnimationFrame(p), p = 0, window.removeEventListener("scroll", f, S), window.removeEventListener("resize", f), h?.disconnect();
	};
}
function ii(e, t) {
	if (t === "always") return !0;
	if (t === "never") return !1;
	let n = e.getRootNode(), r = nr(n instanceof ShadowRoot ? n.host : e, "var(--bk-sheet-below, 40rem)");
	return r > 0 && window.matchMedia(`(width < ${r}px)`).matches;
}
function j(e) {
	let t = e.shadowRoot;
	if (t?.delegatesFocus) {
		let e = t.querySelector("button, a[href], input, select, textarea, [tabindex]");
		if (e) return e;
	}
	return e;
}
function ai(e) {
	let t = j(e);
	return e.hasAttribute("disabled") || t.matches(":disabled") || t.getAttribute("aria-disabled") === "true";
}
function M(e) {
	let t = e instanceof Element ? [e] : e ? [...e] : [];
	return t.length ? t : null;
}
function oi(e, t) {
	if (typeof e.forwardAria == "function") {
		e.forwardAria(t);
		return;
	}
	let n = j(e), r = (e, t) => {
		t !== void 0 && (t === null ? n.removeAttribute(e) : n.setAttribute(e, t));
	};
	r("aria-haspopup", t.haspopup), r("aria-expanded", t.expanded === void 0 ? void 0 : t.expanded === null ? null : String(t.expanded)), t.controls !== void 0 && "ariaControlsElements" in n && (n.ariaControlsElements = M(t.controls)), t.details !== void 0 && "ariaDetailsElements" in n && (n.ariaDetailsElements = M(t.details)), t.description !== void 0 && (n.ariaDescription = t.description);
}
function si(e = document) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
function ci(e, t) {
	for (let n = t ?? null; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) if (n === e) return !0;
	return !1;
}
function li(e) {
	return e?.updateComplete ?? Promise.resolve();
}
// dist/components/bk-spinner.js
var ui = (e) => h`<svg class=${e} viewBox="0 0 24 24" part="svg">${g`<path class=${e} d="M2 12h4l3-7 5 14 3-7h5"></path>`}</svg>`, di = h`<span class="pulse">${ui("track")}<span class="window">${ui("beat")}</span></span>`, ea = class extends o {
	static properties = {
		label: {},
		size: { reflect: !0 },
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.label = "", this.variant = "ring";
	}
	static styles = [c, u`
    :host { display: inline-flex; vertical-align: middle; width: var(--bk-spinner-size, 1em); height: var(--bk-spinner-size, 1em); }
    :host([size="sm"]) { --bk-spinner-size: var(--bk-icon-sm); }
    :host([size="md"]) { --bk-spinner-size: var(--bk-icon-md); }
    :host([size="lg"]) { --bk-spinner-size: calc(2 * var(--bk-icon-sm)); }
    svg { width: 100%; height: 100%; animation: spin var(--bk-spinner-duration, 0.8s) linear infinite; }
    circle { fill: none; stroke-width: var(--bk-spinner-width, 2.5); }
    .track { stroke: var(--bk-spinner-track, color-mix(in oklab, currentColor 18%, transparent)); }
    .arc { stroke: var(--bk-spinner-color, currentColor); stroke-linecap: round; stroke-dasharray: 40 100; }
    @keyframes spin { to { transform: rotate(1turn); } }
    @media (prefers-reduced-motion: reduce) { svg { animation-duration: 2.4s; } }
    /* pulse: the trace stands still. A window runs over it, and the bright line in the window moves back by the same
       distance, so it stands still too. Only transforms move: the browser animates them without work on the main thread,
       also when many spinners run. */
    .pulse { position: relative; display: block; width: 100%; height: 100%; }
    .pulse svg { position: absolute; inset: 0; animation: none; }
    .window { position: absolute; inset: 0; clip-path: inset(0 65% 0 0); }
    .window, .window svg { animation: window var(--bk-spinner-duration, 1.3s) cubic-bezier(0.4, 0, 0.6, 1) infinite; }
    .window svg { animation-name: line; }
    path { fill: none; stroke-width: var(--bk-spinner-width, 2.5); stroke-linecap: round; stroke-linejoin: round; }
    .pulse { --_bk-spinner-c: var(--bk-spinner-pulse-color, var(--bk-spinner-color, currentColor)); }
    path.track { stroke: var(--bk-spinner-track, color-mix(in oklab, var(--_bk-spinner-c) 30%, transparent)); }
    path.beat { stroke: var(--_bk-spinner-c); }
    @keyframes window { from { transform: translateX(-35%); } to { transform: translateX(100%); } }
    @keyframes line { from { transform: translateX(35%); } to { transform: translateX(-100%); } }
    @media (prefers-reduced-motion: reduce) { .window { display: none; } path.track { stroke: var(--_bk-spinner-c); } }
    @media (forced-colors: active) { path.track { stroke: GrayText; } path.beat { stroke: CanvasText; } }
  `];
	willUpdate(e) {
		if (!e.has("label")) return;
		let t = this.internals;
		t.role = this.label ? "status" : null, t.ariaLabel = this.label || null, t.ariaHidden = this.label ? null : "true";
	}
	render() {
		return this.variant === "pulse" ? di : h`<svg viewBox="0 0 24 24" part="svg"><circle class="track" cx="12" cy="12" r="9.5"></circle><circle class="arc" cx="12" cy="12" r="9.5"></circle></svg>`;
	}
};
// dist/i18n/parts/en/shortcuts.js
t("bk-spinner", ea), n("en", "shortcuts", {
	keyAlt: "Alt",
	keyBackspace: "Backspace",
	keyCommand: "Command",
	keyControl: "Control",
	keyCtrl: "Ctrl",
	keyDelete: "Del",
	keyEnter: "Enter",
	keyEscape: "Esc",
	keyMeta: "Win",
	keyOption: "Option",
	keyShift: "Shift",
	keySpace: "Space",
	keyTab: "Tab"
});
// dist/shortcuts.js
var N = /* @__PURE__ */ new Map(), P = [], ta = /* @__PURE__ */ new Set(), na = /* @__PURE__ */ new Map(), ra;
function F() {
	if (ra !== void 0) return ra;
	let e = globalThis.navigator;
	return e ? /mac|iphone|ipad|ipod/i.test(e.userAgentData?.platform || e.platform || e.userAgent || "") : !1;
}
function ia(e) {
	ra = e === "auto" ? void 0 : e === "apple", L();
}
function I(e) {
	return ta.add(e), () => ta.delete(e);
}
function L() {
	ta.forEach((e) => e());
}
function aa(e) {
	for (let t of e) N.set(t.id, { ...t });
	return L(), () => {
		for (let t of e) N.get(t.id)?.keys === t.keys && N.delete(t.id);
		L();
	};
}
function oa() {
	return [...N.values()];
}
function R(e) {
	return N.get(e);
}
function sa(e, t) {
	!P.length && typeof window < "u" && window.addEventListener("keydown", ds, !0);
	let n = {
		id: e,
		run: t
	};
	return P.push(n), () => {
		let e = P.indexOf(n);
		e < 0 || (P.splice(e, 1), !P.length && typeof window < "u" && window.removeEventListener("keydown", ds, !0));
	};
}
var ca = (e) => e instanceof Element && e.assignedSlot || (e instanceof ShadowRoot ? e.host : e.parentNode);
function la(e, t) {
	return sa(e, () => {
		if (!t.isConnected || !t.checkVisibility({ visibilityProperty: !0 })) return !1;
		let e = ae(), n = !e;
		for (let r = t; r; r = ca(r)) if (r === e && (n = !0), r instanceof HTMLElement && r.inert) return !1;
		if (!n) return !1;
		t.click();
	});
}
var ua = {
	esc: "Escape",
	escape: "Escape",
	enter: "Enter",
	return: "Enter",
	space: "Space",
	spacebar: "Space",
	tab: "Tab",
	backspace: "Backspace",
	delete: "Delete",
	del: "Delete",
	insert: "Insert",
	up: "ArrowUp",
	down: "ArrowDown",
	left: "ArrowLeft",
	right: "ArrowRight",
	arrowup: "ArrowUp",
	arrowdown: "ArrowDown",
	arrowleft: "ArrowLeft",
	arrowright: "ArrowRight",
	home: "Home",
	end: "End",
	pageup: "PageUp",
	pagedown: "PageDown",
	plus: "+"
}, z = {
	"/": "Slash",
	",": "Comma",
	".": "Period",
	";": "Semicolon",
	"'": "Quote",
	"[": "BracketLeft",
	"]": "BracketRight",
	"-": "Minus",
	"=": "Equal",
	"\\": "Backslash",
	"`": "Backquote"
};
function B(e) {
	let t = e.length === 1 ? e.toUpperCase() : e;
	return t.length === 1 ? t : e;
}
var da = (e) => /^[a-z0-9]$/i.test(e.key) ? e.key.toUpperCase() : void 0;
function V(e, t = F()) {
	let n = `${t}|${e}`, r = na.get(n);
	if (r) return r;
	let i = e.trim().replace(/\+\+$/, "+plus").split("+").map((e) => e.trim()).filter(Boolean), a = i.pop() ?? "", o = {
		ctrl: !1,
		meta: !1,
		alt: !1,
		shift: !1,
		key: ""
	};
	for (let e of i) {
		let n = e.toLowerCase();
		n === "mod" ? t ? o.meta = !0 : o.ctrl = !0 : n === "ctrl" || n === "control" ? o.ctrl = !0 : n === "meta" || n === "cmd" || n === "command" || n === "super" || n === "win" ? o.meta = !0 : n === "alt" || n === "option" || n === "opt" ? o.alt = !0 : n === "shift" && (o.shift = !0);
	}
	return o.key = ua[a.toLowerCase()] ?? (/^f\d{1,2}$/i.test(a) ? a.toUpperCase() : B(a)), na.set(n, o), o;
}
function eo(e, t) {
	var n;
	let r = V(t);
	if (e.ctrlKey !== r.ctrl || e.metaKey !== r.meta || e.altKey !== r.alt) return !1;
	let i = (n = r.key, /^[A-Z]$/.test(n) ? `Key${n}` : /^\d$/.test(n) ? `Digit${n}` : n === "+" ? "Equal" : z[n] ?? n);
	if (e.code && e.code !== "Unidentified") {
		let t = /^[A-Z0-9]$/.test(r.key) ? da(e) : void 0;
		return t ? t === r.key && e.shiftKey === r.shift : e.code === i && e.shiftKey === r.shift || r.key.length === 1 && !/^[A-Z0-9]$/.test(r.key) && B(e.key) === r.key && (!r.shift || e.shiftKey);
	}
	return e.shiftKey !== r.shift && (r.key.length !== 1 || /^[A-Z0-9]$/.test(r.key)) ? !1 : (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key) === r.key;
}
var to = /* @__PURE__ */ new Set([
	"Enter",
	"Tab",
	"Escape",
	"Backspace",
	"Delete",
	"Insert",
	"Home",
	"End",
	"PageUp",
	"PageDown",
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
]), no = {
	"/": "?",
	",": "<",
	".": ">",
	";": ":",
	"'": "\"",
	"[": "{",
	"]": "}",
	"-": "_",
	"=": "+",
	"\\": "|",
	"`": "~"
}, ro = () => /^win/i.test(globalThis.navigator?.userAgentData?.platform || globalThis.navigator?.platform || "");
function io(e, t = {}) {
	let n = !e.ctrlKey && !e.altKey && e.getModifierState("AltGraph") && (t.windows ?? ro());
	return [
		[e.ctrlKey || n, "Ctrl"],
		[e.altKey || n, "Alt"],
		[e.shiftKey, "Shift"],
		[e.metaKey, "Meta"]
	].filter(([e]) => e).map(([, e]) => e);
}
function ao(e, t = {}) {
	if (e.isComposing) return;
	let n = io(e, t);
	if (e.getModifierState("AltGraph") && !n.includes("Alt")) return;
	let r = function(e) {
		let t = e.key;
		if (t === " " || e.code === "Space") return "Space";
		if (to.has(t) || /^F([1-9]|1\d|2[0-4])$/.test(t)) return t;
		let n = da(e);
		if (n) return n;
		let r = /^Digit(\d)$/.exec(e.code)?.[1];
		if (r) return r;
		let i = e.altKey || e.getModifierState("AltGraph"), a = /^Key([A-Z])$/.exec(e.code)?.[1];
		if (a && (i || t === "Dead" || !/^\p{Script=Latin}$/u.test(t))) return a;
		if ([...t].length !== 1) return;
		let o = Object.keys(z).find((t) => z[t] === e.code);
		return e.shiftKey && o && no[o] === t ? o : B(t);
	}(e);
	return r && [...n, r].join("+");
}
var oo = "data-bk-records-keys", so = "data-bk-leaves-space", co = "data-bk-uses-space", lo = "data-bk-only-navigates", uo = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i, es = /* @__PURE__ */ new Set([
	"combobox",
	"listbox",
	"option",
	"searchbox",
	"spinbutton",
	"textbox"
]), ts = /* @__PURE__ */ new Set([
	"gridcell",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"radio",
	"separator",
	"slider",
	"tab",
	"treeitem"
]), ns = {
	"bk-radio": "radio",
	"bk-tree-item": "treeitem"
}, rs = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"PageUp",
	"PageDown",
	" ",
	"Enter"
]), is = /* @__PURE__ */ new Set([
	"button",
	"checkbox",
	"radio",
	"switch",
	"tab"
]), as = /* @__PURE__ */ new Set(["button", "link"]), os = /^(button|submit|reset|image|file|color)$/, H = !1, U;
function ss(e) {
	let t = e.composedPath()[0];
	H ? U = t : U !== t && (U = void 0), H = !1;
}
typeof window < "u" && (window.addEventListener("pointerdown", () => {
	H = !0;
}, !0), window.addEventListener("keydown", ss, !0));
var cs = (e) => e !== U && e.matches(":focus");
function ls(e, t) {
	if (!(e instanceof HTMLElement)) return !1;
	let n = t?.key;
	if (n === " " && !t.shiftKey && e.hasAttribute(so)) return !1;
	if (e instanceof HTMLInputElement && uo.test(e.type || "text") || e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable) return !0;
	let r = (e.getAttribute("role") ?? ns[e.localName]) || (e instanceof HTMLInputElement ? e.type === "range" ? "slider" : os.test(e.type) ? "button" : e.type : e instanceof HTMLButtonElement || e.localName === "summary" ? "button" : e.matches("a[href], area[href]") ? "link" : "");
	return e.hasAttribute(lo) ? n === void 0 || rs.has(n) || e.getAttribute(lo) === n : es.has(r) ? !0 : n === " " && is.has(r) || n === "Enter" && as.has(r) ? cs(e) : n === " " && (r === "slider" || r === "separator") ? e.hasAttribute(co) : ts.has(r) && (r !== "separator" || e.tabIndex >= 0) && (n === void 0 || rs.has(n));
}
function us(e) {
	return e.type === "keydown" && ss(e), ls(e.composedPath()[0], e);
}
function ds(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let t = e.composedPath()[0];
	if (t instanceof Element && t.hasAttribute("data-bk-records-keys")) return;
	let n = /* @__PURE__ */ new Set();
	for (let t of N.values()) eo(e, t.keys) && n.add(t.id);
	if (!n.size || e.key === "Escape" && (C = C.filter(tn)).some((e) => e.deref().popover === "auto")) return;
	let r = e.composedPath(), i = r.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), a = ls(r[0], e);
	for (let t = P.length - 1; t >= 0; t--) {
		let r = P[t];
		if (!r || !n.has(r.id)) continue;
		let o = N.get(r.id);
		if ((!i || o?.global) && (!a || o?.global || o?.fields) && r.run(e) !== !1) {
			e.preventDefault(), e.stopPropagation();
			return;
		}
	}
}
function W(e, t) {
	return d(e, t);
}
function ec() {
	return globalThis.document?.documentElement.lang || "en";
}
var G = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, tc = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, K = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function q(e) {
	return N.get(e)?.keys ?? e;
}
function J(e, t = {}) {
	let n = q(e);
	if (!n) return [];
	let r = t.apple ?? F(), i = t.locale ?? ec(), a = V(n, r), o = [];
	return r ? (a.ctrl && o.push("⌃"), a.alt && o.push("⌥"), a.shift && o.push("⇧"), a.meta && o.push("⌘")) : (a.ctrl && o.push(W(i, "keyCtrl")), a.alt && o.push(W(i, "keyAlt")), a.shift && o.push(W(i, "keyShift")), a.meta && o.push(W(i, "keyMeta"))), a.key && o.push(function(e, t, n) {
		return G[e] ? G[e] : t && tc[e] ? tc[e] : K[e] ? W(n, K[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
	}(a.key, r, i)), o;
}
function nc(e, t = {}) {
	let n = t.apple ?? F();
	return J(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function rc(e, t = {}) {
	let n = t.apple ?? F();
	if (!n) return J(e, t).join(" ");
	let r = t.locale ?? ec(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = q(e), o = V(a, n), s = G[o.key] ? o.key.replace("Arrow", "") : K[o.key] ? W(r, K[o.key]) : o.key;
	return [...J(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => W(r, i[e] ?? e)), s].join(" ");
}
function ic(e) {
	let t = q(e);
	if (!t) return "";
	let n = V(t), r = n.key === "Space" ? "Space" : n.key === "+" ? "Plus" : n.key;
	return [
		n.ctrl && "Control",
		n.alt && "Alt",
		n.shift && "Shift",
		n.meta && "Meta",
		r
	].filter(Boolean).join("+");
}
function ac(e, t, n = {}) {
	let r = t ? nc(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function oc(e) {
	if (sc(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in ua && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function sc(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
// dist/components/bk-kbd.js
var cc = class extends o {
	static properties = {
		keys: {},
		shortcut: {},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new te(this);
	internals = this.attachInternals();
	unsubscribe;
	constructor() {
		super(), this.size = "md";
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = I(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [
		c,
		re,
		u`
    :host {
      display: inline-flex; align-items: center; vertical-align: middle; gap: var(--bk-kbd-gap, var(--bk-space-0));
      font-size: var(--bk-kbd-font-size, var(--bk-text-xs)); white-space: nowrap;
    }
    :host(:state(empty)) { display: none; }
    :host([size="sm"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-2xs)); }
    :host([size="lg"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-sm)); }
    kbd {
      display: inline-grid; place-items: center; box-sizing: border-box;
      min-width: var(--bk-kbd-height, 1.75em); height: var(--bk-kbd-height, 1.75em); padding: 0 var(--bk-kbd-padding, var(--bk-space-1));
      font-family: var(--bk-kbd-font, var(--bk-font)); font-size: inherit; font-weight: var(--bk-kbd-font-weight, var(--bk-weight-medium));
      line-height: 1; color: var(--bk-kbd-fg, var(--bk-text-muted)); background: var(--bk-kbd-bg, var(--bk-surface-2));
      border: var(--bk-border-width) solid var(--bk-kbd-border, var(--bk-line-mid)); border-bottom-width: 2px;
      border-radius: var(--bk-kbd-radius, var(--bk-radius-xs));
    }
    .caps { display: contents; }
    @media (forced-colors: active) { kbd { border-color: CanvasText; } }
  `
	];
	get source() {
		let e = this.shortcut?.trim();
		return e ? R(e)?.keys ?? "" : (this.keys ?? "").trim();
	}
	willUpdate(e) {
		super.willUpdate(e), this.shortcut?.trim() && !this.source ? this.internals.states.add("empty") : this.internals.states.delete("empty");
	}
	render() {
		let e = this.source;
		if (!e && this.shortcut?.trim()) return v;
		if (!e) return h`<kbd part="key" translate="no"><slot></slot></kbd>`;
		let t = this.i18n.locale, n = J(e, { locale: t });
		return n.length ? h`<span class="caps" aria-hidden="true" translate="no">${n.map((e) => h`<kbd part="key">${e}</kbd>`)}</span><span
      class="sr-only">${rc(e, { locale: t })}</span>` : v;
	}
};
t("bk-kbd", cc);
// dist/components/bk-tooltip.js
var lc = 100, uc = 300, Y = null, dc = 0, el = (e) => e instanceof Element ? e.getAttribute("aria-hidden") === "true" ? "" : [...e.childNodes].map(el).join("") : e.nodeType === Node.TEXT_NODE ? e.textContent ?? "" : "", tl = class extends o {
	static properties = {
		content: {},
		shortcut: {},
		for: { reflect: !0 },
		placement: {
			reflect: !0,
			useDefault: !0
		},
		delay: { type: Number },
		open: {
			type: Boolean,
			reflect: !0
		}
	};
	target = null;
	listenEl = null;
	described = null;
	showTimer;
	hideTimer;
	stopAnchor;
	constructor() {
		super(), this.content = "", this.placement = "top", this.delay = 400, this.open = !1;
	}
	static styles = [c, u`
    :host { display: inline-flex; vertical-align: middle; }
    :host([for]) { display: contents; }
    :host([for]) .anchor { display: none; }
    .anchor { display: inline-flex; max-width: 100%; }
    .tip {
      box-sizing: border-box; margin: 0; padding: var(--bk-tooltip-padding, var(--bk-space-1) var(--bk-space-2)); width: max-content;
      max-width: min(var(--bk-tooltip-max-width, var(--bk-popup-width-sm)), calc(100vw - 2 * var(--bk-space-2))); overflow: visible;
      background: var(--bk-tooltip-bg, var(--bk-text)); color: var(--bk-tooltip-fg, var(--bk-surface));
      border: var(--bk-border-width) solid transparent; border-radius: var(--bk-tooltip-radius, var(--bk-radius-sm));
      box-shadow: var(--bk-tooltip-shadow, var(--bk-layer-overlay-shadow));
      font-family: var(--bk-font); font-size: var(--bk-tooltip-font-size, var(--bk-text-xs));
      font-weight: var(--bk-tooltip-font-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-tight);
      text-align: start; overflow-wrap: break-word; white-space: normal;
      --_bk-tooltip-from: 0 var(--bk-space-0);
      opacity: 0; translate: var(--_bk-tooltip-from);
      transition: opacity var(--bk-duration-fast) var(--bk-ease), translate var(--bk-duration-fast) var(--bk-ease),
        overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
    }
    .keys { margin-inline-start: var(--bk-space-1-5); vertical-align: middle; --bk-kbd-bg: transparent; --bk-kbd-fg: inherit; --bk-kbd-border: currentColor; }
    .tip[data-side="bottom"] { --_bk-tooltip-from: 0 calc(-1 * var(--bk-space-0)); }
    .tip[data-side="left"] { --_bk-tooltip-from: var(--bk-space-0) 0; }
    .tip[data-side="right"] { --_bk-tooltip-from: calc(-1 * var(--bk-space-0)) 0; }
    .tip:popover-open { opacity: 1; translate: 0 0; }
    @starting-style { .tip:popover-open { opacity: 0; translate: var(--_bk-tooltip-from); } }
    @media (forced-colors: active) { .tip { border-color: CanvasText; } }
  `];
	unsubscribe;
	keyed;
	get tip() {
		return this.renderRoot?.querySelector(".tip") ?? null;
	}
	get anchorEl() {
		return this.renderRoot?.querySelector(".anchor") ?? null;
	}
	show() {
		this.target && j(this.target).getAttribute("aria-expanded") === "true" || (clearTimeout(this.showTimer), clearTimeout(this.hideTimer), this.open = !0);
	}
	hide() {
		clearTimeout(this.showTimer), clearTimeout(this.hideTimer), this.open = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = I(() => {
			this.shortcut && (this.requestUpdate(), this.describe());
		}), this.hasUpdated && this.resolveTarget();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.(), this.hide(), this.unbind(), this.stopAnchor?.(), this.stopAnchor = void 0, document.removeEventListener("keydown", this.onDocKeydown, !0), Y === this && (Y = null);
	}
	firstUpdated() {
		this.resolveTarget();
	}
	updated(e) {
		if (e.has("for") && this.resolveTarget(), (e.has("content") || e.has("shortcut")) && this.target && this.describe(), !e.has("open")) return;
		let t = this.tip;
		if (t && this.isConnected) {
			if (this.open && !t.matches(":popover-open")) {
				Y && Y !== this && Y.hide(), Y = this;
				let e = this.for ? this.target : this.anchorEl;
				e ? this.stopAnchor = ti(t, e, {
					placement: this.placement,
					offset: "var(--bk-tooltip-offset, var(--bk-space-1-5))"
				}) : t.showPopover(), document.addEventListener("keydown", this.onDocKeydown, !0);
			} else !this.open && t.matches(":popover-open") && (t.hidePopover(), this.stopAnchor?.(), this.stopAnchor = void 0, document.removeEventListener("keydown", this.onDocKeydown, !0), dc = Date.now(), Y === this && (Y = null));
		}
	}
	resolveTarget() {
		let e = null;
		e = this.for ? this.getRootNode().getElementById?.(this.for) ?? null : this.renderRoot?.querySelector("slot:not([name])")?.assignedElements()[0] ?? null;
		let t = this.for ? e : this.anchorEl;
		if (e === this.target && t === this.listenEl) return;
		this.unbind(), this.target = e, this.listenEl = e ? t : null;
		let n = this.listenEl;
		n && (n.addEventListener("pointerenter", this.onEnter), n.addEventListener("pointerleave", this.onLeave), n.addEventListener("pointerdown", this.onPointerDown), n.addEventListener("keydown", this.onTargetKeydown), n.addEventListener("focusin", this.onFocusIn), n.addEventListener("focusout", this.onFocusOut)), e && li(e).then(() => this.target === e && this.describe());
	}
	unbind() {
		let e = this.listenEl;
		if (e && (e.removeEventListener("pointerenter", this.onEnter), e.removeEventListener("pointerleave", this.onLeave), e.removeEventListener("pointerdown", this.onPointerDown), e.removeEventListener("keydown", this.onTargetKeydown), e.removeEventListener("focusin", this.onFocusIn), e.removeEventListener("focusout", this.onFocusOut)), this.described) {
			let { el: e, forwarding: t, description: n, title: r } = this.described;
			t ? e.forwardAria({
				description: null,
				hideTitle: !1
			}) : (e.ariaDescription = n, r !== null && e.setAttribute("title", r)), this.described = null;
		}
		this.keyed?.removeAttribute("aria-keyshortcuts"), this.keyed = void 0, this.listenEl = null, this.target = null;
	}
	get ownKeys() {
		return this.shortcut && !R(this.shortcut) && oc(this.shortcut) ? this.shortcut : "";
	}
	get text() {
		let e = [...this.children].filter((e) => e.slot === "content").map(el).join(" ");
		return (this.content || e).replace(/\s+/g, " ").trim();
	}
	describe() {
		if (!this.target) return;
		let e = this.target, t = j(e), n = typeof e.forwardAria == "function", r = n ? e : t;
		this.described && this.described.el === r || (this.described = {
			el: r,
			forwarding: n,
			description: t.ariaDescription,
			title: t.getAttribute("title")
		}, n || t.removeAttribute("title"));
		let i = this.text, a = (t.getAttribute("aria-label") ?? "").trim(), o = i && i.toLowerCase() !== a.toLowerCase() ? i : n ? null : this.described.description;
		n ? e.forwardAria({
			description: o,
			hideTitle: !0
		}) : t.ariaDescription = o;
		let s = this.shortcut && (this.ownKeys || R(this.shortcut)) ? ic(this.shortcut) : "";
		s ? (t.setAttribute("aria-keyshortcuts", s), this.keyed = t) : this.keyed &&= (this.keyed.removeAttribute("aria-keyshortcuts"), void 0);
	}
	onEnter = (e) => {
		if (e.pointerType === "touch" || (clearTimeout(this.hideTimer), this.open)) return;
		clearTimeout(this.showTimer);
		let t = Date.now() - dc < uc || Y !== null && Y !== this;
		this.showTimer = setTimeout(() => this.show(), t ? 0 : this.delay);
	};
	onLeave = (e) => {
		e.pointerType !== "touch" && (clearTimeout(this.showTimer), this.scheduleHide());
	};
	onPointerDown = () => this.hide();
	onTargetKeydown = (e) => {
		[
			"Enter",
			" ",
			"ArrowDown",
			"ArrowUp"
		].includes(e.key) && this.target && j(this.target).hasAttribute("aria-haspopup") && this.hide();
	};
	onFocusIn = () => {
		si()?.matches(":focus-visible") && this.show();
	};
	onFocusOut = () => this.hide();
	onDocKeydown = (e) => {
		e.key === "Escape" && this.open && (e.preventDefault(), this.hide());
	};
	scheduleHide() {
		clearTimeout(this.hideTimer), this.hideTimer = setTimeout(() => this.hide(), lc);
	}
	onTipEnter = () => clearTimeout(this.hideTimer);
	onTipLeave = () => this.scheduleHide();
	render() {
		return h`<span class="anchor" part="anchor"><slot @slotchange=${() => this.resolveTarget()}></slot></span>
      <div class="tip" part="tooltip" popover="manual" role="tooltip" @pointerenter=${this.onTipEnter} @pointerleave=${this.onTipLeave}>
        <slot name="content" @slotchange=${() => this.describe()}>${this.content}</slot>${this.shortcut ? h`<bk-kbd class="keys" size="sm" keys=${this.ownKeys || v} shortcut=${this.ownKeys ? v : this.shortcut} aria-hidden="true"></bk-kbd>` : v}
      </div>`;
	}
};
t("bk-tooltip", tl);
// dist/internal/submit.js
var X = Symbol.for("bk.submitButton"), nl = (e) => typeof e[X] == "function" && e[X]() !== null, rl = (e) => e instanceof HTMLButtonElement && e.type === "submit" || e instanceof HTMLInputElement && (e.type === "submit" || e.type === "image");
function il(e) {
	for (let t of e.elements) if (rl(t) || nl(t)) return t;
	return null;
}
function al(e) {
	return rl(e) ? e.matches(":disabled") : !nl(e) || e[X]() === !0;
}
function ol(e) {
	if (!e || !e.isConnected) return;
	let t = il(e);
	t ? al(t) || t.click() : e.requestSubmit();
}
var Z = /* @__PURE__ */ new WeakMap();
function sl(e, t) {
	Z.set(e, e.defaultPrevented), t && setTimeout(() => Z.has(e) && ol(t));
}
function cl(e) {
	return e.defaultPrevented && !Z.get(e) ? !1 : (Z.delete(e), e.preventDefault(), !0);
}
var ll = /* @__PURE__ */ new Set([
	"text",
	"search",
	"url",
	"tel",
	"email",
	"password",
	"date",
	"month",
	"week",
	"time",
	"datetime-local",
	"number"
]);
function ul(e) {
	if (e.key !== "Enter" || e.defaultPrevented || e.isComposing) return;
	let t = e.composedPath()[0];
	if (!(t instanceof HTMLInputElement) || !ll.has(t.type)) return;
	let n = t.form;
	if (!n) return;
	let r = il(n);
	r && nl(r) && (e.preventDefault(), al(r) || setTimeout(() => r.isConnected && r.click()));
}
var dl = !1;
// dist/i18n/parts/en/components/bk-button.js
n("en", "components/bk-button", {
	buttonCount: "{count} new",
	buttonDot: "New activity",
	cancel: "Cancel",
	content: "Content",
	loading: "Loading…",
	opensInNewTab: "(opens in a new tab)"
});
// dist/icons/set/label.js
var eu = /* @__PURE__ */ e({ icon: () => tu }), tu = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -960 960 960\"><path d=\"M140-160q-24.75 0-42.37-17.63Q80-195.25 80-220v-520q0-24.75 17.63-42.38Q115.25-800 140-800h471q14.25 0 27 6.37 12.75 6.38 21 17.63l195 260q12 15.68 12 35.84Q866-460 854-444L660-184q-8.25 11.25-21 17.62-12.75 6.38-27 6.38H140Zm0-60h471l195-260-195-260H140v520Zm333-260Z\"/></svg>";
r({ label: tu });
// dist/components/bk-button.js
var nu = (e) => e.stopPropagation(), ru = /* @__PURE__ */ new Set([
	"bk-icon",
	"svg",
	"img",
	"bk-avatar"
]), iu = {
	fromAttribute: (e) => e !== null && e !== "false",
	toAttribute: (e) => e ? "" : null
}, au = class extends o {
	static formAssociated = !0;
	static shadowRootOptions = {
		...p.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		variant: {
			reflect: !0,
			useDefault: !0
		},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		type: {
			reflect: !0,
			useDefault: !0
		},
		accept: {},
		multiple: {
			type: Boolean,
			reflect: !0
		},
		href: {},
		target: {},
		rel: {},
		download: {},
		name: {},
		value: {},
		command: {},
		commandfor: {},
		icon: {},
		iconEnd: { attribute: "icon-end" },
		label: {},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		disabledReason: {
			attribute: "disabled-reason",
			reflect: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		hideTooltip: {
			attribute: "hide-tooltip",
			type: Boolean,
			reflect: !0
		},
		block: {
			type: Boolean,
			reflect: !0
		},
		align: { reflect: !0 },
		pressed: {
			reflect: !0,
			converter: iu
		},
		floating: {
			type: Boolean,
			reflect: !0
		},
		collapse: { reflect: !0 },
		flush: { reflect: !0 },
		current: { attribute: "aria-current" },
		hostExpanded: { attribute: "aria-expanded" },
		hostControls: { attribute: "aria-controls" },
		count: { type: Number },
		dot: {
			type: Boolean,
			reflect: !0
		}
	};
	files = [];
	internals;
	slots = new a(this);
	loader = new ut(this);
	i18n = new te(this);
	visualOnly = !1;
	faces = !1;
	links = new oe(this);
	constructor() {
		super(), this.internals = this.attachInternals(), this.variant = "outline", this.tone = "neutral", this.size = "md", this.type = "button", this.multiple = !1, this.disabled = !1, this.loading = !1, this.hideTooltip = !1, this.block = !1, this.floating = !1, this.dot = !1, this.command = void 0, this.commandfor = void 0, this.addEventListener("click", (e) => {
			if (this.inactive) {
				e.preventDefault(), e.stopImmediatePropagation();
				return;
			}
			if (this.href) return;
			if (this.type === "file") {
				this.showPicker();
				return;
			}
			let t = this.internals.form;
			if (t) {
				if (this.type === "submit") {
					if (this.name || this.value) {
						let e = Object.assign(document.createElement("button"), {
							type: "submit",
							name: this.name,
							value: this.value ?? "",
							hidden: !0
						});
						t.append(e), t.requestSubmit(e), e.remove();
					} else t.requestSubmit();
				} else this.type === "reset" && t.reset();
			}
		});
	}
	get form() {
		return this.internals.form;
	}
	showPicker() {
		this.type !== "file" || this.inactive || this.renderRoot.querySelector("input[type=file]")?.click();
	}
	onPicked = (e) => {
		e.stopPropagation();
		let t = e.target;
		this.files = Array.from(t.files ?? []), t.value = "", ie(this, "change");
	};
	onPickCancel = (e) => {
		e.stopPropagation(), se(this, "cancel");
	};
	fieldsetDisabled = !1;
	get isDisabled() {
		return this.disabled || this.fieldsetDisabled && !this.href;
	}
	get inactive() {
		return this.isDisabled || this.loading || !!this.disabledReason;
	}
	shouldUpdate(e) {
		return e.has("disabled") && this.toggleAttribute("disabled", !!this.disabled), super.shouldUpdate(e);
	}
	formDisabledCallback(e) {
		this.fieldsetDisabled = e, this.requestUpdate();
	}
	[X]() {
		return this.type === "submit" && !this.href ? this.inactive : null;
	}
	forwarded = {
		haspopup: null,
		expanded: null,
		controls: null,
		description: null,
		hideTitle: !1
	};
	hostControlled() {
		if (!this.hostControls || !this.isConnected) return null;
		let e = this.getRootNode(), t = this.hostControls.split(/\s+/).map((t) => e.getElementById?.(t)).filter((e) => !!e);
		return t.length ? t : null;
	}
	forwardAria(e) {
		let t = this.forwarded, n = { ...t };
		this.forwarded = {
			haspopup: e.haspopup === void 0 ? t.haspopup : e.haspopup,
			expanded: e.expanded === void 0 ? t.expanded : e.expanded,
			controls: e.controls === void 0 ? t.controls : e.controls,
			description: e.description === void 0 ? t.description : e.description,
			hideTitle: e.hideTitle ?? t.hideTitle
		};
		let r = this.forwarded, i = n;
		Object.keys(r).some((e) => r[e] !== i[e]) && this.requestUpdate();
	}
	static styles = [
		c,
		ne,
		S,
		u`
    :host {
      --_bk-button-fill: initial; --_bk-button-fill-hover: initial; --_bk-button-lift-hover: initial; --_bk-button-shadow-hover: initial;
      display: inline-flex; vertical-align: middle;
      --_bk-button-h: var(--bk-button-height-md, var(--bk-control-md));
      --_bk-button-px: var(--bk-button-padding-md, var(--bk-space-4));
      --_bk-button-fs: var(--bk-button-font-size-md, var(--bk-text-md));
      --_bk-button-gap: var(--bk-button-gap, var(--bk-space-1-5));
      /* tone set (neutral) */
      --_bk-button-solid: var(--bk-button-neutral-solid, var(--bk-neutral-solid));
      --_bk-button-on: var(--bk-button-neutral-on, var(--bk-on-neutral));
      --_bk-button-solid-hover: var(--bk-button-neutral-hover, var(--bk-neutral-hover));
      --_bk-button-soft: var(--bk-button-neutral-soft, var(--bk-neutral-soft));
      --_bk-button-text: var(--bk-button-neutral-text, var(--bk-text));
      --_bk-button-frame: var(--bk-button-neutral-border, var(--bk-line-strong));
      --_bk-button-tint: var(--bk-button-neutral-tint, var(--bk-hover));
      /* variant (outline) */
      --_bk-button-bg: var(--bk-button-outline-bg, var(--bk-surface));
      --_bk-button-fg: var(--_bk-button-text);
      --_bk-button-bd: var(--_bk-button-frame);
      --_bk-button-hover: var(--bk-button-hover, var(--bk-hover));
      --_bk-button-shadow: var(--bk-button-outline-shadow, var(--bk-shadow-control));
      --_bk-button-lift-hover: var(--bk-button-outline-lift-hover);
      --_bk-button-shadow-hover: var(--bk-button-outline-shadow-hover);
    }
    :host([size="sm"]) {
      --_bk-button-h: var(--bk-button-height-sm, var(--bk-control-sm));
      --_bk-button-px: var(--bk-button-padding-sm, var(--bk-space-3));
      --_bk-button-fs: var(--bk-button-font-size-sm, var(--bk-text-sm));
      --_bk-button-gap: var(--bk-button-gap-sm, var(--bk-space-1));
    }
    :host([size="lg"]) {
      --_bk-button-h: var(--bk-button-height-lg, var(--bk-control-lg));
      --_bk-button-px: var(--bk-button-padding-lg, var(--bk-space-5));
      --_bk-button-fs: var(--bk-button-font-size-lg, var(--bk-text-lg));
      --_bk-button-gap: var(--bk-button-gap-lg, var(--bk-space-2));
    }
    :host([block]) { display: flex; }
    :host([block][align="start"]) { --_bk-button-justify: start; --_bk-button-wrap: wrap; }
    /* A block button is a row; with --bk-button-text-wrap: wrap a long label wraps, and the button grows with it. */
    :host([block]) .control {
      height: auto; min-height: var(--_bk-button-h); text-wrap-mode: var(--bk-button-text-wrap, var(--_bk-button-wrap, wrap)); text-align: var(--bk-button-justify, var(--_bk-button-justify, center)); line-height: var(--bk-line-height-tight);
      justify-content: var(--bk-button-justify, var(--_bk-button-justify, center));
      padding-block: var(--bk-button-padding-block, var(--bk-space-1-5));
    }

    :host([tone="accent"]) {
      --_bk-button-solid: var(--bk-button-accent-solid, var(--bk-accent-solid));
      --_bk-button-on: var(--bk-button-accent-on, var(--bk-on-accent));
      --_bk-button-solid-hover: var(--bk-button-accent-hover, var(--bk-accent-hover));
      --_bk-button-soft: var(--bk-button-accent-soft, var(--bk-accent-soft));
      --_bk-button-text: var(--bk-button-accent-text, var(--bk-accent-text));
      --_bk-button-frame: var(--bk-button-accent-border, var(--bk-accent-solid));
      --_bk-button-tint: var(--bk-button-accent-tint, var(--bk-accent-soft));
      --_bk-button-fill: var(--bk-button-accent-fill, linear-gradient(var(--bk-gradient-angle), var(--_bk-button-solid), color-mix(in oklch, var(--_bk-button-solid), var(--bk-button-accent-2-solid, var(--bk-accent-2-solid)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
      --_bk-button-fill-hover: var(--bk-button-accent-fill-hover, linear-gradient(var(--bk-gradient-angle), var(--_bk-button-solid-hover), color-mix(in oklch, var(--_bk-button-solid-hover), var(--bk-button-accent-2-hover, var(--bk-accent-2-hover)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
    }
    :host([tone="info"]) {
      --_bk-button-solid: var(--bk-button-info-solid, var(--bk-info-solid));
      --_bk-button-on: var(--bk-button-info-on, var(--bk-on-info));
      --_bk-button-solid-hover: var(--bk-button-info-hover, var(--bk-info-hover));
      --_bk-button-soft: var(--bk-button-info-soft, var(--bk-info-soft));
      --_bk-button-text: var(--bk-button-info-text, var(--bk-info-text));
      --_bk-button-frame: var(--bk-button-info-border, var(--bk-info-solid));
      --_bk-button-tint: var(--bk-button-info-tint, var(--bk-info-soft));
    }
    :host([tone="success"]) {
      --_bk-button-solid: var(--bk-button-success-solid, var(--bk-success-solid));
      --_bk-button-on: var(--bk-button-success-on, var(--bk-on-success));
      --_bk-button-solid-hover: var(--bk-button-success-hover, var(--bk-success-hover));
      --_bk-button-soft: var(--bk-button-success-soft, var(--bk-success-soft));
      --_bk-button-text: var(--bk-button-success-text, var(--bk-success-text));
      --_bk-button-frame: var(--bk-button-success-border, var(--bk-success-solid));
      --_bk-button-tint: var(--bk-button-success-tint, var(--bk-success-soft));
    }
    :host([tone="warning"]) {
      --_bk-button-solid: var(--bk-button-warning-solid, var(--bk-warning-solid));
      --_bk-button-on: var(--bk-button-warning-on, var(--bk-on-warning));
      --_bk-button-solid-hover: var(--bk-button-warning-hover, var(--bk-warning-hover));
      --_bk-button-soft: var(--bk-button-warning-soft, var(--bk-warning-soft));
      --_bk-button-text: var(--bk-button-warning-text, var(--bk-warning-text));
      --_bk-button-frame: var(--bk-button-warning-border, var(--bk-warning-solid));
      --_bk-button-tint: var(--bk-button-warning-tint, var(--bk-warning-soft));
    }
    :host([tone="danger"]) {
      --_bk-button-solid: var(--bk-button-danger-solid, var(--bk-danger-solid));
      --_bk-button-on: var(--bk-button-danger-on, var(--bk-on-danger));
      --_bk-button-solid-hover: var(--bk-button-danger-hover, var(--bk-danger-hover));
      --_bk-button-soft: var(--bk-button-danger-soft, var(--bk-danger-soft));
      --_bk-button-text: var(--bk-button-danger-text, var(--bk-text));
      --_bk-button-frame: var(--bk-button-danger-border, var(--bk-danger-solid));
      --_bk-button-tint: var(--bk-button-danger-tint, var(--bk-hover));
    }
    :host([tone="attention"]) {
      --_bk-button-solid: var(--bk-button-attention-solid, var(--bk-attention-solid));
      --_bk-button-on: var(--bk-button-attention-on, var(--bk-on-attention));
      --_bk-button-solid-hover: var(--bk-button-attention-hover, var(--bk-attention-hover));
      --_bk-button-soft: var(--bk-button-attention-soft, var(--bk-attention-soft));
      --_bk-button-text: var(--bk-button-attention-text, var(--bk-attention-text));
      --_bk-button-frame: var(--bk-button-attention-border, var(--bk-attention-solid));
      --_bk-button-tint: var(--bk-button-attention-tint, var(--bk-attention-soft));
    }

    :host([variant="solid"]) {
      --_bk-button-bg: var(--_bk-button-fill, var(--_bk-button-solid)); --_bk-button-fg: var(--_bk-button-on); --_bk-button-bd: transparent; --_bk-button-hover: transparent;
      --_bk-button-shadow: var(--bk-button-solid-shadow, 0 var(--bk-space-1) var(--bk-space-4) calc(-1 * var(--bk-space-1)) oklch(from var(--_bk-button-solid) l c h / calc(0.5 * var(--bk-glow-strength))));
      --_bk-button-lift-hover: var(--bk-button-solid-lift-hover);
      --_bk-button-shadow-hover: var(--bk-button-solid-shadow-hover);
    }
    /* Hover changes the fill through the variable that the control reads, not with its own background shorthand: a
       rule with the shorthand from var() and a longhand after it serialises without values, and a copy of it (the
       pseudo-states tool of Storybook) loses the hover. */
    @media (hover: hover) {
      :host([variant="solid"]:not([disabled], :disabled, [pressed]:not([pressed="false"]))) .control:hover:not([aria-disabled="true"]) { --_bk-button-bg: var(--_bk-button-fill-hover, var(--_bk-button-solid-hover)); }
    }
    :host([variant="soft"]) { --_bk-button-bg: var(--_bk-button-soft); --_bk-button-bd: transparent; --_bk-button-shadow: none; }
    :host([variant="ghost"]) { --_bk-button-bg: var(--bk-button-ghost-bg, transparent); --_bk-button-bd: transparent; --_bk-button-hover: var(--_bk-button-tint); --_bk-button-shadow: none; }
    :host([variant="quiet"]) { --_bk-button-bg: transparent; --_bk-button-bd: transparent; --_bk-button-shadow: none; }
    :host([variant="quiet"]:is([tone="neutral"], :not([tone]))) { --_bk-button-fg: var(--bk-button-quiet-fg, var(--bk-text-muted)); }
    @media (hover: hover) {
      :host([variant="quiet"]:not([disabled], :disabled)) .control:hover:not([aria-disabled="true"]) { color: var(--_bk-button-text); border-color: var(--_bk-button-frame); }
    }
    :host([floating]) { --_bk-button-shadow: var(--bk-button-floating-shadow, var(--bk-layer-overlay-shadow)); }
    :host([floating]:not([variant="solid"])) {
      --_bk-button-bg: var(--bk-button-floating-bg, var(--bk-layer-overlay-bg));
      --_bk-button-fg: var(--bk-button-floating-fg, var(--_bk-button-text));
      --_bk-button-bd: var(--bk-button-floating-border, var(--bk-layer-overlay-border));
    }
    :host([floating]) .control { border-radius: var(--bk-button-floating-radius, var(--bk-radius-full)); }
    /* The pressed look follows the tone: its soft background and its text. Neutral (the default) uses the accent, the colour of a selection. */
    :host { --_bk-button-pressed-bg: var(--bk-accent-soft); --_bk-button-pressed-fg: var(--bk-accent-text); }
    :host([tone]:not([tone="neutral"])) { --_bk-button-pressed-bg: var(--_bk-button-soft); --_bk-button-pressed-fg: var(--_bk-button-text); }
    :host([pressed]:not([pressed="false"])), :host([aria-current]:not([aria-current="false"])) {
      --_bk-button-bg: var(--bk-button-pressed-bg, var(--_bk-button-pressed-bg));
      --_bk-button-fg: var(--bk-button-pressed-fg, var(--_bk-button-pressed-fg));
      --_bk-button-bd: var(--bk-button-pressed-border, transparent);
      --_bk-button-shadow: none;
    }

    .control {
      position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: var(--_bk-button-gap);
      min-width: var(--_bk-button-h); height: var(--_bk-button-h); padding: 0 var(--_bk-button-px); margin: 0;
      font: inherit; font-size: var(--_bk-button-fs); font-weight: var(--bk-button-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      letter-spacing: var(--bk-button-letter-spacing, normal); text-transform: var(--bk-button-text-transform, none);
      font-family: var(--bk-button-font, inherit);
      line-height: 1; white-space: nowrap;
      color: var(--_bk-button-fg); background: var(--_bk-button-bg); background-origin: border-box; border: var(--bk-button-border-width, var(--bk-border-width)) solid var(--_bk-button-bd);
      border-radius: var(--_bk-button-group-radius, var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md)))); box-shadow: var(--bk-button-shadow, var(--_bk-button-shadow));
      text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast), color var(--bk-duration-fast), box-shadow var(--bk-duration-fast), translate var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not(:is([disabled], :disabled:not([href]), [disabled-reason]:not([disabled-reason=""])))) .control:hover:not([aria-disabled="true"]) {
        /* A token of the variant (set in its block) comes first, then the token for all variants. */
        translate: 0 calc(-1 * var(--_bk-button-lift-hover, var(--bk-button-lift-hover, 0px)));
        box-shadow: var(--_bk-button-shadow-hover, var(--bk-button-shadow-hover, var(--bk-button-shadow, var(--_bk-button-shadow))));
      }
    }
    @media (prefers-reduced-motion: reduce) { .control:hover { translate: none !important; } }
    .control::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; transition: background-color var(--bk-duration-fast); }
    @media (hover: hover) { .control:hover::after { background: var(--_bk-button-hover); } }
    /* The button of an open menu keeps the hover look: it shows where the menu belongs to. */
    .control[aria-haspopup=menu][aria-expanded="true"]::after { background: var(--_bk-button-hover); }
    :host([variant="solid"]) .control[aria-haspopup=menu][aria-expanded="true"] { --_bk-button-bg: var(--_bk-button-fill-hover, var(--_bk-button-solid-hover)); }
    .control:active::after { background: var(--bk-button-active, var(--bk-pressed)); }
    .control:focus { outline: none; }
    .control:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-button-focus-offset, var(--bk-focus-offset)); }

    /* :disabled is also a disabled ancestor fieldset. A link button stays a link there. */
    :host(:is([disabled], :disabled:not([href]))) .control, :host([disabled-reason]:not([disabled-reason=""])) .control { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host(:is([disabled], :disabled:not([href]))) .control::after, :host([disabled-reason]:not([disabled-reason=""])) .control::after { display: none; }
    /* The tooltip that says why the button is off wraps the control and fills the host like it. */
    .reason { display: flex; flex: 1; min-width: 0; }
    .reason::part(anchor) { flex: 1; min-width: 0; }
    /* The tip of an icon-only button (a square of its own width): the wrapper takes that width, it does not shrink below it. */
    .labelled { display: flex; flex: 1; }
    .labelled::part(anchor) { flex: 1; max-width: none; }
    :host([loading]) .control { cursor: progress; }
    /* The content has no box of its own (display: contents), so each part hides. Not visibility: the label stays the accessible name. */
    .spinning .label, .spinning .content bk-icon, .spinning .content ::slotted(*) { opacity: 0; }
    .spinner { position: absolute; inset: 0; display: grid; place-items: center; }
    @media (forced-colors: active) { .control { border-color: ButtonText; } :host([pressed]:not([pressed="false"])) .control, :host([aria-current]:not([aria-current="false"])) .control { outline: 2px solid Highlight; } }

    .content { display: contents; }
    /* An icon's glyph carries its own inner space: the padding on its side gives that back. */
    .control.has-start { padding-inline-start: calc(var(--_bk-button-px) - var(--bk-space-0)); }
    .control.has-end { padding-inline-end: calc(var(--_bk-button-px) - var(--bk-space-0)); }
    .icon-only { padding: 0; width: var(--_bk-button-h); }
    /* Only an icon or an avatar in the default slot: it stands in the middle of the square, like the icon of the icon attribute. */
    .icon-only .label { display: contents; }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_bk-control-icon); }
    /* A quiet destructive action: the icon has the colour, the label reads as any other. Without an icon and a frame, the label has it. */
    :host([tone="danger"]:not([variant="solid"])) bk-icon, :host([tone="danger"]:not([variant="solid"])) ::slotted(bk-icon) { color: var(--bk-button-danger-icon, var(--bk-danger-text)); }
    :host([tone="danger"]:is([variant="ghost"], [variant="quiet"])) .control:not(.has-start, .has-end, .icon-only) { color: var(--bk-button-danger-text, var(--bk-danger-text)); }
    .icon-only bk-icon, .icon-only ::slotted(*) { --bk-icon-size: var(--bk-button-icon-size, var(--_bk-control-icon)); }
    /* An avatar is the face of the button: it fills the button, whatever its own size says, and a round one makes the button round. */
    /* Computed here: in the avatar, --_bk-button-h is a variable of the avatar's own. */
    .icon-only { --_bk-button-avatar: calc(var(--_bk-button-h) - 2 * var(--bk-button-avatar-inset, var(--bk-space-0))); }
    .icon-only ::slotted(bk-avatar) { --bk-avatar-size: var(--_bk-button-avatar); }
    /* A group of faces fills the height too; the inset is its space on every side. */
    /* flush: the padding of that side and the border are outside of the host, so what shows starts at the edge of the host. */
    .control { --_bk-button-inset-start: calc(var(--_bk-button-px) + var(--bk-button-border-width, var(--bk-border-width))); --_bk-button-inset-end: var(--_bk-button-inset-start); --_bk-button-inset-icon: calc((var(--_bk-button-h) - var(--bk-button-icon-size, var(--_bk-control-icon))) / 2); }
    .control.has-start { --_bk-button-inset-start: calc(var(--_bk-button-px) - var(--bk-space-0) + var(--bk-button-border-width, var(--bk-border-width))); }
    .control.has-end { --_bk-button-inset-end: calc(var(--_bk-button-px) - var(--bk-space-0) + var(--bk-button-border-width, var(--bk-border-width))); }
    .control.icon-only { --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
    :host([flush="start"]) .control { margin-inline-start: calc(-1 * var(--_bk-button-inset-start)); }
    :host([flush="end"]) .control { margin-inline-end: calc(-1 * var(--_bk-button-inset-end)); }
    .faces { padding-inline: var(--bk-button-avatar-inset, var(--bk-space-0)); --_bk-button-avatar: calc(var(--_bk-button-h) - 2 * var(--bk-button-avatar-inset, var(--bk-space-0))); }
    .faces ::slotted(bk-avatar-group) { --bk-avatar-size: var(--_bk-button-avatar); }
    /* Count and dot sit at the top end corner of the square, outside it. */
    .count, .dot {
      position: absolute; inset-block-start: calc(-1 * var(--bk-button-count-offset, var(--bk-space-1))); inset-inline-end: calc(-1 * var(--bk-button-count-offset, var(--bk-space-1)));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-button-count-ring, var(--bk-surface)); pointer-events: none;
    }
    /* The number is generated content: the description says it, so it must not count as visible text of the name. */
    .count::before { content: attr(data-count); }
    .count { background: var(--bk-button-count-bg, var(--bk-count-bg)); color: var(--bk-button-count-fg, var(--bk-count-fg)); }
    .dot {
      inline-size: var(--bk-button-dot-size, var(--bk-space-2)); block-size: var(--bk-button-dot-size, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--bk-button-dot-bg, var(--bk-attention-solid));
    }
    /* A button without a visible box: the dot sits on the corner of the icon. At the corner of the box it would float in the free space. */
    :host(:is([variant="ghost"], [variant="quiet"])) .dot {
      --_bk-button-dot-inset: round(calc(-1 * var(--bk-button-count-offset, calc(var(--bk-button-dot-size, var(--bk-space-2)) / 2 - var(--_bk-button-inset-icon)))), 1px);
      inset-block-start: var(--_bk-button-dot-inset); inset-inline-end: var(--_bk-button-dot-inset);
    }
    @media (forced-colors: active) { .count, .dot { border: var(--bk-border-width) solid CanvasText; } .dot { background: Highlight; } }
    :host(:state(round)) .control { border-radius: var(--bk-radius-full); }

    /* collapse: icon only when the nearest size container is narrow (thresholds can't be tokens). The start icon stays;
       a button with only an end icon keeps the end icon. */
    @container (max-width: 480px) {
      :host([collapse="sm"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse="sm"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
    @container (max-width: 640px) {
      :host([collapse=""]) .control, :host([collapse="md"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse=""]) :is(.label, .has-start slot[name="end"]), :host([collapse="md"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
    @container (max-width: 960px) {
      :host([collapse="lg"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse="lg"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
  `
	];
	get collapsible() {
		return this.collapse !== null && this.collapse !== void 0;
	}
	inOverlay = !1;
	connectedCallback() {
		super.connectedCallback(), this.inOverlay = !1;
		for (let e = this; e;) {
			if (e.closest("dialog, bk-dialog, bk-drawer, bk-lightbox, bk-command-palette, [popover]")) {
				this.inOverlay = !0;
				break;
			}
			let t = e.getRootNode();
			e = t instanceof ShadowRoot ? t.host : null;
		}
		this.collapsible && !this.icon && !this.iconEnd && !this.querySelector(":scope > :is([slot=start], [slot=end])") && console.warn("<bk-button collapse> needs an icon (icon, icon-end, or the start or end slot): it is all that stays visible.", this);
	}
	get iconOnly() {
		return this.iconEnd || this.slots.has("end") ? !1 : this.slots.has("") ? this.visualOnly : !!this.icon || this.slots.has("start");
	}
	children$ = new i(this);
	readContent() {
		let e = [...s(this)?.childNodes ?? []].filter((e) => e.nodeType !== Node.ELEMENT_NODE || !e.slot).flatMap((e) => e instanceof HTMLSlotElement ? e.assignedNodes({ flatten: !0 }) : [e]), t = e.filter((e) => e.nodeType === Node.ELEMENT_NODE), n = e.some((e) => e.nodeType === Node.TEXT_NODE && !!e.textContent?.trim()), r = !n && t.length > 0 && t.every((e) => ru.has(e.localName)), i = t.find((e) => e.localName === "bk-avatar"), a = !n && t.length === 1 && t[0].localName === "bk-avatar-group";
		this.internals.states?.[r && i && i.getAttribute("shape") !== "square" || a ? "add" : "delete"]("round"), this.visualOnly = r, this.faces = a;
	}
	onDefaultSlot() {
		this.children$.changed && this.requestUpdate();
	}
	firstUpdated() {
		requestAnimationFrame(() => {
			this.iconOnly && !this.label && !this.querySelector(":scope > bk-avatar[name]:not([decorative])") && console.warn(`<${this.localName}> shows only an icon and needs a label: it is the accessible name and tooltip.`, this), this.faces && !this.label && console.warn(`<${this.localName}> shows only an avatar group and needs a label: it is the accessible name.`, this);
		});
	}
	get countText() {
		return this.count && this.count > 0 ? this.count > 99 ? "99+" : String(this.count) : "";
	}
	get badgeDescription() {
		if (this.iconOnly) return this.count && this.count > 0 ? this.i18n.t("buttonCount", { count: new Intl.NumberFormat(this.i18n.locale).format(this.count) }) : this.dot ? this.i18n.t("buttonDot") : void 0;
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("loading") && this.loader.set(this.loading), this.readContent();
		let t = this.forwarded, n = t.expanded === null ? this.hostExpanded === "true" : t.expanded, r = this.internals.states;
		r && (n ? r.add("expanded") : r.delete("expanded"));
	}
	updated(e) {
		super.updated(e), e.has("type") && this.type === "submit" && (dl || typeof document > "u" || (dl = !0, document.addEventListener("keydown", ul)));
	}
	renderContent() {
		return h`
      <slot name="start">${this.icon ? h`<bk-icon part="icon-start" name=${this.icon}></bk-icon>` : v}</slot>
      <span class="label"><slot @slotchange=${this.onDefaultSlot}></slot></span>
      <slot name="end">${this.iconEnd ? h`<bk-icon part="icon-end" name=${this.iconEnd}></bk-icon>` : v}</slot>`;
	}
	render() {
		let e = h`<span class="content">${this.renderContent()}</span>
      ${this.loader.visible ? h`<span class="spinner"><bk-spinner></bk-spinner></span>` : v}
      ${this.iconOnly ? this.countText ? h`<span class="count" part="count" aria-hidden="true" data-count=${this.countText}></span>` : this.dot ? h`<span class="dot" part="count" aria-hidden="true"></span>` : v : v}`, t = !this.iconOnly && (!!this.icon || this.slots.has("start")), n = !this.iconOnly && (!!this.iconEnd || this.slots.has("end")), r = `control${this.loader.visible ? " spinning" : ""}${this.iconOnly ? " icon-only" : ""}${this.faces ? " faces" : ""}${t ? " has-start" : ""}${n ? " has-end" : ""}`, i = this.disabledReason || void 0, a = this.inactive, o = !!i || this.loading, c = this.forwarded, $ = this.label ?? (this.collapsible && s(this)?.textContent?.replace(/\s+/g, " ").trim() || void 0), u = !i && !c.hideTitle && !this.hideTooltip && !this.inOverlay && (this.iconOnly || this.faces) && $ ? $ : void 0, d = c.hideTitle || this.hideTooltip || i || u ? void 0 : $, p = m(c.haspopup ?? void 0), f = m(c.expanded === null ? this.hostExpanded ?? void 0 : String(c.expanded)), S = this.href && this.target === "_blank" ? this.i18n.t("opensInNewTab") : void 0, ee = m(i ? void 0 : [
			c.description,
			this.badgeDescription,
			S
		].filter(Boolean).join(". ") || void 0), g = m(this.current ?? void 0), _ = M(c.controls ?? this.hostControlled());
		return this.href ? this.withReason(i, $, u, h`<a part="control" class=${r}
        href=${m(a ? void 0 : this.links.href(this.href))} @click=${this.links.click} target=${m(this.target)}
        rel=${m(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
        download=${m(this.download)} aria-label=${m($)} title=${m(d)}
        aria-haspopup=${p} aria-expanded=${f} .ariaControlsElements=${_} aria-description=${ee} aria-current=${g}
        aria-disabled=${m(a ? "true" : void 0)} role=${m(a ? "link" : void 0)}
        tabindex=${m(i ? "0" : this.isDisabled ? "-1" : void 0)}>${e}</a>`) : this.withReason(i, $, u, h`<button part="control" class=${r} type="button"
      command=${m(this.command)} @click=${this.onControlClick}
      ?disabled=${this.isDisabled && !i} aria-disabled=${m(o ? "true" : void 0)}
      aria-busy=${m(this.loading ? "true" : void 0)}
      aria-pressed=${m(this.pressed === void 0 ? void 0 : String(this.pressed))}
      aria-label=${m($)} title=${m(d)}
      aria-haspopup=${p} aria-expanded=${f} .ariaControlsElements=${_} aria-description=${ee} aria-current=${g}>${e}</button>${this.type === "file" ? h`<input type="file" hidden tabindex="-1" aria-hidden="true" accept=${m(this.accept || void 0)} ?multiple=${this.multiple}
          @click=${nu} @input=${nu} @change=${this.onPicked} @cancel=${this.onPickCancel}>` : v}`);
	}
	onControlClick = (e) => {
		let t = e.currentTarget;
		this.commandfor && "commandForElement" in HTMLButtonElement.prototype && (t.commandForElement = this.getRootNode().getElementById?.(this.commandfor) ?? null);
	};
	withReason(e, t, n, r) {
		return n ? h`<bk-tooltip class="labelled" content=${n}>${r}</bk-tooltip>` : e ? h`<bk-tooltip class="reason" content=${t ? `${t}. ${e}` : e}>${r}</bk-tooltip>` : r;
	}
};
t("bk-button", au);
// dist/icons/set/close.js
var ou = /* @__PURE__ */ e({ icon: () => Q }), Q = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -960 960 960\"><path d=\"M480-438 270-228q-9 9-21 9t-21-9q-9-9-9-21t9-21l210-210-210-210q-9-9-9-21t9-21q9-9 21-9t21 9l210 210 210-210q9-9 21-9t21 9q9 9 9 21t-9 21L522-480l210 210q9 9 9 21t-9 21q-9 9-21 9t-21-9L480-438Z\"/></svg>";
r({ close: Q });
// dist/internal/same-data.js
var su = 2e3, cu = (e) => {
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
};
function lu(e, t) {
	if (!(--t.left < 0)) return typeof e != "object" || !e || Object.isFrozen(e) ? e : e instanceof Date ? new Date(e) : Array.isArray(e) ? e.map((e) => lu(e, t)) : cu(e) ? Object.fromEntries(Object.entries(e).map(([e, n]) => [e, lu(n, t)])) : e;
}
function l(e, t) {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || typeof t != "object" || !e || !t) return !1;
	if (e instanceof Date) return t instanceof Date && e.getTime() === t.getTime();
	if (Array.isArray(e)) return Array.isArray(t) && e.length === t.length && e.every((e, n) => l(e, t[n]));
	if (!cu(e) || !cu(t)) return !1;
	let n = Object.keys(e);
	return n.length === Object.keys(t).length && n.every((n) => n in t && l(e[n], t[n]));
}
var uu = /* @__PURE__ */ new WeakMap(), du = (e, t) => {
	let n = typeof t == "object" && t ? uu.get(t) : t;
	if (typeof e == "object" && e) {
		if (e === t) return !1;
		let r = { left: su }, i = lu(e, r);
		return r.left < 0 || (uu.set(e, i), n === void 0 || !l(i, n));
	}
	return !Object.is(e, t);
}, 
// node_modules/lit-html/directive.js
ed = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, td = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), nd = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, rd = td(class extends nd {
	previous = /* @__PURE__ */ new Set();
	constructor(e) {
		if (super(e), e.type !== ed.ATTRIBUTE || e.name !== "style" || (e.strings?.length ?? 0) > 2) throw Error("The `styleMap` directive must be the only part of a `style` attribute.");
	}
	render(e) {
		return Object.entries(e).reduce((e, [t, n]) => n == null ? e : `${e}${t.includes("-") ? t : t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${n};`, "");
	}
	update(e, [t]) {
		let n = e.element.style;
		for (let e of this.previous) t[e] ?? (this.previous.delete(e), e.includes("-") ? n.removeProperty(e) : n[e] = "");
		for (let [e, r] of Object.entries(t)) {
			if (r == null) continue;
			this.previous.add(e);
			let t = typeof r == "string" && r.endsWith(" !important");
			e.includes("-") || t ? n.setProperty(e, t ? r.slice(0, -11) : String(r), t ? "important" : "") : n[e] = String(r);
		}
		return _;
	}
});
export { nr as $, eo as A, A as B, R as C, sc as D, us as E, aa as F, li as G, ci as H, ia as I, ti as J, oi as K, ac as L, sa as M, V as N, oc as O, la as P, ar as Q, I as R, nc as S, F as T, M as U, ri as V, si as W, ai as X, ei as Y, ni as Z, cc as _, du as a, ir as at, rc as b, Q as c, ot as ct, eu as d, ct as dt, rr as et, X as f, le as ft, tl as g, cl as h, ed as i, E as it, io as j, ao as k, au as l, it as lt, sl as m, td as n, er as nt, l as o, ut as ot, ol as p, de as pt, ii as q, nd as r, D as rt, ou as s, m as st, rd as t, tr as tt, tu as u, lt as ut, oo as v, oa as w, J as x, ic as y, ea as z };
