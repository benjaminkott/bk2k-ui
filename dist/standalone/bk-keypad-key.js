import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/define-C0eNrWwq.js";
import { _ as a, t as o, v as s } from "./chunks/styles-QZza-cKi.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/image-DcNEJc8Y.js";
import "./chunks/label-Cuj7cYQj.js";
// dist/components/bk-keypad-key.js
var c = class extends n {
	static properties = {
		icon: {},
		label: {},
		showLabel: {
			type: Boolean,
			reflect: !0,
			attribute: "show-label"
		},
		image: {},
		hue: { reflect: !0 },
		selected: {
			type: Boolean,
			reflect: !0
		},
		off: {
			type: Boolean,
			reflect: !0
		}
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.showLabel = !1, this.selected = !1, this.off = !1, this.internals.states.add("bk-scope");
	}
	static styles = [
		o,
		s,
		r`
    :host {
      color-scheme: dark; container-type: inline-size; position: relative; display: grid; align-content: center; justify-items: center;
      inline-size: var(--bk-keypad-key-size, var(--bk-control-lg)); aspect-ratio: 1; min-inline-size: 0; flex: none; overflow: hidden;
      background: var(--bk-keypad-key-bg, var(--bk-layer-overlay-bg)); color: var(--bk-keypad-key-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-keypad-key-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-keypad-key-radius, min(50%, 16% * var(--bk-radius-scale)));
      box-shadow: var(--bk-keypad-key-shadow, var(--bk-layer-overlay-shadow));
    }
    ${a} { background: var(--_bk-hue-solid); color: var(--bk-keypad-key-fg, var(--_bk-hue-on)); }
    :host([off]) { background: var(--bk-layer-sunken-bg); color: var(--bk-keypad-key-off-fg, var(--bk-text-faint)); }
    :host([selected]) {
      border-color: var(--bk-keypad-key-selected-border, var(--bk-text));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-keypad-key-selected-border, var(--bk-text)), var(--bk-keypad-key-shadow, var(--bk-layer-overlay-shadow));
    }
    /* Shares of the width of the key (cqi), rounded to even pixels, so the icon stands on whole pixels. */
    bk-icon { --bk-icon-size: round(58cqi, 2px); }
    :host([show-label]) bk-icon { --bk-icon-size: round(48cqi, 2px); }
    .label { max-inline-size: 90cqi; margin-block-start: 4cqi; font-size: 12.5cqi; line-height: 1.25; text-align: center; overflow-wrap: anywhere; }
    img { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; }
    :host([off]) img { opacity: var(--bk-disabled-opacity); }
    img + .label { position: absolute; inset-inline: 0; inset-block-end: 0; max-inline-size: none; padding: 4cqi; color: var(--bk-text); background: var(--bk-media-backdrop); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } :host([selected]) { border-color: Highlight; outline: var(--bk-border-width) solid Highlight; } }
  `
	];
	willUpdate(e) {
		e.has("label") && (this.internals.role = this.label ? "img" : null, this.internals.ariaLabel = this.label || null);
	}
	render() {
		return e`${this.image ? e`<img part="image" src=${this.image} alt="">` : this.icon ? e`<bk-icon part="icon" name=${this.icon}></bk-icon>` : t}
      ${this.showLabel && this.label ? e`<span class="label" part="label" data-spacing-ok>${this.label}</span>` : t}`;
	}
};
i("bk-keypad-key", c);
export { c as BkKeypadKey };
