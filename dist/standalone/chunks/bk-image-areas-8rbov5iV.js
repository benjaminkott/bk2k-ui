import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./parts-wdcVs4U-.js";
import { B as e, X as t, _ as n, at as r, c as i, lt as a, nt as o, q as s, st as c, t as l, ut as u } from "./base-BHYrK8c5.js";
import { a as d, t as f } from "./common-DByvcmBg.js";
import { _, r as m, v } from "./state-C5jUTwtS.js";
import { i as g, n as p, t as h } from "./handle-menu-gM8htzy4.js";
import { n as y, t as b } from "./picture-tags-t7o2ncxS.js";
import { n as x } from "./slider-CmPx-Wue.js";
import "./icons-shared-D12Y9uf9.js";
import "./line-curve-2gpoNf4A.js";
import "./polyline-BzSQoI9d.js";
// dist/internal/area-path.js
var S = (e) => Math.round(e * 1e5) / 1e5, C = (e, t, n) => ({
	x: e.x + (t.x - e.x) * n,
	y: e.y + (t.y - e.y) * n
}), w = (e, t) => ({
	x: S(t.x - e.x),
	y: S(t.y - e.y)
}), T = (e, t) => [
	e,
	{
		x: e.x + (e.out?.x ?? 0),
		y: e.y + (e.out?.y ?? 0)
	},
	{
		x: t.x + (t.in?.x ?? 0),
		y: t.y + (t.in?.y ?? 0)
	},
	t
];
function E(e, t, n) {
	if (!e.out && !t.in) return C(e, t, n);
	let [r, i, a, o] = T(e, t), s = C(r, i, n), c = C(i, a, n), l = C(a, o, n);
	return C(C(s, c, n), C(c, l, n), n);
}
function D(e, t) {
	let n = e.length, r = e[t], i = e[(t + n - 1) % n], a = e[(t + 1) % n], o = Math.hypot(r.x - i.x, r.y - i.y), s = Math.hypot(a.x - r.x, a.y - r.y), c = (o + s || 1) * 3, l = (e) => ({
		x: S((a.x - i.x) * e / c),
		y: S((a.y - i.y) * e / c)
	});
	return {
		...r,
		in: l(-o),
		out: l(s),
		smooth: !0
	};
}
function O({ in: e, out: t, smooth: n, ...r }) {
	return r;
}
var k = (e) => String(Math.round(e * 1e3) / 1e3);
function A(e, t = 1, n = 1, r = !0) {
	if (!e.length) return "";
	let i = (e) => `${k(e.x * t)} ${k(e.y * n)}`, a = e.length - +!r, o = `M${i(e[0])}`;
	for (let t = 0; t < a; t++) {
		let n = e[t], r = e[(t + 1) % e.length], [, a, s] = T(n, r);
		o += n.out || r.in ? `C${i(a)} ${i(s)} ${i(r)}` : `L${i(r)}`;
	}
	return r ? `${o}Z` : o;
}
function j(e, t = 16) {
	return e.flatMap((n, r) => {
		let i = e[(r + 1) % e.length];
		return Array.from({ length: n.out || i.in ? t : 1 }, (e, r) => {
			let a = E(n, i, r / t);
			return {
				x: S(a.x),
				y: S(a.y)
			};
		});
	});
}
// dist/i18n/parts/en/components/bk-image-areas.js
i("en", "components/bk-image-areas", {
	areaCorners: "Make all points corners",
	areaCurves: "Make all points curves",
	areaDraw: "Draw an area",
	areaDrawHelp: "Each click sets a point. Press and drag for a curve. A click on the first point or Enter closes the area. Backspace takes the last point back. Escape stops.",
	areaHandleIn: "Curve before the point",
	areaHandleOut: "Curve after the point",
	areaPoint: "Point {number} of {count}",
	areaPointAdd: "Add a point",
	areaPointAdded: "Point added. The area has {count} points.",
	areaPointCorner: "Make a corner",
	areaPointCurve: "Make a curve",
	areaPointRemove: "Remove the point",
	areaPointRemoved: "Point removed. The area has {count} points.",
	areasHelp: "The arrow keys move the point. Enter adds a point after it. Delete removes it.",
	areasHelpFixed: "The arrow keys move the point.",
	areasLabel: "Areas",
	cancel: "Cancel",
	focusAreaValue: "{x} from the left, {y} from the top",
	menu: "Menu"
});
// dist/components/bk-image-areas.js
var M = (e) => u(`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><path d="M3 2v17l4.5-4 3 7 3-1.3-3-6.7H16z" stroke="white" stroke-width="1.5" stroke-linejoin="round"/><g fill="none" stroke-linecap="round"><path d="${e}" stroke="white" stroke-width="5"/><path d="${e}" stroke="black" stroke-width="2"/></g></svg>`)}") 3 2`), N = 4, P = .005, F = 3, I = class extends t {
	static properties = {
		areas: {
			type: Array,
			hasChanged: d
		},
		value: {},
		fixed: {
			type: Boolean,
			reflect: !0
		},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		step: { type: Number },
		label: {},
		active: { state: !0 },
		menu: { state: !0 },
		sketch: { state: !0 }
	};
	i18n = new l(this);
	refocus = !1;
	constructor() {
		super(), this.areas = [], this.value = "", this.fixed = !1, this.readonly = !1, this.step = P, this.active = -1;
	}
	static styles = [
		n,
		e,
		b,
		p,
		a`
    .handle-menu { pointer-events: auto; }
    :host {
      position: absolute; inset: 0; pointer-events: none !important; /* also in the overlay of bk-stage */
      --_bk-image-areas-line: var(--bk-image-areas-line, var(--bk-on-media)); --_bk-image-areas-point: var(--bk-image-areas-point-size, var(--bk-icon-sm));
      --_bk-picture-tag-bg: var(--bk-image-areas-tag-bg, var(--bk-media-backdrop)); --_bk-picture-tag-fg: var(--bk-image-areas-tag-fg, var(--bk-on-media));
      --_bk-picture-tag-chosen-bg: var(--bk-image-areas-tag-chosen-bg, var(--bk-accent-solid)); --_bk-picture-tag-chosen-fg: var(--bk-image-areas-tag-chosen-fg, var(--bk-on-accent));
    }
    .stage { position: absolute; inset: 0; user-select: none; }
    svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; }
    path { fill: transparent; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    .edge { stroke: var(--bk-image-areas-shadow, var(--bk-media-backdrop)); stroke-width: calc(var(--_bk-image-areas-w) + 2 * var(--bk-border-width)); pointer-events: none; }
    .line { stroke: var(--_bk-image-areas-line); stroke-width: var(--_bk-image-areas-w); pointer-events: all; cursor: pointer; }
    /* A curve has its handles on thin lines. */
    .arms { stroke: var(--bk-image-areas-handle-bg, var(--bk-accent-solid)); stroke-width: var(--bk-border-width); pointer-events: none; }
    .rubber { stroke: var(--_bk-image-areas-line); stroke-width: var(--bk-border-width); stroke-dasharray: 4 4; pointer-events: none; }
    .area { --_bk-image-areas-w: var(--bk-border-width); }
    .area.chosen { --_bk-image-areas-w: var(--bk-image-areas-line-width, var(--bk-indicator-width)); }
    .chosen .line { fill: var(--bk-image-areas-fill, color-mix(in oklch, var(--bk-on-media) 12%, transparent)); cursor: move; touch-action: none; }
    :host([readonly]) .chosen .line { cursor: default; touch-action: auto; }
    @media (hover: hover) { .area:not(.chosen) .line:hover { fill: color-mix(in oklch, var(--bk-on-media) 12%, transparent); } }
    /* A point is as large as a target; it draws a smaller dot in its middle. A place in a picture does not follow the writing direction. */
    .point, .handle, .first {
      position: absolute; left: calc(var(--_bk-image-areas-x) * 1%); top: calc(var(--_bk-image-areas-y) * 1%); inline-size: var(--bk-target-min); block-size: var(--bk-target-min);
      margin: calc(var(--bk-target-min) / -2) 0 0 calc(var(--bk-target-min) / -2); display: grid; place-items: center; pointer-events: auto; touch-action: none; cursor: move;
    }
    .dot {
      box-sizing: border-box; inline-size: var(--_bk-image-areas-point); block-size: var(--_bk-image-areas-point); border-radius: var(--bk-radius-full);
      background: var(--bk-image-areas-point-bg, var(--bk-on-media)); border: var(--bk-indicator-width) solid var(--bk-image-areas-shadow, var(--bk-media-backdrop)); transition: scale var(--bk-duration-fast) var(--bk-ease);
    }
    .handle .dot { inline-size: var(--bk-image-areas-handle-size, calc(var(--_bk-image-areas-point) * 5 / 8)); block-size: var(--bk-image-areas-handle-size, calc(var(--_bk-image-areas-point) * 5 / 8)); border-width: var(--bk-border-width); background: var(--bk-image-areas-handle-bg, var(--bk-accent-solid)); border-color: var(--bk-image-areas-point-bg, var(--bk-on-media)); }
    /* A wide invisible line takes the press that adds a point. */
    .hit { fill: none; stroke: transparent; stroke-width: var(--bk-target-min); pointer-events: stroke; cursor: move; touch-action: none; }
    /* The key that the user holds shows at the pointer: an arrow with a plus or a minus. */
    .stage[data-key="plus"] .hit { cursor: ${M("M20 15v8M16 19h8")}, copy; }
    .stage[data-key="minus"] .point { cursor: ${M("M16 19h8")}, pointer; }
    .stage[data-key="minus"] .point.last { cursor: not-allowed; }
    @media (hover: hover) { .stage[data-key="minus"] .point:not(.last):hover .dot { background: var(--bk-danger-solid); } }
    /* While the user draws, one layer takes the pointer; the first point closes the area. */
    .canvas { position: absolute; inset: 0; z-index: 2; pointer-events: auto; cursor: crosshair; touch-action: none; outline: none; }
    .canvas:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .first { cursor: pointer; }
    .first:not(.ready), .set { pointer-events: none; }
    .first.ready .dot { background: var(--bk-image-areas-point-active-bg, var(--bk-accent-solid)); border-color: var(--bk-image-areas-point-bg, var(--bk-on-media)); }
    .point.active .dot { background: var(--bk-image-areas-point-active-bg, var(--bk-accent-solid)); border-color: var(--bk-image-areas-point-bg, var(--bk-on-media)); }
    @media (hover: hover) { :is(.point, .handle, .first):hover .dot { scale: 1.2; } }
    :is(.point, .handle):active .dot { scale: 1.3; }
    :is(.point, .handle):focus { outline: none; }
    :is(.point, .handle):focus-visible .dot { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .tag {
      left: calc(var(--_bk-image-areas-x) * 1%); translate: calc(var(--_bk-image-areas-x) * -1%) 0; /* the whole tag stays in the picture */
      top: calc(var(--_bk-image-areas-top) + var(--bk-space-4));
    }
    @media (prefers-reduced-motion: reduce) { .dot { transition: none; } }
    @media (forced-colors: active) { svg, .dot { forced-color-adjust: none; } }
  `
	];
	get chosen() {
		return (this.areas ?? []).find((e) => e.id === this.value);
	}
	willUpdate() {
		this.active >= (this.chosen?.points.length ?? 0) && (this.active = -1);
	}
	updated() {
		this.refocus && (this.refocus = !1, this.pointAt(this.active)?.focus({ preventScroll: !0 }));
	}
	pointAt(e) {
		return this.renderRoot.querySelectorAll(".point")[e];
	}
	choose(e) {
		e.id !== this.value && _(this, "select", { ...e }, !0) && (this.value = e.id, this.active = -1);
	}
	setPoints(e) {
		let t = this.chosen, n = {
			...t,
			points: e
		};
		this.areas = this.areas.map((e) => e === t ? n : e), _(this, "input", { ...n });
	}
	commit() {
		_(this, "change", { ...this.chosen });
	}
	movePoint(e, t, n) {
		let r = this.chosen.points[e], i = z(t), a = z(n);
		return i === r.x && a === r.y ? !1 : (this.setPoints(this.chosen.points.map((t, n) => n === e ? {
			...t,
			x: i,
			y: a
		} : t)), !0);
	}
	addPoint(e = this.active, t = .5) {
		return this.insert(e, t) ? (this.refocus = !0, this.commit(), m(this.i18n.t("areaPointAdded", { count: this.chosen.points.length })), !0) : !1;
	}
	curvePoint(e, t = this.active) {
		let n = this.chosen?.points ?? [];
		return this.fixed || this.readonly || !n[t] ? !1 : (this.active = t, this.setPoints(n.map((r, i) => i === t ? e ? D(n, i) : O(r) : r)), this.commit(), !0);
	}
	curveAll(e) {
		let { points: t } = this.chosen;
		this.setPoints(t.map((n, r) => e ? D(t, r) : O(n))), this.commit();
	}
	draw(e) {
		this.readonly || this.fixed || (this.setSketch({
			...e,
			points: []
		}), this.updateComplete.then(() => this.renderRoot.querySelector(".canvas")?.focus({
			preventScroll: !0,
			focusVisible: !1
		})));
	}
	get drawing() {
		return this.sketch !== void 0;
	}
	get drawnPoints() {
		return this.sketch?.points.length ?? 0;
	}
	get activePoint() {
		return this.active;
	}
	async focusPoint(e) {
		await this.updateComplete, this.pointAt(e)?.focus({ preventScroll: !0 });
	}
	finishDrawing() {
		return this.closeSketch();
	}
	undoPoint() {
		let e = this.sketch;
		return e?.points.length ? (this.setSketch({
			...e,
			points: e.points.slice(0, -1)
		}), this.rubber(""), !0) : !1;
	}
	setSketch(e) {
		let t = e.points.length !== this.sketch?.points.length;
		this.sketch = e, t && _(this, "draw", { ...e });
	}
	stopDrawing() {
		this.sketch && (this.sketch = void 0, v(this, "cancel"));
	}
	closeSketch() {
		let e = this.sketch;
		return !e || e.points.length < F ? !1 : (this.sketch = void 0, this.areas = [...this.areas ?? [], e], this.value = e.id, this.active = 0, this.refocus = !0, this.commit(), !0);
	}
	removePoint(e = this.active) {
		let t = this.chosen?.points ?? [];
		return this.fixed || this.readonly || !t[e] || t.length <= F ? !1 : (this.refocus = this.renderRoot.querySelector(".point:focus") !== null, this.active = Math.min(e, t.length - 2), this.setPoints(t.filter((t, n) => n !== e)), this.commit(), m(this.i18n.t("areaPointRemoved", { count: t.length - 1 })), !0);
	}
	insert(e, t = .5) {
		let n = this.chosen?.points ?? [];
		return this.fixed || this.readonly || !n[e] ? !1 : (this.active = e + 1, this.setPoints(function(e, t, n) {
			let r = (t + 1) % e.length, i = e[t], a = e[r], o = [...e], s;
			if (!i.out && !a.in) {
				let e = C(i, a, n);
				s = {
					x: S(e.x),
					y: S(e.y)
				};
			} else {
				let [e, c, l, u] = T(i, a), d = C(e, c, n), f = C(c, l, n), _ = C(l, u, n), m = C(d, f, n), v = C(f, _, n), g = C(m, v, n);
				o[t] = {
					...i,
					out: w(i, d)
				}, o[r] = {
					...o[r],
					in: w(a, _)
				}, s = {
					x: S(g.x),
					y: S(g.y),
					in: w(g, m),
					out: w(g, v),
					smooth: !0
				};
			}
			return o.splice(t + 1, 0, s), o;
		}(n, e, t)), !0);
	}
	moveHandle(e, t, n, r, i) {
		let a = this.getBoundingClientRect(), o = a.width || 1, s = a.height || 1;
		this.setPoints(this.chosen.points.map((a, c) => {
			if (c !== e) return a;
			let l = {
				x: S(z(n) - a.x),
				y: S(z(r) - a.y)
			}, u = t === "in" ? "out" : "in";
			if (i || !a.smooth) return {
				...a,
				[t]: l,
				smooth: !1
			};
			let d = a[u] ?? {
				x: 0,
				y: 0
			}, f = Math.hypot(l.x * o, l.y * s), _ = f ? Math.hypot(d.x * o, d.y * s) / f : 0;
			return {
				...a,
				[t]: l,
				[u]: {
					x: S(-l.x * _),
					y: S(-l.y * _)
				}
			};
		}));
	}
	onHandleDown(e, t, n) {
		if (e.button !== 0) return;
		e.preventDefault();
		let r = e.currentTarget, { points: i } = this.chosen, a = i[t], o = a[n], s = e.altKey;
		r.focus({ preventScroll: !0 }), this.drag(e, r, i, (e, r) => this.moveHandle(t, n, a.x + o.x + e, a.y + o.y + r, s));
	}
	onHandleKeydown(e, t, n) {
		let r = L(e);
		if (!r || e.ctrlKey || e.metaKey) return;
		e.preventDefault();
		let [i, a] = this.keyStep(e, r), o = this.chosen.points[t], s = o[n];
		this.moveHandle(t, n, o.x + s.x + i, o.y + s.y + a, e.altKey), this.commit();
	}
	onCanvasDown(e) {
		let t = this.sketch;
		if (e.button !== 0) return;
		e.preventDefault();
		let n = e.currentTarget, r = n.getBoundingClientRect();
		if (n.focus({
			preventScroll: !0,
			focusVisible: !1
		}), e.composedPath()[0].closest(".first")) {
			this.closeSketch();
			return;
		}
		let i = z((e.clientX - r.left) / (r.width || 1)), a = z((e.clientY - r.top) / (r.height || 1)), o = t.points.at(-1);
		if (o && Math.hypot((o.x - i) * r.width, (o.y - a) * r.height) < N) {
			this.closeSketch();
			return;
		}
		let s = (e) => this.setSketch({
			...t,
			points: [...t.points, e]
		});
		s({
			x: i,
			y: a
		}), this.rubber(""), x(e, n, (t, n) => {
			if (!this.sketch) return;
			let o = t - e.clientX, c = n - e.clientY;
			if (Math.hypot(o, c) < N) {
				s({
					x: i,
					y: a
				});
				return;
			}
			let l = {
				x: S(o / (r.width || 1)),
				y: S(c / (r.height || 1))
			};
			s({
				x: i,
				y: a,
				in: {
					x: -l.x,
					y: -l.y
				},
				out: l,
				smooth: !0
			});
		}, (e) => {
			e && this.sketch && this.setSketch(t);
		});
	}
	rubber(e) {
		this.renderRoot.querySelector(".rubber")?.setAttribute("d", e);
	}
	onCanvasMove(e) {
		let t = this.sketch?.points.at(-1);
		if (!t || e.buttons || e.pointerType === "touch") return;
		let n = e.currentTarget.getBoundingClientRect();
		this.rubber(A([t, {
			x: (e.clientX - n.left) / (n.width || 1),
			y: (e.clientY - n.top) / (n.height || 1)
		}], 100, 100, !1));
	}
	onCanvasKeydown(e) {
		let t = this.sketch;
		if (e.key === "Escape") this.stopDrawing();
		else if (e.key === "Backspace" || e.key === "Delete") this.undoPoint();
		else if (e.key === "Enter") t.points.length || (this.sketch = {
			...t,
			points: [
				{
					x: .35,
					y: .35
				},
				{
					x: .65,
					y: .35
				},
				{
					x: .65,
					y: .65
				},
				{
					x: .35,
					y: .65
				}
			]
		}), this.closeSketch();
		else return;
		e.preventDefault(), e.stopPropagation();
	}
	renderCanvas(e) {
		let t = this.sketch;
		if (!t) return o;
		let n = t.points.length >= F;
		return r`<div class="canvas" part="canvas" role="group" tabindex="0" aria-label=${this.i18n.t("areaDraw")} aria-describedby="usage"
      @pointerdown=${this.onCanvasDown} @pointermove=${this.onCanvasMove} @pointerleave=${() => this.rubber("")} @keydown=${this.onCanvasKeydown}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g class="area chosen"><path class="edge" d=${A(t.points, 100, 100, !1)}></path><path class="line open" d=${A(t.points, 100, 100, !1)}></path></g>
        <path class="arms" d=${R(t.points.at(-1))}></path><path class="rubber"></path></svg>
      ${t.points.map((t, i) => r`<span class=${i ? "point set" : `first ${n ? "ready" : ""}`} style=${f(e(t))}><span class="dot"></span></span>`)}
      <span class="sr-only" id="usage">${this.i18n.t("areaDrawHelp")}</span></div>`;
	}
	onKeydown(e, t) {
		if (e.ctrlKey || e.altKey || e.metaKey) return;
		if (!this.fixed && (e.key === "Delete" || e.key === "Backspace")) {
			e.preventDefault(), this.removePoint(t);
			return;
		}
		if (!this.fixed && e.key === "Enter") {
			e.preventDefault(), this.addPoint(t);
			return;
		}
		let n = L(e);
		if (!n) return;
		e.preventDefault();
		let [r, i] = this.keyStep(e, n), a = this.chosen.points[t];
		this.movePoint(t, a.x + r, a.y + i) && this.commit();
	}
	keyStep(e, [t, n]) {
		let r = (this.step > 0 ? this.step : P) * (e.shiftKey ? 10 : 1);
		return [t * r, n * r];
	}
	drag(e, t, n, r, i) {
		let a = this.getBoundingClientRect();
		x(e, t, (t, n) => r((t - e.clientX) / (a.width || 1), (n - e.clientY) / (a.height || 1)), (e) => {
			this.chosen?.points === n ? e || i?.() : e ? this.chosen && this.setPoints(n) : this.commit();
		});
	}
	onPointDown(e, t) {
		if (e.button !== 0) return;
		e.preventDefault();
		let n = e.currentTarget, { points: r } = this.chosen, { x: i, y: a } = r[t];
		this.active = t, n.focus({ preventScroll: !0 }), e.altKey && !this.fixed ? this.removePoint(t) : this.drag(e, n, r, (e, n) => this.movePoint(t, i + e, a + n), () => {
			e.pointerType === "touch" && !this.fixed && this.openMenu({ point: t }, n);
		});
	}
	onPointMenu(e, t) {
		if (this.fixed || (e.preventDefault(), e.ctrlKey && e.button === 0)) return;
		let { pointerType: n } = e;
		n !== "touch" && this.openMenu({ point: t }, e.currentTarget, n === "mouse" ? {
			x: e.clientX,
			y: e.clientY
		} : void 0);
	}
	onAreaMenu(e, t) {
		if (this.fixed || this.readonly || t.id !== this.value || (e.preventDefault(), e.pointerType === "touch") || e.ctrlKey && e.button === 0) return;
		let { point: n, t: r } = this.nearest(t, e.clientX, e.clientY);
		this.openMenu({
			point: n,
			t: r
		}, e.currentTarget, {
			x: e.clientX,
			y: e.clientY
		});
	}
	nearest(e, t, n) {
		let r = this.getBoundingClientRect(), i = t - r.left, a = n - r.top, o = {
			point: 0,
			t: .5,
			far: 1e400
		};
		return e.points.forEach((t, n) => {
			let s = e.points[(n + 1) % e.points.length];
			for (let e = .02; e < .99; e += .02) {
				let c = E(t, s, e), l = Math.hypot(c.x * r.width - i, c.y * r.height - a);
				l < o.far && (o = {
					point: n,
					t: e,
					far: l
				});
			}
		}), o;
	}
	onKey = (e) => {
		"key" in e && e.key === "Alt" && e.preventDefault();
		let t = this.renderRoot.querySelector(".stage");
		t && (t.dataset.key = e.altKey ? "minus" : e.ctrlKey || e.metaKey ? "plus" : "");
	};
	watchKeys(e) {
		let t = e ? window.addEventListener : window.removeEventListener;
		t("keydown", this.onKey), t("keyup", this.onKey);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.watchKeys(!1);
	}
	openMenu(e, t, n) {
		this.menu = e, g(this, t, n);
	}
	renderMenu() {
		let e = this.menu, t = this.chosen;
		if (!e || !t || this.fixed || this.readonly) return o;
		let n = (e) => this.i18n.t(e), { points: r } = t, i = r[e.point], a = {
			key: "plus",
			label: n("areaPointAdd"),
			icon: "add",
			run: () => {
				this.addPoint(e.point, e.t);
			}
		};
		if (e.t !== void 0) return h(t.label || n("areasLabel"), [
			a,
			{
				key: "curves",
				label: n("areaCurves"),
				icon: "line-curve",
				divider: !0,
				run: () => this.curveAll(!0)
			},
			{
				key: "corners",
				label: n("areaCorners"),
				icon: "polyline",
				run: () => this.curveAll(!1)
			}
		]);
		let s = !!(i?.in || i?.out);
		return h(this.i18n.t("areaPoint", {
			number: e.point + 1,
			count: r.length
		}), [
			s ? {
				key: "corner",
				label: n("areaPointCorner"),
				icon: "polyline",
				run: () => {
					this.curvePoint(!1, e.point);
				}
			} : {
				key: "curve",
				label: n("areaPointCurve"),
				icon: "line-curve",
				run: () => {
					this.curvePoint(!0, e.point);
				}
			},
			a,
			{
				key: "minus",
				label: n("areaPointRemove"),
				icon: "delete",
				divider: !0,
				disabled: r.length <= F,
				run: () => {
					this.removePoint(e.point);
				}
			}
		]);
	}
	onLineDown(e, t) {
		if (e.button !== 0 || !(e.ctrlKey || e.metaKey)) {
			this.onAreaDown(e, t);
			return;
		}
		e.preventDefault();
		let { point: n, t: r } = this.nearest(t, e.clientX, e.clientY), i = t.points;
		if (!this.insert(n, r)) return;
		this.refocus = !0;
		let { x: a, y: o } = this.chosen.points[n + 1];
		this.drag(e, this.renderRoot.querySelector(".stage"), i, (e, t) => this.movePoint(n + 1, a + e, o + t));
	}
	onAreaDown(e, t) {
		if (e.button !== 0 || this.readonly || t.id !== this.value) return;
		e.preventDefault();
		let { points: n } = t, r = n.map((e) => e.x), i = n.map((e) => e.y), a = (e, t) => Math.min(1 - Math.max(...t), Math.max(-Math.min(...t), e));
		this.drag(e, e.currentTarget, n, (e, t) => {
			let o = a(e, r), s = a(t, i);
			(o || s || this.chosen.points !== n) && this.setPoints(n.map((e) => ({
				...e,
				x: z(e.x + o),
				y: z(e.y + s)
			})));
		}, () => {
			if (e.pointerType !== "touch" || this.fixed) return;
			let { point: n, t: r } = this.nearest(t, e.clientX, e.clientY);
			this.openMenu({
				point: n,
				t: r
			}, e.target, {
				x: e.clientX,
				y: e.clientY
			});
		});
	}
	render() {
		let e = this.areas ?? [], t = this.chosen, n = t && !this.readonly && !this.sketch ? t.points : [], i = this.fixed ? void 0 : n[this.active], a = new Intl.NumberFormat(this.i18n.locale, {
			style: "percent",
			maximumFractionDigits: this.step < .001 ? 2 : 1
		}), s = (e) => a.format(e), l = (e) => ({
			"--_bk-image-areas-x": String(e.x * 100),
			"--_bk-image-areas-y": String(e.y * 100)
		}), u = (e) => {
			let r = A(e.points, 100, 100);
			return c`<g class="area ${e === t && !this.sketch ? "chosen" : ""}"><path class="edge" d=${r}></path><path class="line" part="line" d=${r}
        @click=${() => this.choose(e)} @pointerdown=${(t) => this.onAreaDown(t, e)} @contextmenu=${(t) => this.onAreaMenu(t, e)}></path>${e === t && n.length && !this.fixed ? c`<path class="hit" d=${r}
        @pointerdown=${(t) => this.onLineDown(t, e)} @contextmenu=${(t) => this.onAreaMenu(t, e)}></path>` : o}</g>`;
		}, d = e.filter((e) => e.label && e.points.length), _ = d.map((e) => {
			let t = e.points.map((e) => e.x);
			return {
				x: (Math.min(...t) + Math.max(...t)) / 2,
				y: Math.min(...e.points.map((e) => e.y)),
				label: e.label
			};
		}), m = y(_);
		return r`<div class="stage" role="group" aria-label=${this.label || this.i18n.t("areasLabel")}
      @pointerenter=${() => this.watchKeys(!this.fixed && !this.readonly)} @pointerleave=${() => this.watchKeys(!1)} @pointermove=${this.onKey}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${e.filter((e) => e !== t).map(u)}${t ? u(t) : o}${i?.in || i?.out ? c`<path class="arms" d=${R(i)}></path>` : o}</svg>
      ${d.map((e, n) => r`<button class="tag" part="tag" type="button" aria-pressed=${e === t ? "true" : "false"}
        style=${f({
			"--_bk-image-areas-x": String(_[n].x * 100),
			"--_bk-image-areas-top": m[n]
		})} @click=${() => this.choose(e)}>${e.label}</button>`)}
      ${n.map((e, i) => r`<span class="point ${i === this.active ? "active" : ""} ${n.length <= F ? "last" : ""}" part="point" role="slider" tabindex="0" style=${f(l(e))}
        aria-label=${`${t.label ? `${t.label}: ` : ""}${e.label || this.i18n.t("areaPoint", {
			number: i + 1,
			count: n.length
		})}`} aria-describedby="usage"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(e.x * 100)} aria-valuetext=${this.i18n.t("focusAreaValue", {
			x: s(e.x),
			y: s(e.y)
		})}
        @focus=${() => {
			this.active = i;
		}} @keydown=${(e) => this.onKeydown(e, i)} @pointerdown=${(e) => this.onPointDown(e, i)}
        @dblclick=${() => this.removePoint(i)} @contextmenu=${(e) => this.onPointMenu(e, i)}><span class="dot"></span></span>`)}
      ${["in", "out"].map((e) => i?.[e] ? r`<span class="handle" part="handle" role="slider" tabindex="0" style=${f(l({
			x: i.x + i[e].x,
			y: i.y + i[e].y
		}))}
        aria-label=${this.i18n.t(e === "in" ? "areaHandleIn" : "areaHandleOut")} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round((i.x + i[e].x) * 100)}
        aria-valuetext=${this.i18n.t("focusAreaValue", {
			x: s(i.x + i[e].x),
			y: s(i.y + i[e].y)
		})}
        @keydown=${(t) => this.onHandleKeydown(t, this.active, e)} @pointerdown=${(t) => this.onHandleDown(t, this.active, e)}><span class="dot"></span></span>` : o)}
      ${this.renderCanvas(l)}
      ${n.length ? r`<span class="sr-only" id="usage">${this.i18n.t(this.fixed ? "areasHelpFixed" : "areasHelp")}</span>` : o}
      ${this.renderMenu()}
    </div>`;
	}
}, L = (e) => ({
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1]
})[e.key], R = (e) => e ? [e.in, e.out].map((t) => t ? `M${e.x * 100} ${e.y * 100}L${(e.x + t.x) * 100} ${(e.y + t.y) * 100}` : "").join("") : "", z = (e) => S(Math.min(1, Math.max(0, e)));
s("bk-image-areas", I);
export { j as n, A as r, I as t };
