import "./chunks/tokens-B-dk20vn.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { m as n, t as e } from "./chunks/styles-BzahBZEO.js";
import { t as o } from "./chunks/own-text-mpZVnMyX.js";
// dist/components/bk-menu-label.js
var s = class extends i {
	constructor() {
		super();
		let a = this.attachInternals();
		a.role = "presentation";
	}
	get text() {
		return o(this).replace(/\s+/g, " ").trim();
	}
	static styles = [
		e,
		n,
		r`
    /* In a grid of tiles a heading spans the whole row; in a list it is a row anyway. */
    :host { display: block; grid-column: 1 / -1; }
    .group-label {
      display: flex; align-items: center; gap: var(--bk-menu-label-gap, var(--bk-menu-item-gap, var(--bk-row-gap)));
      --_bk-group-label-padding: var(--bk-menu-label-padding);
      --_bk-group-label-size: var(--bk-menu-label-size);
      --_bk-group-label-weight: var(--bk-menu-label-weight);
      --_bk-group-label-color: var(--bk-menu-label-color);
    }
    .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ::slotted([slot="start"]) {
      flex: none; display: inline-flex; align-items: center; justify-content: center;
      inline-size: var(--bk-menu-label-start-size, var(--bk-icon-sm)); --bk-icon-size: var(--bk-icon-sm);
    }
    ::slotted([slot="end"]) {
      flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-1);
      color: var(--bk-menu-label-note-color, var(--bk-text-muted)); font-size: var(--bk-menu-label-note-size, var(--bk-text-xs));
      font-weight: var(--bk-weight-regular); text-transform: none; letter-spacing: normal; --bk-icon-size: var(--bk-icon-sm);
    }
  `
	];
	render() {
		return a`<div class="group-label"><slot name="start"></slot><span class="name"><slot></slot></span><slot name="end"></slot></div>`;
	}
};
t("bk-menu-label", s);
export { s as BkMenuLabel };
