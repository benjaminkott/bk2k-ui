import { m as e, p as t, s as n, u as r } from "./define-D5nfJz_H.js";
// dist/internal/bar.js
function i(n) {
	let r = (t) => e(`--bk-${n}-${t}`);
	return t`
    :host { display: block; --_bk-bar-h: var(${r("height")}, var(--bk-space-1-5)); }
    :host([size="sm"]) { --_bk-bar-h: var(${r("height")}, var(--bk-space-1)); }
    :host([size="lg"]) { --_bk-bar-h: var(${r("height")}, var(--bk-space-2-5)); }
    .wrap { display: grid; gap: var(--bk-space-1); }
    .head {
      display: flex; justify-content: space-between; gap: var(--bk-space-2);
      font-size: var(--bk-type-small); color: var(${r("label-color")}, var(--bk-text));
    }
    .value { color: var(${r("value-color")}, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    .track {
      position: relative; height: var(--_bk-bar-h); overflow: hidden;
      border-radius: var(${r("radius")}, var(--bk-radius-full)); background: var(${r("track")}, var(--bk-track));
    }
    .bar {
      position: absolute; inset: 0; border-radius: inherit; background: var(${r("fill")}, var(--_bk-bar-fill));
      transform-origin: left; transform: scaleX(var(--_bk-bar-p, 0));
      transition: transform var(--bk-duration) var(--bk-ease), background-color var(--bk-duration);
    }
    :host(:dir(rtl)) .bar { transform-origin: right; }
    .neutral { --_bk-bar-fill: var(${r("neutral")}, var(--bk-text-muted)); }
    .accent { --_bk-bar-fill: var(${r("accent")}, var(--bk-accent-fill)); }
    .info { --_bk-bar-fill: var(${r("info")}, var(--bk-info-solid)); }
    .success { --_bk-bar-fill: var(${r("success")}, var(--bk-success-solid)); }
    .warning { --_bk-bar-fill: var(${r("warning")}, var(--bk-warning-solid)); }
    .danger { --_bk-bar-fill: var(${r("danger")}, var(--bk-danger-solid)); }
    .attention { --_bk-bar-fill: var(${r("attention")}, var(--bk-attention-solid)); }
    .extra { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    @media (forced-colors: active) { .track { border: var(--bk-border-width) solid CanvasText; } .bar { background: Highlight; } }
  `;
}
function a(e) {
	return r`<div class="wrap">
    ${e.label || e.shown ? r`<div class="head" part="label">
      <span id="label">${e.label}</span>${e.shown ? r`<span class="value" aria-hidden="true">${e.shown}</span>` : n}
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
