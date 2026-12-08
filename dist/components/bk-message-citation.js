import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { base } from "../internal/styles.js";
import { sourceHost } from "./bk-message-source.js";
import "./bk-tooltip.js";
import "#bk/i18n/parts/en/components/bk-message-citation.js";
import "#bk/i18n/parts/de/components/bk-message-citation.js";
import "#bk/i18n/parts/load/components/bk-message-citation.js";
class BkMessageCitation extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    index: { type: Number },
    href: {},
    heading: {},
    host: {},
    target: {},
    rel: {}
  };
  i18n = new LocalizeController(this);
  links = new LinkController(this);
  constructor() {
    super();
    this.index = 0;
    this.href = "";
    this.heading = "";
  }
  static styles = [base, css`
    :host { display: inline; }
    bk-tooltip { vertical-align: baseline; }
    .marker {
      display: inline-grid; place-items: center; box-sizing: border-box;
      min-inline-size: var(--bk-message-citation-size, 1.4em); block-size: var(--bk-message-citation-size, 1.4em); padding-inline: var(--bk-space-1);
      border-radius: var(--bk-message-citation-radius, var(--bk-radius-full));
      background: var(--bk-message-citation-bg, var(--bk-accent-soft)); color: var(--bk-message-citation-fg, var(--bk-accent-text));
      font-size: var(--bk-message-citation-font-size, var(--bk-text-2xs)); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums;
      line-height: 1; text-decoration: none; vertical-align: text-top;
    }
    @media (hover: hover) {
      a.marker:hover { background: var(--bk-message-citation-hover-bg, color-mix(in oklch, var(--bk-accent-soft), var(--bk-hover))); }
    }
    a.marker:focus { outline: none; }
    a.marker:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .marker { border: var(--bk-border-width) solid LinkText; color: LinkText; } }
  `];
  render() {
    const host = this.host ?? sourceHost(this.href);
    const name = this.heading || host || this.href;
    const label = name ? this.i18n.t("sourceN", { index: this.index, name }) : this.i18n.t("sourceIndex", { index: this.index });
    const preview = [this.heading, host].filter(Boolean).join(" \xB7 ");
    const marker = this.href ? html`<a class="marker" part="marker" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)} rel=${ifDefined(this.rel)} aria-label=${label}>${this.index}</a>` : html`<span class="marker" part="marker" role="img" aria-label=${label}>${this.index}</span>`;
    return this.href && preview ? html`<bk-tooltip content=${preview} placement="top">${marker}</bk-tooltip>` : marker ?? nothing;
  }
}
define("bk-message-citation", BkMessageCitation);
export {
  BkMessageCitation
};
//# sourceMappingURL=bk-message-citation.js.map
