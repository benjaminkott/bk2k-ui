import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/if-defined-C45FBiZz.js";
import { r as i } from "./chunks/anchor-Ds1-59El.js";
import { t as a } from "./chunks/define-CPJ_o_GO.js";
import { t as o } from "./chunks/link-BLPs7s4s.js";
import { t as s } from "./chunks/styles-Bz8F79EW.js";
// dist/components/bk-link.js
var c = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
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
	links = new o(this);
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
	static styles = [s, t`
    :host { display: inline; white-space: nowrap; }
    a {
      color: var(--bk-link-fg, var(--bk-accent-text));
      text-decoration: underline; text-decoration-color: var(--bk-link-underline, color-mix(in oklch, currentColor 35%, transparent));
      text-underline-offset: var(--bk-link-underline-offset, 0.15em);
      border-radius: var(--bk-link-radius, var(--bk-radius-sm)); outline: none;
    }
    @media (hover: hover) {
      a:hover { color: var(--bk-link-hover-fg, var(--bk-link-fg, var(--bk-accent-text))); text-decoration-color: currentColor; }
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
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `];
	render() {
		let t = this.forwarded;
		return e`<a part="link" href=${r(this.links.href(this.href))} @click=${this.links.click} target=${r(this.target)}
      rel=${r(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${r(this.download)} aria-haspopup=${r(t.haspopup ?? void 0)}
      aria-expanded=${r(t.expanded === null ? void 0 : String(t.expanded))}
      .ariaControlsElements=${i(t.controls)} aria-description=${r(t.description ?? void 0)}><slot></slot></a>`;
	}
};
a("bk-link", c);
export { c as BkLink };
