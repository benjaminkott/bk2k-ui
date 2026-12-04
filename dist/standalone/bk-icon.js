import { l as e, n as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-Ds9vvTxJ.js";
import { t as i } from "./chunks/styles-QDmRJ8kG.js";
import { r as a, t as o } from "./chunks/registry-BTiSxoP0.js";
// dist/components/bk-icon.js
var s = class extends n {
	static properties = {
		name: { reflect: !0 },
		label: {},
		size: { reflect: !0 },
		tone: { reflect: !0 },
		muted: {
			type: Boolean,
			reflect: !0
		}
	};
	off;
	constructor() {
		super(), this.name = "", this.label = "", this.muted = !1;
	}
	static styles = [i, e`
    :host {
      display: inline-flex; flex: none; vertical-align: middle;
      width: var(--bk-icon-size, 1em); height: var(--bk-icon-size, 1em);
      /* currentColor on color is the colour of the text around it. */
      --_bk-icon-c: currentColor; color: var(--bk-icon-color, var(--_bk-icon-c));
    }
    :host([muted]) { --_bk-icon-c: var(--bk-text-muted); }
    :host([tone="neutral"]) { --_bk-icon-c: var(--bk-text); }
    :host([tone="accent"]) { --_bk-icon-c: var(--bk-accent-text); }
    :host([tone="info"]) { --_bk-icon-c: var(--bk-info-text); }
    :host([tone="success"]) { --_bk-icon-c: var(--bk-success-text); }
    :host([tone="warning"]) { --_bk-icon-c: var(--bk-warning-text); }
    :host([tone="danger"]) { --_bk-icon-c: var(--bk-danger-text); }
    :host([tone="attention"]) { --_bk-icon-c: var(--bk-attention-text); }
    :host([size="sm"]) { --bk-icon-size: var(--bk-icon-sm); }
    :host([size="md"]) { --bk-icon-size: var(--bk-icon-md); }
    :host([size="lg"]) { --bk-icon-size: var(--bk-icon-lg); }
    svg { width: 100%; height: 100%; fill: currentColor; display: block; }
  `];
	willUpdate(e) {
		e.has("label") && (this.label ? (this.setAttribute("role", "img"), this.setAttribute("aria-label", this.label), this.removeAttribute("aria-hidden")) : (this.removeAttribute("role"), this.removeAttribute("aria-label"), this.setAttribute("aria-hidden", "true")));
	}
	connectedCallback() {
		super.connectedCallback(), this.off = a(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.off?.();
	}
	render() {
		let e = u(this.name);
		return !e && this.name && !c.has(this.name) && (c.add(this.name), console.warn(`<bk-icon>: unknown icon "${this.name}". Import it (import "@bk2k/ui/icons/${this.name}.js"), import the whole set (import "@bk2k/ui/icons/core.js"), or register it with registerIcons().`)), e ?? t;
	}
}, c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
function u(e) {
	let t = o(e);
	if (!t) return;
	let n = l.get(t);
	if (!n) {
		let e = t.replace("<svg", "<svg part=\"svg\" aria-hidden=\"true\" focusable=\"false\"");
		n = {
			_$litType$: 1,
			strings: Object.assign([e], { raw: [e] }),
			values: []
		}, l.set(t, n);
	}
	return n;
}
r("bk-icon", s);
export { s as BkIcon };
