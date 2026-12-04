import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-CPJ_o_GO.js";
import { t as i } from "./chunks/styles-Bz8F79EW.js";
// dist/components/bk-tabs-panel.js
var a = class extends n {
	static properties = { value: {
		reflect: !0,
		useDefault: !0
	} };
	constructor() {
		super(), this.value = "";
	}
	static styles = [i, t`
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
		return e`<slot></slot>`;
	}
};
r("bk-tabs-panel", a);
export { a as BkTabsPanel };
