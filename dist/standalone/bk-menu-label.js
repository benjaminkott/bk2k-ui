import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-DByvcmBg.js";
import { X as e, _ as t, at as n, j as r, lt as i, q as a } from "./chunks/base-BHYrK8c5.js";
import { w as o } from "./chunks/parts-wdcVs4U-.js";
// dist/components/bk-menu-label.js
var s = class extends e {
	constructor() {
		super();
		let e = this.attachInternals();
		e.role = "presentation";
	}
	get text() {
		return o(this).replace(/\s+/g, " ").trim();
	}
	static styles = [
		t,
		r,
		i`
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
		return n`<div class="group-label"><slot name="start"></slot><span class="name"><slot></slot></span><slot name="end"></slot></div>`;
	}
};
a("bk-menu-label", s);
export { s as BkMenuLabel };
