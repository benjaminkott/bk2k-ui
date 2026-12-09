import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-DG-CTQUZ.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/style-map-BMvn17E7.js";
import { t as i } from "./chunks/define-CWjK4kmD.js";
import { t as a } from "./chunks/styles-R5Ao6OjN.js";
// dist/components/bk-swatch.js
var o = class extends t {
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
	static styles = [a, n`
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
		let t = {};
		return this.color && (t["--_bk-swatch-c1"] = this.color), this.color2 && (t["--_bk-swatch-c2"] = this.color2), e`<span class="swatch" part="swatch" style=${r(t)}></span>`;
	}
};
i("bk-swatch", o);
export { o as BkSwatch };
