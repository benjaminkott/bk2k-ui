import { f as e, l as t } from "./define-DuHOzgPA.js";
import { t as n } from "./if-defined-V0NKH5eD.js";
import { t as r } from "./live-pxxdiy35.js";
// dist/internal/slider.js
var i = e`
  :host { display: block; --_thumb: var(--bk-slider-thumb-size, var(--bk-icon-md)); --_h: var(--bk-slider-height, var(--bk-control-md)); }
  :host([size="sm"]) { --_thumb: var(--bk-slider-thumb-size, var(--bk-icon-sm)); --_h: var(--bk-slider-height, var(--bk-control-sm)); }
  :host([size="lg"]) { --_thumb: var(--bk-slider-thumb-size, var(--bk-icon-lg)); --_h: var(--bk-slider-height, var(--bk-control-lg)); }
  .row {
    display: flex; align-items: center; gap: var(--bk-slider-gap, var(--bk-space-inline)); min-height: var(--_h);
  }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--_icon); }
  slot[hidden] { display: none; }
  /* The track area is as high as the row, so the whole row takes the pointer. Its inline padding keeps the thumb inside. */
  .track {
    position: relative; flex: 1; min-width: 0; align-self: stretch; cursor: pointer; touch-action: none;
    -webkit-tap-highlight-color: transparent; user-select: none;
  }
  /* The rail runs between the thumb centres at both ends. */
  .rail {
    position: absolute; inset-inline: calc(var(--_thumb) / 2); top: 50%; translate: 0 -50%;
    height: var(--bk-slider-track-height, var(--bk-space-1)); border-radius: var(--bk-slider-track-radius, var(--bk-radius-full));
    background: var(--bk-slider-track, var(--bk-track)); overflow: hidden;
  }
  .fill {
    position: absolute; inset-block: 0; inset-inline-start: calc(var(--_from) * 100%); width: calc((var(--_to) - var(--_from)) * 100%);
    background: var(--bk-slider-fill, var(--bk-accent-fill));
  }
  /* The thumb element is at least the minimum target; the visible knob is drawn inside it. */
  .thumb {
    --_hit: max(var(--_thumb), var(--bk-target-min));
    position: absolute; top: 50%; inset-inline-start: calc(var(--_pos) * (100% - var(--_thumb)) + var(--_thumb) / 2);
    width: var(--_hit); height: var(--_hit); translate: -50% -50%;
    display: grid; place-items: center; border-radius: var(--bk-slider-thumb-radius, var(--bk-radius-full)); outline: none;
  }
  :host(:dir(rtl)) .thumb { translate: 50% -50%; }
  /* The thumb in use lies on top of the other one. */
  .thumb.dragging, .thumb:focus-visible { z-index: 1; }
  /* The halo (--_ring) shows hover and press; it is transparent at rest. */
  .knob {
    width: var(--_thumb); height: var(--_thumb); border-radius: var(--bk-slider-thumb-radius, var(--bk-radius-full));
    background: var(--bk-slider-thumb-bg, var(--bk-thumb));
    border: var(--bk-slider-thumb-border-width, calc(2 * var(--bk-border-width))) solid var(--bk-slider-thumb-border, var(--bk-slider-fill, var(--bk-accent-solid)));
    box-shadow: 0 0 0 var(--bk-slider-halo, var(--bk-space-1)) var(--_ring, transparent), var(--bk-slider-thumb-shadow, var(--bk-shadow-control));
    transition: box-shadow var(--bk-duration-fast);
  }
  @media (hover: hover) {
    :host(:not([disabled])) .thumb:hover .knob { --_ring: var(--bk-slider-thumb-hover, var(--bk-hover)); }
  }
  .thumb.dragging .knob, :host(:not([disabled])) .thumb:active .knob { --_ring: var(--bk-slider-thumb-pressed, var(--bk-pressed)); }
  .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  .value {
    flex: none; min-width: var(--bk-slider-value-min-width, 4ch); text-align: end; font-variant-numeric: tabular-nums;
    font-size: var(--bk-slider-value-size, var(--bk-type-small)); color: var(--bk-slider-value-color, var(--bk-text));
  }
  :host([size="lg"]) .value { font-size: var(--bk-slider-value-size, var(--bk-type-body)); }
  /* The number fields of editable: narrow, the track takes the rest of the row. */
  .input { flex: none; inline-size: var(--bk-slider-input-width, calc(2 * var(--_h) + 5ch)); }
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
function a(e, t, n) {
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
function o(e, t, n, r) {
	let i = e.getBoundingClientRect(), a = e.querySelector(".knob")?.offsetWidth ?? 0, o = Math.max(1, i.width - a);
	return (e) => {
		let s = (r ? i.right - e : e - i.left) - a / 2;
		return t + Math.min(1, Math.max(0, s / o)) * (n - t);
	};
}
function s(e, t, n, r) {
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
function c(e) {
	return t`<div class="thumb ${e.dragging ? "dragging" : ""}" part=${e.part} id=${e.id} role="slider" tabindex=${e.disabled ? "-1" : "0"}
    style="--_pos: ${e.pos}"
    aria-valuemin=${e.min} aria-valuemax=${e.max} aria-valuenow=${e.value} aria-valuetext=${e.text}
    aria-orientation="horizontal" aria-disabled=${e.disabled ? "true" : "false"}
    aria-labelledby=${n(e.labelledby)} aria-label=${n(e.labelledby ? void 0 : e.label || void 0)}
    aria-describedby=${n(e.describedby)}
    @keydown=${e.onKeydown}><span class="knob"></span></div>`;
}
function l(e) {
	return t`<bk-number-field class="input" part=${e.part} size=${e.size} .value=${r(String(e.value))}
    .min=${e.min} .max=${e.max} step=${e.step > 0 ? String(e.step) : "any"} .formatOptions=${e.formatOptions}
    aria-label=${n(e.label || void 0)} aria-description=${n(e.description || void 0)} ?disabled=${e.disabled}
    @input=${(t) => {
		t.stopPropagation();
		let n = t.currentTarget.value;
		n !== "" && e.onInput(Number(n));
	}} @change=${(t) => {
		t.stopPropagation(), e.onChange();
	}} @keydown=${(t) => {
		t.key === "Enter" && !t.isComposing && e.form && setTimeout(() => e.form?.requestSubmit());
	}}></bk-number-field>`;
}
export { c as a, i, l as n, o, a as r, s as t };
