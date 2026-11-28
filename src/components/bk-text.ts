import { LitElement, css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

export type TextVariant = "inherit" | "body" | "small" | "caption" | "lead" | "eyebrow" | "h3" | "h2" | "h1" | "page" | "display";
export type TextTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

/**
 * Text in one of the type registers. Use it for text that is not in a component: a section
 * title, a caption, a meta line, an eyebrow, a value in monospace.
 *
 * ```html
 * <bk-text variant="eyebrow">How it works</bk-text>
 * <bk-text variant="h3" level="2">Recently added</bk-text>
 * <bk-text variant="small" muted truncate>Updated 12 minutes ago</bk-text>
 * ```
 *
 * `variant` sets the register (size, weight, line height, tracking). `variant="inherit"` keeps the
 * size, weight and colour of the text around it: use it for `mono`, `tone` or `truncate` inside
 * other text, a link or a chip. `strong` makes the text semibold. `tabular` gives all digits the same width, so numbers in a column or a counter line up and do not jump. `gradient` paints the text with the accent gradient (`--bk-accent-gradient-text`, from `--bk-accent` to `--bk-accent-2`), for a word in a hero heading. `shimmer` lets a light band sweep along the text in its own colour, for work in progress (a job that runs); with reduced motion the text stands still. `muted` and `tone` set the colour; `faint` is the quietest level (`--bk-text-faint`, still 4.5:1), for a time, a path or a hint beside other secondary text. `truncate` keeps the text on one line with an ellipsis; `ellipsis="start"` cuts at the start instead and keeps the end (a path's file name). `nowrap` keeps a short text on one line without cutting it. `verbatim` keeps the line breaks and spaces of the text as they were typed (a message of a person). `lines` shows that number of
 * lines at most. With `level` the element is a heading of that level.
 *
 * A `bk-icon`, `bk-spinner` or `bk-status-dot` in the `start` slot leads the text: it sits on the
 * text's middle with a small gap, in the text colour (`<bk-text muted><bk-icon slot="start"
 * name="sync"></bk-icon>Syncing…</bk-text>`).
 *
 * @slot - The text.
 * @slot start - An icon, spinner or status dot before the text.
 * @cssprop --bk-text-color - Text colour (default from `tone`, `muted` and `faint`).
 * @cssprop --bk-text-font-weight - Font weight (default from `variant`).
 * @cssprop --bk-text-start-gap - Space between the `start` content and the text (default --bk-space-1-5).
 * @cssprop --bk-text-gradient - Background of `gradient` text (default --bk-accent-gradient-text).
 * @cssprop --bk-text-shimmer-duration - One pass of the `shimmer` band (default 2.4s, scaled by --bk-motion).
 *
 * @tag bk-text
 */
export class BkText extends LitElement {
  static properties = {
    variant: { reflect: true },
    tone: { reflect: true },
    muted: { type: Boolean, reflect: true },
    faint: { type: Boolean, reflect: true },
    strong: { type: Boolean, reflect: true },
    mono: { type: Boolean, reflect: true },
    tabular: { type: Boolean, reflect: true },
    gradient: { type: Boolean, reflect: true },
    shimmer: { type: Boolean, reflect: true },
    truncate: { type: Boolean, reflect: true },
    nowrap: { type: Boolean, reflect: true },
    verbatim: { type: Boolean, reflect: true },
    ellipsis: { reflect: true },
    lines: { type: Number, reflect: true },
    level: { type: Number, reflect: true },
  };

  /** The type register: `inherit` (as the text around it), `body` (default), `small`, `caption`, `lead`, `eyebrow`, `h3`, `h2`, `h1`, `page`, `display`. */
  declare variant: TextVariant;
  /** Colour by meaning: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
  declare tone: TextTone;
  /** Secondary text colour. */
  declare muted: boolean;
  /** The quietest text level (--bk-text-faint). */
  declare faint: boolean;
  /** Semibold. */
  declare strong: boolean;
  /** Monospace font, with tabular numbers. */
  declare mono: boolean;
  /** Digits of equal width (tabular numbers), in the normal font. */
  declare tabular: boolean;
  /** Text in the accent gradient (both ends are readable text colours). */
  declare gradient: boolean;
  /** A light band sweeps along the text (work in progress); still with reduced motion. */
  declare shimmer: boolean;
  /** One line. Text that does not fit ends with an ellipsis. */
  declare truncate: boolean;
  /** Stays on one line and is not cut: a short label that must not break between its words. */
  declare nowrap: boolean;
  /** Keeps the line breaks and spaces of its text (text a person typed); long words still break. A block. */
  declare verbatim: boolean;
  /** Where `truncate` cuts: `end` (default) or `start`, which keeps the end (the file name of a path). */
  declare ellipsis: "end" | "start";
  /** Maximum number of lines. Text that does not fit ends with an ellipsis. */
  declare lines: number | undefined;
  /** Makes the element a heading of this level (1 to 6). */
  declare level: number | undefined;

  private readonly internals: ElementInternals;

  constructor() {
    super();
    this.variant = "body";
    this.tone = "neutral";
    this.muted = false;
    this.faint = false;
    this.strong = false;
    this.mono = false;
    this.tabular = false;
    this.gradient = false;
    this.shimmer = false;
    this.truncate = false;
    this.nowrap = false;
    this.verbatim = false;
    this.ellipsis = "end";
    this.internals = this.attachInternals();
    this.addEventListener("pointerenter", this.offerFullText);
  }

  /** Whether the `title` on the host is ours (the full text of a cut text), not the author's. */
  private autoTitle = false;

  /** Text that is cut (`truncate`, `lines`) offers its full text as `title`. Measured on hover only, never in a hot path. */
  private offerFullText = () => {
    if (!this.truncate && !this.lines) return;
    if (this.hasAttribute("title") && !this.autoTitle) return;
    const cut = this.lines ? this.scrollHeight > this.clientHeight : this.scrollWidth > this.clientWidth;
    const text = this.textContent?.replace(/\s+/g, " ").trim();
    if (cut && text) {
      this.setAttribute("title", text);
      this.autoTitle = true;
    } else if (this.autoTitle) {
      this.removeAttribute("title");
      this.autoTitle = false;
    }
  };

  static styles = [base, css`
    :host {
      --_bk-text-c: var(--bk-text); --_bk-text-w: var(--bk-weight-regular);
      display: inline; min-width: 0;
      font-size: var(--bk-type-body); line-height: var(--bk-leading-body); letter-spacing: var(--bk-tracking-body); text-wrap-style: var(--bk-body-wrap);
      font-weight: var(--bk-text-font-weight, var(--_bk-text-w)); color: var(--bk-text-color, var(--_bk-text-c));
    }
    :host([level]), :host([truncate]), :host([lines]), :host([verbatim]), :host([variant="eyebrow"]) { display: block; }
    :host([variant="small"]) { font-size: var(--bk-type-small); }
    :host([variant="caption"]) { font-size: var(--bk-text-xs); --_bk-text-c: var(--bk-text-muted); }
    :host([variant="lead"]) { font-size: var(--bk-type-lead); }
    :host([variant="eyebrow"]) {
      font-size: var(--bk-type-eyebrow); letter-spacing: var(--bk-tracking-label); text-transform: uppercase;
      line-height: var(--bk-leading-heading); --_bk-text-w: var(--bk-weight-semibold); --_bk-text-c: var(--bk-text-muted);
    }
    :host([variant="h3"]), :host([variant="h2"]), :host([variant="h1"]), :host([variant="page"]), :host([variant="display"]) {
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading); --_bk-text-w: var(--bk-weight-heading, var(--bk-weight-semibold));
      font-family: var(--bk-font-heading, inherit); text-wrap-style: var(--bk-heading-wrap);
    }
    :host([level]) { text-wrap-style: var(--bk-heading-wrap); }
    :host([variant="h3"]) { font-size: var(--bk-type-h3); }
    :host([variant="h2"]) { font-size: var(--bk-type-h2); }
    :host([variant="h1"]) { font-size: var(--bk-type-h1); }
    :host([variant="page"]) { font-size: var(--bk-type-page); }
    :host([variant="display"]) { font-size: var(--bk-type-display); line-height: var(--bk-leading-display); letter-spacing: var(--bk-tracking-display); }
    /* Private names of their own, and currentColor: a parent's private variables never leak in. */
    :host([variant="inherit"]) { text-wrap-style: inherit; font-size: inherit; line-height: inherit; letter-spacing: inherit; --_bk-text-w: inherit; --_bk-text-c: currentColor; }
    :host([strong]) { --_bk-text-w: var(--bk-weight-semibold); }
    :host([muted]) { --_bk-text-c: var(--bk-text-muted); }
    :host([faint]) { --_bk-text-c: var(--bk-text-faint); }
    :host([tone="accent"]) { --_bk-text-c: var(--bk-accent-text); }
    :host([tone="info"]) { --_bk-text-c: var(--bk-info-text); }
    :host([tone="success"]) { --_bk-text-c: var(--bk-success-text); }
    :host([tone="warning"]) { --_bk-text-c: var(--bk-warning-text); }
    :host([tone="danger"]) { --_bk-text-c: var(--bk-danger-text); }
    :host([tone="attention"]) { --_bk-text-c: var(--bk-attention-text); }
    :host([mono]) { font-family: var(--bk-font-mono); font-variant-numeric: tabular-nums; }
    :host([tabular]) { font-variant-numeric: tabular-nums; }
    :host([gradient]) {
      background: var(--bk-text-gradient, var(--bk-accent-gradient-text)); -webkit-background-clip: text; background-clip: text;
      color: transparent; -webkit-box-decoration-break: clone; box-decoration-break: clone;
    }
    @media (forced-colors: active) { :host([gradient]) { background: none; color: CanvasText; } }
    /* shimmer: the text in its own colour, a band toward the text colour sweeps along it. The fill, not the colour, is
       transparent, so currentColor stays the text's colour. */
    :host([shimmer]) {
      background: linear-gradient(90deg, currentColor 35%, color-mix(in oklch, currentColor 40%, var(--bk-text)) 50%, currentColor 65%) 0 0 / 300% 100%;
      -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
      animation: bk-text-shimmer calc(var(--bk-text-shimmer-duration, 2.4s) * var(--bk-motion, 1)) linear infinite;
    }
    @keyframes bk-text-shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }
    @media (prefers-reduced-motion: reduce) { :host([shimmer]) { animation: none; background: none; -webkit-text-fill-color: currentColor; } }
    @media (forced-colors: active) { :host([shimmer]) { animation: none; background: none; -webkit-text-fill-color: CanvasText; } }
    ::slotted([slot="start"]) { display: inline-flex; vertical-align: middle; margin-inline-end: var(--bk-text-start-gap, var(--bk-space-1-5)); }
    :host([nowrap]) { white-space: nowrap; }
    :host([verbatim]) { white-space: pre-wrap; overflow-wrap: anywhere; }
    :host([truncate]) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* Cut at the start: the line runs right to left, the text inside keeps its own order (bdi). */
    :host([truncate][ellipsis="start"]) { direction: rtl; text-align: end; }
    :host([truncate][ellipsis="start"]:dir(rtl)) { direction: ltr; }
    :host([lines]) { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--_lines); overflow: hidden; }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("level")) {
      this.internals.role = this.level ? "heading" : null;
      this.internals.ariaLevel = this.level ? String(this.level) : null;
    }
  }

  /** The heading role is also set as attributes: tools that read only the DOM (axe) then see the heading. */
  private syncHeading() {
    if (this.level) {
      this.setAttribute("role", "heading");
      this.setAttribute("aria-level", String(this.level));
    } else if (this.getAttribute("role") === "heading") {
      this.removeAttribute("role");
      this.removeAttribute("aria-level");
    }
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("level")) this.syncHeading();
    if (changed.has("lines")) this.lines ? this.style.setProperty("--_lines", String(this.lines)) : this.style.removeProperty("--_lines");
  }

  render() {
    const content = html`<slot name="start"></slot><slot></slot>`;
    return this.truncate && this.ellipsis === "start" ? html`<bdi dir=${this.matches(":dir(rtl)") ? "rtl" : "ltr"}>${content}</bdi>` : content;
  }
}

define("bk-text", BkText);

declare global {
  interface HTMLElementTagNameMap { "bk-text": BkText; }
}
