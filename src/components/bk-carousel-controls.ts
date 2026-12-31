import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { setTriggerAria } from "../internal/anchor.js";
import { attachControls, carouselOf } from "../internal/carousel-link.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-carousel.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-carousel-controls.js";
import "#bk/i18n/parts/de/components/bk-carousel-controls.js";
import "#bk/i18n/parts/load/components/bk-carousel-controls.js";
// end of texts

/**
 * The previous and next buttons of a `<bk-carousel>`, in another place than the carousel: for example in the
 * `actions` of a `<bk-page-section>`, at the end of the heading row. `for` names the `id` of the carousel in the same
 * root (the document, or the shadow root of a component). While the controls refer to the carousel, the carousel hides
 * its own buttons and dots.
 *
 * ```html
 * <bk-page-section heading="Resources">
 *   <bk-carousel-controls slot="actions" for="resources"></bk-carousel-controls>
 *   <bk-carousel id="resources" label="Resources">…</bk-carousel>
 * </bk-page-section>
 * ```
 *
 * The buttons have the names of the buttons of the carousel ("Previous slide", "Next slide"). Each button refers to the
 * carousel with `aria-controls`. A button is disabled at its end (not with `loop`). When all slides are in view, or no
 * carousel has the `id`, the controls are hidden.
 *
 * i18n keys: `previousSlide`, `nextSlide`.
 *
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @cssprop --bk-carousel-controls-spacing - Space between the buttons (default --bk-space-1).
 *
 * @tag bk-carousel-controls
 * @a11y Two buttons, "Previous slide" and "Next slide", with `aria-controls` that refers to the carousel. A button at its end is disabled.
 */
export class BkCarouselControls extends BkElement {
  static properties = {
    htmlFor: { attribute: "for" },
    size: { reflect: true, useDefault: true },
  };

  /** The `id` of the `<bk-carousel>` in the same root. */
  declare htmlFor: string | undefined;
  /** Size of the buttons. */
  declare size: "sm" | "md" | "lg";

  private readonly i18n = new LocalizeController(this);
  /** The state `linked`: the controls are connected to a carousel with more than one page. */
  private readonly internals = this.attachInternals();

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
  private link() {
    if (!this.isConnected) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const target = this.htmlFor ? root.getElementById?.(this.htmlFor) ?? null : null;
    attachControls(this, target?.localName === "bk-carousel" ? target : null);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("htmlFor") && changed.get("htmlFor") !== undefined) this.link();
    const linked = carouselOf(this);
    !!linked && linked.link.state().multiple ? this.internals.states.add("linked") : this.internals.states.delete("linked");
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const carousel = carouselOf(this)?.carousel ?? null;
    for (const b of this.renderRoot.querySelectorAll("bk-button")) setTriggerAria(b, { controls: carousel });
  }

  render() {
    const linked = carouselOf(this);
    if (!linked) return nothing;
    const s = linked.link.state();
    return html`<bk-button part="previous" variant="outline" size=${this.size} icon="chevron-left" label=${this.i18n.t("previousSlide")}
        ?disabled=${s.atStart} @click=${() => linked.link.previous()}></bk-button>
      <bk-button part="next" variant="outline" size=${this.size} icon="chevron-right" label=${this.i18n.t("nextSlide")}
        ?disabled=${s.atEnd} @click=${() => linked.link.next()}></bk-button>`;
  }
}

define("bk-carousel-controls", BkCarouselControls);

declare global {
  interface HTMLElementTagNameMap { "bk-carousel-controls": BkCarouselControls; }
}
