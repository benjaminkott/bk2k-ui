import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { G as e, X as i, _ as n, at as r, c, lt as a, nt as o, q as l, t } from "./chunks/base-BHYrK8c5.js";
import { s } from "./chunks/state-C5jUTwtS.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-page-pager.js
c("en", "components/bk-page-pager", {
	nextPage: "Next",
	pagerLabel: "More pages",
	previousPage: "Previous"
});
// dist/components/bk-page-pager.js
var u = class extends i {
	static properties = {
		previousHref: { attribute: "previous-href" },
		previousLabel: { attribute: "previous-label" },
		nextHref: { attribute: "next-href" },
		nextLabel: { attribute: "next-label" },
		label: {},
		previousText: { attribute: "previous-text" },
		nextText: { attribute: "next-text" }
	};
	i18n = new t(this);
	slots = new e(this);
	links = new s(this);
	static styles = [n, a`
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
	side(e) {
		let i = e === "previous" ? this.previousHref : this.nextHref;
		if (!i) return o;
		let n = e === "previous" ? this.previousLabel : this.nextLabel, c = (e === "previous" ? this.previousText : this.nextText) || this.i18n.t(e === "previous" ? "previousPage" : "nextPage"), a = !!n || this.slots.has(e), l = r`<bk-icon class="arrow" name=${e === "previous" ? "arrow-back" : "arrow-forward"} aria-hidden="true"></bk-icon>`;
		return r`<a class="${e} ${a ? "titled" : ""}" part=${e} href=${this.links.href(i)} @click=${this.links.click} rel=${e === "previous" ? "prev" : "next"}>
      <span class="direction" part="direction">${e === "previous" ? r`${l}${c}` : r`${c}${l}`}</span>
      <span class="title" part="title" ?hidden=${!a}><slot name=${e}>${n}</slot></span>
    </a>`;
	}
	render() {
		return r`<nav part="nav" aria-label=${this.label || this.i18n.t("pagerLabel")}>${this.side("previous")}${this.side("next")}</nav>`;
	}
};
l("bk-page-pager", u);
export { u as BkPagePager };
