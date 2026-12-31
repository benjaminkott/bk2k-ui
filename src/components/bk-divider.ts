import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { mutationObserver, lightDom } from "../internal/server.js";

/** Parents whose gap spaces their children: a divider in them has no margin of its own. */
const SPACED_PARENTS = new Set(["bk-stack", "bk-cluster", "bk-grid", "bk-bar", "bk-toolbar"]);

/**
 * A line that separates content: groups of fields in a form, sections of a card, groups of
 * buttons in a toolbar. Optional text in the middle ("or") comes from the default slot.
 *
 * ```html
 * <bk-divider></bk-divider>
 * <bk-divider>or</bk-divider>
 * <bk-toolbar label="Format"><bk-button variant="ghost" …></bk-button><bk-divider></bk-divider>…</bk-toolbar>
 * ```
 *
 * Horizontal by default. In a `<bk-toolbar>` it runs across the toolbar (vertical in a horizontal
 * toolbar) unless `orientation` is set. In a layout primitive (`bk-stack`, `bk-cluster`,
 * `bk-grid`, `bk-bar`) the gap of the parent spaces it. A `<bk-toolbar>` adds
 * `--bk-toolbar-divider-spacing` to its gap. Elsewhere the divider has `--bk-divider-spacing` on both sides.
 *
 * The element is a `separator` with the matching `aria-orientation`; a text label is its name.
 *
 * @slot - Optional label in the middle of the line.
 * @csspart line - Each line segment (one without a label, two with one).
 * @csspart label - The label wrapper.
 * @cssprop --bk-divider-color - Line colour (default --bk-line).
 * @cssprop --bk-divider-width - Line thickness (default --bk-border-width).
 * @cssprop --bk-divider-spacing - Space on both sides outside a layout primitive (default --bk-space-flow; vertical: --bk-space-inline).
 * @cssprop --bk-divider-inset - Space between the vertical line and the ends of its row (default --bk-space-1).
 * @cssprop --bk-divider-gap - Space between the label and the lines (default --bk-space-inline).
 * @cssprop --bk-divider-label-fg - Label colour (default --bk-text-muted).
 * @cssprop --bk-divider-label-size - Label size (default --bk-type-small).
 *
 * @tag bk-divider
 * @a11y A `separator` with `aria-orientation`. A divider with text has the text as its name.
 */
export class BkDivider extends BkElement {
  static properties = {
    orientation: { reflect: true },
  };

  /** `horizontal` or `vertical`. Unset: horizontal, across the toolbar inside a `<bk-toolbar>`. */
  declare orientation: "horizontal" | "vertical" | undefined;

  private internals = this.attachInternals();
  /** The label text, read from the light DOM (text edits fire no slotchange). */
  private label = "";
  private labelled = false;
  private observer = mutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    this.internals.role = "separator";
  }

  connectedCallback() {
    super.connectedCallback();
    // The parent decides the default direction and spacing: read it again when the divider moves.
    this.requestUpdate();
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  /** The direction the line runs in, with the default from a parent `<bk-toolbar>` resolved. */
  get effectiveOrientation(): "horizontal" | "vertical" {
    if (this.orientation === "horizontal" || this.orientation === "vertical") return this.orientation;
    const parent = this.parentElement;
    if (parent?.localName === "bk-toolbar") return parent.getAttribute("orientation") === "vertical" ? "horizontal" : "vertical";
    return "horizontal";
  }

  static styles = [base, css`
    :host {
      --_bk-divider-c: var(--bk-divider-color, var(--bk-line));
      --_bk-divider-w: var(--bk-divider-width, var(--bk-border-width));
      display: flex; align-items: center; gap: var(--bk-divider-gap, var(--bk-space-inline));
      margin-block: var(--bk-divider-spacing, var(--bk-space-flow));
      color: var(--bk-divider-label-fg, var(--bk-text-muted));
      font-size: var(--bk-divider-label-size, var(--bk-type-small)); line-height: var(--bk-line-height-tight);
    }
    .line { flex: 1 1 0; min-inline-size: 0; block-size: var(--_bk-divider-w); background: var(--_bk-divider-c); }
    .label { flex: none; max-inline-size: 80%; text-align: center; }

    :host(:state(vertical)) {
      flex-direction: column; align-self: stretch; flex: none;
      min-block-size: 1em; margin-block: var(--bk-divider-inset, var(--bk-space-1));
      margin-inline: var(--bk-divider-spacing, var(--bk-space-inline));
    }
    :host(:state(vertical)) .line { inline-size: var(--_bk-divider-w); block-size: auto; min-block-size: 0; }
    :host(:state(vertical)) .label { max-inline-size: none; }
    :host(:state(spaced)) { margin-block: 0; }
    :host(:state(spaced):state(vertical)) { margin-inline: 0; margin-block: var(--bk-divider-inset, var(--bk-space-1)); }

    @media (forced-colors: active) { .line { background: CanvasText; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const vertical = this.effectiveOrientation === "vertical";
    const states = this.internals.states;
    vertical ? states.add("vertical") : states.delete("vertical");
    SPACED_PARENTS.has(this.parentElement?.localName ?? "") ? states.add("spaced") : states.delete("spaced");
    this.internals.ariaOrientation = vertical ? "vertical" : "horizontal";
    const hasElement = [...(lightDom(this)?.childNodes ?? [])].some((n) => n.nodeType === Node.ELEMENT_NODE);
    this.label = lightDom(this)?.textContent?.trim().replace(/\s+/g, " ") ?? "";
    this.internals.ariaLabel = this.label || null;
    this.labelled = hasElement || !!this.label;
  }

  render() {
    const label = this.labelled;
    return html`<span class="line" part="line"></span><span class="label" part="label" ?hidden=${!label}><slot></slot></span><span class="line" part="line" ?hidden=${!label}></span>`;
  }
}

define("bk-divider", BkDivider);

declare global {
  interface HTMLElementTagNameMap { "bk-divider": BkDivider; }
}
