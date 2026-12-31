import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { mutationObserver, lightDom } from "../internal/server.js";
const SPACED_PARENTS = /* @__PURE__ */ new Set(["bk-stack", "bk-cluster", "bk-grid", "bk-bar", "bk-toolbar"]);
class BkDivider extends BkElement {
  static properties = {
    orientation: { reflect: true }
  };
  internals = this.attachInternals();
  /** The label text, read from the light DOM (text edits fire no slotchange). */
  label = "";
  labelled = false;
  observer = mutationObserver(() => this.requestUpdate());
  constructor() {
    super();
    this.internals.role = "separator";
  }
  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  /** The direction the line runs in, with the default from a parent `<bk-toolbar>` resolved. */
  get effectiveOrientation() {
    if (this.orientation === "horizontal" || this.orientation === "vertical")
      return this.orientation;
    const parent = this.parentElement;
    if (parent?.localName === "bk-toolbar")
      return parent.getAttribute("orientation") === "vertical" ? "horizontal" : "vertical";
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
  willUpdate(changed) {
    super.willUpdate(changed);
    const vertical = this.effectiveOrientation === "vertical";
    const states = this.internals.states;
    vertical ? states.add("vertical") : states.delete("vertical");
    SPACED_PARENTS.has(this.parentElement?.localName ?? "") ? states.add("spaced") : states.delete("spaced");
    this.internals.ariaOrientation = vertical ? "vertical" : "horizontal";
    const hasElement = [...lightDom(this)?.childNodes ?? []].some((n) => n.nodeType === Node.ELEMENT_NODE);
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
export {
  BkDivider
};
//# sourceMappingURL=bk-divider.js.map
