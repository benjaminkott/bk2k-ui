import "./chunks/tokens-bv_cwaDR.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-Bn9pvQ8I.js";
import { t as a } from "./chunks/i18n-BcvrIcOe.js";
import { t as o, x as s } from "./chunks/styles-DasXxGNe.js";
import { _ as c, a as l, n as u, r as d } from "./chunks/shortcuts-CYSs3Tkf.js";
// dist/components/bk-kbd.js
var f = class extends n {
	static properties = {
		keys: {},
		shortcut: {},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new a(this);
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
		o,
		s,
		r`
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
		let e = this.shortcut?.trim();
		return e ? l(e)?.keys ?? "" : (this.keys ?? "").trim();
	}
	willUpdate(e) {
		super.willUpdate(e), this.shortcut?.trim() && !this.source ? this.internals.states.add("empty") : this.internals.states.delete("empty");
	}
	render() {
		let n = this.source;
		if (!n && this.shortcut?.trim()) return t;
		if (!n) return e`<kbd part="key" translate="no"><slot></slot></kbd>`;
		let r = this.i18n.locale, i = d(n, { locale: r });
		return i.length ? e`<span class="caps" aria-hidden="true" translate="no">${i.map((t) => e`<kbd part="key">${t}</kbd>`)}</span><span
      class="sr-only">${u(n, { locale: r })}</span>` : t;
	}
};
i("bk-kbd", f);
export { f as BkKbd };
