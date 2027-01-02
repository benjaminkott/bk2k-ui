import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { at as e, lt as t, nt as n, ut as r } from "./base-BHYrK8c5.js";
import { t as i } from "./common-DByvcmBg.js";
// dist/internal/bar.js
function a(e) {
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
      /* The fill moves in from the start and keeps its size: a scale would press its round end flat. */
      transform: translateX(calc((var(--_bk-bar-p, 0) - 1) * 100%));
      transition: transform var(--bk-duration) var(--bk-ease), background-color var(--bk-duration);
    }
    :host(:dir(rtl)) .bar { transform: translateX(calc((1 - var(--_bk-bar-p, 0)) * 100%)); }
    /* A bar in parts: the track is a row of small tracks, each with its own fill. */
    .track.parts { display: flex; gap: var(${n("segment-gap")}, var(--bk-space-1)); overflow: visible; border-radius: 0; background: none; }
    .part {
      position: relative; flex: 1; min-inline-size: 0; block-size: 100%; overflow: hidden;
      border-radius: var(${n("radius")}, var(--bk-radius-full)); background: var(${n("track")}, var(--bk-track));
    }
    /* An empty part shows nothing: at a fraction of a pixel its fill would be a thin line. */
    .part.empty .bar { visibility: hidden; }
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
function o(t) {
	let r = t.mark ? t.markText : void 0;
	return e`<div class="wrap">
    ${t.label || t.shown ? e`<div class="head" part="label">
      <span id="label">${t.label}</span>${t.shown ? e`<span class="value" aria-hidden="true">${t.shown}</span>` : n}
    </div>` : n}
    <div class="rail"><div class="track ${t.tone} ${t.trackClass ?? ""} ${t.parts ? "parts" : ""}" part="track" role=${t.role}
      aria-labelledby=${t.label ? "label" : n} aria-label=${t.label ? n : t.fallbackName}
      aria-valuemin=${t.min ?? n} aria-valuemax=${t.max ?? n} aria-valuenow=${t.now ?? n}
      aria-valuetext=${t.valueText ?? n} aria-describedby=${r ? "mark-text" : n}>
      ${t.mark ? e`<div class="reach" part="reach"></div>` : n}${t.parts ? t.parts.map((n, r) => e`<div class="part ${r === t.current ? "current" : ""} ${t.partClass?.[r] ?? ""} ${n ? "" : "empty"}" part="segment" style=${i({ "flex-grow": t.partSize ? String(t.partSize[r]) : void 0 })}><div class="bar" part="indicator" style=${i({
		"--_bk-bar-p": String(n),
		...t.partVars?.[r]
	})}></div></div>`) : t.now === void 0 ? e`<div class="bar" part="indicator"></div>` : e`<div class="bar" part="indicator" ></div>`}
    </div>${t.mark ? e`<div class="mark" part="mark"></div>` : n}</div>
    ${r ? e`<div class="mark-row"><div id="mark-text" part="mark-text">${r}</div></div>` : n}
    <div class="extra" ?hidden=${!t.hasExtra}><slot></slot></div>
  </div>`;
}
export { o as n, a as t };
