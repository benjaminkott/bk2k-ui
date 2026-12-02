import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/i18n-CzvfUhTl.js";
import { h as o, m as s, t as c } from "./chunks/styles-D8KtnTo9.js";
import { n as l, t as u } from "./chunks/hue-B9sFg-f1.js";
import "./chunks/bk-icon-sjDnBMdf.js";
import "./bk-status-dot.js";
// dist/components/bk-avatar.js
var d = {
	online: "success",
	away: "warning",
	busy: "danger",
	offline: "neutral"
};
function f(e) {
	let t = e.replace(/@.*/, "").trim().split(/[\s._-]+/).filter(Boolean);
	return t.length ? (t.length === 1 ? t[0].slice(0, 1) : t[0][0] + t[t.length - 1][0]).toUpperCase() : "";
}
var p = class extends e {
	static properties = {
		name: {},
		src: {},
		size: { reflect: !0 },
		hue: { reflect: !0 },
		shape: { reflect: !0 },
		status: { reflect: !0 },
		decorative: { type: Boolean },
		failed: { state: !0 }
	};
	constructor() {
		super(), this.name = "", this.size = "md", this.shape = "circle", this.decorative = !1, this.failed = !1;
	}
	static styles = [
		c,
		l,
		o,
		t`
    :host {
      --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-md));
      position: relative; display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      width: var(--_bk-avatar-size); height: var(--_bk-avatar-size); border-radius: var(--bk-avatar-radius, 50%);
      /* In a group the avatar before covers the start of this one: the initials stand in the middle of the rest. */
      padding-inline-start: var(--_bk-avatar-group-cover, 0px);
      background: var(--bk-avatar-bg, var(--_bk-hue-bg));
      color: var(--bk-avatar-fg, var(--_bk-hue-fg));
      font-size: calc(var(--_bk-avatar-size) * 0.38); font-weight: var(--bk-weight-semibold); letter-spacing: 0.02em; line-height: 1;
      user-select: none;
    }
    ${s} { --_bk-hue-bg: var(--_bk-hue-soft); --_bk-hue-fg: var(--_bk-hue-text); }
    :host([size="xs"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-xs)); }
    :host([size="sm"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-sm)); }
    :host([size="lg"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-lg)); }
    :host([size="xl"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-xl)); }
    :host([shape="square"]) { border-radius: var(--bk-avatar-radius, var(--bk-radius-md)); }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
    bk-icon { --bk-icon-size: 60%; }
    .status {
      --bk-status-dot-size: max(var(--bk-avatar-status-size, var(--bk-space-2)), 28%);
      position: absolute; right: -1px; bottom: -1px; box-sizing: border-box;
      border-radius: var(--bk-radius-full); border: var(--bk-space-0) solid var(--bk-avatar-ring, var(--bk-layer-raised-bg));
    }
    @media (forced-colors: active) { :host { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	i18n = new a(this);
	willUpdate(e) {
		if (e.has("src") && (this.failed = !1), e.has("name") && this.style.setProperty("--_bk-hue-h", String(u(this.name))), this.decorative) this.setAttribute("aria-hidden", "true"), this.removeAttribute("role"), this.removeAttribute("aria-label");
		else {
			this.removeAttribute("aria-hidden"), this.setAttribute("role", "img");
			let e = this.status ? this.i18n.t(`presence_${this.status}`) : "";
			this.setAttribute("aria-label", [this.name || this.i18n.t("avatar"), e].filter(Boolean).join(", "));
		}
	}
	render() {
		let e = f(this.name);
		return i`<slot>${e || i`<bk-icon name="person"></bk-icon>`}</slot>
      ${this.src && !this.failed ? i`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => this.failed = !0} />` : n}
      ${this.status ? i`<bk-status-dot class="status" part="status" tone=${d[this.status]}></bk-status-dot>` : n}`;
	}
};
r("bk-avatar", p);
export { p as BkAvatar };
