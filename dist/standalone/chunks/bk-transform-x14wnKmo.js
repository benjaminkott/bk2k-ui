import "./tokens-B-dk20vn.js";
import "./drag-DfZO4OpH.js";
import "./shortcuts-ZyR_YE_q.js";
import "./directive-CwRgozUW.js";
import { a as e, n as t, u as n } from "./lit-CE6ENMV5.js";
import { c as r, i, t as a } from "./define-DhPnT8na.js";
import { t as o } from "./same-data-Cn9XjJGn.js";
import { c as s, t as c } from "./i18n-CZhU98gG.js";
import { t as l } from "./announcer-ChnNRclB.js";
import { t as u } from "./event-move-BOVlLnXM.js";
import { n as d } from "./events-CslF_ewR.js";
import { o as f } from "./resolve-length-CwcuUiH_.js";
import { t as p } from "./style-map-BYZZXTL2.js";
import { t as m } from "./styles-BzahBZEO.js";
var h = 1e-6, g = (e, t, n) => {
	let r = n * Math.PI / 180, i = Math.cos(r), a = Math.sin(r);
	return {
		x: e * i - t * a,
		y: e * a + t * i
	};
}, _ = (e) => Number(e.toFixed(3)) || 0;
function v({ x: e, y: t, width: n, height: r, rotation: i }) {
	let a = g(n / 2, r / 2, i), o = g(n / 2, -r / 2, i), s = Math.max(Math.abs(a.x), Math.abs(o.x)), c = Math.max(Math.abs(a.y), Math.abs(o.y));
	return {
		left: _(e - s),
		right: _(e + s),
		top: _(t - c),
		bottom: _(t + c)
	};
}
function y(e, t, n) {
	let r = g(t - e.x, n - e.y, -e.rotation);
	return Math.abs(r.x) <= e.width / 2 && Math.abs(r.y) <= e.height / 2;
}
function b(e, t, n) {
	let r;
	for (let i of t) for (let t of e) {
		let e = i - t;
		Math.abs(e) <= n && (!r || Math.abs(e) < Math.abs(r.by) - h) && (r = {
			by: e,
			at: i
		});
	}
	return r;
}
function x(e, t, n, r, i = 0) {
	let a = v(e), o = r && b([
		e.x + t,
		a.left + t,
		a.right + t
	], r.x, i), s = r && b([
		e.y + n,
		a.top + n,
		a.bottom + n
	], r.y, i);
	return {
		box: {
			...e,
			x: _(e.x + (o ? t + o.by : Math.round(t))),
			y: _(e.y + (s ? n + s.by : Math.round(n)))
		},
		reached: {
			x: o?.at,
			y: s?.at
		}
	};
}
function S(e, t, n, r, i, a, o, s = 0) {
	let c = g(r, i, -e.rotation), l = {}, u = e.width + t * c.x, d = e.height + n * c.y, f = Math.abs(e.rotation % 360) < h, p = e.width / e.height;
	if (a) {
		let r = t && n ? 1 + ((u - e.width) * e.width + (d - e.height) * e.height) / (e.width ** 2 + e.height ** 2) : t ? u / e.width : d / e.height;
		u = e.width * r, d = e.height * r;
	}
	let m = o && f && t ? b([((n) => e.x + t * (n - e.width / 2))(u)], o.x, s) : void 0, v = o && f && n ? b([((t) => e.y + n * (t - e.height / 2))(d)], o.y, s) : void 0;
	a && (m || v) ? (m && (!v || Math.abs(m.by) <= Math.abs(v.by)) ? "x" : "y") == "x" ? (u += t * m.by, d = u / p, l.x = m.at) : (d += n * v.by, u = d * p, l.y = v.at) : (m && (u += t * m.by, l.x = m.at), v && (d += n * v.by, l.y = v.at));
	let y = a ? Math.max(1, 8 / Math.min(u > 0 ? u : h, d > 0 ? d : h)) : 1;
	a && y > 1 && (d = p < 1 ? 8 / p : 8, u = d * p), u = Math.max(8, l.x === void 0 && !(a && l.y !== void 0) ? Math.round(u) : u), d = Math.max(8, l.y === void 0 && !a ? Math.round(d) : d), a && (d = u / p);
	let x = g(t * (u - e.width) / 2, n * (d - e.height) / 2, e.rotation);
	return {
		box: {
			...e,
			width: _(u),
			height: _(d),
			x: _(e.x + x.x),
			y: _(e.y + x.y)
		},
		reached: l
	};
}
var C = (e) => {
	let t = (e % 360 + 360) % 360;
	return _(t > 180 ? t - 360 : t);
};
function w(e, t, n = 1, r = 0) {
	let i = Math.round(t / 45) * 45;
	return {
		...e,
		rotation: C(n === 1 && Math.abs(t - i) <= r ? i : Math.round(t / n) * n)
	};
}
// dist/i18n/parts/en/components/bk-transform.js
s("en", "components/bk-transform", {
	edit: "Edit",
	transform: "Picture",
	transformHint: "Move with the arrow keys. Change the size with Alt and the arrow keys. Turn with Page Up and Page Down.",
	transformHintLocked: "Locked.",
	transformInvalid: "{item} is not valid.",
	transformPlace: "{item}: centre at {x}, {y}, {width} by {height} pixels, {angle} degrees."
});
// dist/components/bk-transform.js
var T = [
	[-1, -1],
	[0, -1],
	[1, -1],
	[1, 0],
	[1, 1],
	[0, 1],
	[-1, 1],
	[-1, 0]
], E = [
	"ew-resize",
	"nwse-resize",
	"ns-resize",
	"nesw-resize"
], D = 3, O = 5, k = 300, A = [
	"keydown",
	"keyup",
	"pointermove"
], j = ({ x: e, y: t, width: n, height: r, rotation: i = 0 }) => ({
	x: e,
	y: t,
	width: n,
	height: r,
	rotation: i
}), M = ({ type: e, hx: t, hy: n }) => e === "move" || e === "pinch" ? void 0 : e === "turn" ? "turn" : [[
	"top",
	"",
	"bottom"
][n + 1], [
	"left",
	"",
	"right"
][t + 1]].filter(Boolean).join("-"), N = ([e, t]) => t ? Math.atan2(t.y - e.y, t.x - e.x) * 180 / Math.PI : 0, P = ([e, t]) => Math.max(1, Math.hypot(t.x - e.x, t.y - e.y)), F = ([e, t]) => ({
	x: (e.x + t.x) / 2,
	y: (e.y + t.y) / 2
});
function I(e) {
	let t = e.closest("bk-stage"), n = e.getRootNode();
	return t ?? (n instanceof ShadowRoot ? I(n.host) : void 0);
}
var L = (e, t) => [
	"x",
	"y",
	"width",
	"height",
	"rotation"
].every((n) => e[n] === t[n]), R = class extends i {
	static properties = {
		width: { type: Number },
		height: { type: Number },
		items: {
			attribute: !1,
			hasChanged: o
		},
		value: {},
		snap: {},
		label: {}
	};
	i18n = new c(this);
	gesture;
	kept;
	scale = 0;
	ro = r(() => {
		this.sized = !0, this.measure();
	});
	sized = !1;
	constructor() {
		super(), this.width = 1920, this.height = 1080, this.items = [], this.value = "", this.snap = "on", this.label = "";
	}
	static styles = [m, n`
    /* A picture has no writing direction: the places count from the left. */
    :host { display: block; position: relative; inline-size: 100%; block-size: 100%; --_bk-transform-color: var(--bk-transform-color, var(--bk-accent-solid)); }
    .layer { position: absolute; inset: 0; direction: ltr; user-select: none; -webkit-tap-highlight-color: transparent; }
    .item, .frame { position: absolute; left: var(--_bk-transform-x); top: var(--_bk-transform-y); width: var(--_bk-transform-w); height: var(--_bk-transform-h); translate: -50% -50%; rotate: var(--_bk-transform-r, 0deg); }
    .item { outline: none; cursor: pointer; }
    .item.chosen { cursor: move; }
    .item.chosen, .frame, .grip { touch-action: none; }
    /* The chosen item takes the pointer also below another one. */
    .item.chosen { z-index: 1; }
    .frame, .guide { z-index: 2; }
    .locked, .locked.chosen { cursor: default; }
    .invalid { --_bk-transform-color: var(--bk-transform-invalid-color, var(--bk-danger-solid)); }
    .outside:not(.chosen) { border: var(--bk-border-width) dashed var(--_bk-transform-color); }
    .invalid.outside:not(.chosen) { border-width: var(--_bk-transform-line); }
    @media (hover: hover) { .item:not(.chosen):hover { box-shadow: 0 0 0 var(--bk-border-width) var(--_bk-transform-color), 0 0 0 calc(2 * var(--bk-border-width)) var(--bk-transform-contrast, var(--bk-media-control-bg)); } }
    .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: calc(var(--bk-focus-offset) + var(--bk-space-0)); }
    .frame { pointer-events: none; }
    /* An invalid item has the frame also when it is not chosen. It is thicker under the pointer. */
    :host { --_bk-transform-line: var(--bk-transform-line, var(--bk-focus-width)); }
    @media (hover: hover) { .item.invalid:not(.chosen):hover { --_bk-transform-line: calc(var(--bk-transform-line, var(--bk-focus-width)) + var(--bk-border-width)); } }
    .frame, .item.invalid:not(.chosen, .outside) { box-shadow: 0 0 0 var(--_bk-transform-line) var(--_bk-transform-color), 0 0 0 calc(var(--_bk-transform-line) + var(--bk-border-width)) var(--bk-transform-contrast, var(--bk-media-control-bg)); }
    /* The hit area has the size of a target, the dot in it is the visible grip. */
    .grip {
      --_bk-transform-hit: max(var(--bk-target-min), var(--bk-transform-grip-size, var(--bk-space-3)));
      position: absolute; left: calc(50% + 50% * var(--_bk-transform-hx, 0)); top: calc(50% + 50% * var(--_bk-transform-hy, 0)); width: var(--_bk-transform-hit); height: var(--_bk-transform-hit);
      margin: calc(var(--_bk-transform-hit) / -2) 0 0 calc(var(--_bk-transform-hit) / -2); display: grid; place-items: center; pointer-events: auto; cursor: var(--_bk-transform-cursor, grab);
    }
    .grip::after {
      content: ""; box-sizing: border-box; width: var(--bk-transform-grip-size, var(--bk-space-3)); height: var(--bk-transform-grip-size, var(--bk-space-3)); border-radius: var(--bk-radius-full);
      background: var(--bk-transform-grip-bg, var(--bk-on-media)); border: var(--bk-space-0) solid var(--_bk-transform-color); box-shadow: 0 0 0 var(--bk-border-width) var(--bk-transform-contrast, var(--bk-media-control-bg));
    }
    @media (hover: hover) { .grip:hover::after { background: var(--_bk-transform-color); } }
    /* A small item: the hit areas are outside of it, so the finger can still move it. */
    .small .grip:not(.turn) { translate: calc(var(--_bk-transform-hx) * var(--_bk-transform-hit) / 2 - var(--_bk-transform-hx) * var(--bk-space-1)) calc(var(--_bk-transform-hy) * var(--_bk-transform-hit) / 2 - var(--_bk-transform-hy) * var(--bk-space-1)); }
    .small .grip:not(.turn)::after { translate: calc(var(--_bk-transform-hx) * var(--_bk-transform-hit) / -2 + var(--_bk-transform-hx) * var(--bk-space-1)) calc(var(--_bk-transform-hy) * var(--_bk-transform-hit) / -2 + var(--_bk-transform-hy) * var(--bk-space-1)); }
    .small .grip.apart { translate: calc(var(--_bk-transform-hx) * 1.5 * var(--_bk-transform-hit)) calc(var(--_bk-transform-hy) * 1.5 * var(--_bk-transform-hit)); }
    .small .grip.apart::after { translate: none; }
    .turn { --_bk-transform-away: var(--bk-transform-turn-distance, var(--bk-space-6)); top: calc(100% + var(--_bk-transform-away)); }
    .turn.above { top: calc(-1 * var(--_bk-transform-away)); }
    .turn.inside { top: calc(100% - var(--_bk-transform-away)); }
    .small .turn { --_bk-transform-away: calc(var(--bk-transform-turn-distance, var(--bk-space-6)) + var(--bk-target-min) / 2); }
    .guide { position: absolute; background: var(--bk-transform-guide, var(--_bk-transform-color)); pointer-events: none; }
    .guide.x { inset-block: 0; left: var(--_bk-transform-at); width: var(--bk-border-width); translate: -50%; }
    .guide.y { inset-inline: 0; top: var(--_bk-transform-at); height: var(--bk-border-width); translate: 0 -50%; }
    @media (forced-colors: active) { .frame { outline: var(--bk-focus-width) solid Highlight; }
      /* The colours of the user do not tell the danger colour: a double line does. */
      .frame.invalid, .item.invalid:not(.chosen, .outside, :focus-visible) { outline: calc(3 * var(--bk-border-width) + var(--bk-focus-width)) double CanvasText; }
      .grip::after { background: Canvas; border-color: Highlight; } .guide { background: Highlight; } }
  `];
	cancel() {
		this.pinch ? this.endPinch(!1) : this.drag.busy ? this.drag.cancel() : this.gesture && this.finish(!1);
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && (this.observe(), this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cancel(), this.forgetFingers(), this.watchFingers(void 0), clearTimeout(this.below), this.ro.disconnect();
	}
	firstUpdated() {
		this.observe();
	}
	observe() {
		this.ro.observe(this.renderRoot.querySelector(".layer"));
	}
	measure() {
		let e = this.renderRoot.querySelector(".layer"), t = this.width > 0 ? e.clientWidth / this.width : 0;
		t !== this.scale && (this.scale = t, this.requestUpdate());
	}
	willUpdate(e) {
		if (e.has("items")) {
			this.kept = void 0;
			let e = this.gesture, t = e && this.item(e.value);
			e?.told && t && !L(j(t), e.origin) && (e.answered = !0);
		}
		this.gesture && !this.items.some((e) => e.value === this.gesture.value) && queueMicrotask(() => this.cancel());
	}
	updated(e) {
		e.has("width") && this.sized && this.measure();
		let t = this.item();
		this.watchFingers(this.isConnected && t && !t.locked ? I(this) ?? this : void 0);
	}
	item(e = this.value) {
		return this.items.find((t) => t.value === e);
	}
	shown(e) {
		return this.gesture?.value === e.value && !this.gesture.answered ? this.gesture.box : this.kept?.value === e.value ? this.kept.box : j(e);
	}
	pointAt(e, t) {
		let n = this.renderRoot.querySelector(".layer").getBoundingClientRect();
		return {
			x: (e - n.left) / (n.width || 1) * this.width,
			y: (t - n.top) / (n.height || 1) * this.height
		};
	}
	topAt(e, t) {
		let { x: n, y: r } = this.pointAt(e, t);
		return this.items.findLast((e) => y(this.shown(e), n, r));
	}
	choose(e) {
		return e === this.value ? !0 : d(this, "select", { value: e }, !0) ? (this.value = e, !0) : !1;
	}
	focusItem(e) {
		[...this.renderRoot.querySelectorAll(".item")].find((t) => t.dataset.value === e)?.focus({
			preventScroll: !0,
			focusVisible: !1
		});
	}
	begin(e, t) {
		let n = this.item(e), r = this.shown(n);
		this.gesture = {
			...t,
			value: e,
			start: r,
			box: r,
			reached: {},
			told: !1,
			answered: !1,
			origin: j(n),
			guides: function(e, t, n) {
				let r = n.map((e) => ({
					...v(e),
					x: e.x,
					y: e.y
				}));
				return {
					x: [
						e / 2,
						0,
						e,
						...r.flatMap((e) => [
							e.x,
							e.left,
							e.right
						])
					],
					y: [
						t / 2,
						0,
						t,
						...r.flatMap((e) => [
							e.y,
							e.top,
							e.bottom
						])
					]
				};
			}(this.width, this.height, this.items.filter((e) => e !== n).map(j))
		};
	}
	propose(e, t = {}) {
		let n = this.gesture, r = !L(e, n.box);
		(r || t.x !== n.reached.x || t.y !== n.reached.y) && (Object.assign(n, {
			box: e,
			reached: t
		}), this.requestUpdate(), r && (n.told = !0, d(this, "input", {
			value: n.value,
			type: n.type,
			handle: M(n),
			...e
		})));
	}
	finish(e) {
		let t = this.gesture, n = t && this.item(t.value), r = n && this.shown(n);
		if (this.gesture = void 0, this.requestUpdate(), !t?.told) return;
		if (!e) {
			d(this, "input", {
				value: t.value,
				type: t.type,
				handle: M(t),
				...t.start
			});
			return;
		}
		if (L(t.box, t.start)) return;
		this.kept = {
			value: t.value,
			box: r ?? t.box
		};
		let i = this.kept;
		d(this, "change", {
			value: t.value,
			type: t.type,
			handle: M(t),
			...t.box
		}), requestAnimationFrame(() => {
			this.kept === i && (this.kept = void 0, this.requestUpdate());
		});
	}
	pressed;
	shift = !1;
	alt = !1;
	drag = new u({
		dragStart: () => this.startDrag(),
		dragMove: (e, t) => this.moveDrag(e, t),
		dragEnd: (e) => this.endDrag(e)
	}, () => []);
	onKeyState = (e) => {
		let { shiftKey: t, altKey: n, key: r } = e;
		this.shift = t, this.alt = n, r === "Alt" && e.preventDefault();
	};
	onPointerdown(e) {
		if (e.button !== 0 || this.drag.busy || this.taken) return;
		e.isPrimary && (this.cancelled = !1), this.finish(!0);
		let t = e.target.closest("[data-type]"), n = this.item(), r = this.pointAt(e.clientX, e.clientY), i = t || n && y(this.shown(n), r.x, r.y) ? n : this.topAt(e.clientX, e.clientY);
		if (!i) return;
		e.preventDefault();
		let a = i === n;
		if (e.pointerType === "touch" && !a || (a && this.focusItem(i.value), i.locked)) return;
		let o = t ? {
			type: t.dataset.type,
			hx: Number(t.dataset.hx ?? 0),
			hy: Number(t.dataset.hy ?? 0)
		} : {
			type: "move",
			hx: 0,
			hy: 0
		}, s = this.shown(i);
		this.pressed = {
			value: i.value,
			grip: o,
			...r,
			angle: this.angleAt(s, r)
		}, Object.assign(this, {
			shift: e.shiftKey,
			alt: e.altKey
		}), this.drag.press(e, !0);
	}
	angleAt(e, { x: t, y: n }) {
		return Math.atan2(n - e.y, t - e.x) * 180 / Math.PI;
	}
	startDrag() {
		let { value: e, grip: t } = this.pressed;
		if (this.item(e) && this.choose(e)) {
			this.focusItem(e), this.begin(e, t);
			for (let e of A) window.addEventListener(e, this.onKeyState, !0);
		}
	}
	reach() {
		return this.scale > 0 ? f(this, "var(--bk-transform-snap, var(--bk-space-2))", 8) / this.scale : 0;
	}
	moveDrag(e, t) {
		let n = this.gesture, r = this.pressed;
		if (!n) return;
		let i = this.pointAt(e, t), a = i.x - r.x, o = i.y - r.y, s = this.reach(), c = this.snap === "off" || this.alt ? void 0 : n.guides;
		if (n.type === "turn") {
			this.propose(w(n.start, n.start.rotation + this.angleAt(n.start, i) - r.angle, this.shift ? 15 : 1, c ? D : 0));
			return;
		}
		if (n.type === "move") {
			let e = this.shift ? Math.abs(a) >= Math.abs(o) ? "x" : "y" : void 0;
			e === "x" && (o = 0), e === "y" && (a = 0);
			let { box: t, reached: r } = x(n.start, a, o, c && {
				x: e === "y" ? [] : c.x,
				y: e === "x" ? [] : c.y
			}, s);
			this.propose(t, r);
			return;
		}
		let l = !!n.hx && !!n.hy && this.item(n.value)?.corners === "ratio" !== this.shift, { box: u, reached: d } = S(n.start, n.hx, n.hy, a, o, l, c, s);
		this.propose(u, d);
	}
	cancelled = !1;
	endDrag(e) {
		for (let e of A) window.removeEventListener(e, this.onKeyState, !0);
		this.handover || (this.cancelled = !e, this.finish(e));
	}
	fingers = /* @__PURE__ */ new Map();
	pinch;
	taken = !1;
	handover = !1;
	pinchFrame = 0;
	area;
	watchFingers(e) {
		if (e !== this.area) {
			this.area?.removeEventListener("pointerdown", this.onFinger);
			for (let t of ["touchstart", "touchmove"]) this.area?.removeEventListener(t, this.keepPage), e?.addEventListener(t, this.keepPage, { passive: !1 });
			e?.addEventListener("pointerdown", this.onFinger), this.area = e;
		}
	}
	keepPage = (e) => {
		this.taken && e.cancelable && e.preventDefault();
	};
	onFinger = (e) => {
		if (e.pointerType !== "touch") return;
		e.isPrimary && (this.pinch && this.endPinch(!1), this.forgetFingers(), this.drag.busy || (this.cancelled = !1));
		let t = this.item(), n = e.composedPath(), r = this.pointAt(e.clientX, e.clientY);
		if (!t || t.locked || this.fingers.size > 1 || this.taken && !this.pinch) return;
		let i = n.includes(this) && (y(this.shown(t), r.x, r.y) || !!n[0].closest?.("[data-type]"));
		this.fingers.size || (window.addEventListener("pointermove", this.onFingerMove, !0), window.addEventListener("pointerup", this.onFingerUp, !0), window.addEventListener("pointercancel", this.onFingerCancel, !0));
		let a = [...this.fingers.values()];
		this.pinch && this.stepPinch(), this.fingers.set(e.pointerId, {
			x: e.clientX,
			y: e.clientY,
			on: i
		}), this.pinch ? this.restPinch() : a.length && !this.cancelled && (i || a[0].on) && this.startPinch(t, a[0]);
	};
	forgetFingers() {
		this.fingers.clear(), this.taken = !1, window.removeEventListener("pointermove", this.onFingerMove, !0), window.removeEventListener("pointerup", this.onFingerUp, !0), window.removeEventListener("pointercancel", this.onFingerCancel, !0);
	}
	startPinch(e, t) {
		this.drag.busy ? (this.drag.active && this.moveDrag(t.x, t.y), this.handover = !0, this.drag.cancel(), this.handover = !1) : this.finish(!0), this.gesture || this.begin(e.value, {
			type: "pinch",
			hx: 0,
			hy: 0
		}), Object.assign(this.gesture, {
			type: "pinch",
			hx: 0,
			hy: 0
		}), this.taken = this.cancelled = !0, this.restPinch(), this.focusItem(e.value), window.addEventListener("keydown", this.onPinchKey, !0), window.addEventListener("contextmenu", this.onPinchMenu, !0);
	}
	restPinch() {
		let e = this.item(this.gesture.value);
		if (!e) return;
		let t = [...this.fingers.values()].map(({ x: e, y: t }) => this.pointAt(e, t));
		this.pinch = {
			base: this.shown(e),
			from: t,
			angle: N(t),
			turned: 0
		}, this.gesture.reached = {}, this.requestUpdate();
	}
	stepPinch() {
		cancelAnimationFrame(this.pinchFrame), this.pinchFrame = 0;
		let e = this.pinch, t = this.gesture, n = t && this.item(t.value);
		if (!e || !n) return;
		let r = [...this.fingers.values()].map(({ x: e, y: t }) => this.pointAt(e, t)), i = this.snap !== "off";
		if (r.length < 2) {
			let n = r[0].x - e.from[0].x, a = r[0].y - e.from[0].y, o = this.reach();
			Math.hypot(n, a) > o && (e.far = !0);
			let { box: s, reached: c } = x(e.base, n, a, i && e.far ? t.guides : void 0, o);
			this.propose(s, c);
			return;
		}
		let a = N(r), o = n.corners === "none" ? 1 : P(r) / P(e.from);
		e.turned += C(a - e.angle), e.angle = a, n.turn !== !1 && Math.abs(e.turned) > O && (e.slack ??= Math.sign(e.turned) * O);
		let s = e.slack === void 0 ? e.base.rotation : w(e.base, e.base.rotation + e.turned - e.slack, 1, i ? D : 0).rotation;
		this.propose(function(e, t, n, r, i) {
			let a = Math.min(1, 8 / Math.min(e.width, e.height)), o = Math.max(r, a) * e.width, s = r === 1 ? e.width : r > a ? Math.max(1, Math.round(o)) : o, c = s / e.width, l = g((e.x - t.x) * c, (e.y - t.y) * c, i - e.rotation);
			return {
				width: _(s),
				height: _(e.height * c),
				rotation: i,
				x: _(n.x + l.x),
				y: _(n.y + l.y)
			};
		}(e.base, F(e.from), F(r), o, s));
	}
	endPinch(e) {
		cancelAnimationFrame(this.pinchFrame), this.pinchFrame = 0, this.pinch = void 0, window.removeEventListener("keydown", this.onPinchKey, !0), window.removeEventListener("contextmenu", this.onPinchMenu, !0), this.finish(e);
	}
	onFingerMove = (e) => {
		let t = this.fingers.get(e.pointerId);
		t && (Object.assign(t, {
			x: e.clientX,
			y: e.clientY
		}), this.pinch && (this.pinchFrame ||= requestAnimationFrame(() => this.stepPinch())));
	};
	onFingerUp = (e) => {
		this.fingers.has(e.pointerId) && (this.onFingerMove(e), this.pinch && this.stepPinch(), this.fingers.delete(e.pointerId), this.fingers.size ? this.pinch && this.restPinch() : (this.pinch && this.endPinch(!0), this.forgetFingers()));
	};
	onFingerCancel = (e) => {
		this.fingers.delete(e.pointerId) && (this.pinch && this.endPinch(!1), this.fingers.size || this.forgetFingers());
	};
	onPinchKey = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.endPinch(!1));
	};
	onPinchMenu = (e) => e.preventDefault();
	below = 0;
	onClick(e) {
		let t = e.target, n = t.closest(".item")?.dataset.value;
		if (t.closest("[data-type]") || (clearTimeout(this.below), this.cancelled)) return;
		if (e.detail === 0 && n !== void 0) {
			this.choose(n) && this.focusItem(n);
			return;
		}
		if (e.detail > 1) return;
		let { x: r, y: i } = this.pointAt(e.clientX, e.clientY), a = this.items.filter((e) => y(this.shown(e), r, i)).reverse(), o = a.findIndex((e) => e.value === this.value), s = a[(o + 1) % a.length]?.value ?? "", c = () => {
			this.choose(s) && s && this.focusItem(s);
		};
		o < 0 ? c() : a.length > 1 && (this.below = window.setTimeout(c, k));
	}
	onDblclick(e) {
		if (e.target.closest("[data-type]")) return;
		let { x: t, y: n } = this.pointAt(e.clientX, e.clientY), r = this.items.findLast((e) => !e.locked && y(this.shown(e), t, n));
		r && !this.cancelled && this.choose(r.value) && (this.focusItem(r.value), this.edit(r));
	}
	edit(e) {
		e.locked || d(this, "edit", { value: e.value });
	}
	onFocusin(e) {
		let t = e.target;
		t.dataset.value !== void 0 && t.matches(":focus-visible") && !this.gesture && this.choose(t.dataset.value);
	}
	onKeydown(e) {
		let t = this.item(e.target.dataset.value), n = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[e.key];
		if (!t || e.ctrlKey || e.metaKey || this.drag.active || this.pinch) return;
		if (e.key === "Escape" && this.gesture) {
			e.preventDefault(), this.finish(!1);
			return;
		}
		if (e.key === "Enter" || e.key === " ") {
			if (e.preventDefault(), e.repeat) return;
			this.finish(!0), e.key === "Enter" && t.value === this.value ? this.edit(t) : this.choose(t.value);
			return;
		}
		let r = e.key === "PageUp" ? 1 : e.key === "PageDown" ? -1 : 0;
		if (!n && !r || r && e.altKey) return;
		let { corners: i = "free", sides: a = "all" } = t, o = r ? "turn" : e.altKey ? "resize" : "move", s = o === "resize" && (a === "all" || a === "x" && !!n[0]);
		if (e.preventDefault(), t.locked || r && t.turn === !1 || o === "resize" && !s && i === "none" || !this.choose(t.value)) return;
		let c = {
			type: o,
			hx: o === "resize" && (!s || n[0]) ? 1 : 0,
			hy: o === "resize" && (!s || n[1]) ? 1 : 0
		}, l = this.gesture;
		l && (l.type !== o || l.hx !== c.hx || l.hy !== c.hy || l.value !== t.value) && this.finish(!0), this.gesture || this.begin(t.value, c);
		let { box: u } = this.gesture, d = e.shiftKey ? 10 : 1;
		if (r) {
			this.propose(w(u, u.rotation + r * (e.shiftKey ? 15 : 1)));
			return;
		}
		let [f, p] = [n[0] * d, n[1] * d];
		o === "move" ? this.propose(x(u, f, p).box) : this.propose(function(e, t, n, r, i, a) {
			let o = e.width / e.height;
			a && (r ? i = r / o : r = i * o);
			let s = Math.max(1, e.width + r), c = Math.max(1, e.height + i), l = g(t * (s - e.width) / 2, n * (c - e.height) / 2, e.rotation);
			return {
				...e,
				width: _(s),
				height: _(c),
				x: _(e.x + l.x),
				y: _(e.y + l.y)
			};
		}(u, c.hx, c.hy, f, p, !s && i === "ratio"));
	}
	endKeys() {
		let e = this.gesture;
		if (!e || this.drag.active || this.pinch) return;
		this.finish(!0);
		let t = this.item(e.value);
		t && e.told && l(this.invalidText(t) + this.placeText(t, e.box), { source: this });
	}
	placeText(e, t = this.shown(e)) {
		let n = new Intl.NumberFormat(this.i18n.locale, { maximumFractionDigits: 1 }), [r, i, a, o, s] = [
			t.x,
			t.y,
			t.width,
			t.height,
			t.rotation
		].map((e) => n.format(e));
		return this.i18n.t("transformPlace", {
			item: e.label,
			x: r,
			y: i,
			width: a,
			height: o,
			angle: s
		});
	}
	invalidText(e) {
		return e.invalid ? `${this.i18n.t("transformInvalid", { item: e.label })} ` : "";
	}
	isOutside(e) {
		let { left: t, right: n, top: r, bottom: i } = v(this.shown(e));
		return n <= 0 || i <= 0 || t >= this.width || r >= this.height;
	}
	place({ x: e, y: t, width: n, height: r, rotation: i }) {
		let a = (e, t) => `${t > 0 ? Number((e / t * 100).toFixed(4)) : 0}%`;
		return {
			"--_bk-transform-x": a(e, this.width),
			"--_bk-transform-y": a(t, this.height),
			"--_bk-transform-w": a(n, this.width),
			"--_bk-transform-h": a(r, this.height),
			"--_bk-transform-r": `${i}deg`
		};
	}
	turnSide = "below";
	frame(n) {
		let r = this.shown(n), { corners: i = "free", sides: a = "all", locked: o } = n, s = this.scale > 0 ? f(this, "--bk-target-min", 24) : 24, [c, l] = [r.width * this.scale, r.height * this.scale], u = Math.min(c, l) < 2.5 * s, d = (e) => i === "none" || e + (u ? s - 8 : 0) >= 2 * s, m = o ? [] : T.filter(([e, t]) => e && t ? i !== "none" : (a === "all" || a === "x" && !!e) && (i === "ratio" || d(e ? l : c))), h = v(r), g = 2 * s / (this.scale || 1), _ = Math.abs(r.rotation) > 90, y = {
			below: h.bottom + g <= this.height,
			above: h.top - g >= 0
		};
		return this.gesture?.type !== "turn" && (this.turnSide = (_ ? y.above : y.below) ? "below" : (_ ? y.below : y.above) ? "above" : u ? "below" : "inside"), e`<div class="frame ${u ? "small" : ""} ${n.invalid ? "invalid" : ""}" part="frame" aria-hidden="true" style=${p(this.place(r))}>
      ${m.map(([t, n]) => {
			let i = Math.round((Math.atan2(n, t) * 180 / Math.PI + r.rotation) / 45);
			return e`<span class="grip ${t && n || d(t ? l : c) ? "" : "apart"}" part="grip" data-type="resize" data-hx=${t} data-hy=${n} style=${p({
				"--_bk-transform-hx": String(t),
				"--_bk-transform-hy": String(n),
				"--_bk-transform-cursor": E[(i % 4 + 4) % 4]
			})}></span>`;
		})}
      ${o || n.turn === !1 ? t : e`<span class="grip turn ${this.turnSide}" part="turn" data-type="turn"></span>`}
    </div>`;
	}
	render() {
		let n = this.item(), r = this.gesture?.reached ?? {}, i = (e) => this.i18n.t(e), a = (n, i) => r[n] === void 0 ? t : e`<span class="guide ${n}" part="guide" style=${p({ "--_bk-transform-at": `${r[n] / i * 100}%` })}></span>`;
		return e`<div class="layer" role="group" aria-label=${this.label || i("transform")} @pointerdown=${this.onPointerdown} @click=${this.onClick} @dblclick=${this.onDblclick} @focusin=${this.onFocusin} @focusout=${this.endKeys} @keydown=${this.onKeydown} @keyup=${this.endKeys}>
      ${this.items.map((r) => e`<div class="item ${r === n ? "chosen" : ""} ${r.locked ? "locked" : ""} ${r.invalid ? "invalid" : ""} ${this.isOutside(r) ? "outside" : ""}" part="item" role="button" tabindex="0" data-value=${r.value} aria-label=${r.label || t} aria-pressed=${r === n ? "true" : "false"}
        aria-description=${`${this.invalidText(r)}${this.placeText(r, j(r))} ${i(r.locked ? "transformHintLocked" : "transformHint")}`} style=${p(this.place(this.shown(r)))}></div>`)}
      ${n ? this.frame(n) : t}${a("x", this.width)}${a("y", this.height)}
    </div>`;
	}
};
a("bk-transform", R);
export { R as t };
