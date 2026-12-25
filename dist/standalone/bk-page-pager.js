import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-WfZfIn-y.js";
import { t as e } from "./chunks/link--LWXu_Hm.js";
import { c, l, t as o } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/slots-BVo3O-Mr.js";
import { t as r } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./chunks/arrow-back-BiOOzjab.js";
import "./chunks/arrow-forward-BjmV60AD.js";
// dist/i18n/parts/load/components/bk-page-pager.js
l("en", "components/bk-page-pager", {
	nextPage: "Next",
	pagerLabel: "More pages",
	previousPage: "Previous"
}), c("components/bk-page-pager", { de: () => import("./chunks/bk-page-pager-Bv2xHTzh.js") });
// dist/components/bk-page-pager.js
var d = class extends t {
	static properties = {
		previousHref: { attribute: "previous-href" },
		previousLabel: { attribute: "previous-label" },
		nextHref: { attribute: "next-href" },
		nextLabel: { attribute: "next-label" },
		label: {},
		previousText: { attribute: "previous-text" },
		nextText: { attribute: "next-text" }
	};
	i18n = new o(this);
	slots = new s(this);
	links = new e(this);
	static styles = [r, u`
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
	side(t) {
		let u = t === "previous" ? this.previousHref : this.nextHref;
		if (!u) return n;
		let i = t === "previous" ? this.previousLabel : this.nextLabel, e = (t === "previous" ? this.previousText : this.nextText) || this.i18n.t(t === "previous" ? "previousPage" : "nextPage"), c = !!i || this.slots.has(t), l = a`<bk-icon class="arrow" name=${t === "previous" ? "arrow-back" : "arrow-forward"} aria-hidden="true"></bk-icon>`;
		return a`<a class="${t} ${c ? "titled" : ""}" part=${t} href=${this.links.href(u)} @click=${this.links.click} rel=${t === "previous" ? "prev" : "next"}>
      <span class="direction" part="direction">${t === "previous" ? a`${l}${e}` : a`${e}${l}`}</span>
      <span class="title" part="title" ?hidden=${!c}><slot name=${t}>${i}</slot></span>
    </a>`;
	}
	render() {
		return a`<nav part="nav" aria-label=${this.label || this.i18n.t("pagerLabel")}>${this.side("previous")}${this.side("next")}</nav>`;
	}
};
i("bk-page-pager", d);
export { d as BkPagePager };
