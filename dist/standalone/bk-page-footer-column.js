import "./chunks/tokens-DG-CTQUZ.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-CWjK4kmD.js";
import { t as i } from "./chunks/styles-R5Ao6OjN.js";
// dist/components/bk-page-footer-column.js
var a = class extends t {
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
	static styles = [i, n`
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
		return e`<nav part="base" aria-labelledby="heading">
      <div class="heading" id="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!this.heading}>${this.heading}</div>
      <div class="links" part="links"><slot></slot></div>
    </nav>`;
	}
};
r("bk-page-footer-column", a);
export { a as BkPageFooterColumn };
