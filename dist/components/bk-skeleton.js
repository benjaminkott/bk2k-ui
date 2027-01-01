import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LoadingController } from "../internal/loading.js";
import { base } from "../internal/styles.js";
class BkSkeleton extends BkElement {
  static properties = {
    variant: { reflect: true, useDefault: true },
    lines: { type: Number, reflect: true, useDefault: true },
    size: { reflect: true }
  };
  internals;
  loader = new LoadingController(this);
  constructor() {
    super();
    this.variant = "text";
    this.lines = 1;
    this.internals = this.attachInternals();
    this.internals.ariaHidden = "true";
  }
  willUpdate() {
    this.loader.set(true);
  }
  static styles = [base, css`
    :host {
      display: block; min-width: 0;
      inline-size: var(--bk-skeleton-width, 100%);
      --_bk-skeleton-bg: var(--bk-skeleton-bg, var(--bk-track));
      --_bk-skeleton-radius: var(--bk-skeleton-radius, var(--bk-radius-xs));
      --_bk-skeleton-line: var(--bk-skeleton-line-height, var(--bk-line-height-body));
    }
    :host(:is([variant="text"], :not([variant]))[size="sm"]) { font-size: var(--bk-text-sm); }
    :host(:is([variant="text"], :not([variant]))[size="md"]) { font-size: var(--bk-text-md); }
    :host(:is([variant="text"], :not([variant]))[size="lg"]) { font-size: var(--bk-text-lg); }
    .lines { display: grid; }
    /* Before the delay it keeps its room and shows nothing. */
    .pending { visibility: hidden; }
    .line {
      position: relative; overflow: hidden;
      background: var(--_bk-skeleton-bg); border-radius: var(--_bk-skeleton-radius);
    }
    /* A text line is one line box tall; the bar sits in its middle like the x-height of text. */
    .lines .line {
      block-size: var(--bk-skeleton-line-thickness, 0.7em);
      margin-block: calc((var(--_bk-skeleton-line) - var(--bk-skeleton-line-thickness, 0.7em)) / 2);
    }
    .lines .line:last-child:not(:first-child) { inline-size: var(--bk-skeleton-last-line-width, 60%); }

    :host([variant="block"]) {
      --_bk-skeleton-radius: var(--bk-skeleton-radius, var(--bk-radius-md));
      --_bk-skeleton-h: calc(2 * var(--bk-space-16));
    }
    :host([variant="block"][size="sm"]) { --_bk-skeleton-h: var(--bk-control-md); }
    :host([variant="block"][size="lg"]) { --_bk-skeleton-h: calc(4 * var(--bk-space-16)); }
    :host([variant="block"]) .line { block-size: var(--bk-skeleton-height, var(--_bk-skeleton-h)); aspect-ratio: var(--bk-skeleton-aspect-ratio, auto); }

    :host([variant="circle"]) {
      --_bk-skeleton-d: var(--bk-skeleton-height, var(--bk-skeleton-width, var(--bk-avatar-size-md)));
      display: inline-block; vertical-align: middle; flex: none; inline-size: var(--_bk-skeleton-d);
    }
    :host([variant="circle"][size="sm"]) { --_bk-skeleton-d: var(--bk-skeleton-height, var(--bk-skeleton-width, var(--bk-avatar-size-sm))); }
    :host([variant="circle"][size="lg"]) { --_bk-skeleton-d: var(--bk-skeleton-height, var(--bk-skeleton-width, var(--bk-avatar-size-lg))); }
    :host([variant="circle"]) .line { inline-size: var(--_bk-skeleton-d); block-size: var(--_bk-skeleton-d); border-radius: var(--bk-radius-full); }

    /* The shimmer: a soft band that moves across. Only transform animates (compositor only). */
    .line::after {
      content: ""; position: absolute; inset: 0;
      background: linear-gradient(90deg, transparent, var(--bk-skeleton-shine, var(--bk-hover)) 50%, transparent);
      transform: translateX(-100%);
      /* --bk-motion 0 gives a 0s animation: the band stays out of sight. */
      animation: shimmer calc(var(--bk-skeleton-duration, 1.6s) * var(--bk-motion, 1)) ease-in-out infinite;
    }
    :host(:dir(rtl)) .line::after { animation-direction: reverse; }
    @keyframes shimmer { to { transform: translateX(100%); } }
    @media (prefers-reduced-motion: reduce) { .line::after { animation: none; display: none; } }
    @media (forced-colors: active) {
      .line { background: GrayText; forced-color-adjust: none; }
      .line::after { display: none; }
    }
  `];
  render() {
    if (this.variant === "block" || this.variant === "circle")
      return html`<div class="line ${this.loader.visible ? "" : "pending"}" part="line"></div>`;
    const n = Math.max(1, Math.floor(Number(this.lines) || 1));
    return html`<div class="lines ${this.loader.visible ? "" : "pending"}">${Array.from({ length: n }, () => html`<div class="line" part="line"></div>`)}</div>`;
  }
}
define("bk-skeleton", BkSkeleton);
export {
  BkSkeleton
};
//# sourceMappingURL=bk-skeleton.js.map
