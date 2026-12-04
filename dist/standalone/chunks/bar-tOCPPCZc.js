import { a as e, l as t, n, u as r } from "./lit-CWIsG8Ds.js";
// dist/internal/bar.js
function i(e) {
	let n = (t) => r(`--bk-${e}-${t}`);
	return t`
    :host { display: block; --_bk-bar-h: var(${n("height")}, var(--bk-space-1-5)); }
    :host([size="sm"]) { --_bk-bar-h: var(${n("height")}, var(--bk-space-1)); }
    :host([size="lg"]) { --_bk-bar-h: var(${n("height")}, var(--bk-space-2-5)); }
    .wrap { display: grid; gap: var(--bk-space-1); }
    .head {
      display: flex; justify-content: space-between; gap: var(--bk-space-2);
      font-size: var(--bk-type-small); color: var(${n("label-color")}, var(--bk-text));
    }
    .value { color: var(${n("value-color")}, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    .track {
      position: relative; height: var(--_bk-bar-h); overflow: hidden;
      border-radius: var(${n("radius")}, var(--bk-radius-full)); background: var(${n("track")}, var(--bk-track));
    }
    .bar {
      position: absolute; inset: 0; border-radius: inherit; background: var(${n("fill")}, var(--_bk-bar-fill));
      transform-origin: left; transform: scaleX(var(--_bk-bar-p, 0));
      transition: transform var(--bk-duration) var(--bk-ease), background-color var(--bk-duration);
    }
    :host(:dir(rtl)) .bar { transform-origin: right; }
    .neutral { --_bk-bar-fill: var(${n("neutral")}, var(--bk-text-muted)); }
    .accent { --_bk-bar-fill: var(${n("accent")}, var(--bk-accent-fill)); }
    .info { --_bk-bar-fill: var(${n("info")}, var(--bk-info-solid)); }
    .success { --_bk-bar-fill: var(${n("success")}, var(--bk-success-solid)); }
    .warning { --_bk-bar-fill: var(${n("warning")}, var(--bk-warning-solid)); }
    .danger { --_bk-bar-fill: var(${n("danger")}, var(--bk-danger-solid)); }
    .attention { --_bk-bar-fill: var(${n("attention")}, var(--bk-attention-solid)); }
    .extra { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    @media (forced-colors: active) { .track { border: var(--bk-border-width) solid CanvasText; } .bar { background: Highlight; } }
  `;
}
function a(t) {
	return e`<div class="wrap">
    ${t.label || t.shown ? e`<div class="head" part="label">
      <span id="label">${t.label}</span>${t.shown ? e`<span class="value" aria-hidden="true">${t.shown}</span>` : n}
    </div>` : n}
    <div class="track ${t.tone} ${t.trackClass ?? ""}" part="track" role=${t.role}
      aria-labelledby=${t.label ? "label" : n} aria-label=${t.label ? n : t.fallbackName}
      aria-valuemin=${t.min ?? n} aria-valuemax=${t.max ?? n} aria-valuenow=${t.now ?? n}
      aria-valuetext=${t.valueText ?? n}>
      <div class="bar" part="indicator"></div>
    </div>
    <div class="extra" ?hidden=${!t.hasExtra}><slot></slot></div>
  </div>`;
}
export { a as n, i as t };
