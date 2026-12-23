import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, d as t, n, t as r, u as i } from "./chunks/lit-DhzMfPbw.js";
import { t as a } from "./chunks/if-defined-Cl56BkEC.js";
import { r as o } from "./chunks/anchor-CTm-xIGo.js";
import { t as s } from "./chunks/define-C0eNrWwq.js";
import { t as c } from "./chunks/link--LWXu_Hm.js";
import { a as l, o as u, s as d } from "./chunks/tokens-CMJc0nX-.js";
import { C as f, t as p } from "./chunks/styles-QZza-cKi.js";
import { c as m, l as h, t as g } from "./chunks/i18n-Bmm0-lrE.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/external-C2e7NaNp.js";
// dist/i18n/parts/load/components/bk-link.js
h("en", "components/bk-link", { opensInNewTab: "(opens in a new tab)" }), m("components/bk-link", { de: () => import("./chunks/bk-link-BZmd1xjU.js") });
// dist/components/bk-link.js
var _ = class extends r {
	static shadowRootOptions = {
		...r.shadowRootOptions,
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
	links = new c(this);
	i18n = new g(this);
	constructor() {
		super(), this.variant = "standalone";
	}
	forwardAria(e) {
		let t = this.forwarded;
		this.forwarded = {
			haspopup: e.haspopup === void 0 ? t.haspopup : e.haspopup,
			expanded: e.expanded === void 0 ? t.expanded : e.expanded,
			controls: e.controls === void 0 ? t.controls : e.controls,
			description: e.description === void 0 ? t.description : e.description
		}, this.requestUpdate();
	}
	static styles = [
		p,
		f,
		i`
    :host { display: inline; white-space: nowrap; }
    a {${t(d)}
    }
    @media (hover: hover) {
      a:hover { ${t(u)} }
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
    a:focus-visible { ${t(l)} }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `
	];
	render() {
		let t = this.forwarded;
		return e`<a part="link" href=${a(this.links.href(this.href))} @click=${this.links.click} target=${a(this.target)}
      rel=${a(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${a(this.download)} aria-haspopup=${a(t.haspopup ?? void 0)}
      aria-expanded=${a(t.expanded === null ? void 0 : String(t.expanded))}
      .ariaControlsElements=${o(t.controls)} aria-description=${a(t.description ?? void 0)}><slot></slot>${this.target === "_blank" ? e`<bk-icon class="new-tab" part="new-tab" name="external"></bk-icon><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : n}</a>`;
	}
};
s("bk-link", _);
export { _ as BkLink };
