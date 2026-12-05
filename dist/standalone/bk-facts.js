import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-BKeOW2yd.js";
import { t as i } from "./chunks/styles-ye34Pk20.js";
// dist/components/bk-facts.js
var a = class extends t {
	static properties = {
		min: { reflect: !0 },
		layout: {
			reflect: !0,
			useDefault: !0
		}
	};
	constructor() {
		super(), this.layout = "columns", this.attachInternals().role = "list";
	}
	static styles = [i, n`
    :host {
      display: grid; min-width: 0;
      gap: var(--bk-facts-gap-block, var(--bk-space-4)) var(--bk-facts-gap-inline, var(--bk-space-5));
      grid-template-columns: repeat(auto-fit, minmax(min(var(--bk-facts-min, 160px), 100%), 1fr));
    }
    :host([layout="rows"]) { display: block; }
    /* Private variables inherit into the items; an item reads them to lay out its row. The value wraps below the label
       when the row is narrower than the label plus --bk-facts-rows-min. */
    :host([layout="rows"]) ::slotted(bk-facts-item) {
      --_bk-facts-display: flex;
      --_bk-facts-label-flex: 1 0 var(--bk-facts-label-width, 30%);
      --_bk-facts-value-flex: 1000 1 var(--bk-facts-rows-min, var(--bk-measure-min));
      --_bk-facts-pad: var(--bk-facts-row-gap, var(--bk-space-3));
      --_bk-facts-col-gap: var(--bk-facts-gap-inline, var(--bk-space-5));
    }
    :host([layout="rows"]) ::slotted(bk-facts-item:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-facts-row-divider, var(--bk-line)); }
  `];
	updated() {
		this.min ? this.style.setProperty("--bk-facts-min", this.min) : this.style.removeProperty("--bk-facts-min");
	}
	render() {
		return e`<slot></slot>`;
	}
};
r("bk-facts", a);
export { a as BkFacts };
