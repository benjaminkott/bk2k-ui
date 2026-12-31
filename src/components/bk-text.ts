import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LayoutController } from "../internal/layout.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { emitToggle } from "../internal/events.js";
import { base, headingType, displayType } from "../internal/styles.js";
import { mutationObserver, resizeObserver, lightDom } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-text.js";
import "#bk/i18n/parts/de/components/bk-text.js";
import "#bk/i18n/parts/load/components/bk-text.js";
// end of texts

export type TextVariant = "inherit" | "body" | "small" | "caption" | "lead" | "eyebrow" | "h3" | "h2" | "h1" | "page" | "display";
export type TextOverflow = "ellipsis" | "lines" | "nowrap" | "pre";
export type TextTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

/**
 * Text in one of the type registers. Use it for text that is not in a component: a section
 * title, a caption, a meta line, an eyebrow, a value in monospace.
 *
 * ```html
 * <bk-text variant="eyebrow">How it works</bk-text>
 * <bk-text variant="h3" level="2">Recently added</bk-text>
 * <bk-text variant="small" muted overflow="ellipsis">Updated 12 minutes ago</bk-text>
 * <bk-text overflow="lines" overflow="lines" lines="3" expandable>A long description…</bk-text>
 * <bk-text highlight="inv">Reinvite sent</bk-text>
 * ```
 *
 * `variant` sets the register (size, weight, line height, tracking). `variant="inherit"` uses the
 * size, weight and colour of the text around it. Use it for `mono`, `tone` or `overflow` inside
 * other text, a link or a chip. `strong` makes the text semibold. `tabular` gives all digits the same width, so numbers in a column or a counter stay in line and do not jump.
 * `gradient` paints the text with the accent gradient (`--bk-accent-gradient-text`, from `--bk-accent` to `--bk-accent-2`), for a word in a hero heading.
 * `shimmer` moves a light band along the text in its own colour, for work in progress (a job that runs). With reduced motion the text does not move.
 * `muted` and `tone` set the colour. `faint` is the quietest level (`--bk-text-faint`, still 4.5:1), for a time, a path or a hint beside other secondary text.
 * `overflow` sets what happens with text that does not fit. `ellipsis` keeps the text on one line with an ellipsis (`ellipsis="start"` cuts at the start instead and keeps the end, the file name of a path).
 * `lines` shows at most `lines` lines (default 2) and ends with an ellipsis. `nowrap` keeps a short text on one line without cutting it.
 * `pre` keeps the line breaks and spaces of the text as the author typed them (a message of a person).
 * `expandable` (with `overflow="lines"`) adds a "Show more" button when the text is cut. The button opens and closes the full text (`expanded`, event `toggle`).
 * `highlight` marks every match of a string, or of each string of a list, with a real `<mark>`, ignoring case and accents: the text of a search result.
 * The text must be plain text. The component draws the marks from it, so the text stays copyable. With `level` the element is a heading of that level.
 *
 * A `bk-icon`, `bk-spinner` or `bk-status-dot` in the `start` slot comes before the text. It is at the
 * middle of the first line, with a small gap, in the text colour (`<bk-text muted><bk-icon slot="start"
 * name="sync"></bk-icon>Syncing…</bk-text>`). The icon hangs: when the text wraps, the next lines start
 * where the first line starts, not under the icon. A text with `overflow="ellipsis"` or `"lines"` shows the icon in the line.
 *
 * @slot - The text.
 * @slot start - An icon, spinner or status dot before the text.
 * @cssprop --bk-text-color - Text colour (default from `tone`, `muted` and `faint`).
 * @cssprop --bk-text-font-weight - Font weight (default from `variant`).
 * @cssprop --bk-text-start-gap - Space between the `start` content and the text (default --bk-space-1-5).
 * @cssprop --bk-text-gradient - Background of `gradient` text (default --bk-accent-gradient-text).
 * @cssprop --bk-text-expand-gap - Space between a cut text and its toggle button (default --bk-space-1).
 * @cssprop --bk-text-mark-bg - Background of a highlighted match (default --bk-accent-soft).
 * @cssprop --bk-text-mark-fg - Colour of a highlighted match (default --bk-accent-text).
 * @csspart text - The clamped text of an `expandable` text.
 * @csspart toggle - The "Show more" button of an `expandable` text.
 * @csspart mark - A highlighted match.
 * @fires {ToggleEvent} toggle - Fires after an `expandable` text opens or closes (`ToggleEvent`). Does not bubble.
 * @cssprop --bk-text-shimmer-duration - One pass of the `shimmer` band (default 2.4s, scaled by --bk-motion).
 *
 * @tag bk-text
 * @a11y With `level` the element is a `heading` of that level. Without `level` it has no role. The button of `expandable` is a native button with `aria-expanded`.
 */
export class BkText extends BkElement {
  static properties = {
    variant: { reflect: true, useDefault: true },
    tone: { reflect: true, useDefault: true },
    muted: { type: Boolean, reflect: true },
    faint: { type: Boolean, reflect: true },
    strong: { type: Boolean, reflect: true },
    mono: { type: Boolean, reflect: true },
    tabular: { type: Boolean, reflect: true },
    gradient: { type: Boolean, reflect: true },
    shimmer: { type: Boolean, reflect: true },
    overflow: { reflect: true },
    ellipsis: { reflect: true, useDefault: true },
    lines: { type: Number, reflect: true },
    expandable: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    highlight: {},
    showMoreLabel: { attribute: "show-more-label" },
    showLessLabel: { attribute: "show-less-label" },
    cut: { state: true },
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
  /** A light band moves along the text (work in progress). With reduced motion it does not move. */
  declare shimmer: boolean;
  /** What happens with text that does not fit: `ellipsis` (one line, ends with an ellipsis), `lines` (at most `lines` lines), `nowrap` (one line, not cut), `pre` (keeps line breaks and spaces; a block). Unset: the text wraps. */
  declare overflow: TextOverflow | undefined;
  /** Where `overflow="ellipsis"` cuts: `end` (default) or `start`, which keeps the end (the file name of a path). */
  declare ellipsis: "end" | "start";
  /** Number of lines of `overflow="lines"` (default 2). */
  declare lines: number | undefined;
  /** With `overflow="lines"`: a button shows the rest of a cut text and hides it again. It shows only when the text is cut. */
  declare expandable: boolean;
  /** An `expandable` text shows all its lines. */
  declare expanded: boolean;
  /** A string, or a list of strings, to mark in the text. Case and accents are ignored. Plain text only. */
  declare highlight: string | string[] | undefined;
  /** Name of the button that shows the rest (default: i18n `showMore`). */
  declare showMoreLabel: string | undefined;
  /** Name of the button that hides the rest again (default: i18n `showLess`). */
  declare showLessLabel: string | undefined;
  private declare cut: boolean;
  /** Makes the element a heading of this level (1 to 6). */
  declare level: number | undefined;

  private readonly internals: ElementInternals;
  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  /** Whether the start content hangs: it is there, and the text can wrap. */
  private hang = false;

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
    this.ellipsis = "end";
    this.expandable = false;
    this.expanded = false;
    this.cut = false;
    this.internals = this.attachInternals();
    this.addEventListener("pointerenter", this.offerFullText);
  }

  /** Whether the component set the `title` on the host (the full text of a cut text), not the author. */
  private autoTitle = false;

  /** Text that is cut (`truncate`, `lines`) offers its full text as `title`. The component measures on hover only, never in a hot path. */
  private offerFullText = () => {
    if ((this.overflow !== "ellipsis" && this.overflow !== "lines") || this.expandable) return;
    if (this.hasAttribute("title") && !this.autoTitle) return;
    const cut = this.overflow === "lines" ? this.scrollHeight > this.clientHeight : this.scrollWidth > this.clientWidth;
    const text = lightDom(this)?.textContent?.replace(/\s+/g, " ").trim();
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
      --_bk-text-c: var(--bk-text); --_bk-text-w: var(--bk-weight-body, var(--bk-weight-regular));
      font-feature-settings: var(--bk-features, normal);
      display: inline; min-width: 0;
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-body); letter-spacing: var(--bk-tracking-body); text-wrap-style: var(--bk-body-wrap);
      font-weight: var(--bk-text-font-weight, var(--_bk-text-w)); color: var(--bk-text-color, var(--_bk-text-c));
    }
    :host([level]), :host([overflow="ellipsis"]), :host([overflow="lines"]), :host([overflow="pre"]), :host([variant="eyebrow"]) { display: block; }
    :host([variant="small"]) { font-size: var(--bk-type-small); }
    :host([variant="caption"]) { font-size: var(--bk-text-xs); --_bk-text-c: var(--bk-text-muted); }
    :host([variant="lead"]) { font-size: var(--bk-type-lead); }
    :host([variant="eyebrow"]) {
      font-size: var(--bk-type-eyebrow); letter-spacing: var(--bk-tracking-label); text-transform: uppercase; font-family: var(--bk-font-label, inherit);
      line-height: var(--bk-line-height-heading); --_bk-text-w: var(--bk-weight-semibold); --_bk-text-c: var(--bk-text-muted);
    }
    :host([variant="h3"]), :host([variant="h2"]), :host([variant="h1"]), :host([variant="page"]), :host([variant="display"]) {
      line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); --_bk-text-w: var(--bk-weight-heading, var(--bk-weight-semibold));
      ${headingType} text-wrap-style: var(--bk-heading-wrap);
      /* The colour stays with the colour chain of bk-text (muted, tone, color token): headings start from --bk-text-heading. */
      --_bk-text-c: var(--bk-text-heading); color: var(--bk-text-color, var(--_bk-text-c));
    }
    :host([level]) { text-wrap-style: var(--bk-heading-wrap); }
    :host([variant="h3"]) { font-size: var(--bk-type-h3); }
    :host([variant="h2"]) { font-size: var(--bk-type-h2); }
    :host([variant="h1"]) { font-size: var(--bk-type-h1); }
    :host([variant="page"]) { font-size: var(--bk-type-page); }
    :host([variant="display"]) { ${displayType} color: var(--bk-text-color, var(--_bk-text-c)); --_bk-text-w: var(--bk-weight-display, var(--bk-weight-heading, var(--bk-weight-semibold))); font-size: var(--bk-type-display); line-height: var(--bk-line-height-display); letter-spacing: var(--bk-tracking-display); }
    /* Private names of their own, and currentColor: a parent's private variables never leak in. */
    :host([variant="inherit"]) { text-wrap-style: inherit; font-family: inherit; font-size: inherit; line-height: inherit; letter-spacing: inherit; font-feature-settings: inherit; --_bk-text-w: inherit; --_bk-text-c: currentColor; }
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
    /* The start content hangs: it stands in a box as high as the first line, and the text column keeps its own edge.
       The box rounds the line down to an even height, so an icon of an even size sits on whole pixels.
       The text alone takes part in the baseline, so the element keeps the baseline of its text in a row. */
    .start { display: contents; }
    :host(:state(hang)) { display: inline-flex; align-items: flex-start; }
    :host(:state(hang):is([level], [variant="eyebrow"], [overflow="pre"])) { display: flex; }
    :host(:state(hang)) .start { display: flex; flex: none; align-items: center; block-size: round(down, 1lh, 2px); }
    :host(:state(hang)) .body { min-inline-size: 0; align-self: baseline; }
    :host([overflow="nowrap"]) { white-space: nowrap; }
    :host([overflow="pre"]) { white-space: pre-wrap; overflow-wrap: anywhere; }
    :host([overflow="ellipsis"]) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* Cut at the start: the line runs right to left, the text inside keeps its own order (bdi). */
    :host([overflow="ellipsis"][ellipsis="start"]) { direction: rtl; text-align: end; }
    :host([overflow="ellipsis"][ellipsis="start"]:dir(rtl)) { direction: ltr; }
    :host([overflow="lines"]) { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--_bk-text-lines, 2); overflow: hidden; }
    /* An expandable text clamps an inner box, so the toggle sits outside the clamp. */
    :host([overflow="lines"][expandable]) { display: block; overflow: visible; }
    .clamp { display: block; }
    :host([overflow="lines"][expandable]:not([expanded])) .clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--_bk-text-lines, 2); overflow: hidden; }
    .toggle {
      display: inline-flex; align-items: center; min-block-size: var(--bk-target-min); margin-block-start: var(--bk-text-expand-gap, var(--bk-space-1));
      padding: 0; border: 0; background: none; cursor: pointer; font: inherit; letter-spacing: inherit;
      color: var(--bk-link-fg, var(--bk-accent-text)); text-decoration: underline; text-underline-offset: var(--bk-link-underline-offset, 0.15em);
      border-radius: var(--bk-link-radius, var(--bk-radius-sm));
    }
    .toggle:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .toggle { color: LinkText; } }
    mark { background: var(--bk-text-mark-bg, var(--bk-accent-soft)); color: var(--bk-text-mark-fg, var(--bk-accent-text)); border-radius: var(--bk-radius-xs); }
    @media (forced-colors: active) { mark { background: Mark; color: MarkText; forced-color-adjust: none; } }
  `];

  /** The segments of a highlighted text: plain strings and matches. */
  private segments: { text: string; mark: boolean }[] | undefined;
  private text = mutationObserver(() => this.requestUpdate());
  private sizes = resizeObserver(() => this.measure()());

  connectedCallback() {
    super.connectedCallback();
    if (this.highlight) this.text.observe(this, { childList: true, characterData: true, subtree: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.text.disconnect();
    this.sizes.disconnect();
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("level")) {
      this.internals.role = this.level ? "heading" : null;
      this.internals.ariaLevel = this.level ? String(this.level) : null;
    }
    if (changed.has("highlight") && this.isConnected) {
      if (this.highlight) this.text.observe(this, { childList: true, characterData: true, subtree: true });
      else this.text.disconnect();
    }
    this.segments = this.highlight ? this.mark() : undefined;
    this.hang = this.slots.has("start") && this.overflow !== "ellipsis" && this.overflow !== "lines";
    const states = this.internals.states;
    if (states) this.hang ? states.add("hang") : states.delete("hang");
  }

  /**
   * The plain text of the default slot: only text nodes count; any element in it turns the highlight off.
   * Comments do not count: Lit marks the place of a text expression (`${title}`) with them.
   */
  private plainText() {
    const nodes = [...this.childNodes].filter((n) => n.nodeType !== Node.COMMENT_NODE && !(n instanceof Element && n.slot === "start"));
    return nodes.every((n) => n.nodeType === Node.TEXT_NODE) ? nodes.map((n) => n.textContent).join("") : undefined;
  }

  /** Splits the text at the matches. Case and accents are ignored; the text itself does not change. */
  private mark() {
    const text = this.plainText();
    const terms = (Array.isArray(this.highlight) ? this.highlight : [this.highlight ?? ""]).map((t) => fold(t, this.i18n.locale).text).filter(Boolean);
    if (text === undefined || !terms.length) return undefined;
    const folded = fold(text, this.i18n.locale);
    const hit = new Array<boolean>(text.length).fill(false);
    let any = false;
    for (const term of terms) {
      for (let at = folded.text.indexOf(term); at !== -1; at = folded.text.indexOf(term, at + term.length)) {
        const from = folded.from[at], to = folded.to[at + term.length - 1];
        for (let i = from; i < to; i++) hit[i] = true;
        any = true;
      }
    }
    if (!any) return undefined;
    const out: { text: string; mark: boolean }[] = [];
    for (let i = 0; i < text.length;) {
      let j = i;
      while (j < text.length && hit[j] === hit[i]) j++;
      out.push({ text: text.slice(i, j), mark: hit[i] });
      i = j;
    }
    return out;
  }

  /** The component also sets the heading role as attributes: tools that read only the DOM (axe) then see the heading. */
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
    if (changed.has("lines")) setHostVars(this, { "--_bk-text-lines": this.lines ? String(this.lines) : "" });
    if (changed.has("overflow") || changed.has("expandable") || changed.has("lines") || changed.has("highlight")) this.observeClamp();
  }

  /** An expandable text watches its own width: a text can be cut at one width and not at another. */
  private observeClamp() {
    this.sizes.disconnect();
    const clamp = this.renderRoot.querySelector<HTMLElement>(".clamp");
    if (clamp && this.expandable && this.overflow === "lines") {
      this.sizes.observe(clamp);
      this.clamp.request();
    } else if (this.cut) this.cut = false;
  }

  /** Whether the clamp hides text. The component measures when the box changes size, not while it is open (then the toggle stays). */
  private measure(): () => void {
    if (this.expanded) return () => {};
    const clamp = this.renderRoot.querySelector<HTMLElement>(".clamp");
    if (!clamp) return () => {};
    const cut = clamp.scrollHeight > clamp.clientHeight + 1;
    return () => { if (cut !== this.cut) this.cut = cut; };
  }

  private clamp = new LayoutController(this, () => this.measure());
  private onSlotChange = () => this.clamp.request();

  private toggle() {
    this.expanded = !this.expanded;
    emitToggle(this, this.expanded);
  }

  render() {
    const body = this.segments
      ? this.segments.map((seg) => (seg.mark ? html`<mark part="mark">${seg.text}</mark>` : seg.text))
      : html`<slot @slotchange=${this.onSlotChange}></slot>`;
    const content = this.hang
      ? html`<span class="start"><slot name="start"></slot></span><span class="body">${body}</span>`
      : html`<span class="start"><slot name="start"></slot></span>${body}`;
    if (this.expandable && this.overflow === "lines") {
      return html`<span class="clamp" part="text" id="text">${content}</span>${this.cut || this.expanded
        ? html`<button class="toggle" part="toggle" type="button" aria-expanded=${this.expanded ? "true" : "false"} aria-controls="text" @click=${this.toggle}>${this.expanded
          ? this.showLessLabel || this.i18n.t("showLess") : this.showMoreLabel || this.i18n.t("showMore")}</button>` : nothing}`;
    }
    return this.overflow === "ellipsis" && this.ellipsis === "start" ? html`<bdi dir=${this.matches(":dir(rtl)") ? "rtl" : "ltr"}>${content}</bdi>` : content;
  }
}

/**
 * The text without case and accents, for matching, and for each folded character the range it came from in the
 * original (a letter with an accent can fold to one letter, `ß` to two).
 */
function fold(text: string, locale: string) {
  let out = "";
  const from: number[] = [];
  const to: number[] = [];
  let i = 0;
  for (const ch of text) {
    const end = i + ch.length;
    const base = ch.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase(locale);
    for (const unit of base) {
      out += unit;
      for (let k = 0; k < unit.length; k++) { from.push(i); to.push(end); }
    }
    i = end;
  }
  return { text: out, from, to };
}

define("bk-text", BkText);

declare global {
  interface HTMLElementTagNameMap { "bk-text": BkText; }
}
