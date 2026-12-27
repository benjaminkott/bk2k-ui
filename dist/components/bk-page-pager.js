import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/arrow-back.js";
import "../icons/set/arrow-forward.js";
import "#bk/i18n/parts/en/components/bk-page-pager.js";
import "#bk/i18n/parts/de/components/bk-page-pager.js";
import "#bk/i18n/parts/load/components/bk-page-pager.js";
class BkPagePager extends LitElement {
  static properties = {
    previousHref: { attribute: "previous-href" },
    previousLabel: { attribute: "previous-label" },
    nextHref: { attribute: "next-href" },
    nextLabel: { attribute: "next-label" },
    label: {},
    previousText: { attribute: "previous-text" },
    nextText: { attribute: "next-text" }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  links = new LinkController(this);
  static styles = [base, css`
    :host { display: block; }
    nav {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--bk-page-pager-gap, var(--bk-space-components));
    }
    a {
      display: grid; align-content: center; row-gap: var(--bk-page-pager-row-gap, var(--bk-space-1));
      min-block-size: var(--bk-target-min); text-decoration: none; color: inherit; outline: none;
      border-radius: var(--bk-page-pager-radius, var(--bk-radius-sm));
    }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .next { grid-column: 2; justify-items: end; text-align: end; }
    .direction {
      display: inline-flex; align-items: center; gap: var(--bk-space-inline);
      color: var(--bk-page-pager-direction-fg, var(--bk-text-muted)); font-size: var(--bk-page-pager-direction-size, var(--bk-type-small));
      --bk-icon-size: 1.15em;
    }
    .title {
      color: var(--bk-page-pager-title-fg, var(--bk-accent-text)); font-size: var(--bk-page-pager-title-size, var(--bk-type-body));
      font-weight: var(--bk-page-pager-title-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-heading);
      text-wrap: balance; overflow-wrap: anywhere;
      text-decoration: underline; text-decoration-color: transparent; text-underline-offset: var(--bk-link-underline-offset, 0.15em);
    }
    /* Without a title the direction is the link text: in the link colour, at body size. */
    a:not(.titled) .direction {
      color: var(--bk-page-pager-direction-fg, var(--bk-page-pager-title-fg, var(--bk-accent-text)));
      font-size: var(--bk-page-pager-direction-size, var(--bk-type-body)); font-weight: var(--bk-page-pager-title-weight, var(--bk-weight-medium));
      text-decoration: underline; text-decoration-color: transparent; text-underline-offset: var(--bk-link-underline-offset, 0.15em);
    }
    @media (hover: hover) {
      a:hover .title, a:not(.titled):hover .direction { text-decoration-color: currentColor; }
    }
    .arrow:dir(rtl) { scale: -1 1; }
    @media (forced-colors: active) { .title, a:not(.titled) .direction { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `];
  side(kind) {
    const href = kind === "previous" ? this.previousHref : this.nextHref;
    if (!href)
      return nothing;
    const label = kind === "previous" ? this.previousLabel : this.nextLabel;
    const word = (kind === "previous" ? this.previousText : this.nextText) || this.i18n.t(kind === "previous" ? "previousPage" : "nextPage");
    const titled = !!label || this.slots.has(kind);
    const arrow = html`<bk-icon class="arrow" name=${kind === "previous" ? "arrow-back" : "arrow-forward"} aria-hidden="true"></bk-icon>`;
    return html`<a class="${kind} ${titled ? "titled" : ""}" part=${kind} href=${this.links.href(href)} @click=${this.links.click} rel=${kind === "previous" ? "prev" : "next"}>
      <span class="direction" part="direction">${kind === "previous" ? html`${arrow}${word}` : html`${word}${arrow}`}</span>
      <span class="title" part="title" ?hidden=${!titled}><slot name=${kind}>${label}</slot></span>
    </a>`;
  }
  render() {
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("pagerLabel")}>${this.side("previous")}${this.side("next")}</nav>`;
  }
}
define("bk-page-pager", BkPagePager);
export {
  BkPagePager
};
//# sourceMappingURL=bk-page-pager.js.map
