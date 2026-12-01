import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
/**
 * One slide of a `<bk-carousel>`: a content box as wide as the carousel. The carousel names it
 * "Slide n of m" (i18n `slideOf`); `label` adds the slide's own name in front of that.
 *
 * ```html
 * <bk-carousel-item label="Harbour">…content…</bk-carousel-item>
 * ```
 *
 * @slot - The slide content.
 * @cssprop --bk-carousel-item-align - Vertical alignment of the content (default start).
 *
 * @tag bk-carousel-item
 */
export class BkCarouselItem extends LitElement {
    static properties = { label: {} };
    internals = this.attachInternals();
    position = "";
    constructor() {
        super();
        this.internals.role = "tabpanel";
        this.internals.ariaRoleDescription = "slide";
    }
    static styles = [base, css `
    :host { display: block; flex: 0 0 100%; min-inline-size: 0; scroll-snap-align: start; scroll-snap-stop: always; align-self: var(--bk-carousel-item-align, start); }
  `];
    /** Called by the carousel: the text "Slide n of m". */
    setPosition(text) {
        this.position = text;
        this.syncName();
    }
    syncName() {
        this.internals.ariaLabel = this.label ? `${this.label}, ${this.position}` : this.position;
    }
    updated() {
        this.syncName();
    }
    render() {
        return html `<slot></slot>`;
    }
}
define("bk-carousel-item", BkCarouselItem);
//# sourceMappingURL=bk-carousel-item.js.map