import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, d, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as r } from "./chunks/define-DGRS8iyw.js";
import { t as f } from "./chunks/if-defined-Jy3ojgpy.js";
import { i as h } from "./chunks/anchor-D-2u6MTc.js";
import { t as l } from "./chunks/link--LWXu_Hm.js";
import { a as e, o, s } from "./chunks/tokens-B-dk20vn.js";
import { C as p, t as m } from "./chunks/styles-BzahBZEO.js";
import { c, t as g } from "./chunks/i18n-B_REup1t.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/external-Cdc4yXet.js";
// dist/i18n/parts/en/components/bk-link.js
c("en", "components/bk-link", { opensInNewTab: "(opens in a new tab)" });
// dist/components/bk-link.js
var _ = class extends i {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		href: {},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		target: {},
		rel: {},
		download: {}
	};
	forwarded = {
		haspopup: null,
		expanded: null,
		description: null
	};
	links = new l(this);
	i18n = new g(this);
	constructor() {
		super(), this.variant = "standalone";
	}
	forwardAria(a) {
		let d = this.forwarded;
		this.forwarded = {
			haspopup: a.haspopup === void 0 ? d.haspopup : a.haspopup,
			expanded: a.expanded === void 0 ? d.expanded : a.expanded,
			controls: a.controls === void 0 ? d.controls : a.controls,
			description: a.description === void 0 ? d.description : a.description
		}, this.requestUpdate();
	}
	static styles = [
		m,
		p,
		u`
    :host { display: inline; white-space: nowrap; }
    a {${d(s)}
    }
    @media (hover: hover) {
      a:hover { ${d(o)} }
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
    a:focus-visible { ${d(e)} }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `
	];
	render() {
		let d = this.forwarded;
		return a`<a part="link" href=${f(this.links.href(this.href))} @click=${this.links.click} target=${f(this.target)}
      rel=${f(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${f(this.download)} aria-haspopup=${f(d.haspopup ?? void 0)}
      aria-expanded=${f(d.expanded === null ? void 0 : String(d.expanded))}
      .ariaControlsElements=${h(d.controls)} aria-description=${f(d.description ?? void 0)}><slot></slot>${this.target === "_blank" ? a`<span class="tail" part="new-tab" aria-hidden="true"><span class="at">&NoBreak;<bk-icon class="new-tab" name="external"></bk-icon></span></span><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : n}</a>`;
	}
};
r("bk-link", _);
export { _ as BkLink };
