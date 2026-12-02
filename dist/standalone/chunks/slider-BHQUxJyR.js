import { p as e, s as t, u as n } from "./define-D5nfJz_H.js";
import { t as r } from "./if-defined-BC5fIZRc.js";
import { t as i } from "./live-Crbf00-c.js";
// dist/internal/slider.js
var a = e`
  :host { display: block; --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-md)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-md)); }
  :host([size="sm"]) { --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-sm)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-sm)); }
  :host([size="lg"]) { --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-lg)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-lg)); }
  .row {
    display: flex; align-items: center; gap: var(--bk-input-slider-gap, var(--bk-space-inline)); min-height: var(--_bk-slider-h);
  }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--_bk-control-icon); }
  slot[hidden] { display: none; }
  /* The track area is as high as the row, so the whole row takes the pointer. Its inline padding keeps the thumb inside. */
  .track {
    position: relative; flex: 1; min-width: 0; align-self: stretch; cursor: pointer; touch-action: none;
    -webkit-tap-highlight-color: transparent; user-select: none;
  }
  /* The rail runs between the thumb centres at both ends. */
  .rail {
    position: absolute; inset-inline: calc(var(--_bk-slider-thumb) / 2); top: 50%; translate: 0 -50%;
    height: var(--bk-input-slider-track-height, var(--bk-space-1)); border-radius: var(--bk-input-slider-track-radius, var(--bk-radius-full));
    background: var(--bk-input-slider-track, var(--bk-track)); overflow: hidden;
  }
  .fill {
    position: absolute; inset-block: 0; inset-inline-start: calc(var(--_bk-slider-from) * 100%); width: calc((var(--_bk-slider-to) - var(--_bk-slider-from)) * 100%);
    background: var(--bk-input-slider-fill, var(--bk-accent-fill));
  }
  /* The thumb element is at least the minimum target; the visible knob sits inside it. */
  .thumb {
    --_bk-slider-hit: max(var(--_bk-slider-thumb), var(--bk-target-min));
    position: absolute; top: 50%; inset-inline-start: calc(var(--_bk-slider-pos) * (100% - var(--_bk-slider-thumb)) + var(--_bk-slider-thumb) / 2);
    width: var(--_bk-slider-hit); height: var(--_bk-slider-hit); translate: -50% -50%;
    display: grid; place-items: center; border-radius: var(--bk-input-slider-thumb-radius, var(--bk-radius-full)); outline: none;
  }
  :host(:dir(rtl)) .thumb { translate: 50% -50%; }
  /* The thumb in use lies on top of the other one. */
  .thumb.dragging, .thumb:focus-visible { z-index: 1; }
  /* The halo (--_bk-slider-ring) shows hover and press; it is transparent at rest. */
  .knob {
    width: var(--_bk-slider-thumb); height: var(--_bk-slider-thumb); border-radius: var(--bk-input-slider-thumb-radius, var(--bk-radius-full));
    background: var(--bk-input-slider-thumb-bg, var(--bk-thumb));
    border: var(--bk-input-slider-thumb-border-width, calc(2 * var(--bk-border-width))) solid var(--bk-input-slider-thumb-border, var(--bk-input-slider-fill, var(--bk-accent-solid)));
    box-shadow: 0 0 0 var(--bk-input-slider-halo, var(--bk-space-1)) var(--_bk-slider-ring, transparent), var(--bk-input-slider-thumb-shadow, var(--bk-shadow-control));
    transition: box-shadow var(--bk-duration-fast);
  }
  @media (hover: hover) {
    :host(:not([disabled])) .thumb:hover .knob { --_bk-slider-ring: var(--bk-input-slider-thumb-hover, var(--bk-hover)); }
  }
  .thumb.dragging .knob, :host(:not([disabled])) .thumb:active .knob { --_bk-slider-ring: var(--bk-input-slider-thumb-pressed, var(--bk-pressed)); }
  .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  .value {
    flex: none; min-width: var(--bk-input-slider-value-min-width, 4ch); text-align: end; font-variant-numeric: tabular-nums;
    font-size: var(--bk-input-slider-value-size, var(--bk-type-small)); color: var(--bk-input-slider-value-color, var(--bk-text));
  }
  :host([size="lg"]) .value { font-size: var(--bk-input-slider-value-size, var(--bk-type-body)); }
  /* Marks: a tick on the rail for each mark, its label under the track. The row makes room for the labels. */
  :host { --_bk-slider-mark-fs: var(--bk-input-slider-mark-font-size, var(--bk-text-xs)); --_bk-slider-mark-gap: var(--bk-input-slider-mark-gap, var(--bk-space-1)); }
  .row.marked { margin-block-end: max(0px, calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap) + 1.4 * var(--_bk-slider-mark-fs) - var(--_bk-slider-h) / 2)); }
  .tick {
    position: absolute; inset-block: 0; inset-inline-start: calc(var(--_bk-slider-at) * 100%); translate: -50% 0; inline-size: var(--bk-input-slider-mark-size, var(--bk-border-width));
    background: var(--bk-input-slider-mark, var(--bk-line-strong));
  }
  :host(:dir(rtl)) .tick { translate: 50% 0; }
  .marks { position: absolute; inset-inline: calc(var(--_bk-slider-thumb) / 2); inset-block-start: calc(50% + var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap)); pointer-events: none; }
  .mark-label {
    position: absolute; inset-inline-start: calc(var(--_bk-slider-at) * 100%); translate: -50% 0; white-space: nowrap; line-height: 1.4;
    font-size: var(--_bk-slider-mark-fs); font-variant-numeric: tabular-nums; color: var(--bk-input-slider-mark-color, var(--bk-text-muted));
  }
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
  :host([orientation="vertical"]) .track { flex: 1; min-height: 0; align-self: center; inline-size: var(--_bk-slider-h); }
  :host([orientation="vertical"]) .rail {
    inset-inline: auto; inset-block: calc(var(--_bk-slider-thumb) / 2); left: 50%; translate: -50% 0;
    width: var(--bk-input-slider-track-height, var(--bk-space-1)); height: auto;
  }
  :host([orientation="vertical"]) .fill {
    inset-inline: 0; inset-block-start: auto; inset-block-end: calc(var(--_bk-slider-from) * 100%); width: auto; height: calc((var(--_bk-slider-to) - var(--_bk-slider-from)) * 100%);
  }
  :host([orientation="vertical"]) .thumb {
    top: auto; inset-inline-start: auto; left: 50%; bottom: calc(var(--_bk-slider-pos) * (100% - var(--_bk-slider-thumb)) + var(--_bk-slider-thumb) / 2); translate: -50% 50%;
  }
  :host([orientation="vertical"]) .tick {
    inset-inline: 0; inset-block: auto; bottom: calc(var(--_bk-slider-at) * 100%); translate: 0 50%; inline-size: auto; block-size: var(--bk-input-slider-mark-size, var(--bk-border-width));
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
    :host([disabled]) .fill, :host([disabled]) .knob { background: GrayText; border-color: GrayText; }
  }
`;
function o(e, t, n) {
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
		default: return;
	}
}
function s(e, t, n, r, i = !1) {
	let a = e.getBoundingClientRect(), o = e.querySelector(".knob")?.offsetWidth ?? 0, s = Math.max(1, (i ? a.height : a.width) - o);
	return (e, c = 0) => {
		let l = (i ? a.bottom - c : r ? a.right - e : e - a.left) - o / 2;
		return t + Math.min(1, Math.max(0, l / s)) * (n - t);
	};
}
function c(e, t, n, r) {
	let i = !0;
	try {
		t.setPointerCapture(e.pointerId);
	} catch {
		i = !1;
	}
	let a = i ? t : window, o = !1, s = (t) => {
		let r = t;
		r.pointerId === e.pointerId && n(r.clientX, r.clientY);
	}, c = (e) => {
		o || (o = !0, a.removeEventListener("pointermove", s), a.removeEventListener("pointerup", l), a.removeEventListener("pointercancel", l), t.removeEventListener("lostpointercapture", l), window.removeEventListener("keydown", u, !0), r(e));
	}, l = () => c(!1), u = (n) => {
		n.key === "Escape" && (n.preventDefault(), n.stopPropagation(), c(!0), i && t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId));
	};
	a.addEventListener("pointermove", s, { passive: !0 }), a.addEventListener("pointerup", l, { passive: !0 }), a.addEventListener("pointercancel", l, { passive: !0 }), i && t.addEventListener("lostpointercapture", l, { once: !0 }), window.addEventListener("keydown", u, !0);
}
function l(e) {
	return n`<div class="thumb ${e.dragging ? "dragging" : ""}" part=${e.part} id=${e.id} role="slider" tabindex=${e.disabled ? "-1" : "0"}
    style="--_bk-slider-pos: ${e.pos}"
    aria-valuemin=${e.min} aria-valuemax=${e.max} aria-valuenow=${e.value} aria-valuetext=${e.text}
    aria-orientation=${e.vertical ? "vertical" : "horizontal"} aria-disabled=${e.disabled ? "true" : "false"}
    aria-labelledby=${r(e.labelledby)} aria-label=${r(e.labelledby ? void 0 : e.label || void 0)}
    aria-describedby=${r(e.describedby)}
    @keydown=${e.onKeydown}><span class="knob"></span></div>`;
}
function u(e) {
	return n`<bk-input-number class="input" part=${e.part} size=${e.size} .value=${i(String(e.value))}
    .min=${e.min} .max=${e.max} step=${e.step > 0 ? String(e.step) : "any"} .formatOptions=${e.formatOptions}
    aria-label=${r(e.label || void 0)} aria-description=${r(e.description || void 0)} ?disabled=${e.disabled}
    @input=${(t) => {
		t.stopPropagation();
		let n = t.currentTarget.value;
		n !== "" && e.onInput(Number(n));
	}} @change=${(t) => {
		t.stopPropagation(), e.onChange();
	}} @keydown=${(t) => {
		t.key === "Enter" && !t.isComposing && e.form && setTimeout(() => e.form?.requestSubmit());
	}}></bk-input-number>`;
}
function d(e, t, n, r, i) {
	if (!e) return [];
	if (Array.isArray(e)) return e.filter((e) => Number.isFinite(e.value) && e.value >= t && e.value <= n);
	if (!(r > 0) || !(n > t)) return [];
	let a = Math.min(500, Math.floor((n - t) / r + 1e-9)), o = Math.max(1, Math.ceil((a + 1) / 10));
	return Array.from({ length: a + 1 }, (e, n) => ({
		value: t + n * r,
		label: n % o === 0 ? i(t + n * r) : void 0
	}));
}
function f(e, t, r) {
	let i = r - t;
	return e.map((e) => n`<span class="tick" part="tick" style="--_bk-slider-at: ${i > 0 ? (e.value - t) / i : 0}"></span>`);
}
function p(e, r, i) {
	let a = i - r, o = e.filter((e) => e.label);
	return o.length ? n`<div class="marks" part="marks" aria-hidden="true">${o.map((e) => n`<span class="mark-label" part="mark" style="--_bk-slider-at: ${a > 0 ? (e.value - r) / a : 0}">${e.label}</span>`)}</div>` : t;
}
var m = { fromAttribute(e) {
	if (e !== null) {
		if (e === "" || e === "true") return !0;
		try {
			let t = JSON.parse(e);
			return Array.isArray(t) ? t : void 0;
		} catch {
			return;
		}
	}
} };
export { p as a, l as c, m as i, f as l, u as n, d as o, o as r, a as s, c as t, s as u };
