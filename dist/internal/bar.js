import { css, html, nothing, unsafeCSS } from "lit";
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
      transform-origin: left; transform: scaleX(var(--_bk-bar-p, 0));
      transition: transform var(--bk-duration) var(--bk-ease), background-color var(--bk-duration);
    }
    :host(:dir(rtl)) .bar { transform-origin: right; }
    .neutral { --_bk-bar-fill: var(${t("neutral")}, var(--bk-text-muted)); }
    .accent { --_bk-bar-fill: var(${t("accent")}, var(--bk-accent-fill)); }
    .info { --_bk-bar-fill: var(${t("info")}, var(--bk-info-solid)); }
    .success { --_bk-bar-fill: var(${t("success")}, var(--bk-success-solid)); }
    .warning { --_bk-bar-fill: var(${t("warning")}, var(--bk-warning-solid)); }
    .danger { --_bk-bar-fill: var(${t("danger")}, var(--bk-danger-solid)); }
    .attention { --_bk-bar-fill: var(${t("attention")}, var(--bk-attention-solid)); }
    .extra { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    @media (forced-colors: active) { .track { border: var(--bk-border-width) solid CanvasText; } .bar { background: Highlight; } }
  `;
}
function barTemplate(p) {
  return html`<div class="wrap">
    ${p.label || p.shown ? html`<div class="head" part="label">
      <span id="label">${p.label}</span>${p.shown ? html`<span class="value" aria-hidden="true">${p.shown}</span>` : nothing}
    </div>` : nothing}
    <div class="track ${p.tone} ${p.trackClass ?? ""}" part="track" role=${p.role}
      aria-labelledby=${p.label ? "label" : nothing} aria-label=${p.label ? nothing : p.fallbackName}
      aria-valuemin=${p.min ?? nothing} aria-valuemax=${p.max ?? nothing} aria-valuenow=${p.now ?? nothing}
      aria-valuetext=${p.valueText ?? nothing}>
      <div class="bar" part="indicator"></div>
    </div>
    <div class="extra" ?hidden=${!p.hasExtra}><slot></slot></div>
  </div>`;
}
export {
  barStyles,
  barTemplate
};
//# sourceMappingURL=bar.js.map
