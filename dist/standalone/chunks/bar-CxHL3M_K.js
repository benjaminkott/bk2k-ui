import { f as e, l as t, o as n, p as r } from "./define-DuHOzgPA.js";
// dist/internal/bar.js
function i(t) {
	let n = (e) => r(`--bk-${t}-${e}`);
	return e`
    :host { display: block; --_h: var(${n("height")}, var(--bk-space-1-5)); }
    :host([size="sm"]) { --_h: var(${n("height")}, var(--bk-space-1)); }
    :host([size="lg"]) { --_h: var(${n("height")}, var(--bk-space-2-5)); }
    .wrap { display: grid; gap: var(--bk-space-1); }
    .head {
      display: flex; justify-content: space-between; gap: var(--bk-space-2);
      font-size: var(--bk-type-small); color: var(${n("label-color")}, var(--bk-text));
    }
    .value { color: var(${n("value-color")}, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    .track {
      position: relative; height: var(--_h); overflow: hidden;
      border-radius: var(${n("radius")}, var(--bk-radius-full)); background: var(${n("track")}, var(--bk-track));
    }
    .bar {
      position: absolute; inset: 0; border-radius: inherit; background: var(${n("fill")}, var(--_fill));
      transform-origin: left; transform: scaleX(var(--_p, 0));
      transition: transform var(--bk-duration) var(--bk-ease), background-color var(--bk-duration);
    }
    :host(:dir(rtl)) .bar { transform-origin: right; }
    .neutral { --_fill: var(${n("neutral")}, var(--bk-text-muted)); }
    .accent { --_fill: var(${n("accent")}, var(--bk-accent-fill)); }
    .info { --_fill: var(${n("info")}, var(--bk-info-solid)); }
    .success { --_fill: var(${n("success")}, var(--bk-success-solid)); }
    .warning { --_fill: var(${n("warning")}, var(--bk-warning-solid)); }
    .danger { --_fill: var(${n("danger")}, var(--bk-danger-solid)); }
    .attention { --_fill: var(${n("attention")}, var(--bk-attention-solid)); }
    .extra { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    @media (forced-colors: active) { .track { border: var(--bk-border-width) solid CanvasText; } .bar { background: Highlight; } }
  `;
}
function a(e) {
	return t`<div class="wrap">
    ${e.label || e.shown ? t`<div class="head" part="label">
      <span id="label">${e.label}</span>${e.shown ? t`<span class="value" aria-hidden="true">${e.shown}</span>` : n}
    </div>` : n}
    <div class="track ${e.tone} ${e.trackClass ?? ""}" part="track" role=${e.role}
      aria-labelledby=${e.label ? "label" : n} aria-label=${e.label ? n : e.fallbackName}
      aria-valuemin=${e.min ?? n} aria-valuemax=${e.max ?? n} aria-valuenow=${e.now ?? n}
      aria-valuetext=${e.valueText ?? n}>
      <div class="bar" part="indicator"></div>
    </div>
    <div class="extra" ?hidden=${!e.hasExtra}><slot></slot></div>
  </div>`;
}
export { a as n, i as t };
