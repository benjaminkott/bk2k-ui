import "./chunks/tokens-B-dk20vn.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as e } from "./chunks/host-vars-DdccxEVF.js";
import { c, t as s } from "./chunks/i18n-CZhU98gG.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import { n as l, t as r } from "./chunks/hue-BGQ_SqsS.js";
// dist/i18n/parts/en/components/bk-logo.js
c("en", "components/bk-logo", {
	loading: "Loading…",
	logo: "Logo"
});
// dist/components/bk-logo.js
var d = /* @__PURE__ */ new Map();
function f(a) {
	let n = (a) => a.split(/[^\p{L}\p{N}]+/u).filter(Boolean), u = n(a);
	return u.length === 1 && (u = n(a.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2"))), u.slice(0, 2).map((a) => [...a][0]).join("").toUpperCase();
}
var p = class extends i {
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
		o,
		l,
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
	i18n = new s(this);
	willUpdate(a) {
		a.has("src") && (this.state = this.src ? d.get(this.src) ?? "loading" : "none"), a.has("name") && e(this, { "--_bk-hue-h": String(r(this.name)) });
		let n = this.internals;
		n.ariaHidden = this.decorative ? "true" : null, n.role = this.decorative ? null : "img", n.ariaLabel = this.decorative ? null : this.name || this.i18n.t("logo");
	}
	settle(a, n) {
		d.set(a, n), a === this.src && (this.state = n);
	}
	render() {
		if (this.state === "none") {
			let n = f(this.name) || "?";
			return a`<span part="initials" class="initials ${n.length > 1 ? "two" : ""}">${n}</span>`;
		}
		let u = this.src;
		return a`<img part="image" class=${this.state === "loading" ? "loading" : n} src=${u} alt="" decoding="async"
      @load=${(a) => this.settle(u, a.target.naturalWidth ? "ok" : "none")}
      @error=${() => this.settle(u, "none")} />`;
	}
};
t("bk-logo", p);
export { p as BkLogo, f as logoInitials };
