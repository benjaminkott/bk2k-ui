import "./chunks/tokens-oFJsUuMP.js";
import { t as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/define-CbD8c8_C.js";
import { t as r } from "./chunks/styles-3vLLuSM_.js";
// dist/components/bk-nav-divider.js
var i = class extends e {
	static properties = { horizontal: { type: Boolean } };
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.role = "none", this.internals.ariaHidden = "true", this.horizontal = !1;
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.closest("bk-nav");
		this.horizontal = !!e?.horizontal;
	}
	willUpdate(e) {
		super.willUpdate(e), this.horizontal ? this.internals.states.add("horizontal") : this.internals.states.delete("horizontal");
	}
	static styles = [r, t`
    :host {
      display: block; flex: none; align-self: stretch; block-size: var(--bk-border-width);
      margin-block: calc(var(--bk-nav-divider-spacing, var(--bk-space-2)) - var(--bk-nav-gap, var(--bk-row-spacing)));
      margin-inline: var(--bk-nav-divider-inset, var(--bk-space-1));
      background: var(--bk-nav-divider-color, var(--bk-nav-group-guide, var(--bk-line)));
    }
    :host(:state(horizontal)) {
      inline-size: var(--bk-border-width); block-size: var(--bk-nav-divider-length, var(--bk-icon-md)); align-self: center;
      margin-block: 0;
      margin-inline: calc(var(--bk-nav-divider-spacing, var(--bk-space-2)) - var(--bk-nav-horizontal-gap, var(--bk-space-1)));
    }
    @media (forced-colors: active) { :host { background: CanvasText; } }
  `];
};
n("bk-nav-divider", i);
export { i as BkNavDivider };
