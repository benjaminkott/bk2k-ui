import "./chunks/tokens-CMJc0nX-.js";
import { t as e, u as t } from "./chunks/lit-DhzMfPbw.js";
import { t as n } from "./chunks/define-C0eNrWwq.js";
import { t as r } from "./chunks/styles-QZza-cKi.js";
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
