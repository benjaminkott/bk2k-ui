import { o as e, p as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/styles-BOJehZUz.js";
import "./bk-steps-item.js";
// dist/components/bk-steps.js
var a = class extends e {
	static properties = {
		orientation: { reflect: !0 },
		label: {},
		density: { reflect: !0 }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.orientation = "vertical", this.label = "", this.density = "default", this.internals.role = "list";
	}
	static styles = [i, t`
    /* Density reaches the steps through private variables: their own tokens still win. Every list sets all of them,
       so a list inside a step does not take the density of the outer one. */
    :host {
      display: block;
      --_bk-steps-m: var(--bk-icon-lg); --_bk-steps-icon: var(--bk-icon-sm); --_bk-steps-sp: var(--bk-space-flow);
      --_bk-steps-title: var(--bk-type-body); --_bk-steps-line-min: var(--bk-space-2);
    }
    :host([density="compact"]) {
      --_bk-steps-m: var(--bk-icon-md); --_bk-steps-icon: var(--bk-icon-xs); --_bk-steps-sp: var(--bk-row-pad-compact);
      --_bk-steps-title: var(--bk-type-small); --_bk-steps-line-min: 0px;
    }
    :host([density="comfortable"]) { --_bk-steps-sp: var(--bk-space-components); }
    .list { display: flex; flex-direction: column; }
    :host([orientation="horizontal"]) .list { flex-direction: row; align-items: flex-start; }
  `];
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.label || null;
	}
	updated(e) {
		super.updated(e), e.has("orientation") && this.refreshSteps();
	}
	refreshSteps() {
		let e = 0;
		for (let t of this.children) t.localName === "bk-steps-item" && (e++, t.requestUpdate());
		this.style.setProperty("--_bk-steps-count", String(Math.max(e, 1)));
	}
	render() {
		return r`<div class="list" part="base"><slot @slotchange=${this.refreshSteps}></slot></div>`;
	}
};
n("bk-steps", a);
export { a as BkSteps };
