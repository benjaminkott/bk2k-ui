import { LitElement, css, html, nothing, unsafeCSS } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { controlsList } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { linkFocus, linkHover, linkRest } from "../internal/link-styles.js";
import { base, srOnly } from "../internal/styles.js";
import { LocalizeController } from "../i18n.js";
import "./bk-icon.js";
import "../icons/set/external.js";
import "#bk/i18n/parts/en/components/bk-link.js";
import "#bk/i18n/parts/de/components/bk-link.js";
import "#bk/i18n/parts/load/components/bk-link.js";
class BkLink extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    href: {},
    variant: { reflect: true, useDefault: true },
    target: {},
    rel: {},
    download: {}
  };
  forwarded = { haspopup: null, expanded: null, description: null };
  links = new LinkController(this);
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.variant = "standalone";
  }
  /** Trigger ARIA of a popover or tooltip goes on the inner `<a>` (see setTriggerAria). */
  forwardAria(aria) {
    const f = this.forwarded;
    this.forwarded = {
      haspopup: aria.haspopup === void 0 ? f.haspopup : aria.haspopup,
      expanded: aria.expanded === void 0 ? f.expanded : aria.expanded,
      controls: aria.controls === void 0 ? f.controls : aria.controls,
      description: aria.description === void 0 ? f.description : aria.description
    };
    this.requestUpdate();
  }
  static styles = [base, srOnly, css`
    :host { display: inline; white-space: nowrap; }
    a {${unsafeCSS(linkRest)}
    }
    @media (hover: hover) {
      a:hover { ${unsafeCSS(linkHover)} }
    }
    /* A link in a text wraps as the text around it. */
    :host([variant="inline"]) { white-space: inherit; }
    :host([variant="inline"]) a { color: var(--bk-link-inline-fg, inherit); text-decoration-color: currentColor; }
    /* A quiet link stands in a list of links: each one is a target of the smallest size (WCAG 2.5.8). */
    :host([variant="quiet"]) a {
      position: relative; display: inline-flex; align-items: center; min-block-size: var(--bk-space-6);
      color: var(--bk-link-quiet-fg, var(--bk-text-muted)); text-decoration-color: transparent;
    }
    :host([variant="quiet"]) a::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, max(calc(-1 * var(--bk-space-1)), calc((100% - var(--bk-target-min)) / 2))); }
    @media (hover: hover) {
      :host([variant="quiet"]) a:hover { color: var(--bk-link-quiet-hover-fg, var(--bk-text)); text-decoration-color: currentColor; }
    }
    /* A title link is the text of a heading: its colour, and it wraps like the heading. */
    :host([variant="title"]) { white-space: normal; }
    :host([variant="title"]) a { color: var(--bk-link-title-fg, inherit); text-decoration-color: transparent; }
    @media (hover: hover) {
      :host([variant="title"]) a:hover { color: var(--bk-link-title-hover-fg, inherit); text-decoration-color: currentColor; }
    }
    /* The icon of a link that opens a new tab: after the text, on the baseline, without an underline. */
    .new-tab {
      display: inline-block; vertical-align: baseline; margin-inline-start: var(--bk-link-new-tab-gap, var(--bk-space-1));
      --bk-icon-size: var(--bk-link-new-tab-size, var(--bk-icon-xs)); color: inherit;
    }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    :host([variant="quiet"]) :is(.tail, .at) { display: contents; }
    /* A line can break before an inline block. So in a link that wraps, a padding after a word joiner keeps the room, and
       the icon stands in it: it stays with the last word. The font size of 0 puts the bottom of .at on the baseline. */
    :host(:is([variant="inline"], [variant="title"])) .tail {
      padding-inline-start: calc(var(--bk-link-new-tab-gap, var(--bk-space-1)) + var(--bk-link-new-tab-size, var(--bk-icon-xs)));
    }
    :host(:is([variant="inline"], [variant="title"])) .at { position: relative; font-size: 0; }
    :host(:is([variant="inline"], [variant="title"])) .new-tab { position: absolute; inset-inline-end: 0; inset-block-end: 0; margin: 0; }
    a:focus-visible { ${unsafeCSS(linkFocus)} }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `];
  render() {
    const f = this.forwarded;
    return html`<a part="link" href=${ifDefined(this.links.href(this.href))} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${ifDefined(this.download)} aria-haspopup=${ifDefined(f.haspopup ?? void 0)}
      aria-expanded=${ifDefined(f.expanded === null ? void 0 : String(f.expanded))}
      .ariaControlsElements=${controlsList(f.controls)} aria-description=${ifDefined(f.description ?? void 0)}><slot></slot>${this.target === "_blank" ? html`<span class="tail" part="new-tab" aria-hidden="true"><span class="at">&NoBreak;<bk-icon class="new-tab" name="external"></bk-icon></span></span><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : nothing}</a>`;
  }
}
define("bk-link", BkLink);
export {
  BkLink
};
//# sourceMappingURL=bk-link.js.map
