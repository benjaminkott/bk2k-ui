import "./chart-tokens-DWrB_qhN.js";
import "./oklch-BR-mTnMz.js";
import { a as e, d as t, t as n, u as r } from "./lit-D8x-qXgH.js";
import { t as i } from "./define-BvAAyfAu.js";
import { i as a } from "./tokens-bv_cwaDR.js";
import { t as o } from "./styles-DasXxGNe.js";
import { t as s } from "./host-vars-DTKbhBPu.js";
import { l as c, u as l } from "./palettes-4tvXh8xV.js";
// dist/internal/scope.js
var u = ":root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {";
function d() {
	let e = a.indexOf(u);
	if (e < 0) return "";
	let t = 0;
	for (let n = e + 61 - 1; n < a.length; n++) if (a[n] === "{") t++;
	else if (a[n] === "}" && --t === 0) return a.slice(e, n + 1);
	return "";
}
var f = t(d().replace(u, ":host {")), p = class extends n {
	static properties = {
		palette: { reflect: !0 },
		colors: { attribute: !1 }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.ariaHidden = "true";
	}
	static styles = [
		f,
		o,
		r`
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
		(e.has("palette") || e.has("colors")) && s(this, c(this.colors ?? (this.palette && l[this.palette] ? l[this.palette].colors : {}), !0));
	}
	render() {
		return e`<div class="page"><div class="side"><i></i><i></i><i></i></div>
      <div class="card"><i></i><i class="short"></i><div class="row"><span class="dot"></span><span class="btn"></span></div></div></div>`;
	}
};
i("bk-swatch-palette", p);
export { p as t };
