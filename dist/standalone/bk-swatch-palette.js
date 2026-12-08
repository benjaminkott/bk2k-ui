import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/chart-tokens-CZqtr7kC.js";
import "./chunks/oklch-BR-mTnMz.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-CbD8c8_C.js";
import { n as i } from "./chunks/scope-Bdhq68Hr.js";
import { t as a } from "./chunks/styles-R5Ao6OjN.js";
import { t as o } from "./chunks/host-vars-DTKbhBPu.js";
import { l as s, u as c } from "./chunks/palettes-BT2n0Wlm.js";
// dist/components/bk-swatch-palette.js
var l = class extends t {
	static properties = {
		palette: { reflect: !0 },
		colors: { attribute: !1 }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.ariaHidden = "true";
	}
	static styles = [
		i,
		a,
		n`
    :host { display: inline-block; inline-size: var(--bk-swatch-palette-width, var(--bk-space-16)); flex: none; }
    .page {
      display: grid; grid-template-columns: 1fr 2.5fr; gap: var(--bk-space-1); aspect-ratio: 4 / 3; padding: var(--bk-space-1);
      background: var(--bk-bg); border: var(--bk-border-width) solid var(--bk-line); border-radius: var(--bk-swatch-palette-radius, var(--bk-radius-sm));
    }
    .side { display: grid; align-content: start; gap: var(--bk-space-1); padding-block-start: var(--bk-space-1); }
    .side i { display: block; block-size: var(--bk-space-1); border-radius: var(--bk-radius-full); background: var(--bk-text-faint); }
    .side i:first-child { background: var(--bk-accent-solid); }
    .card {
      display: grid; align-content: start; gap: var(--bk-space-1); padding: var(--bk-space-1);
      background: var(--bk-surface); border: var(--bk-border-width) solid var(--bk-line); border-radius: var(--bk-radius-xs);
    }
    .card i { display: block; block-size: var(--bk-space-1); border-radius: var(--bk-radius-full); background: var(--bk-text-faint); }
    .card i.short { inline-size: 60%; }
    .row { display: flex; align-items: center; justify-content: space-between; margin-block-start: var(--bk-space-1); }
    .dot { inline-size: var(--bk-space-1-5); block-size: var(--bk-space-1-5); border-radius: var(--bk-radius-full); background: var(--bk-success-solid); }
    .btn { inline-size: 45%; block-size: var(--bk-space-2-5); border-radius: var(--bk-radius-xs); background: var(--bk-accent-fill); }
    @media (forced-colors: active) { .page, .card { border-color: CanvasText; } }
  `
	];
	willUpdate(e) {
		(e.has("palette") || e.has("colors")) && o(this, s(this.colors ?? (this.palette && c[this.palette] ? c[this.palette].colors : {}), !0));
	}
	render() {
		return e`<div class="page"><div class="side"><i></i><i></i><i></i></div>
      <div class="card"><i></i><i class="short"></i><div class="row"><span class="dot"></span><span class="btn"></span></div></div></div>`;
	}
};
r("bk-swatch-palette", l);
export { l as BkSwatchPalette };
