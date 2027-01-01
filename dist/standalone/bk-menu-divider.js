import "./chunks/look-DOEVNJBy.js";
import { K as e, Y as t, _ as n, ct as r } from "./chunks/base-BmP-RTiA.js";
// dist/components/bk-menu-divider.js
var i = class extends t {
	constructor() {
		super();
		let e = this.attachInternals();
		e.role = "separator";
	}
	static styles = [n, r`
    :host {
      display: block; grid-column: 1 / -1; /* spans a grid of tiles */
      height: var(--bk-border-width); margin-block: var(--bk-menu-divider-margin, var(--bk-space-1));
      margin-inline: calc(-1 * var(--_bk-menu-bleed, 0px));
      background: var(--bk-menu-divider-color, var(--bk-line));
    }
    @media (forced-colors: active) { :host { background: CanvasText; } }
  `];
};
e("bk-menu-divider", i);
export { i as BkMenuDivider };
