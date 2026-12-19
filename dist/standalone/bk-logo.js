import "./chunks/tokens-CMJc0nX-.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/define-CYsaBO-m.js";
import { t as a } from "./chunks/host-vars-B8vg3QrR.js";
import { c as o, l as s, t as c } from "./chunks/i18n-Bkei1H2i.js";
import { t as l } from "./chunks/styles-QZza-cKi.js";
import { n as u, t as d } from "./chunks/hue-Di9wAlus.js";
// dist/i18n/parts/load/components/bk-logo.js
s("en", "components/bk-logo", {
	loading: "Loading…",
	logo: "Logo"
}), o("components/bk-logo", { de: () => import("./chunks/bk-logo-B6vikLIa.js") });
// dist/components/bk-logo.js
var f = /* @__PURE__ */ new Map();
function p(e) {
	let t = (e) => e.split(/[^\p{L}\p{N}]+/u).filter(Boolean), n = t(e);
	return n.length === 1 && (n = t(e.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2"))), n.slice(0, 2).map((e) => [...e][0]).join("").toUpperCase();
}
var m = class extends n {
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
		u,
		r`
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
	i18n = new c(this);
	willUpdate(e) {
		e.has("src") && (this.state = this.src ? f.get(this.src) ?? "loading" : "none"), e.has("name") && a(this, { "--_bk-hue-h": String(d(this.name)) });
		let t = this.internals;
		t.ariaHidden = this.decorative ? "true" : null, t.role = this.decorative ? null : "img", t.ariaLabel = this.decorative ? null : this.name || this.i18n.t("logo");
	}
	settle(e, t) {
		f.set(e, t), e === this.src && (this.state = t);
	}
	render() {
		if (this.state === "none") {
			let t = p(this.name) || "?";
			return e`<span part="initials" class="initials ${t.length > 1 ? "two" : ""}">${t}</span>`;
		}
		let n = this.src;
		return e`<img part="image" class=${this.state === "loading" ? "loading" : t} src=${n} alt="" decoding="async"
      @load=${(e) => this.settle(n, e.target.naturalWidth ? "ok" : "none")}
      @error=${() => this.settle(n, "none")} />`;
	}
};
i("bk-logo", m);
export { m as BkLogo, p as logoInitials };
