import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { F as e, K as l, W as n, Y as r, _ as i, c, ct as o, et as m, it as a, t, tt as u, z as d } from "./chunks/base-DaKMC_vQ.js";
import { st as f } from "./chunks/common-YuB8hGS8.js";
import { h, s } from "./chunks/state-C5jUTwtS.js";
// dist/i18n/parts/en/components/bk-message-source.js
c("en", "components/bk-message-source", { sourceN: "Source {index}: {name}" });
// dist/components/bk-message-source.js
var p = class extends r {
	static shadowRootOptions = {
		...m.shadowRootOptions,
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
	i18n = new t(this);
	slots = new n(this);
	internals = this.attachInternals();
	links = new s(this);
	constructor() {
		super(), this.href = "", this.heading = "", this.variant = "chip";
	}
	connectedCallback() {
		super.connectedCallback(), this.internals.role = this.parentElement?.getAttribute("role") === "list" ? "listitem" : null;
	}
	static styles = [
		i,
		e,
		d,
		o`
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
		let e = this.host ?? h(this.href), l = this.heading || e || this.href, n = this.index ? this.i18n.t("sourceN", {
			index: this.index,
			name: l
		}) : l, r = this.variant === "row", i = this.index ? a`<span class="index" part="index" aria-hidden="true">${this.index}</span>` : u, c = a`<span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>`;
		return a`<a class="interactive" part="link" href=${f(this.links.href(this.href || void 0))} @click=${this.links.click} target=${f(this.target)} rel=${f(this.rel)}
      download=${f(this.download)} title=${r ? u : l}>
      ${r ? a`${i}<span class="main"><span class="title">${c}<span class="heading" part="heading"><span class="sr-only">${n}</span><span aria-hidden="true">${l}</span></span></span>
            <span class="host" part="host">${e}</span>
            <span class="excerpt" part="excerpt" ?hidden=${!this.slots.has("")}><slot></slot></span></span>` : a`${i}${c}<span class="host" part="host" aria-hidden="true">${e || l}</span><span class="sr-only">${n}</span>`}
    </a>`;
	}
};
l("bk-message-source", p);
export { p as BkMessageSource, h as sourceHost };
