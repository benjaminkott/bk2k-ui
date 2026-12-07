import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/events-CslF_ewR.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { c as a, l as o, t as s } from "./chunks/i18n-D71puL-b.js";
import { t as c } from "./chunks/define-BvAAyfAu.js";
import { l, t as u } from "./chunks/link-B4wBIz9J.js";
import { t as d } from "./chunks/slots-KrBbC9yh.js";
import { t as f, v as p, x as m } from "./chunks/styles-DasXxGNe.js";
// dist/i18n/parts/load/components/bk-message-source.js
o("en", "components/bk-message-source", { sourceN: "Source {index}: {name}" }), a("components/bk-message-source", { de: () => import("./chunks/bk-message-source-D4F3qq_5.js") });
// dist/components/bk-message-source.js
var h = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		href: {},
		heading: {},
		host: {},
		index: { type: Number },
		variant: {
			reflect: !0,
			useDefault: !0
		},
		target: {},
		rel: {},
		download: {}
	};
	i18n = new s(this);
	slots = new d(this);
	internals = this.attachInternals();
	links = new u(this);
	constructor() {
		super(), this.href = "", this.heading = "", this.variant = "chip";
	}
	connectedCallback() {
		super.connectedCallback(), this.internals.role = this.parentElement?.getAttribute("role") === "list" ? "listitem" : null;
	}
	static styles = [
		f,
		p,
		m,
		r`
    :host {
      display: inline-flex; min-width: 0; max-inline-size: 100%; vertical-align: middle;
      --_bk-source-gap: var(--bk-message-source-gap, var(--bk-space-1-5));
      --_bk-interactive-hover: var(--bk-message-source-hover-bg, var(--bk-hover));
    }
    :host([variant="row"]) { display: block; }
    a {
      display: inline-flex; align-items: center; gap: var(--_bk-source-gap); min-width: 0; max-inline-size: 100%;
      block-size: var(--bk-message-source-height, var(--bk-target-min));
      padding-inline: var(--bk-message-source-padding-inline, var(--bk-space-2));
      border-radius: var(--bk-message-source-radius, var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))));
      background: var(--bk-message-source-bg, var(--bk-chip-neutral-bg, var(--bk-surface-3)));
      color: var(--bk-message-source-fg, var(--bk-text-muted));
      font-size: var(--bk-message-source-font-size, var(--bk-text-xs)); font-weight: var(--bk-weight-medium); line-height: var(--bk-line-height-tight);
      text-decoration: none;
    }
    @media (hover: hover) { :host(:not([variant="row"])) a:hover { background: color-mix(in oklch, var(--_bk-interactive-hover), var(--bk-message-source-bg, var(--bk-chip-neutral-bg, var(--bk-surface-3)))); color: var(--bk-text); } }
    .index { flex: none; font-variant-numeric: tabular-nums; color: var(--bk-text); }
    .index::after { content: "·" / ""; margin-inline-start: var(--_bk-source-gap); color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    .host, .heading { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ::slotted([slot="start"]) { flex: none; --bk-icon-size: var(--bk-icon-sm); }
    .start[hidden] { display: none; }
    .start { display: inline-flex; }

    :host([variant="row"]) a {
      display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; column-gap: var(--_bk-source-gap); row-gap: var(--bk-space-0);
      block-size: auto; padding: var(--bk-message-source-padding-block, var(--bk-space-1-5)) var(--bk-message-source-padding-inline, var(--bk-space-2));
      border-radius: var(--bk-message-source-radius, var(--bk-radius-row, var(--bk-radius-sm)));
      background: none; color: var(--bk-text); font-size: var(--bk-type-small); font-weight: inherit; line-height: var(--bk-line-height-body);
    }
    :host([variant="row"]) .index { grid-row: 1; color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    :host([variant="row"]) .index::after { content: none; }
    :host([variant="row"]) .main { display: grid; min-width: 0; gap: var(--bk-space-0); }
    :host([variant="row"]) .title { display: flex; align-items: center; gap: var(--_bk-source-gap); min-width: 0; }
    :host([variant="row"]) .heading { color: var(--bk-message-source-heading-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-medium); }
    @media (hover: hover) { :host([variant="row"]) a:hover .heading { text-decoration: underline; } }
    :host([variant="row"]) .host { font-size: var(--bk-text-xs); color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    .excerpt { color: var(--bk-message-source-excerpt-fg, var(--bk-text-muted)); overflow-wrap: anywhere; }
    .excerpt[hidden] { display: none; }
    @media (forced-colors: active) { a { border: var(--bk-border-width) solid LinkText; color: LinkText; } :host([variant="row"]) a { border-color: transparent; } }
  `
	];
	render() {
		let n = this.host ?? l(this.href), r = this.heading || n || this.href, a = this.index ? this.i18n.t("sourceN", {
			index: this.index,
			name: r
		}) : r, o = this.variant === "row", s = this.index ? e`<span class="index" part="index" aria-hidden="true">${this.index}</span>` : t, c = e`<span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>`;
		return e`<a class="interactive" part="link" href=${i(this.links.href(this.href || void 0))} @click=${this.links.click} target=${i(this.target)} rel=${i(this.rel)}
      download=${i(this.download)} title=${o ? t : r}>
      ${o ? e`${s}<span class="main"><span class="title">${c}<span class="heading" part="heading"><span class="sr-only">${a}</span><span aria-hidden="true">${r}</span></span></span>
            <span class="host" part="host">${n}</span>
            <span class="excerpt" part="excerpt" ?hidden=${!this.slots.has("")}><slot></slot></span></span>` : e`${s}${c}<span class="host" part="host" aria-hidden="true">${n || r}</span><span class="sr-only">${a}</span>`}
    </a>`;
	}
};
c("bk-message-source", h);
export { h as BkMessageSource, l as sourceHost };
