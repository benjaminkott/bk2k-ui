import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/chart-tokens-Ddj4-nHh.js";
import "./chunks/oklch-D4zTr4xu.js";
import { a, t, u as i } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-bCbYtSG7.js";
import { n } from "./chunks/scope-fis4cw54.js";
import { t as e } from "./chunks/styles-X0gPQvC3.js";
import { t as o } from "./chunks/host-vars-DdccxEVF.js";
import { l, u as c } from "./chunks/palettes-Dop4YZbP.js";
// dist/components/bk-swatch-palette.js
var s = class extends t {
	static properties = {
		palette: { reflect: !0 },
		colors: { attribute: !1 }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.internals.ariaHidden = "true";
	}
	static styles = [
		n,
		e,
		i`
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
	willUpdate(a) {
		(a.has("palette") || a.has("colors")) && o(this, l(this.colors ?? (this.palette && c[this.palette] ? c[this.palette].colors : {}), !0));
	}
	render() {
		return a`<div class="page"><div class="side"><i></i><i></i><i></i></div>
      <div class="card"><i></i><i class="short"></i><div class="row"><span class="dot"></span><span class="btn"></span></div></div></div>`;
	}
};
r("bk-swatch-palette", s);
export { s as BkSwatchPalette };
