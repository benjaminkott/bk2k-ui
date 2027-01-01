import { css, html, nothing, unsafeCSS } from "lit";
import { styleMap } from "./style-map.js";
function barStyles(name) {
  const t = (prop) => unsafeCSS(`--bk-${name}-${prop}`);
  return css`
    :host { display: block; --_bk-bar-h: var(${t("height")}, var(--bk-space-1-5)); }
    :host([size="sm"]) { --_bk-bar-h: var(${t("height")}, var(--bk-space-1)); }
    :host([size="lg"]) { --_bk-bar-h: var(${t("height")}, var(--bk-space-2-5)); }
    .wrap { display: grid; gap: var(--bk-space-1); }
    .head {
      display: flex; justify-content: space-between; gap: var(--bk-space-2);
      font-size: var(--bk-type-small); color: var(${t("label-color")}, var(--bk-text));
    }
    .value { color: var(${t("value-color")}, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    .track {
      position: relative; height: var(--_bk-bar-h); overflow: hidden;
      border-radius: var(${t("radius")}, var(--bk-radius-full)); background: var(${t("track")}, var(--bk-track));
    }
    .bar {
      position: absolute; inset: 0; border-radius: inherit; background: var(${t("fill")}, var(--_bk-bar-fill));
      /* The fill moves in from the start and keeps its size: a scale would press its round end flat. */
      transform: translateX(calc((var(--_bk-bar-p, 0) - 1) * 100%));
      transition: transform var(--bk-duration) var(--bk-ease), background-color var(--bk-duration);
    }
    :host(:dir(rtl)) .bar { transform: translateX(calc((1 - var(--_bk-bar-p, 0)) * 100%)); }
    /* A bar in parts: the track is a row of small tracks, each with its own fill. */
    .track.parts { display: flex; gap: var(${t("segment-gap")}, var(--bk-space-1)); overflow: visible; border-radius: 0; background: none; }
    .part {
      position: relative; flex: 1; min-inline-size: 0; block-size: 100%; overflow: hidden;
      border-radius: var(${t("radius")}, var(--bk-radius-full)); background: var(${t("track")}, var(--bk-track));
    }
    /* An empty part shows nothing: at a fraction of a pixel its fill would be a thin line. */
    .part.empty .bar { visibility: hidden; }
    .neutral { --_bk-bar-fill: var(${t("neutral")}, var(--bk-text-muted)); }
    .accent { --_bk-bar-fill: var(${t("accent")}, var(--bk-accent-fill)); }
    .info { --_bk-bar-fill: var(${t("info")}, var(--bk-info-solid)); }
    .success { --_bk-bar-fill: var(${t("success")}, var(--bk-success-solid)); }
    .warning { --_bk-bar-fill: var(${t("warning")}, var(--bk-warning-solid)); }
    .danger { --_bk-bar-fill: var(${t("danger")}, var(--bk-danger-solid)); }
    .attention { --_bk-bar-fill: var(${t("attention")}, var(--bk-attention-solid)); }
    .extra { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    @media (forced-colors: active) { .track:not(.parts), .part { border: var(--bk-border-width) solid CanvasText; } .bar { background: Highlight; } }
  `;
}
function barTemplate(p) {
  const markText = p.mark ? p.markText : void 0;
  return html`<div class="wrap">
    ${p.label || p.shown ? html`<div class="head" part="label">
      <span id="label">${p.label}</span>${p.shown ? html`<span class="value" aria-hidden="true">${p.shown}</span>` : nothing}
    </div>` : nothing}
    <div class="rail"><div class="track ${p.tone} ${p.trackClass ?? ""} ${p.parts ? "parts" : ""}" part="track" role=${p.role}
      aria-labelledby=${p.label ? "label" : nothing} aria-label=${p.label ? nothing : p.fallbackName}
      aria-valuemin=${p.min ?? nothing} aria-valuemax=${p.max ?? nothing} aria-valuenow=${p.now ?? nothing}
      aria-valuetext=${p.valueText ?? nothing} aria-describedby=${markText ? "mark-text" : nothing}>
      ${p.mark ? html`<div class="reach" part="reach"></div>` : nothing}${p.parts ? p.parts.map((fill, i) => html`<div class="part ${i === p.current ? "current" : ""} ${p.partClass?.[i] ?? ""} ${fill ? "" : "empty"}" part="segment" style=${styleMap({ "flex-grow": p.partSize ? String(p.partSize[i]) : void 0 })}><div class="bar" part="indicator" style=${styleMap({ "--_bk-bar-p": String(fill), ...p.partVars?.[i] })}></div></div>`) : p.now === void 0 ? html`<div class="bar" part="indicator"></div>` : html`<div class="bar" part="indicator" ></div>`}
    </div>${p.mark ? html`<div class="mark" part="mark"></div>` : nothing}</div>
    ${markText ? html`<div class="mark-row"><div id="mark-text" part="mark-text">${markText}</div></div>` : nothing}
    <div class="extra" ?hidden=${!p.hasExtra}><slot></slot></div>
  </div>`;
}
export {
  barStyles,
  barTemplate
};
//# sourceMappingURL=bar.js.map
