import "./tokens-B-dk20vn.js";
import { n, u } from "./lit-CE6ENMV5.js";
import { i, t } from "./define-DGRS8iyw.js";
import { t as e } from "./styles-BzahBZEO.js";
import { r, t as o } from "./registry-BWY8tU_Q.js";
// dist/internal/late/bk-icon.js
var s = { icons: () => import("./load-KowDuKjw.js") }, 
// dist/components/bk-icon.js
c = class extends i {
	static properties = {
		name: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		size: { reflect: !0 },
		spin: {
			type: Boolean,
			reflect: !0,
			useDefault: !0
		},
		tone: { reflect: !0 },
		muted: {
			type: Boolean,
			reflect: !0
		}
	};
	off;
	internals = this.attachInternals();
	constructor() {
		super(), this.name = "", this.label = "", this.muted = !1, this.spin = !1;
	}
	static styles = [e, u`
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
    :host([size="xs"]) { --bk-icon-size: var(--bk-icon-xs); }
    :host([size="sm"]) { --bk-icon-size: var(--bk-icon-sm); }
    :host([size="md"]) { --bk-icon-size: var(--bk-icon-md); }
    :host([size="lg"]) { --bk-icon-size: var(--bk-icon-lg); }
    :host([size="xl"]) { --bk-icon-size: var(--bk-icon-xl); }
    svg { width: 100%; height: 100%; display: block; }
    /* An SVG with its own fill (a stroke icon has fill="none") keeps it; its stroke stays as the SVG sets it. */
    svg:not([fill]) { fill: currentColor; }
    :host([spin]) svg { animation: bk-icon-spin var(--bk-icon-spin-duration, calc(3 * var(--bk-duration-slow))) linear infinite; }
    @keyframes bk-icon-spin { to { transform: rotate(1turn); } }
    @media (prefers-reduced-motion: reduce) { :host([spin]) svg { animation: none; } }
  `];
	willUpdate(n) {
		if (n.has("name") && this.name && !o(this.name) && d(this.name, this), !n.has("label")) return;
		let u = this.internals;
		u.role = this.label ? "img" : null, u.ariaLabel = this.label || null, u.ariaHidden = this.label ? null : "true";
	}
	connectedCallback() {
		super.connectedCallback(), this.off = r(() => {
			o(this.name) !== this.shown && this.requestUpdate();
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.off?.();
	}
	shown;
	render() {
		return this.shown = o(this.name), function(n) {
			let u = o(n);
			if (!u) return;
			let i = f.get(u);
			if (!i) {
				let n = u.replace("<svg", "<svg part=\"svg\" aria-hidden=\"true\" focusable=\"false\"");
				i = {
					_$litType$: 1,
					strings: Object.assign([n], { raw: [n] }),
					values: []
				}, f.set(u, i);
			}
			return i;
		}(this.name) ?? n;
	}
}, l = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
async function d(n, u) {
	if (l.has(n)) return;
	l.add(n);
	let i = await s.icons?.()?.catch(() => void 0);
	if (o(n)) return;
	let t = i?.iconLoaders[n];
	t ? (a.add(n), t().catch(() => console.warn(`<bk-icon>: cannot load the icon "${n}".`, u))) : console.warn(`<bk-icon>: no code loaded the icon "${n}". For an icon of the core set, add: import "@bk2k/ui/icons/${n}.js"; for another icon, register it with registerIcons().`, u);
}
var f = /* @__PURE__ */ new Map();
t("bk-icon", c);
export { a as n, c as t };
