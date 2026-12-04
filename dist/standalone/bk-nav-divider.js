import { l as e, t } from "./chunks/lit-CWIsG8Ds.js";
import { t as n } from "./chunks/define-WVebaTDP.js";
import { t as r } from "./chunks/styles-QDmRJ8kG.js";
// dist/components/bk-nav-divider.js
var i = class extends t {
	static properties = { horizontal: {
		type: Boolean,
		reflect: !0
	} };
	constructor() {
		super(), this.horizontal = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("role", "none"), this.setAttribute("aria-hidden", "true");
		let e = this.closest("bk-nav");
		this.horizontal = !!e?.horizontal;
	}
	static styles = [r, e`
    :host {
      display: block; flex: none; align-self: stretch; block-size: var(--bk-border-width);
      margin-block: calc(var(--bk-nav-divider-spacing, var(--bk-space-2)) - var(--bk-nav-gap, var(--bk-row-spacing)));
      margin-inline: var(--bk-nav-divider-inset, var(--bk-space-1));
      background: var(--bk-nav-divider-color, var(--bk-nav-group-guide, var(--bk-line)));
    }
    :host([horizontal]) {
      inline-size: var(--bk-border-width); block-size: var(--bk-nav-divider-length, var(--bk-icon-md)); align-self: center;
      margin-block: 0;
      margin-inline: calc(var(--bk-nav-divider-spacing, var(--bk-space-2)) - var(--bk-nav-horizontal-gap, var(--bk-space-1)));
    }
    @media (forced-colors: active) { :host { background: CanvasText; } }
  `];
};
n("bk-nav-divider", i);
export { i as BkNavDivider };
