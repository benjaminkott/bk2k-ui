import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { setTriggerAria } from "../internal/anchor.js";
import { attachControls, carouselOf } from "../internal/carousel-link.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-carousel.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "#bk/i18n/parts/en/components/bk-carousel-controls.js";
import "#bk/i18n/parts/de/components/bk-carousel-controls.js";
import "#bk/i18n/parts/load/components/bk-carousel-controls.js";
class BkCarouselControls extends LitElement {
  static properties = {
    htmlFor: { attribute: "for" },
    size: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
  /** The state `linked`: the controls are connected to a carousel with more than one page. */
  internals = this.attachInternals();
  constructor() {
    super();
    this.size = "md";
  }
  static styles = [base, css`
    :host { display: inline-flex; align-items: center; gap: var(--bk-carousel-controls-spacing, var(--bk-space-1)); }
    :host(:not(:state(linked))) { display: none; }
  `];
  connectedCallback() {
    super.connectedCallback();
    this.link();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    attachControls(this, null);
  }
  /** Connects to the carousel with the `id`. A carousel that is later in the document connects the controls when it connects. */
  link() {
    if (!this.isConnected)
      return;
    const root = this.getRootNode();
    const target = this.htmlFor ? root.getElementById?.(this.htmlFor) ?? null : null;
    attachControls(this, target?.localName === "bk-carousel" ? target : null);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("htmlFor") && changed.get("htmlFor") !== void 0)
      this.link();
    const linked = carouselOf(this);
    !!linked && linked.link.state().multiple ? this.internals.states.add("linked") : this.internals.states.delete("linked");
  }
  updated(changed) {
    super.updated(changed);
    const carousel = carouselOf(this)?.carousel ?? null;
    for (const b of this.renderRoot.querySelectorAll("bk-button"))
      setTriggerAria(b, { controls: carousel });
  }
  render() {
    const linked = carouselOf(this);
    if (!linked)
      return nothing;
    const s = linked.link.state();
    return html`<bk-button part="previous" variant="outline" size=${this.size} icon="chevron-left" label=${this.i18n.t("previousSlide")}
        ?disabled=${s.atStart} @click=${() => linked.link.previous()}></bk-button>
      <bk-button part="next" variant="outline" size=${this.size} icon="chevron-right" label=${this.i18n.t("nextSlide")}
        ?disabled=${s.atEnd} @click=${() => linked.link.next()}></bk-button>`;
  }
}
define("bk-carousel-controls", BkCarouselControls);
export {
  BkCarouselControls
};
//# sourceMappingURL=bk-carousel-controls.js.map
