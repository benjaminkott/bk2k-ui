import "./directive-CwRgozUW.js";
import { a, d as i, n, u as r } from "./lit-CE6ENMV5.js";
import { t } from "./style-map-BYZZXTL2.js";
// dist/internal/bar.js
function e(a) {
	let n = (n) => i(`--bk-${a}-${n}`);
	return r`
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
    /* A bar in parts: the track is a row of small tracks, each with its own fill. */
    .track.parts { display: flex; gap: var(${n("segment-gap")}, var(--bk-space-1)); overflow: visible; border-radius: 0; background: none; }
    .part {
      position: relative; flex: 1; min-inline-size: 0; block-size: 100%; overflow: hidden;
      border-radius: var(${n("radius")}, var(--bk-radius-full)); background: var(${n("track")}, var(--bk-track));
    }
    .neutral { --_bk-bar-fill: var(${n("neutral")}, var(--bk-text-muted)); }
    .accent { --_bk-bar-fill: var(${n("accent")}, var(--bk-accent-fill)); }
    .info { --_bk-bar-fill: var(${n("info")}, var(--bk-info-solid)); }
    .success { --_bk-bar-fill: var(${n("success")}, var(--bk-success-solid)); }
    .warning { --_bk-bar-fill: var(${n("warning")}, var(--bk-warning-solid)); }
    .danger { --_bk-bar-fill: var(${n("danger")}, var(--bk-danger-solid)); }
    .attention { --_bk-bar-fill: var(${n("attention")}, var(--bk-attention-solid)); }
    .extra { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    @media (forced-colors: active) { .track:not(.parts), .part { border: var(--bk-border-width) solid CanvasText; } .bar { background: Highlight; } }
  `;
}
function o(i) {
	return a`<div class="wrap">
    ${i.label || i.shown ? a`<div class="head" part="label">
      <span id="label">${i.label}</span>${i.shown ? a`<span class="value" aria-hidden="true">${i.shown}</span>` : n}
    </div>` : n}
    <div class="track ${i.tone} ${i.trackClass ?? ""} ${i.parts ? "parts" : ""}" part="track" role=${i.role}
      aria-labelledby=${i.label ? "label" : n} aria-label=${i.label ? n : i.fallbackName}
      aria-valuemin=${i.min ?? n} aria-valuemax=${i.max ?? n} aria-valuenow=${i.now ?? n}
      aria-valuetext=${i.valueText ?? n}>
      ${i.parts ? i.parts.map((i) => a`<div class="part" part="segment"><div class="bar" part="indicator" style=${t({ "--_bk-bar-p": String(i) })}></div></div>`) : a`<div class="bar" part="indicator"></div>`}
    </div>
    <div class="extra" ?hidden=${!i.hasExtra}><slot></slot></div>
  </div>`;
}
export { o as n, e as t };
