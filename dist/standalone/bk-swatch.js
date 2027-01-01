import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { K as e, Y as a, _ as n, ct as r, it as i } from "./chunks/base-s3v2ML2a.js";
import { t } from "./chunks/common-_JV9Pund.js";
// dist/components/bk-swatch.js
var o = class extends a {
	static properties = {
		color: {},
		color2: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		shape: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals;
	constructor() {
		super(), this.color = "", this.color2 = "", this.size = "md", this.shape = "square", this.label = "", this.variant = "solid", this.internals = this.attachInternals();
	}
	static styles = [n, r`
    :host {
      --_bk-swatch-s: var(--bk-swatch-size-md, var(--bk-avatar-size-sm));
      display: inline-block; flex: none; vertical-align: middle; inline-size: var(--_bk-swatch-s); block-size: var(--_bk-swatch-s);
    }
    :host([size="xs"]) { --_bk-swatch-s: var(--bk-swatch-size-xs, var(--bk-space-2-5)); }
    :host([size="sm"]) { --_bk-swatch-s: var(--bk-swatch-size-sm, var(--bk-icon-md)); }
    :host([size="lg"]) { --_bk-swatch-s: var(--bk-swatch-size-lg, var(--bk-avatar-size-md)); }
    .swatch {
      display: block; inline-size: 100%; block-size: 100%;
      border-radius: var(--bk-swatch-radius, var(--bk-radius-xs));
      background: linear-gradient(135deg, var(--_bk-swatch-c1, transparent) 50%, var(--_bk-swatch-c2, var(--_bk-swatch-c1, transparent)) 50%);
      box-shadow: inset 0 0 0 var(--bk-swatch-ring-width, var(--bk-border-width)) var(--bk-swatch-ring, var(--bk-line-strong));
    }
    :host([shape="circle"]) .swatch { border-radius: var(--bk-radius-full); }
    :host([variant="hatched"]) .swatch {
      --_bk-swatch-w: var(--bk-swatch-stripe, 2px);
      background: repeating-linear-gradient(135deg, var(--_bk-swatch-c1, var(--bk-line-hover)) 0 var(--_bk-swatch-w), transparent var(--_bk-swatch-w) calc(2 * var(--_bk-swatch-w)));
    }
    :host([variant="outline"]) .swatch, :host([variant="dashed"]) .swatch { background: none; }
    :host([variant="dashed"]) .swatch {
      box-shadow: none; box-sizing: border-box;
      border: var(--bk-swatch-ring-width, var(--bk-border-width)) dashed var(--bk-swatch-ring, var(--bk-line-strong));
    }
    /* The colour is the content: keep it in forced colours, with a system-colour frame. */
    @media (forced-colors: active) { .swatch { forced-color-adjust: none; outline: var(--bk-border-width) solid CanvasText; } }
  `];
	willUpdate(e) {
		e.has("label") && (this.internals.role = this.label ? "img" : null, this.internals.ariaLabel = this.label || null, this.internals.ariaHidden = this.label ? null : "true");
	}
	render() {
		let e = {};
		return this.color && (e["--_bk-swatch-c1"] = this.color), this.color2 && (e["--_bk-swatch-c2"] = this.color2), i`<span class="swatch" part="swatch" style=${t(e)}></span>`;
	}
};
e("bk-swatch", o);
export { o as BkSwatch };
