import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { r as a } from "./chunks/anchor-CNX3nt2F.js";
import { t as o } from "./chunks/define-DLf_4gxE.js";
import { t as s } from "./chunks/link-B4wBIz9J.js";
import { C as c, t as l } from "./chunks/styles-R5Ao6OjN.js";
import { c as u, l as d, t as f } from "./chunks/i18n-C25ICsGB.js";
import "./chunks/bk-icon-CQXAArPQ.js";
import "./chunks/external-AspOV3Hn.js";
// dist/i18n/parts/load/components/bk-link.js
d("en", "components/bk-link", { opensInNewTab: "(opens in a new tab)" }), u("components/bk-link", { de: () => import("./chunks/bk-link-BAjVm5De.js") });
// dist/components/bk-link.js
var p = class extends n {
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
	links = new s(this);
	i18n = new f(this);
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
		l,
		c,
		r`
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
    /* A link that opens a new tab: the icon after the text, on the baseline side of the line, without an underline. */
    .new-tab {
      display: inline-block; vertical-align: baseline; margin-inline-start: var(--bk-link-new-tab-gap, var(--bk-space-1));
      --bk-icon-size: var(--bk-link-new-tab-size, var(--bk-icon-xs)); color: inherit;
    }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { a { color: LinkText; } a:focus-visible { outline-color: Highlight; } }
  `
	];
	render() {
		let n = this.forwarded;
		return e`<a part="link" href=${i(this.links.href(this.href))} @click=${this.links.click} target=${i(this.target)}
      rel=${i(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
      download=${i(this.download)} aria-haspopup=${i(n.haspopup ?? void 0)}
      aria-expanded=${i(n.expanded === null ? void 0 : String(n.expanded))}
      .ariaControlsElements=${a(n.controls)} aria-description=${i(n.description ?? void 0)}><slot></slot>${this.target === "_blank" ? e`<bk-icon class="new-tab" part="new-tab" name="external"></bk-icon><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : t}</a>`;
	}
};
o("bk-link", p);
export { p as BkLink };
