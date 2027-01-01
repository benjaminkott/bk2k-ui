import "./chunks/look-DOEVNJBy.js";
import { K as e, Y as t, _ as n, ct as r, it as i } from "./chunks/base-s3v2ML2a.js";
// dist/components/bk-tabs-panel.js
var a = class extends t {
	static properties = { value: {
		reflect: !0,
		useDefault: !0
	} };
	internals = this.attachInternals();
	constructor() {
		super(), this.value = "", this.internals.role = "tabpanel";
	}
	setTab(e) {
		this.internals.ariaLabelledByElements = e ? [e] : null;
	}
	static styles = [n, r`
    :host {
      display: block; min-width: 0;
      padding: var(--bk-tabs-panel-padding, var(--_bk-tabs-panel-padding, var(--bk-space-4) 0 0));
      border-radius: var(--bk-radius-xs);
    }
    /* Closed: hidden="until-found" skips the content but find-in-page and #fragment links reach it (bk-tabs selects the tab). */
    :host([hidden="until-found"]) { display: block !important; padding: 0; margin: 0; border: 0; }
    :host(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];
	render() {
		return i`<slot></slot>`;
	}
};
e("bk-tabs-panel", a);
export { a as BkTabsPanel };
