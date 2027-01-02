import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { B as e, X as i, _, at as r, c, lt as a, nt as o, q as p, t, tt as l, ut as u } from "./chunks/base-BHYrK8c5.js";
import { U as d, st as f } from "./chunks/common-DByvcmBg.js";
import { s } from "./chunks/state-C5jUTwtS.js";
import { M as m, N as h, P as g } from "./chunks/look-DOEVNJBy.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-link.js
c("en", "components/bk-link", { opensInNewTab: "(opens in a new tab)" });
// dist/components/bk-link.js
var n = class extends i {
	static shadowRootOptions = {
		...l.shadowRootOptions,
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
	links = new s(this);
	i18n = new t(this);
	constructor() {
		super(), this.variant = "standalone";
	}
	forwardAria(e) {
		let i = this.forwarded;
		this.forwarded = {
			haspopup: e.haspopup === void 0 ? i.haspopup : e.haspopup,
			expanded: e.expanded === void 0 ? i.expanded : e.expanded,
			controls: e.controls === void 0 ? i.controls : e.controls,
			description: e.description === void 0 ? i.description : e.description
		}, this.requestUpdate();
	}
	static styles = [
		_,
		e,
		a`
    :host { display: inline; white-space: nowrap; }
    a {${u(g)}
    }
    @media (hover: hover) {
      a:hover { ${u(h)} }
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
    a:focus-visible { ${u(m)} }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `
	];
	render() {
		let e = this.forwarded;
		return r`<a part="link" href=${f(this.links.href(this.href))} @click=${this.links.click} target=${f(this.target)}
      rel=${f(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${f(this.download)} aria-haspopup=${f(e.haspopup ?? void 0)}
      aria-expanded=${f(e.expanded === null ? void 0 : String(e.expanded))}
      .ariaControlsElements=${d(e.controls)} aria-description=${f(e.description ?? void 0)}><slot></slot>${this.target === "_blank" ? r`<span class="tail" part="new-tab" aria-hidden="true"><span class="at">&NoBreak;<bk-icon class="new-tab" name="external"></bk-icon></span></span><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : o}</a>`;
	}
};
p("bk-link", n);
export { n as BkLink };
