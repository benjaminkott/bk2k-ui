import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-B4VP6NqQ.js";
import { K as e, Y as o, _ as l, c, ct as i, it as a, t, tt as s } from "./chunks/base-DaKMC_vQ.js";
import { v as r } from "./chunks/parts-BT-EPJbj.js";
import { n, t as u } from "./chunks/hue-BPCeYutM.js";
// dist/i18n/parts/en/components/bk-logo.js
c("en", "components/bk-logo", {
	loading: "Loading…",
	logo: "Logo"
});
// dist/components/bk-logo.js
var d = /* @__PURE__ */ new Map();
function f(e) {
	let o = (e) => e.split(/[^\p{L}\p{N}]+/u).filter(Boolean), l = o(e);
	return l.length === 1 && (l = o(e.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2"))), l.slice(0, 2).map((e) => [...e][0]).join("").toUpperCase();
}
var p = class extends o {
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
		l,
		n,
		i`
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
	i18n = new t(this);
	willUpdate(e) {
		e.has("src") && (this.state = this.src ? d.get(this.src) ?? "loading" : "none"), e.has("name") && r(this, { "--_bk-hue-h": String(u(this.name)) });
		let o = this.internals;
		o.ariaHidden = this.decorative ? "true" : null, o.role = this.decorative ? null : "img", o.ariaLabel = this.decorative ? null : this.name || this.i18n.t("logo");
	}
	settle(e, o) {
		d.set(e, o), e === this.src && (this.state = o);
	}
	render() {
		if (this.state === "none") {
			let e = f(this.name) || "?";
			return a`<span part="initials" class="initials ${e.length > 1 ? "two" : ""}">${e}</span>`;
		}
		let e = this.src;
		return a`<img part="image" class=${this.state === "loading" ? "loading" : s} src=${e} alt="" decoding="async"
      @load=${(o) => this.settle(e, o.target.naturalWidth ? "ok" : "none")}
      @error=${() => this.settle(e, "none")} />`;
	}
};
e("bk-logo", p);
export { p as BkLogo, f as logoInitials };
