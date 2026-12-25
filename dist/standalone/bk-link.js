import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, d, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as e } from "./chunks/if-defined-Jy3ojgpy.js";
import { r } from "./chunks/anchor-C2IuVVOp.js";
import { t as i } from "./chunks/define-WfZfIn-y.js";
import { t as m } from "./chunks/link--LWXu_Hm.js";
import { a as h, o, s } from "./chunks/tokens-ddP0ebZQ.js";
import { C as f, t as p } from "./chunks/styles-BFPFCrrC.js";
import { c, l, t as g } from "./chunks/i18n-PfFKELlG.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./chunks/external-Cdc4yXet.js";
// dist/i18n/parts/load/components/bk-link.js
l("en", "components/bk-link", { opensInNewTab: "(opens in a new tab)" }), c("components/bk-link", { de: () => import("./chunks/bk-link-C3PtOqQT.js") });
// dist/components/bk-link.js
var _ = class extends t {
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
	links = new m(this);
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
		p,
		f,
		u`
    :host { display: inline; white-space: nowrap; }
    a {${d(s)}
    }
    @media (hover: hover) {
      a:hover { ${d(o)} }
    }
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
    /* A link that opens a new tab: the icon after the text, on the baseline side of the line, without an underline. */
    .new-tab {
      display: inline-block; vertical-align: baseline; margin-inline-start: var(--bk-link-new-tab-gap, var(--bk-space-1));
      --bk-icon-size: var(--bk-link-new-tab-size, var(--bk-icon-xs)); color: inherit;
    }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    a:focus-visible { ${d(h)} }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `
	];
	render() {
		let d = this.forwarded;
		return a`<a part="link" href=${e(this.links.href(this.href))} @click=${this.links.click} target=${e(this.target)}
      rel=${e(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${e(this.download)} aria-haspopup=${e(d.haspopup ?? void 0)}
      aria-expanded=${e(d.expanded === null ? void 0 : String(d.expanded))}
      .ariaControlsElements=${r(d.controls)} aria-description=${e(d.description ?? void 0)}><slot></slot>${this.target === "_blank" ? a`<bk-icon class="new-tab" part="new-tab" name="external"></bk-icon><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : n}</a>`;
	}
};
i("bk-link", _);
export { _ as BkLink };
