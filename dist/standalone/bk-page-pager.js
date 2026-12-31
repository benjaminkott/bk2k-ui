import "./chunks/tokens-B-dk20vn.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as e } from "./chunks/link--LWXu_Hm.js";
import { c, t as s } from "./chunks/i18n-B_REup1t.js";
import { n as o } from "./chunks/slots-BPZzc_Aq.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/arrow-back-BiOOzjab.js";
import "./chunks/arrow-forward-BjmV60AD.js";
// dist/i18n/parts/en/components/bk-page-pager.js
c("en", "components/bk-page-pager", {
	nextPage: "Next",
	pagerLabel: "More pages",
	previousPage: "Previous"
});
// dist/components/bk-page-pager.js
var r = class extends i {
	static properties = {
		previousHref: { attribute: "previous-href" },
		previousLabel: { attribute: "previous-label" },
		nextHref: { attribute: "next-href" },
		nextLabel: { attribute: "next-label" },
		label: {},
		previousText: { attribute: "previous-text" },
		nextText: { attribute: "next-text" }
	};
	i18n = new s(this);
	slots = new o(this);
	links = new e(this);
	static styles = [l, u`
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
	side(u) {
		let i = u === "previous" ? this.previousHref : this.nextHref;
		if (!i) return n;
		let t = u === "previous" ? this.previousLabel : this.nextLabel, e = (u === "previous" ? this.previousText : this.nextText) || this.i18n.t(u === "previous" ? "previousPage" : "nextPage"), c = !!t || this.slots.has(u), s = a`<bk-icon class="arrow" name=${u === "previous" ? "arrow-back" : "arrow-forward"} aria-hidden="true"></bk-icon>`;
		return a`<a class="${u} ${c ? "titled" : ""}" part=${u} href=${this.links.href(i)} @click=${this.links.click} rel=${u === "previous" ? "prev" : "next"}>
      <span class="direction" part="direction">${u === "previous" ? a`${s}${e}` : a`${e}${s}`}</span>
      <span class="title" part="title" ?hidden=${!c}><slot name=${u}>${t}</slot></span>
    </a>`;
	}
	render() {
		return a`<nav part="nav" aria-label=${this.label || this.i18n.t("pagerLabel")}>${this.side("previous")}${this.side("next")}</nav>`;
	}
};
t("bk-page-pager", r);
export { r as BkPagePager };
