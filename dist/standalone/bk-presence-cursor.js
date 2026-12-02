import { o as e, p as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { n as i, t as a } from "./chunks/hue-B9sFg-f1.js";
import { t as o } from "./chunks/styles-D8KtnTo9.js";
// dist/components/bk-presence-cursor.js
var s = class extends e {
	static properties = { name: {} };
	internals = this.attachInternals();
	constructor() {
		super(), this.name = "", this.internals.ariaHidden = "true";
	}
	static styles = [
		o,
		i,
		t`
    :host { display: inline-flex; flex-direction: column; align-items: flex-start; pointer-events: none; --_bk-presence-cursor-c: var(--bk-presence-cursor-bg, var(--_bk-hue-bg)); }
    .arrow { inline-size: var(--bk-presence-cursor-size, var(--bk-icon-md)); block-size: var(--bk-presence-cursor-size, var(--bk-icon-md)); color: var(--_bk-presence-cursor-c); }
    :host(:dir(rtl)) .arrow { scale: -1 1; }
    .arrow path { fill: currentColor; stroke: var(--bk-presence-cursor-fg, var(--_bk-hue-fg)); stroke-width: 1; stroke-linejoin: round; }
    .name {
      margin-inline-start: var(--bk-space-2); padding: var(--bk-presence-cursor-padding, var(--bk-space-0) var(--bk-space-1-5));
      border-radius: var(--bk-presence-cursor-radius, var(--bk-radius-sm)); background: var(--_bk-presence-cursor-c); color: var(--bk-presence-cursor-fg, var(--_bk-hue-fg));
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); line-height: var(--bk-leading-tight); white-space: nowrap;
    }
    @media (forced-colors: active) { .name { border: var(--bk-border-width) solid CanvasText; } .arrow path { fill: CanvasText; } }
  `
	];
	willUpdate(e) {
		e.has("name") && this.style.setProperty("--_bk-hue-h", String(a(this.name ?? "")));
	}
	render() {
		return r`<svg class="arrow" part="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 7.5-6.2 1.8L9.7 19z"></path></svg>
      <span class="name" part="name">${this.name}</span>`;
	}
};
n("bk-presence-cursor", s);
export { s as BkPresenceCursor };
