import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-BKeOW2yd.js";
import { p as i, t as a } from "./chunks/styles-ye34Pk20.js";
// dist/components/bk-menu-label.js
var o = class extends t {
	constructor() {
		super();
		let e = this.attachInternals();
		e.role = "presentation";
	}
	get text() {
		return [...this.childNodes].filter((e) => !(e instanceof Element && e.slot)).map((e) => e.textContent ?? "").join("").replace(/\s+/g, " ").trim();
	}
	static styles = [
		a,
		i,
		n`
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
		return e`<div class="group-label"><slot name="start"></slot><span class="name"><slot></slot></span><slot name="end"></slot></div>`;
	}
};
r("bk-menu-label", o);
export { o as BkMenuLabel };
