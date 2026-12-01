import { css, html, nothing, unsafeCSS } from "lit";

/**
 * Styles of a horizontal value bar (`<bk-progress>`, `<bk-meter>`): label row, track, fill and
 * extra text. `name` is the token prefix: the bar reads `--bk-<name>-height`, `-track`, `-radius`,
 * `-fill`, `-{tone}`, `-label-color` and `-value-color`. The fill fraction comes as `--_bk-bar-p` (0-1)
 * on the host; the tone as a class on the track.
 */
export function barStyles(name: "progress" | "meter") {
  const t = (prop: string) => unsafeCSS(`--bk-${name}-${prop}`);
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

export interface BarParts {
  role: "progressbar" | "meter";
  /** Visible label and accessible name. */
  label: string;
  /** Accessible name when there is no label. */
  fallbackName: string;
  /** Value text shown next to the label (undefined: none). Screen readers get it from `valueText`. */
  shown?: string;
  /** Tone class of the track (fill colour). */
  tone: string;
  /** Extra classes of the track. */
  trackClass?: string;
  min?: number;
  max?: number;
  now?: number;
  valueText?: string;
  /** The default slot (extra text under the bar) has content. */
  hasExtra: boolean;
}

/** Label row, track with fill, and extra text of a value bar. Use with `barStyles`. */
export function barTemplate(p: BarParts) {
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
