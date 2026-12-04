import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-up.js";
// end of icons
/**
 * A button that takes the user back to the top of a long page or list. It floats at the end edge
 * and shows after the user has scrolled past `threshold` px.
 *
 * ```html
 * <bk-button-top></bk-button-top>
 * <bk-button-top for="log" threshold="300"></bk-button-top>
 * ```
 *
 * It scrolls the document, or the element with the id in `for`. The scroll listener is passive and reads
 * the offset once for each frame. A click scrolls to the top (at once when the user prefers reduced
 * motion) and moves focus to the first focusable element of the page or list, so focus does not stay on a button
 * that hides. It keeps clear of the safe area, the on-screen keyboard and, in `<bk-shell-app>`, the status bar and
 * the bottom navigation (it reads the `scroll-padding-bottom` that the shell sets on the document).
 *
 * The button is hidden while it does not show: it is not focusable and screen readers do not read it.
 *
 * i18n key: `backToTop`; `label` overrides it.
 *
 * @csspart button - The inner `<bk-button>`.
 * @cssprop --bk-button-top-offset - Distance from the end and bottom edge (default --bk-space-4).
 * @cssprop --bk-button-top-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-button-top-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 *
 * @tag bk-button-top
 * @a11y A `<bk-button>` with a name (`label`, else "Back to top"). While it does not show it is not focusable and hidden from assistive technology. After the scroll the focus moves to the first focusable element of the page or the list.
 */
export class BkButtonTop extends LitElement {
    static properties = {
        htmlFor: { attribute: "for" },
        threshold: { type: Number },
        label: {},
        variant: { reflect: true, useDefault: true },
        size: { reflect: true, useDefault: true },
        shown: { type: Boolean, reflect: true },
    };
    i18n = new LocalizeController(this);
    target = null;
    source = null;
    frame = 0;
    constructor() {
        super();
        this.threshold = 600;
        this.variant = "outline";
        this.size = "md";
        this.shown = false;
    }
    static styles = [base, css `
    :host {
      --_bk-button-top-offset: var(--bk-button-top-offset, var(--bk-space-4));
      position: fixed; z-index: var(--bk-z-dropdown);
      inset-inline-end: calc(var(--_bk-button-top-offset) + var(--bk-safe-end));
      inset-block-end: calc(var(--_bk-button-top-offset) + var(--bk-safe-bottom) + var(--bk-keyboard-inset, 0px) + var(--_bk-button-top-bar, 0px));
      opacity: 1; translate: 0 0;
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease), visibility var(--bk-duration) allow-discrete;
    }
    :host(:not([shown])) { opacity: 0; translate: 0 var(--bk-space-2); visibility: hidden; pointer-events: none; }
    @media (prefers-reduced-motion: reduce) { :host, :host(:not([shown])) { translate: 0 0; transition: opacity var(--bk-duration) var(--bk-ease), visibility var(--bk-duration) allow-discrete; } }
    bk-button {
      --bk-button-floating-bg: var(--bk-button-top-bg, var(--bk-layer-overlay-bg));
      --bk-button-floating-shadow: var(--bk-button-top-shadow, var(--bk-layer-overlay-shadow));
    }
  `];
    connectedCallback() {
        super.connectedCallback();
        this.listen();
    }
    disconnectedCallback() {
        super.disconnectedCallback();
        this.unlisten();
    }
    willUpdate(changed) {
        if (changed.has("htmlFor") && this.hasUpdated)
            this.listen();
    }
    firstUpdated() {
        this.measure();
    }
    /** The scroll container: the element of `for`, else the document. */
    resolve() {
        const root = this.getRootNode();
        return this.htmlFor ? root.getElementById?.(this.htmlFor) ?? null : null;
    }
    listen() {
        this.unlisten();
        this.target = this.resolve();
        this.source = this.target ?? window;
        this.source.addEventListener("scroll", this.onScroll, { passive: true });
        this.measure();
    }
    unlisten() {
        this.source?.removeEventListener("scroll", this.onScroll);
        this.source = null;
        cancelAnimationFrame(this.frame);
        this.frame = 0;
    }
    onScroll = () => {
        if (!this.frame)
            this.frame = requestAnimationFrame(() => {
                this.frame = 0;
                this.measure();
            });
    };
    /** One read of the scroll offset. */
    measure() {
        const top = this.target ? this.target.scrollTop : window.scrollY;
        const shown = top > this.threshold;
        if (shown === this.shown)
            return;
        this.shown = shown;
        // The bars of an app shell that the button stays above: the shell sets them as scroll padding.
        if (shown)
            this.style.setProperty("--_bk-button-top-bar", `${parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0}px`);
    }
    /** Scrolls to the top and puts focus at the start of the page or list. */
    toTop() {
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const scope = this.target ?? document.body;
        scope.querySelector('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: true });
        (this.target ?? window).scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
    }
    render() {
        return html `<bk-button part="button" floating variant=${this.variant} size=${this.size} icon="arrow-up"
      label=${this.label || this.i18n.t("backToTop")} @click=${() => this.toTop()}></bk-button>`;
    }
}
define("bk-button-top", BkButtonTop);
//# sourceMappingURL=bk-button-top.js.map