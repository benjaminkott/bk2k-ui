import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-CzVPD4Zi.js";
import { t as a } from "./chunks/host-vars-DTKbhBPu.js";
import { t as o } from "./chunks/i18n-B6Al9xCK.js";
import { t as s } from "./chunks/styles-DwSR-9a3.js";
import { n as c, t as l } from "./chunks/hue-Jvb-141g.js";
// dist/components/bk-logo.js
var u = /* @__PURE__ */ new Map();
function d(e) {
	let t = (e) => e.split(/[^\p{L}\p{N}]+/u).filter(Boolean), n = t(e);
	return n.length === 1 && (n = t(e.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2"))), n.slice(0, 2).map((e) => [...e][0]).join("").toUpperCase();
}
var f = class extends n {
	static properties = {
		name: {},
		src: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		decorative: { type: Boolean },
		state: { state: !0 }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.name = "", this.src = "", this.size = "md", this.decorative = !1, this.state = "loading";
	}
	static styles = [
		s,
		c,
		r`
    :host {
      --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-md));
      display: inline-grid; flex: none; vertical-align: middle;
      width: var(--_bk-logo-size); height: var(--_bk-logo-size);
    }
    :host([size="sm"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-lg)); }
    img, .initials { grid-area: 1 / 1; width: 100%; height: 100%; border-radius: var(--bk-logo-radius, var(--bk-radius-xs)); }
    img { object-fit: contain; }
    img.loading { visibility: hidden; }
    .initials {
      display: grid; place-items: center;
      background: var(--bk-logo-bg, var(--_bk-hue-bg)); color: var(--bk-logo-fg, var(--_bk-hue-fg));
      font-size: calc(var(--_bk-logo-size) * 0.5); font-weight: var(--bk-logo-font-weight, var(--bk-weight-semibold));
      line-height: 1; letter-spacing: -0.02em; user-select: none;
    }
    .initials.two { font-size: calc(var(--_bk-logo-size) * 0.4); }
    @media (forced-colors: active) { .initials { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	i18n = new o(this);
	willUpdate(e) {
		e.has("src") && (this.state = this.src ? u.get(this.src) ?? "loading" : "none"), e.has("name") && a(this, { "--_bk-hue-h": String(l(this.name)) });
		let t = this.internals;
		t.ariaHidden = this.decorative ? "true" : null, t.role = this.decorative ? null : "img", t.ariaLabel = this.decorative ? null : this.name || this.i18n.t("logo");
	}
	settle(e, t) {
		u.set(e, t), e === this.src && (this.state = t);
	}
	render() {
		if (this.state === "none") {
			let t = d(this.name) || "?";
			return e`<span part="initials" class="initials ${t.length > 1 ? "two" : ""}">${t}</span>`;
		}
		let n = this.src;
		return e`<img part="image" class=${this.state === "loading" ? "loading" : t} src=${n} alt="" decoding="async"
      @load=${(e) => this.settle(n, e.target.naturalWidth ? "ok" : "none")}
      @error=${() => this.settle(n, "none")} />`;
	}
};
i("bk-logo", f);
export { f as BkLogo, d as logoInitials };
