import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/if-defined-V0NKH5eD.js";
import { t as o } from "./chunks/slots-CS9tU4ID.js";
import { t as s } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
// dist/components/bk-item.js
var c = class extends e {
	static properties = {
		icon: {},
		description: {},
		href: {},
		truncate: {
			type: Boolean,
			reflect: !0
		},
		align: { reflect: !0 },
		target: {},
		rel: {},
		download: {}
	};
	slots = new o(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.truncate = !1, this.description = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.internals.role = this.parentElement?.localName === "bk-item-group" ? "listitem" : null;
	}
	static styles = [s, t`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
    :host { display: block; text-align: inherit !important; }
    .row {
      /* Set here, not inherited: a private padding of a container around the item must not reach it. */
      --_item-pad-inline: 0px;
      position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-item-gap, var(--bk-space-3));
      padding: var(--bk-item-pad-block, var(--_bk-item-pad, var(--bk-row-pad-default))) var(--bk-item-pad-inline, var(--_item-pad-inline));
      border-radius: var(--bk-item-radius, var(--bk-radius-md));
      transition: background-color var(--bk-duration-fast);
    }
    .start { flex: none; display: inline-flex; color: var(--bk-item-icon-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-md); }
    /* Start and text stay on one line. With too little room, only the end moves to a line of its own. */
    .lead {
      flex: 1 1 var(--bk-item-text-min, var(--bk-measure-min)); min-inline-size: 0;
      display: flex; align-items: center; gap: var(--bk-item-gap, var(--bk-space-3));
    }
    /* One column that never grows past the row: a description with a truncated text in it (a long prompt) cuts the text
       instead of running under the end. */
    .text { flex: 1; min-inline-size: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-item-text-gap, var(--bk-space-0)); }
    .title {
      color: var(--bk-item-fg, var(--bk-text)); font-size: var(--bk-item-font-size, var(--bk-type-body));
      font-weight: var(--bk-item-font-weight, var(--bk-weight-medium)); line-height: var(--bk-leading-heading);
      text-decoration: none; overflow-wrap: anywhere;
    }
    .desc {
      color: var(--bk-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-item-description-font-size, var(--bk-type-small));
      line-height: var(--bk-leading-body);
    }
    /* align="start": the visual and the end line up with the title, not with the middle of a long text. */
    :host([align="start"]) .row, :host([align="start"]) .lead { align-items: flex-start; }
    :host([align="start"]) .start, :host([align="start"]) .end {
      margin-block-start: max(0px, calc((1em * var(--bk-leading-heading) - var(--bk-icon-md)) / 2));
    }
    /* truncate: one line each. The row does not wrap: the text gives way with an ellipsis. */
    :host([truncate]) .row { flex-wrap: nowrap; }
    :host([truncate]) .lead { flex-basis: 0; }
    :host([truncate]) .title, :host([truncate]) .desc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; overflow-wrap: normal; }
    .end { flex: none; margin-inline-start: auto; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); color: var(--bk-text-muted); font-size: var(--bk-type-small); }

    /* href: the title link covers the row; end controls sit above it */
    .link { outline: none; }
    .link::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .end { position: relative; z-index: 1; }
    :host([href]) .row { --_item-pad-inline: var(--bk-space-3); }
    @media (hover: hover) { :host([href]) .row:hover { background: var(--bk-item-hover-bg, var(--bk-hover)); } }
    :host([href]) .row:active { background: var(--bk-item-pressed-bg, var(--bk-pressed)); }
    .row:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    @media (forced-colors: active) { .row:has(.link:focus-visible) { outline-color: Highlight; } }
  `];
	render() {
		let e = !!this.icon || this.slots.has("start"), t = !!this.description || this.slots.has("description"), i = this.href ? n`<a class="title link" part="title" href=${this.href} target=${a(this.target)}
          rel=${a(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
          download=${a(this.download)}><slot></slot></a>` : n`<span class="title" part="title"><slot></slot></span>`;
		return n`<div class="row" part="base">
      <span class="lead"><span class="start" part="start" ?hidden=${!e}><slot name="start">${this.icon ? n`<bk-icon name=${this.icon}></bk-icon>` : r}</slot></span>
      <span class="text">
        ${i}
        <span class="desc" part="description" ?hidden=${!t}><slot name="description">${this.description}</slot></span>
      </span></span>
      <span class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
    </div>`;
	}
};
i("bk-item", c);
export { c as BkItem };
