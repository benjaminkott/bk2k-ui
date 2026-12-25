import "./chunks/tokens-ddP0ebZQ.js";
import { t, u as e } from "./chunks/lit-CE6ENMV5.js";
import { t as n } from "./chunks/define-WfZfIn-y.js";
import { t as r } from "./chunks/styles-BFPFCrrC.js";
// dist/components/bk-menu-divider.js
var i = class extends t {
	constructor() {
		super();
		let t = this.attachInternals();
		t.role = "separator";
	}
	static styles = [r, e`
    :host {
      display: block; grid-column: 1 / -1; /* spans a grid of tiles */
      height: var(--bk-border-width); margin-block: var(--bk-menu-divider-margin, var(--bk-space-1));
      margin-inline: calc(-1 * var(--_bk-menu-bleed, 0px));
      background: var(--bk-menu-divider-color, var(--bk-line));
    }
    @media (forced-colors: active) { :host { background: CanvasText; } }
  `];
};
n("bk-menu-divider", i);
export { i as BkMenuDivider };
