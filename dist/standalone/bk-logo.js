import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/define-CPJ_o_GO.js";
import { t as a } from "./chunks/i18n-CEhOMRwM.js";
import { t as o } from "./chunks/styles-Bz8F79EW.js";
import { n as s, t as c } from "./chunks/hue-CwWTWw82.js";
// dist/components/bk-logo.js
var l = /* @__PURE__ */ new Map();
function u(e) {
	let t = (e) => e.split(/[^\p{L}\p{N}]+/u).filter(Boolean), n = t(e);
	return n.length === 1 && (n = t(e.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2"))), n.slice(0, 2).map((e) => [...e][0]).join("").toUpperCase();
}
var d = class extends r {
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
	constructor() {
		super(), this.name = "", this.src = "", this.size = "md", this.decorative = !1, this.state = "loading";
	}
	static styles = [
		o,
		s,
		t`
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
	i18n = new a(this);
	willUpdate(e) {
		e.has("src") && (this.state = this.src ? l.get(this.src) ?? "loading" : "none"), e.has("name") && this.style?.setProperty("--_bk-hue-h", String(c(this.name))), this.decorative ? (this.setAttribute("aria-hidden", "true"), this.removeAttribute("role"), this.removeAttribute("aria-label")) : (this.removeAttribute("aria-hidden"), this.setAttribute("role", "img"), this.setAttribute("aria-label", this.name || this.i18n.t("logo")));
	}
	settle(e, t) {
		l.set(e, t), e === this.src && (this.state = t);
	}
	render() {
		if (this.state === "none") {
			let t = u(this.name) || "?";
			return e`<span part="initials" class="initials ${t.length > 1 ? "two" : ""}">${t}</span>`;
		}
		let t = this.src;
		return e`<img part="image" class=${this.state === "loading" ? "loading" : n} src=${t} alt="" decoding="async"
      @load=${(e) => this.settle(t, e.target.naturalWidth ? "ok" : "none")}
      @error=${() => this.settle(t, "none")} />`;
	}
};
i("bk-logo", d);
export { d as BkLogo, u as logoInitials };
