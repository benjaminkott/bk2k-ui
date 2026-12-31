import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LoadingController } from "../internal/loading.js";
import { base } from "../internal/styles.js";

/**
 * A placeholder in the shape of content that is still loading: lines of text, a block (an image,
 * a chart, a field) or a circle (an avatar). A soft shimmer runs over it; with reduced motion it
 * is static.
 *
 * ```html
 * <section aria-busy="true">
 *   <span role="status" class="sr-only">Loading projects…</span>
 *   <bk-skeleton variant="circle"></bk-skeleton>
 *   <bk-skeleton lines="3"></bk-skeleton>
 * </section>
 * ```
 *
 * - `variant="text"` (default) draws `lines` lines (default 1) at the line height of the text
 *   around it; with more than one line, the last one is shorter. `size` sets the text size
 *   (`sm`, `md`, `lg`); without it the lines follow the inherited font size.
 * - `variant="block"` fills the width; `size` sets the height: `sm` a control, `md` (default) a
 *   thumbnail or chart, `lg` a media area.
 * - `variant="circle"` is as big as a `<bk-avatar>` of the same `size` (default `md`).
 *
 * A skeleton that the app removes before `--bk-loading-delay` (200ms) never shows. It keeps its room but is
 * invisible until then, so a fast answer does not flash. Set the token to 0 to show it at once.
 *
 * Width and height come from `--bk-skeleton-width` and `--bk-skeleton-height`. A block can also
 * keep the aspect ratio of the media that it represents (`--bk-skeleton-aspect-ratio`).
 *
 * Accessibility: a skeleton is decorative and hidden from assistive technology. The region that loads
 * must say so: set `aria-busy="true"` on it while it loads, and put one status text in it (a visually
 * hidden `role="status"` element with "Loading…", or a `<bk-spinner label>`). Remove `aria-busy`
 * and the status when the content loads. Never announce each skeleton.
 *
 * @csspart line - One line (`text`), or the shape (`block`, `circle`).
 * @cssprop --bk-skeleton-bg - Colour of the shape (default --bk-track).
 * @cssprop --bk-skeleton-shine - Colour of the moving highlight (default --bk-hover).
 * @cssprop --bk-skeleton-radius - Corner radius of lines and blocks (default --bk-radius-xs for lines, --bk-radius-md for blocks).
 * @cssprop --bk-skeleton-width - Width (default 100%; for `circle` its size).
 * @cssprop --bk-skeleton-height - Height of a block, or the diameter of a circle (default from `size`).
 * @cssprop --bk-skeleton-aspect-ratio - Aspect ratio of a block, for example `16 / 9`; set --bk-skeleton-height to `auto` with it (default auto).
 * @cssprop --bk-skeleton-line-height - Height of one text line with its gap (default --bk-line-height-body: one line of body text in whole pixels).
 * @cssprop --bk-skeleton-line-thickness - Height of the bar in a text line (default 0.7em).
 * @cssprop --bk-skeleton-last-line-width - Width of the last of several lines (default 60%).
 * @cssprop --bk-skeleton-duration - One pass of the shimmer (default 1.6s, scaled by --bk-motion).
 *
 * @tag bk-skeleton
 * @a11y Hidden from assistive technology. Mark the region that loads with `aria-busy="true"` and say the state in a `status`.
 */
export class BkSkeleton extends BkElement {
  static properties = {
    variant: { reflect: true, useDefault: true },
    lines: { type: Number, reflect: true, useDefault: true },
    size: { reflect: true },
  };

  /** Shape: `text` (default), `block` or `circle`. */
  declare variant: "text" | "block" | "circle";
  /** Number of text lines (`text` only, default 1). */
  declare lines: number;
  /** `sm`, `md`, `lg`: text size (`text`), height (`block`) or diameter (`circle`). */
  declare size: "sm" | "md" | "lg" | undefined;

  private readonly internals: ElementInternals;
  private loader = new LoadingController(this);

  constructor() {
    super();
    this.variant = "text";
    this.lines = 1;
    this.internals = this.attachInternals();
    this.internals.ariaHidden = "true";
  }

  protected willUpdate() {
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
    if (this.variant === "block" || this.variant === "circle") return html`<div class="line ${this.loader.visible ? "" : "pending"}" part="line"></div>`;
    const n = Math.max(1, Math.floor(Number(this.lines) || 1));
    return html`<div class="lines ${this.loader.visible ? "" : "pending"}">${Array.from({ length: n }, () => html`<div class="line" part="line"></div>`)}</div>`;
  }
}

define("bk-skeleton", BkSkeleton);

declare global {
  interface HTMLElementTagNameMap { "bk-skeleton": BkSkeleton; }
}
