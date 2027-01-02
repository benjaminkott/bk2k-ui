import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { at as e, lt as t } from "./base-BHYrK8c5.js";
import { t as n } from "./common-DByvcmBg.js";
// dist/internal/crop-frame.js
var r = 4, i = [
	[-1, -1],
	[0, -1],
	[1, -1],
	[1, 0],
	[1, 1],
	[0, 1],
	[-1, 1],
	[-1, 0]
], a = class {
	natural;
	box = {
		w: 0,
		h: 0
	};
	lock;
	sel;
	view = {
		z: 1,
		cx: 0,
		cy: 0
	};
	fit;
	drag;
	host;
	options;
	constructor(e, t) {
		this.host = e, this.options = t, e.addController(this);
	}
	hostDisconnected() {
		this.drag = void 0;
	}
	get dragging() {
		return !!this.drag?.moved;
	}
	setImage(e) {
		this.natural = e, this.reset();
	}
	setLock(e) {
		this.lock = e, this.natural && (this.sel = this.full()), this.host.requestUpdate();
	}
	setRect(e) {
		this.natural && (this.sel = this.clamp(e), this.keepInView(), this.host.requestUpdate());
	}
	reset() {
		let e = this.natural;
		this.sel = e ? this.full() : void 0, this.view = {
			z: 1,
			cx: e ? e.w / 2 : 0,
			cy: e ? e.h / 2 : 0
		}, this.host.requestUpdate();
	}
	get rect() {
		let e = this.sel;
		return e && this.natural ? {
			x: Math.round(e.x),
			y: Math.round(e.y),
			width: Math.round(e.w),
			height: Math.round(e.h)
		} : void 0;
	}
	geometry() {
		let { w: e, h: t } = this.box, n = this.natural;
		if (!n || e <= 0 || t <= 0) return;
		let r = this.options.still ? 0 : Math.min(e, t) * .04, i = this.fit;
		if (i) {
			let n = Math.min((e - 2 * r) / i.w, (t - 2 * r) / i.h);
			return {
				s: n,
				ox: e / 2 - (i.x + i.w / 2) * n,
				oy: t / 2 - (i.y + i.h / 2) * n,
				w: e,
				h: t
			};
		}
		let a = Math.min((e - 2 * r) / n.w, (t - 2 * r) / n.h) * this.view.z, o = (e, t, n) => e <= t ? (t - e) / 2 : Math.min(0, Math.max(t - e, t / 2 - n * a));
		return {
			s: a,
			ox: o(n.w * a, e, this.view.cx),
			oy: o(n.h * a, t, this.view.cy),
			w: e,
			h: t
		};
	}
	full() {
		let e = this.natural, t = this.lock;
		if (!t) return {
			x: 0,
			y: 0,
			w: e.w,
			h: e.h
		};
		let n = Math.min(e.w, e.h * t), r = n / t;
		return {
			x: (e.w - n) / 2,
			y: (e.h - r) / 2,
			w: n,
			h: r
		};
	}
	get minSide() {
		let e = this.natural;
		return Math.max(1, Math.min(e.w, e.h) * .02);
	}
	clamp(e) {
		let t = this.natural, n = this.lock, r = Math.min(Math.max(e.w, this.minSide), t.w), i = Math.min(Math.max(e.h, this.minSide), t.h);
		return n && (r = Math.min(r, t.w, t.h * n), i = r / n), {
			x: Math.min(Math.max(e.x, 0), t.w - r),
			y: Math.min(Math.max(e.y, 0), t.h - i),
			w: r,
			h: i
		};
	}
	zoomTo(e) {
		let t = this.geometry(), n = this.sel;
		if (!t || !n) return;
		let r = Math.min(this.options.maxZoom, Math.max(1, e)), i = this.view.z / r, a = n.x + n.w / 2, o = n.y + n.h / 2, s = t.ox + a * t.s, c = t.oy + o * t.s, l = t.s * r / this.view.z;
		this.sel = this.clamp({
			x: a - n.w * i / 2,
			y: o - n.h * i / 2,
			w: n.w * i,
			h: n.h * i
		}), this.view = {
			z: r,
			cx: (t.w / 2 - s) / l + a,
			cy: (t.h / 2 - c) / l + o
		}, this.host.requestUpdate();
	}
	keepInView() {
		let e = this.geometry(), t = this.sel;
		if (!e || !t) return;
		let n = (e, t, n) => t >= n ? e + t / 2 - n / 2 : e < 0 ? e : e + t > n ? e + t - n : 0, r = n(e.ox + t.x * e.s, t.w * e.s, e.w), i = n(e.oy + t.y * e.s, t.h * e.s, e.h);
		(r || i) && (this.view = {
			...this.view,
			cx: (e.w / 2 - e.ox + r) / e.s,
			cy: (e.h / 2 - e.oy + i) / e.s
		});
	}
	point(e, t) {
		let n = this.geometry(), r = this.natural, i = t.getBoundingClientRect();
		return {
			x: Math.min(r.w, Math.max(0, (e.clientX - i.left - n.ox) / n.s)),
			y: Math.min(r.h, Math.max(0, (e.clientY - i.top - n.oy) / n.s))
		};
	}
	pointerDown(e, t) {
		let n = this.sel;
		if (!n || !this.geometry() || e.pointerType === "mouse" && e.button !== 0) return;
		e.preventDefault();
		try {
			t.setPointerCapture(e.pointerId);
		} catch {}
		t.focus({
			preventScroll: !0,
			focusVisible: !1
		});
		let r = this.point(e, t), i = e.composedPath()[0].closest?.("[data-hx]"), a = r.x > n.x && r.x < n.x + n.w && r.y > n.y && r.y < n.y + n.h;
		(!this.options.still || i || a) && (this.drag = {
			id: e.pointerId,
			kind: i ? "resize" : a ? "move" : "new",
			px: r.x,
			py: r.y,
			x: e.clientX,
			y: e.clientY,
			hx: Number(i?.dataset.hx ?? 0),
			hy: Number(i?.dataset.hy ?? 0),
			start: n,
			moved: !1
		});
	}
	pointerMove(e, t) {
		let n = this.drag;
		if (!n || e.pointerId !== n.id || !n.moved && Math.hypot(e.clientX - n.x, e.clientY - n.y) < r) return;
		n.moved = !0;
		let i = this.point(e, t), a = n.start, o = this.lock;
		if (n.kind === "move") this.sel = this.clamp({
			...a,
			x: a.x + i.x - n.px,
			y: a.y + i.y - n.py
		});
		else if (n.kind === "new") {
			let e = Math.abs(i.x - n.px), t = Math.abs(i.y - n.py);
			o && (e / o <= t ? t = e / o : e = t * o), this.sel = this.clamp({
				x: i.x < n.px ? n.px - e : n.px,
				y: i.y < n.py ? n.py - t : n.py,
				w: e,
				h: t
			});
		} else this.sel = this.resize(n, i);
		this.host.requestUpdate(), this.options.changed("input");
	}
	resize(e, t) {
		let n = e.start, r = this.natural, i = this.lock, a = this.minSide, o = n.x, s = n.x + n.w, c = n.y, l = n.y + n.h;
		if (!i) return e.hx < 0 && (o = Math.min(t.x, s - a)), e.hx > 0 && (s = Math.max(t.x, o + a)), e.hy < 0 && (c = Math.min(t.y, l - a)), e.hy > 0 && (l = Math.max(t.y, c + a)), this.clamp({
			x: o,
			y: c,
			w: s - o,
			h: l - c
		});
		let u = e.hx > 0 ? o : s, d = e.hy > 0 ? c : l, f = e.hx > 0 ? r.w - u : e.hx < 0 ? u : r.w, p = e.hy > 0 ? r.h - d : e.hy < 0 ? d : r.h, m = e.hx && e.hy ? Math.max(e.hx > 0 ? t.x - u : u - t.x, (e.hy > 0 ? t.y - d : d - t.y) * i) : e.hx ? e.hx > 0 ? t.x - u : u - t.x : (e.hy > 0 ? t.y - d : d - t.y) * i;
		m = Math.min(Math.max(m, Math.max(a, a * i)), f, p * i);
		let h = m / i, g = e.hx > 0 ? u : e.hx < 0 ? u - m : n.x + n.w / 2 - m / 2, _ = e.hy > 0 ? d : e.hy < 0 ? d - h : n.y + n.h / 2 - h / 2;
		return this.clamp({
			x: g,
			y: _,
			w: m,
			h
		});
	}
	pointerUp(e) {
		let t = this.drag;
		t && e.pointerId === t.id && (this.drag = void 0, t.moved && (this.keepInView(), this.options.changed("change")), this.host.requestUpdate());
	}
	key(e) {
		let t = this.sel, n = this.natural;
		if (!t || !n || e.altKey || e.ctrlKey || e.metaKey) return !1;
		let r = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[e.key];
		if (this.options.still && "+=-".includes(e.key)) return !1;
		if (e.key === "+" || e.key === "=") this.zoomTo(this.view.z * 1.25);
		else if (e.key === "-") this.zoomTo(this.view.z / 1.25);
		else if (e.key === "0") this.reset();
		else if (r && !e.shiftKey) this.sel = this.clamp({
			...t,
			x: t.x + r[0] * .02 * n.w,
			y: t.y + r[1] * .02 * n.h
		});
		else if (r) {
			let e = this.lock, i = t.w + r[0] * .02 * n.w, a = t.h + r[1] * .02 * n.h;
			this.sel = this.clamp(e ? {
				...t,
				w: r[0] ? i : a * e,
				h: (r[0] ? i : a * e) / e
			} : {
				...t,
				w: i,
				h: a
			});
		} else return !1;
		return e.preventDefault(), this.keepInView(), this.host.requestUpdate(), this.options.changed("change"), !0;
	}
	frameStyle() {
		let e = this.geometry(), t = this.sel, n = this.natural;
		return this.options.still && t && n ? {
			left: `${t.x / n.w * 100}%`,
			top: `${t.y / n.h * 100}%`,
			width: `${t.w / n.w * 100}%`,
			height: `${t.h / n.h * 100}%`
		} : e && t ? {
			left: `${e.ox + t.x * e.s}px`,
			top: `${e.oy + t.y * e.s}px`,
			width: `${t.w * e.s}px`,
			height: `${t.h * e.s}px`
		} : { display: "none" };
	}
	imageStyle() {
		let e = this.geometry(), t = this.natural;
		return e && t ? {
			width: `${t.w}px`,
			height: `${t.h}px`,
			transform: `translate(${e.ox}px,${e.oy}px) scale(${e.s})`
		} : { visibility: "hidden" };
	}
	cancel() {
		this.drag && (this.sel = this.drag.start, this.drag = void 0, this.host.requestUpdate());
	}
	template(t = !0, r = {}) {
		let a = this.frameStyle(), o = r.fine ? "fine" : this.dragging ? "dragging" : "";
		return e`<div class="crop-frame ${o}" part="frame" style=${n(a)}>${this.dragging && r.size ? e`<span class="crop-size" part="size">${r.size}</span>` : ""}</div>
      ${t ? e`<div class="crop-grips" style=${n(a)}>${i.map(([t, r]) => e`<span class="crop-grip" part="grip" data-hx=${t} data-hy=${r}
        style=${n({
			left: `${(t + 1) * 50}%`,
			top: `${(r + 1) * 50}%`,
			cursor: `${t === 0 ? "ns" : r === 0 ? "ew" : t === r ? "nwse" : "nesw"}-resize`
		})}></span>`)}</div>` : ""}`;
	}
}, o = t`
  .crop-frame {
    position: absolute; pointer-events: auto; cursor: move;
    box-shadow: 0 0 0 100vmax var(--_bk-crop-frame-mask, var(--bk-scrim));
    border: var(--_bk-crop-frame-border, var(--bk-focus-width) solid var(--bk-on-media));
  }
  /* While the frame moves, thirds help to place it. */
  .crop-frame.dragging {
    background-image:
      linear-gradient(to right, transparent calc(100% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(100% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(100% / 3 + var(--bk-border-width) / 2), transparent calc(100% / 3 + var(--bk-border-width) / 2), transparent calc(200% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(200% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(200% / 3 + var(--bk-border-width) / 2), transparent calc(200% / 3 + var(--bk-border-width) / 2)),
      linear-gradient(to bottom, transparent calc(100% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(100% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(100% / 3 + var(--bk-border-width) / 2), transparent calc(100% / 3 + var(--bk-border-width) / 2), transparent calc(200% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(200% / 3 - var(--bk-border-width) / 2), var(--bk-on-media-muted) calc(200% / 3 + var(--bk-border-width) / 2), transparent calc(200% / 3 + var(--bk-border-width) / 2));
  }
  /* While the picture turns, a fine grid helps to find a straight line. */
  .crop-frame.fine {
    background-image:
      repeating-linear-gradient(to right, transparent 0 calc(100% / 6 - var(--bk-border-width)), var(--bk-on-media-muted) calc(100% / 6 - var(--bk-border-width)) calc(100% / 6)),
      repeating-linear-gradient(to bottom, transparent 0 calc(100% / 6 - var(--bk-border-width)), var(--bk-on-media-muted) calc(100% / 6 - var(--bk-border-width)) calc(100% / 6));
  }
  /* The size of the crop, on the frame while the user drags it. */
  .crop-size {
    position: absolute; inset-block-start: var(--bk-space-2); inset-inline-start: 50%; translate: -50% 0; white-space: nowrap;
    padding: var(--bk-space-1) var(--bk-space-2); border-radius: var(--bk-radius-full);
    background: var(--bk-media-control-bg); color: var(--bk-on-media); font-size: var(--bk-type-small); font-variant-numeric: tabular-nums;
    pointer-events: none;
  }
  /* The grips lie on a box of the same size without a border: each one sits on the line of the frame. */
  .crop-grips { position: absolute; pointer-events: none; }
  /*
   * A grip is a square of the size of a target, centred on its point of the frame. It draws an L on a corner and a bar
   * on an edge, thicker than the line of the frame and in its colour; the ends round with the radius scale of the theme.
   */
  .crop-grip {
    --_bk-crop-frame-len: var(--_bk-crop-frame-grip-size, calc(1.5 * var(--bk-icon-sm)));
    --_bk-crop-frame-thick: var(--_bk-crop-frame-grip-width, calc(3 * var(--bk-border-width)));
    position: absolute; pointer-events: auto; inline-size: var(--bk-target-min); block-size: var(--bk-target-min);
    margin: calc(var(--bk-target-min) / -2) 0 0 calc(var(--bk-target-min) / -2);
  }
  .crop-grip::after {
    content: ""; position: absolute; box-sizing: border-box;
    border: 0 solid var(--_bk-crop-frame-grip-color, var(--_bk-crop-frame-grip-bg, var(--bk-on-media)));
    border-radius: calc(var(--_bk-crop-frame-thick) / 2 * min(1, var(--bk-radius-scale)));
    filter: drop-shadow(0 0 var(--bk-border-width) var(--bk-media-backdrop));
    transition: border-color var(--bk-duration-fast) var(--bk-ease), background-color var(--bk-duration-fast) var(--bk-ease);
  }
  .crop-grip:is([data-hx="-1"], [data-hx="1"]):is([data-hy="-1"], [data-hy="1"])::after { inline-size: var(--_bk-crop-frame-len); block-size: var(--_bk-crop-frame-len); }
  .crop-grip[data-hx="-1"][data-hy="-1"]::after { left: calc(50% - var(--_bk-crop-frame-thick) / 2); top: calc(50% - var(--_bk-crop-frame-thick) / 2); border-top-width: var(--_bk-crop-frame-thick); border-left-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hx="1"][data-hy="-1"]::after { right: calc(50% - var(--_bk-crop-frame-thick) / 2); top: calc(50% - var(--_bk-crop-frame-thick) / 2); border-top-width: var(--_bk-crop-frame-thick); border-right-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hx="1"][data-hy="1"]::after { right: calc(50% - var(--_bk-crop-frame-thick) / 2); bottom: calc(50% - var(--_bk-crop-frame-thick) / 2); border-bottom-width: var(--_bk-crop-frame-thick); border-right-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hx="-1"][data-hy="1"]::after { left: calc(50% - var(--_bk-crop-frame-thick) / 2); bottom: calc(50% - var(--_bk-crop-frame-thick) / 2); border-bottom-width: var(--_bk-crop-frame-thick); border-left-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hx="0"]::after { left: calc(50% - var(--_bk-crop-frame-len) / 2); top: calc(50% - var(--_bk-crop-frame-thick) / 2); inline-size: var(--_bk-crop-frame-len); block-size: var(--_bk-crop-frame-thick); border-top-width: var(--_bk-crop-frame-thick); }
  .crop-grip[data-hy="0"]::after { top: calc(50% - var(--_bk-crop-frame-len) / 2); left: calc(50% - var(--_bk-crop-frame-thick) / 2); block-size: var(--_bk-crop-frame-len); inline-size: var(--_bk-crop-frame-thick); border-left-width: var(--_bk-crop-frame-thick); }
  @media (hover: hover) { .crop-grip:hover { --_bk-crop-frame-grip-color: var(--_bk-crop-frame-grip-hover, var(--bk-accent-solid)); } }
  .crop-grip:active { --_bk-crop-frame-grip-color: var(--_bk-crop-frame-grip-pressed, var(--bk-accent-solid)); }
  @media (prefers-reduced-motion: reduce) { .crop-grip::after { transition: none; } }
  @media (forced-colors: active) { .crop-frame { border-color: Highlight; box-shadow: none; } }
`;
export { o as n, a as t };
