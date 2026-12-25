import "./chunks/tokens-yUStV4Ic.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as l } from "./chunks/define-C1_30Ewy.js";
import { t as e } from "./chunks/i18n-PfFKELlG.js";
import { C as d, t as s } from "./chunks/styles-BFPFCrrC.js";
import { b as c, i, o, r } from "./chunks/shortcuts-YgZS8YMW.js";
// dist/components/bk-kbd.js
var f = class extends t {
	static properties = {
		keys: {},
		shortcut: {},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new e(this);
	internals = this.attachInternals();
	unsubscribe;
	constructor() {
		super(), this.size = "md";
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = c(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [
		s,
		d,
		u`
    :host {
      display: inline-flex; align-items: center; vertical-align: middle; gap: var(--bk-kbd-gap, var(--bk-space-0));
      font-size: var(--bk-kbd-font-size, var(--bk-text-xs)); white-space: nowrap;
    }
    :host(:state(empty)) { display: none; }
    :host([size="sm"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-2xs)); }
    :host([size="lg"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-sm)); }
    kbd {
      display: inline-grid; place-items: center; box-sizing: border-box;
      min-width: var(--bk-kbd-height, 1.75em); height: var(--bk-kbd-height, 1.75em); padding: 0 var(--bk-kbd-padding, var(--bk-space-1));
      font-family: var(--bk-kbd-font, var(--bk-font)); font-size: inherit; font-weight: var(--bk-kbd-font-weight, var(--bk-weight-medium));
      line-height: 1; color: var(--bk-kbd-fg, var(--bk-text-muted)); background: var(--bk-kbd-bg, var(--bk-surface-2));
      border: var(--bk-border-width) solid var(--bk-kbd-border, var(--bk-line-mid)); border-bottom-width: 2px;
      border-radius: var(--bk-kbd-radius, var(--bk-radius-xs));
    }
    .caps { display: contents; }
    @media (forced-colors: active) { kbd { border-color: CanvasText; } }
  `
	];
	get source() {
		let a = this.shortcut?.trim();
		return a ? o(a)?.keys ?? "" : (this.keys ?? "").trim();
	}
	willUpdate(a) {
		super.willUpdate(a), this.shortcut?.trim() && !this.source ? this.internals.states.add("empty") : this.internals.states.delete("empty");
	}
	render() {
		let t = this.source;
		if (!t && this.shortcut?.trim()) return n;
		if (!t) return a`<kbd part="key" translate="no"><slot></slot></kbd>`;
		let u = this.i18n.locale, l = i(t, { locale: u });
		return l.length ? a`<span class="caps" aria-hidden="true" translate="no">${l.map((n) => a`<kbd part="key">${n}</kbd>`)}</span><span
      class="sr-only">${r(t, { locale: u })}</span>` : n;
	}
};
l("bk-kbd", f);
export { f as BkKbd };
