import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { ct as e, it as i, lt as n, tt as r } from "./base-BmP-RTiA.js";
import { t } from "./common-CB91Ehn2.js";
// dist/internal/bar.js
function a(i) {
	let r = (e) => n(`--bk-${i}-${e}`);
	return e`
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
      /* The fill moves in from the start and keeps its size: a scale would press its round end flat. */
      transform: translateX(calc((var(--_bk-bar-p, 0) - 1) * 100%));
      transition: transform var(--bk-duration) var(--bk-ease), background-color var(--bk-duration);
    }
    :host(:dir(rtl)) .bar { transform: translateX(calc((1 - var(--_bk-bar-p, 0)) * 100%)); }
    /* A bar in parts: the track is a row of small tracks, each with its own fill. */
    .track.parts { display: flex; gap: var(${r("segment-gap")}, var(--bk-space-1)); overflow: visible; border-radius: 0; background: none; }
    .part {
      position: relative; flex: 1; min-inline-size: 0; block-size: 100%; overflow: hidden;
      border-radius: var(${r("radius")}, var(--bk-radius-full)); background: var(${r("track")}, var(--bk-track));
    }
    /* An empty part shows nothing: at a fraction of a pixel its fill would be a thin line. */
    .part.empty .bar { visibility: hidden; }
    .neutral { --_bk-bar-fill: var(${r("neutral")}, var(--bk-text-muted)); }
    .accent { --_bk-bar-fill: var(${r("accent")}, var(--bk-accent-fill)); }
    .info { --_bk-bar-fill: var(${r("info")}, var(--bk-info-solid)); }
    .success { --_bk-bar-fill: var(${r("success")}, var(--bk-success-solid)); }
    .warning { --_bk-bar-fill: var(${r("warning")}, var(--bk-warning-solid)); }
    .danger { --_bk-bar-fill: var(${r("danger")}, var(--bk-danger-solid)); }
    .attention { --_bk-bar-fill: var(${r("attention")}, var(--bk-attention-solid)); }
    .extra { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    @media (forced-colors: active) { .track:not(.parts), .part { border: var(--bk-border-width) solid CanvasText; } .bar { background: Highlight; } }
  `;
}
function o(e) {
	let n = e.mark ? e.markText : void 0;
	return i`<div class="wrap">
    ${e.label || e.shown ? i`<div class="head" part="label">
      <span id="label">${e.label}</span>${e.shown ? i`<span class="value" aria-hidden="true">${e.shown}</span>` : r}
    </div>` : r}
    <div class="rail"><div class="track ${e.tone} ${e.trackClass ?? ""} ${e.parts ? "parts" : ""}" part="track" role=${e.role}
      aria-labelledby=${e.label ? "label" : r} aria-label=${e.label ? r : e.fallbackName}
      aria-valuemin=${e.min ?? r} aria-valuemax=${e.max ?? r} aria-valuenow=${e.now ?? r}
      aria-valuetext=${e.valueText ?? r} aria-describedby=${n ? "mark-text" : r}>
      ${e.mark ? i`<div class="reach" part="reach"></div>` : r}${e.parts ? e.parts.map((n, r) => i`<div class="part ${r === e.current ? "current" : ""} ${e.partClass?.[r] ?? ""} ${n ? "" : "empty"}" part="segment" style=${t({ "flex-grow": e.partSize ? String(e.partSize[r]) : void 0 })}><div class="bar" part="indicator" style=${t({
		"--_bk-bar-p": String(n),
		...e.partVars?.[r]
	})}></div></div>`) : e.now === void 0 ? i`<div class="bar" part="indicator"></div>` : i`<div class="bar" part="indicator" ></div>`}
    </div>${e.mark ? i`<div class="mark" part="mark"></div>` : r}</div>
    ${n ? i`<div class="mark-row"><div id="mark-text" part="mark-text">${n}</div></div>` : r}
    <div class="extra" ?hidden=${!e.hasExtra}><slot></slot></div>
  </div>`;
}
export { o as n, a as t };
