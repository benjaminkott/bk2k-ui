import "./chunks/tokens-Chigt90c.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-BakTEp2d.js";
import { t as e } from "./chunks/host-vars-DdccxEVF.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { t as s } from "./chunks/styles-X0gPQvC3.js";
import { n as r, t as d } from "./chunks/hue-BGQ_SqsS.js";
// dist/i18n/parts/load/components/bk-logo.js
l("en", "components/bk-logo", {
	loading: "Loading…",
	logo: "Logo"
}), c("components/bk-logo", { de: () => import("./chunks/bk-logo-eOSSI_Ed.js") });
// dist/components/bk-logo.js
var f = /* @__PURE__ */ new Map();
function p(a) {
	let n = (a) => a.split(/[^\p{L}\p{N}]+/u).filter(Boolean), t = n(a);
	return t.length === 1 && (t = n(a.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2"))), t.slice(0, 2).map((a) => [...a][0]).join("").toUpperCase();
}
var m = class extends t {
	static properties = {
		name: {},
		src: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: { reflect: !0 },
		decorative: { type: Boolean },
		state: { state: !0 }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.name = "", this.src = "", this.size = "md", this.decorative = !1, this.state = "loading";
	}
	static styles = [
		s,
		r,
		u`
    :host {
      --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-md)); --_bk-logo-radius: var(--bk-radius-xs);
      display: inline-grid; flex: none; vertical-align: middle;
      width: var(--_bk-logo-size); height: var(--_bk-logo-size);
    }
    :host([size="sm"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-lg)); }
    :host([variant="tile"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-control-md)); --_bk-logo-radius: var(--bk-radius-md); }
    :host([variant="tile"][size="sm"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-control-sm)); }
    :host([variant="tile"][size="lg"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-control-lg)); }
    img, .initials { grid-area: 1 / 1; width: 100%; height: 100%; border-radius: var(--bk-logo-radius, var(--_bk-logo-radius)); }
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
	willUpdate(a) {
		a.has("src") && (this.state = this.src ? f.get(this.src) ?? "loading" : "none"), a.has("name") && e(this, { "--_bk-hue-h": String(d(this.name)) });
		let n = this.internals;
		n.ariaHidden = this.decorative ? "true" : null, n.role = this.decorative ? null : "img", n.ariaLabel = this.decorative ? null : this.name || this.i18n.t("logo");
	}
	settle(a, n) {
		f.set(a, n), a === this.src && (this.state = n);
	}
	render() {
		if (this.state === "none") {
			let n = p(this.name) || "?";
			return a`<span part="initials" class="initials ${n.length > 1 ? "two" : ""}">${n}</span>`;
		}
		let t = this.src;
		return a`<img part="image" class=${this.state === "loading" ? "loading" : n} src=${t} alt="" decoding="async"
      @load=${(a) => this.settle(t, a.target.naturalWidth ? "ok" : "none")}
      @error=${() => this.settle(t, "none")} />`;
	}
};
i("bk-logo", m);
export { m as BkLogo, p as logoInitials };
