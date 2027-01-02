import "./chunks/look-DOEVNJBy.js";
import { X as e, _ as t, lt as n, q as r } from "./chunks/base-BHYrK8c5.js";
// dist/components/bk-menu-divider.js
var i = class extends e {
	constructor() {
		super();
		let e = this.attachInternals();
		e.role = "separator";
	}
	static styles = [t, n`
    :host {
      display: block; grid-column: 1 / -1; /* spans a grid of tiles */
      height: var(--bk-border-width); margin-block: var(--bk-menu-divider-margin, var(--bk-space-1));
      margin-inline: calc(-1 * var(--_bk-menu-bleed, 0px));
      background: var(--bk-menu-divider-color, var(--bk-line));
    }
    @media (forced-colors: active) { :host { background: CanvasText; } }
  `];
};
r("bk-menu-divider", i);
export { i as BkMenuDivider };
