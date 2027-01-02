import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { at as e, lt as t, nt as n } from "./base-BHYrK8c5.js";
import { J as r, m as i, st as a, t as o } from "./common-DByvcmBg.js";
import { f } from "./parts-wdcVs4U-.js";
// dist/internal/slider.js
var c = t`
  /* Round at the default --bk-radius-scale; a look with sharper corners makes the thumb and the rail squarer, as the switch. */
  :host { --_bk-slider-thumb-radius: var(--bk-input-slider-thumb-radius, calc(var(--_bk-slider-thumb) / 2 * min(1, var(--bk-radius-scale)))); }
  :host {
    display: block; --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-md)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-md));
    --_bk-slider-track-h: var(--bk-input-slider-track-height, var(--bk-space-1-5));
  }
  :host([size="sm"]) {
    --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-sm)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-sm));
    --_bk-slider-track-h: var(--bk-input-slider-track-height, var(--bk-space-1));
  }
  :host([size="lg"]) {
    --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-lg)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-lg));
    --_bk-slider-track-h: var(--bk-input-slider-track-height, var(--bk-space-2));
  }
  /* Under the pointer the knob shows a soft accent halo (--_bk-slider-ring); the whole track takes the pointer. */
  @media (hover: hover) {
    :host(:not([disabled])) .track:hover .knob { --_bk-slider-ring: var(--bk-input-slider-thumb-hover, var(--bk-accent-soft)); }
  }
  /* A label at the start stands on the line of the track (fieldStyles reads the height). */
  :host { --_bk-control-box-h: var(--_bk-slider-h); }
  .row {
    display: flex; align-items: center; gap: var(--bk-input-slider-gap, var(--bk-space-inline)); min-height: var(--_bk-slider-h);
  }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--_bk-control-icon); }
  slot[hidden] { display: none; }
  /* The track area is as high as the row, so the whole row takes the pointer. Its inline padding keeps the thumb inside. */
  .track {
    position: relative; flex: 1; min-width: 0; align-self: stretch; cursor: pointer; touch-action: pan-y;
    -webkit-tap-highlight-color: transparent; user-select: none;
  }
  /*
   * The rail runs over the whole track: a soft tint of the accent, which the accent fill covers. A position
   * p (0–1) lies at half a thumb plus p of the rest: --_bk-slider-run is that rest.
   */
  .rail {
    --_bk-slider-run: calc(100% - var(--_bk-slider-thumb));
    position: absolute; inset-inline: 0; top: 50%; translate: 0 -50%; height: var(--_bk-slider-track-h);
    border-radius: var(--bk-input-slider-track-radius, calc(var(--_bk-slider-track-h) / 2 * min(1, var(--bk-radius-scale))));
    background: var(--bk-input-slider-track, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 20%)); overflow: hidden;
  }
  /* The fill of one value starts at the start of the rail (--_bk-slider-from is unset); a range fills between its thumb centres. */
  .fill {
    position: absolute; inset-block: 0;
    inset-inline-start: var(--_bk-slider-from-at, calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-from) * var(--_bk-slider-run)));
    inset-inline-end: calc(100% - var(--_bk-slider-thumb) / 2 - var(--_bk-slider-to) * var(--_bk-slider-run));
    background: var(--bk-input-slider-fill, var(--bk-accent-fill));
  }
  /* The thumb element is at least the minimum target; the visible knob sits inside it. */
  .thumb {
    --_bk-slider-hit: max(var(--_bk-slider-thumb), var(--bk-target-min));
    position: absolute; top: 50%; inset-inline-start: calc(var(--_bk-slider-pos) * (100% - var(--_bk-slider-thumb)) + var(--_bk-slider-thumb) / 2);
    width: var(--_bk-slider-hit); height: var(--_bk-slider-hit); translate: -50% -50%;
    display: grid; place-items: center; border-radius: var(--_bk-slider-thumb-radius); outline: none;
  }
  :host(:dir(rtl)) .thumb { translate: 50% -50%; }
  /* The thumb in use lies on top of the other one. */
  .thumb.dragging, .thumb:focus-visible { z-index: 1; }
  /*
   * The knob: a white disc with a soft edge and a shadow, and an accent dot in its centre. While the user
   * holds it, it grows a little and the halo gets stronger.
   */
  /*
   * The dot is a radial gradient in the background of the knob, not an element: a gradient stays concentric,
   * while a child element snaps to other pixels than the knob. With closest-side, 100 % is half the knob, so
   * a stop at the dot size gives a dot of that share of the knob.
   */
  .knob {
    --_bk-slider-dot: var(--bk-input-slider-thumb-dot-size, 45%);
    width: var(--_bk-slider-thumb); height: var(--_bk-slider-thumb); border-radius: var(--_bk-slider-thumb-radius);
    background:
      radial-gradient(circle closest-side, var(--bk-input-slider-thumb-dot, var(--bk-accent-solid)) calc(var(--_bk-slider-dot) - 4%), transparent var(--_bk-slider-dot)),
      var(--bk-input-slider-thumb-bg, var(--bk-thumb));
    border: var(--bk-input-slider-thumb-border-width, var(--bk-border-width)) solid var(--bk-input-slider-thumb-border, var(--bk-line));
    box-shadow: 0 0 0 var(--bk-input-slider-halo, var(--bk-space-1-5)) var(--_bk-slider-ring, transparent), var(--bk-input-slider-thumb-shadow, var(--bk-shadow-control));
    transition: box-shadow var(--bk-duration-fast), scale var(--bk-duration-fast) var(--bk-ease);
  }
  .thumb.dragging .knob, :host(:not([disabled])) .thumb:active .knob {
    --_bk-slider-ring: var(--bk-input-slider-thumb-pressed, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 25%));
    scale: var(--bk-input-slider-thumb-grab-scale, 1.15);
  }
  /*
   * The bubble shows the value above the knob while the user drags it or moves it with the keyboard, when
   * the value does not stand beside the track. It is a popover, so no edge of a container cuts it and nothing covers it.
   * The thumb names the value for screen readers, so the bubble is hidden from them.
   */
  .bubble {
    padding: var(--bk-space-0) var(--bk-space-1-5); border: 0; border-radius: var(--bk-radius-sm); white-space: nowrap; pointer-events: none; overflow: visible;
    background: var(--bk-input-slider-bubble-bg, var(--bk-accent-solid)); color: var(--bk-input-slider-bubble-fg, var(--bk-on-accent)); box-shadow: var(--bk-shadow-control);
    font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums;
  }
  .bubble:popover-open { animation: bk-slider-bubble var(--bk-duration-fast) var(--bk-ease); }
  @keyframes bk-slider-bubble { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .bubble:popover-open { animation: none; } }
  .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  /*
   * The printed value keeps the width of the widest value it can show: an invisible copy of that value lies
   * in the same grid cell. So the track does not jump when the value gets longer ("20–90", "20–100").
   */
  .value {
    flex: none; display: inline-grid; justify-items: end; min-width: var(--bk-input-slider-value-min-width, 4ch); text-align: end; font-variant-numeric: tabular-nums;
    font-size: var(--bk-input-slider-value-size, var(--bk-type-small)); color: var(--bk-input-slider-value-color, var(--bk-text));
  }
  .value > span { grid-area: 1 / 1; }
  .value-size { visibility: hidden; }
  :host([size="lg"]) .value { font-size: var(--bk-input-slider-value-size, var(--bk-type-body)); }
  /* Marks: a tick on the rail for each mark, its label under the track. The row makes room for the labels. */
  :host { --_bk-slider-mark-fs: var(--bk-input-slider-mark-font-size, var(--bk-text-xs)); --_bk-slider-mark-gap: var(--bk-input-slider-mark-gap, var(--bk-space-1)); }
  .row.marked { margin-block-end: max(0px, calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap) + 1.4 * var(--_bk-slider-mark-fs) - var(--_bk-slider-h) / 2)); }
  /* A mark is a dot on the rail: accent on the soft part, a darker accent on the fill. */
  .tick {
    position: absolute; top: 50%; inset-inline-start: calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-at) * var(--_bk-slider-run)); translate: -50% -50%;
    inline-size: var(--bk-input-slider-mark-size, calc(var(--_bk-slider-track-h) / 2)); block-size: var(--bk-input-slider-mark-size, calc(var(--_bk-slider-track-h) / 2));
    border-radius: var(--bk-radius-full); background: var(--bk-input-slider-mark, color-mix(in oklch, var(--bk-accent-solid), var(--bk-text) 25%));
  }
  :host(:dir(rtl)) .tick { translate: 50% -50%; }
  .marks { position: absolute; inset-inline: calc(var(--_bk-slider-thumb) / 2); inset-block-start: calc(50% + var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap)); pointer-events: none; }
  .mark-label {
    position: absolute; inset-inline-start: calc(var(--_bk-slider-at) * 100%); translate: -50% 0; white-space: nowrap; line-height: 1.4;
    font-size: var(--_bk-slider-mark-fs); font-variant-numeric: tabular-nums; color: var(--bk-input-slider-mark-color, var(--bk-text-muted));
  }
  /* The labels of the marks in the chosen part take the accent. */
  .mark-label.in { color: var(--bk-input-slider-mark-active-color, var(--bk-accent-text)); }
  :host(:dir(rtl)) .mark-label { translate: 50% 0; }
  :host([disabled]) .marks { opacity: var(--bk-disabled-opacity); }
  /*
   * orientation="vertical": the row is a column, the track runs from the bottom (low) to the top (high).
   * The writing direction does not change it. The track is as wide as a control row is high.
   */
  :host([orientation="vertical"]) { display: inline-block; vertical-align: top; }
  :host([orientation="vertical"]) .row {
    flex-direction: column-reverse; min-height: 0; block-size: var(--bk-input-slider-length, calc(4 * var(--_bk-slider-h)));
  }
  :host([orientation="vertical"]) .track { touch-action: pan-x; flex: 1; min-height: 0; align-self: center; inline-size: var(--_bk-slider-h); }
  :host([orientation="vertical"]) .rail {
    inset-inline: auto; inset-block: 0; left: 50%; translate: -50% 0;
    width: var(--_bk-slider-track-h); height: auto;
  }
  :host([orientation="vertical"]) .fill {
    inset-inline: 0;
    inset-block-end: var(--_bk-slider-from-at, calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-from) * var(--_bk-slider-run)));
    inset-block-start: calc(100% - var(--_bk-slider-thumb) / 2 - var(--_bk-slider-to) * var(--_bk-slider-run));
  }
  :host([orientation="vertical"]) .thumb {
    top: auto; inset-inline-start: auto; left: 50%; bottom: calc(var(--_bk-slider-pos) * (100% - var(--_bk-slider-thumb)) + var(--_bk-slider-thumb) / 2); translate: -50% 50%;
  }
  :host([orientation="vertical"]) .tick {
    top: auto; inset-inline-start: auto; left: 50%; bottom: calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-at) * var(--_bk-slider-run)); translate: -50% 50%;
  }
  :host([orientation="vertical"]) .row.marked { margin-block-end: 0; }
  :host([orientation="vertical"]) .marks {
    inset-inline: auto; inset-block: calc(var(--_bk-slider-thumb) / 2); left: calc(50% + var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap));
  }
  :host([orientation="vertical"]) .mark-label { inset-inline-start: 0; bottom: calc(var(--_bk-slider-at) * 100%); translate: 0 50%; }
  :host([orientation="vertical"]) .value { min-width: 0; text-align: center; }
  /* The number fields of editable: narrow, the track takes the rest of the row. */
  .input { flex: none; inline-size: var(--bk-input-slider-input-width, calc(2 * var(--_bk-slider-h) + 5ch)); }
  /* The number fields dim themselves when disabled. */
  :host([disabled]) slot, :host([disabled]) .track, :host([disabled]) .value { opacity: var(--bk-disabled-opacity); }
  :host([disabled]) .track { cursor: not-allowed; }
  @media (forced-colors: active) {
    .rail { background: GrayText; }
    .fill { background: Highlight; }
    .knob { background: ButtonFace; border-color: ButtonText; }
    .bubble { background: Canvas; color: CanvasText; outline: 1px solid CanvasText; }
    :host([disabled]) .fill, :host([disabled]) .knob { background: GrayText; border-color: GrayText; }
  }
`;
function l(e, t, n) {
	let r = n.step > 0 ? n.step : (n.hi - n.lo) / 100, i = Math.max(r, Math.round((n.hi - n.lo) / 10 / r) * r);
	switch (e) {
		case "ArrowUp": return t + r;
		case "ArrowDown": return t - r;
		case "ArrowRight": return t + (n.rtl ? -r : r);
		case "ArrowLeft": return t + (n.rtl ? r : -r);
		case "PageUp": return t + i;
		case "PageDown": return t - i;
		case "Home": return n.min;
		case "End": return n.max;
	}
}
function u(e, t, n, r, i = !1) {
	let a = e.getBoundingClientRect(), o = e.querySelector(".knob")?.offsetWidth ?? 0, f = Math.max(1, (i ? a.height : a.width) - o);
	return (e, c = 0) => {
		let l = (i ? a.bottom - c : r ? a.right - e : e - a.left) - o / 2;
		return t + Math.min(1, Math.max(0, l / f)) * (n - t);
	};
}
function d(e, t, n, r) {
	let i = !0;
	try {
		t.setPointerCapture(e.pointerId);
	} catch {
		i = !1;
	}
	let a = i ? t : window, o = !1, f = (t) => {
		t.pointerId === e.pointerId && n(t.clientX, t.clientY);
	}, c = (e) => {
		o || (o = !0, a.removeEventListener("pointermove", f), a.removeEventListener("pointerup", l), a.removeEventListener("pointercancel", u), t.removeEventListener("lostpointercapture", l), window.removeEventListener("keydown", d, !0), r(e));
	}, l = () => c(!1), u = () => c(!0), d = (n) => {
		n.key === "Escape" && (n.preventDefault(), n.stopPropagation(), c(!0), i && t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId));
	};
	a.addEventListener("pointermove", f, { passive: !0 }), a.addEventListener("pointerup", l, { passive: !0 }), a.addEventListener("pointercancel", u, { passive: !0 }), i && t.addEventListener("lostpointercapture", l, { once: !0 }), window.addEventListener("keydown", d, !0);
}
var s = {
	drag: 4,
	tap: 10
}, p = /* @__PURE__ */ new WeakSet();
function m(e, t, n, r) {
	if (p.has(t)) return;
	p.add(t);
	let { clientX: i, clientY: a } = e, o = !1, f = !0, c = () => {
		o = !0, r.start(i, a);
	};
	e.pointerType !== "touch" && c(), d(e, t, (e, t) => {
		if (!o) {
			let r = Math.abs(e - i), o = Math.abs(t - a), [l, u] = n ? [o, r] : [r, o];
			if (Math.max(l, u) > s.tap && (f = !1), l < s.drag || l <= u) return;
			c();
		}
		r.move(e, t);
	}, (e) => {
		if (p.delete(t), !o) {
			if (e || !f) return;
			c();
		}
		r.end(e);
	});
}
var h = class {
	host;
	stops = /* @__PURE__ */ new Map();
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostConnected() {
		this.host.addEventListener("focusin", this.sync), this.host.addEventListener("focusout", this.leave);
	}
	hostDisconnected() {
		this.host.removeEventListener("focusin", this.sync), this.host.removeEventListener("focusout", this.leave);
		for (let e of this.stops.values()) e();
		this.stops.clear();
	}
	hostUpdated() {
		this.sync();
	}
	leave = () => queueMicrotask(this.sync);
	sync = () => {
		for (let e of this.host.shadowRoot?.querySelectorAll(".bubble") ?? []) {
			let t = e.parentElement, n = this.host.isConnected && t.matches(".dragging, :focus-visible");
			if (n !== this.stops.has(e)) {
				if (n) {
					let n = t.getAttribute("aria-orientation") === "vertical" ? "right" : "top";
					this.stops.set(e, r(e, t.querySelector(".knob"), {
						placement: n,
						offset: "var(--bk-input-slider-bubble-gap, var(--bk-space-2))"
					}));
				} else this.stops.get(e)(), this.stops.delete(e), e.matches(":popover-open") && e.hidePopover();
			}
		}
	};
};
function g(t) {
	return e`<div class="thumb ${t.dragging ? "dragging" : ""}" part=${t.part} id=${t.id} role="slider" tabindex=${t.disabled ? "-1" : "0"}
    style=${o({ "--_bk-slider-pos": String(t.pos) })}
    aria-valuemin=${t.min} aria-valuemax=${t.max} aria-valuenow=${t.value} aria-valuetext=${t.text}
    aria-orientation=${t.vertical ? "vertical" : "horizontal"} aria-disabled=${t.disabled ? "true" : "false"}
    aria-labelledby=${a(t.labelledby)} aria-label=${a(t.labelledby ? void 0 : t.label || void 0)}
    aria-describedby=${a(t.describedby)}
    @keydown=${t.onKeydown}><span class="knob"></span>${t.bubble ? e`<span class="bubble" part="bubble" popover="manual" aria-hidden="true">${t.text}</span>` : n}</div>`;
}
function _(t) {
	return e`<bk-input-number class="input" part=${t.part} size=${t.size} .value=${f(String(t.value))}
    .min=${t.min} .max=${t.max} step=${t.step > 0 ? String(t.step) : "any"} .formatOptions=${t.formatOptions}
    aria-label=${a(t.label || void 0)} aria-description=${a(t.description || void 0)} ?disabled=${t.disabled}
    @input=${(e) => {
		e.stopPropagation();
		let n = e.currentTarget.value;
		n !== "" && t.onInput(Number(n));
	}} @change=${(e) => {
		e.stopPropagation(), t.onChange();
	}} @keydown=${(e) => {
		e.key === "Enter" && !e.isComposing && i(e, t.form);
	}}></bk-input-number>`;
}
function v(e, t, n, r) {
	return [
		e,
		t,
		...n > 0 && t - e > n ? [e + n, t - n] : []
	].sort((e, t) => r(t).length - r(e).length);
}
function y(t, r, i) {
	return e`<span class="value" part="value" aria-hidden="true" aria-disabled=${i ? "true" : n}><span>${t}</span><span class="value-size">${r}</span></span>`;
}
function b(e, t, n, r, i) {
	if (!e) return [];
	if (Array.isArray(e)) return e.filter((e) => Number.isFinite(e.value) && e.value >= t && e.value <= n);
	if (!(r > 0) || !(n > t)) return [];
	let a = Math.min(500, Math.floor((n - t) / r + 1e-9)), o = Math.max(1, Math.ceil((a + 1) / 10));
	return Array.from({ length: a + 1 }, (e, n) => ({
		value: t + n * r,
		label: n % o === 0 ? i(t + n * r) : void 0
	}));
}
function x(t, n, r) {
	let i = r - n;
	return t.map((t) => e`<span class="tick" part="tick" style=${o({ "--_bk-slider-at": String(i > 0 ? (t.value - n) / i : 0) })}></span>`);
}
function S(t, r, i, a) {
	let f = i - r, c = t.filter((e) => e.label);
	return c.length ? e`<div class="marks" part="marks" aria-hidden="true">${c.map((t) => e`<span class="mark-label ${((e) => !!a && e >= a[0] && e <= a[1])(t.value) ? "in" : ""}" part="mark"
        style=${o({ "--_bk-slider-at": String(f > 0 ? (t.value - r) / f : 0) })}>${t.label}</span>`)}</div>` : n;
}
var C = { fromAttribute(e) {
	if (e !== null) {
		if (e === "" || e === "true") return !0;
		try {
			let t = JSON.parse(e);
			return Array.isArray(t) ? t : void 0;
		} catch {}
	}
} };
export { C as a, b as c, x as d, u as f, l as i, c as l, v as m, d as n, S as o, y as p, _ as r, m as s, h as t, g as u };
