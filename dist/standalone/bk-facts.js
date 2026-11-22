import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-facts.js
var a = class extends e {
	static properties = { min: { reflect: !0 } };
	constructor() {
		super(), this.attachInternals().role = "list";
	}
	static styles = [i, t`
    :host {
      display: grid; min-width: 0;
      gap: var(--bk-facts-gap-block, var(--bk-space-4)) var(--bk-facts-gap-inline, var(--bk-space-5));
      grid-template-columns: repeat(auto-fit, minmax(min(var(--bk-facts-min, 160px), 100%), 1fr));
    }
  `];
	updated() {
		this.min ? this.style.setProperty("--bk-facts-min", this.min) : this.style.removeProperty("--bk-facts-min");
	}
	render() {
		return n`<slot></slot>`;
	}
};
r("bk-facts", a);
export { a as BkFacts };
