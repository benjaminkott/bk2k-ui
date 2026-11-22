import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-tab-panel.js
var a = class extends e {
	static properties = { value: { reflect: !0 } };
	constructor() {
		super(), this.value = "";
	}
	static styles = [i, t`
    :host {
      display: block; min-width: 0;
      padding: var(--bk-tabs-panel-padding, var(--_panel-padding, var(--bk-space-4) 0 0));
      border-radius: var(--bk-radius-xs);
    }
    :host(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];
	render() {
		return n`<slot></slot>`;
	}
};
r("bk-tab-panel", a);
export { a as BkTabPanel };
