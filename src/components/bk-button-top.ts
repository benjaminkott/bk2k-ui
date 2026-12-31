import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { LayoutController } from "../internal/layout.js";
import { resolveLength } from "../internal/resolve-length.js";
import { setHostVars } from "../internal/host-vars.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-up.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-button-top.js";
import "#bk/i18n/parts/de/components/bk-button-top.js";
import "#bk/i18n/parts/load/components/bk-button-top.js";
// end of texts

/**
 * A button that scrolls a long page or list back to the top. It floats at the end edge
 * and shows after the user scrolls past `--bk-button-top-threshold` (default 600px).
 *
 * ```html
 * <bk-button-top></bk-button-top>
 * <bk-button-top for="log"></bk-button-top>
 * ```
 *
 * It scrolls the document, or the element with the id in `for`. The scroll listener is passive and reads
 * the offset once for each frame. A click scrolls to the top (at once when the user prefers reduced
 * motion). It then moves focus to the first focusable element of the page or list, so focus does not stay on a button
 * that hides. The button stays outside the safe area and the on-screen keyboard. In `<bk-shell-app>`, it also stays
 * outside the status bar and the bottom navigation (it reads the `scroll-padding-bottom` that the shell sets on the document).
 *
 * The button is hidden while it does not show: it is not focusable and screen readers do not read it.
 *
 * i18n key: `backToTop`; `label` overrides it.
 *
 * @csspart button - The inner `<bk-button>`.
 * @cssprop --bk-button-top-threshold - Scroll distance after which the button shows (default 600px). The button reads it when it connects.
 * @cssprop --bk-button-top-offset - Distance from the end and bottom edge (default --bk-space-4).
 * @cssprop --bk-button-top-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-button-top-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 *
 * @tag bk-button-top
 * @a11y A `<bk-button>` with a name (`label`, else "Back to top"). While it does not show, it is not focusable and is hidden from assistive technology. After the scroll, the focus moves to the first focusable element of the page or the list.
 */
export class BkButtonTop extends BkElement {
  static properties = {
    htmlFor: { attribute: "for" },
    label: {},
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    shown: { type: Boolean, reflect: true },
  };

  /** Id of the scroll container (default: the document). */
  declare htmlFor: string | undefined;
  /** Accessible name (default: i18n `backToTop`). */
  declare label: string | undefined;
  /** Visual weight as on `<bk-button>`. */
  declare variant: "solid" | "soft" | "outline" | "ghost" | "quiet";
  /** Height: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Read-only: whether the button shows now. */
  declare shown: boolean;

  private readonly i18n = new LocalizeController(this);
  private target: HTMLElement | null = null;
  private source: EventTarget | null = null;

  constructor() {
    super();
    this.variant = "outline";
    this.size = "md";
    this.shown = false;
  }

  static styles = [base, css`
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

  /** `--bk-button-top-threshold` in px, read when the button connects (a scroll reads no style). */
  private threshold = 600;
  private thresholdRead = false;

  connectedCallback() {
    super.connectedCallback();
    this.thresholdRead = false;
    this.listen();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unlisten();
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("htmlFor") && this.hasUpdated) this.listen();
  }

  /** The scroll container: the element of `for`, else the document. */
  private resolve() {
    const root = this.getRootNode() as Document | ShadowRoot;
    return this.htmlFor ? root.getElementById?.(this.htmlFor) ?? null : null;
  }

  private listen() {
    this.unlisten();
    this.target = this.resolve();
    this.source = this.target ?? window;
    this.source.addEventListener("scroll", this.onScroll, { passive: true });
    this.layout.request();
  }

  private unlisten() {
    this.source?.removeEventListener("scroll", this.onScroll);
    this.source = null;
  }

  private onScroll = () => this.layout.request();

  /** One read of the scroll offset in a frame, together with the other elements that read the layout. */
  private layout = new LayoutController(this, () => {
    if (!this.thresholdRead) {
      this.threshold = resolveLength(this, "var(--bk-button-top-threshold, 600px)", 600);
      this.thresholdRead = true;
    }
    const top = this.target ? this.target.scrollTop : window.scrollY;
    const shown = top > this.threshold;
    if (shown === this.shown) return () => {};
    // The bars of an app shell that the button stays above: the shell sets them as scroll padding.
    const bar = shown ? parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0 : 0;
    return () => {
      this.shown = shown;
      if (shown) setHostVars(this, { "--_bk-button-top-bar": `${bar}px` });
    };
  });

  /** Scrolls to the top and moves focus to the start of the page or list. */
  toTop() {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scope: HTMLElement = this.target ?? document.body;
    scope.querySelector<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: true });
    (this.target ?? window).scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  }

  render() {
    return html`<bk-button part="button" floating variant=${this.variant} size=${this.size} icon="arrow-up"
      label=${this.label || this.i18n.t("backToTop")} @click=${() => this.toTop()}></bk-button>`;
  }
}

define("bk-button-top", BkButtonTop);

declare global {
  interface HTMLElementTagNameMap { "bk-button-top": BkButtonTop; }
}
