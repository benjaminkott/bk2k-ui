import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-CbD8c8_C.js";
import { t as a } from "./chunks/link-B4wBIz9J.js";
import { c as o, l as s, t as c } from "./chunks/i18n-C25ICsGB.js";
import { t as l } from "./chunks/slots-DualW99_.js";
import { t as u } from "./chunks/styles-3vLLuSM_.js";
import "./chunks/bk-icon-CebgjnQr.js";
import "./chunks/arrow-back-DJBwVPZy.js";
import "./chunks/arrow-forward-vijvTQ6r.js";
// dist/i18n/parts/load/components/bk-page-pager.js
s("en", "components/bk-page-pager", {
	nextPage: "Next",
	pagerLabel: "More pages",
	previousPage: "Previous"
}), o("components/bk-page-pager", { de: () => import("./chunks/bk-page-pager-BA1Oj1qb.js") });
// dist/components/bk-page-pager.js
var d = class extends n {
	static properties = {
		previousHref: { attribute: "previous-href" },
		previousLabel: { attribute: "previous-label" },
		nextHref: { attribute: "next-href" },
		nextLabel: { attribute: "next-label" },
		label: {},
		previousText: { attribute: "previous-text" },
		nextText: { attribute: "next-text" }
	};
	i18n = new c(this);
	slots = new l(this);
	links = new a(this);
	static styles = [u, r`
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
	side(n) {
		let r = n === "previous" ? this.previousHref : this.nextHref;
		if (!r) return t;
		let i = n === "previous" ? this.previousLabel : this.nextLabel, a = (n === "previous" ? this.previousText : this.nextText) || this.i18n.t(n === "previous" ? "previousPage" : "nextPage"), o = !!i || this.slots.has(n), s = e`<bk-icon class="arrow" name=${n === "previous" ? "arrow-back" : "arrow-forward"} aria-hidden="true"></bk-icon>`;
		return e`<a class="${n} ${o ? "titled" : ""}" part=${n} href=${this.links.href(r)} @click=${this.links.click} rel=${n === "previous" ? "prev" : "next"}>
      <span class="direction" part="direction">${n === "previous" ? e`${s}${a}` : e`${a}${s}`}</span>
      <span class="title" part="title" ?hidden=${!o}><slot name=${n}>${i}</slot></span>
    </a>`;
	}
	render() {
		return e`<nav part="nav" aria-label=${this.label || this.i18n.t("pagerLabel")}>${this.side("previous")}${this.side("next")}</nav>`;
	}
};
i("bk-page-pager", d);
export { d as BkPagePager };
