import "./chunks/tokens-DG-CTQUZ.js";
import { t as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/define-DLf_4gxE.js";
import { t as r } from "./chunks/styles-R5Ao6OjN.js";
// dist/components/bk-menu-divider.js
var i = class extends e {
	constructor() {
		super();
		let e = this.attachInternals();
		e.role = "separator";
	}
	static styles = [r, t`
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
