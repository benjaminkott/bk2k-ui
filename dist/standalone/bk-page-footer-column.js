import "./chunks/tokens-B-dk20vn.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as n } from "./chunks/styles-BzahBZEO.js";
// dist/components/bk-page-footer-column.js
var e = class extends i {
	static properties = {
		heading: {},
		level: {
			type: Number,
			reflect: !0,
			useDefault: !0
		}
	};
	constructor() {
		super(), this.heading = "", this.level = 2;
	}
	static styles = [n, r`
    :host { display: block; min-inline-size: 0; }
    nav { display: flex; flex-direction: column; align-items: flex-start; }
    .heading {
      margin-block-end: var(--bk-page-footer-heading-gap, var(--bk-space-3));
      color: var(--bk-page-footer-heading-fg, var(--bk-text)); font-family: var(--bk-font-label, inherit);
      font-size: var(--bk-page-footer-heading-size, var(--bk-type-eyebrow));
      font-weight: var(--bk-page-footer-heading-weight, var(--bk-weight-semibold));
      text-transform: var(--bk-page-footer-heading-transform, uppercase);
      letter-spacing: var(--bk-page-footer-heading-tracking, var(--bk-tracking-label));
      line-height: var(--bk-line-height-tight);
    }
    .links { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-page-footer-link-gap, var(--bk-space-1)); }
    ::slotted(a) {
      display: inline-flex; align-items: center; min-block-size: var(--bk-space-6);
      color: var(--bk-page-footer-link-fg, var(--bk-text-muted)); text-decoration: underline; text-decoration-color: transparent;
      text-underline-offset: 0.15em; border-radius: var(--bk-radius-sm); outline: none;
    }
    @media (hover: hover) {
      ::slotted(a:hover) { color: var(--bk-page-footer-link-hover-fg, var(--bk-text)); text-decoration-color: currentColor; }
    }
    ::slotted(a:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];
	render() {
		return a`<nav part="base" aria-labelledby="heading">
      <div class="heading" id="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!this.heading}>${this.heading}</div>
      <div class="links" part="links"><slot></slot></div>
    </nav>`;
	}
};
t("bk-page-footer-column", e);
export { e as BkPageFooterColumn };
