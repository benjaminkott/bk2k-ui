import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { t as o } from "./chunks/styles-DGcyDZbc.js";
import { n as s, t as c } from "./chunks/hue-BBRIW3Ze.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-status-dot.js";
// dist/components/bk-avatar.js
var l = {
	online: "success",
	away: "warning",
	busy: "danger",
	offline: "neutral"
};
function u(e) {
	let t = e.replace(/@.*/, "").trim().split(/[\s._-]+/).filter(Boolean);
	return t.length ? (t.length === 1 ? t[0].slice(0, 1) : t[0][0] + t[t.length - 1][0]).toUpperCase() : "";
}
var d = class extends e {
	static properties = {
		name: {},
		src: {},
		size: { reflect: !0 },
		shape: { reflect: !0 },
		status: { reflect: !0 },
		decorative: { type: Boolean },
		failed: { state: !0 }
	};
	constructor() {
		super(), this.name = "", this.size = "md", this.shape = "circle", this.decorative = !1, this.failed = !1;
	}
	static styles = [
		o,
		s,
		t`
    :host {
      --_size: var(--bk-avatar-size, var(--bk-avatar-size-md));
      position: relative; display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      width: var(--_size); height: var(--_size); border-radius: var(--bk-avatar-radius, 50%);
      /* In a group the avatar before covers the start of this one: the initials stand in the middle of the rest. */
      padding-inline-start: var(--_bk-avatar-group-cover, 0px);
      background: var(--bk-avatar-bg, var(--_hue-bg));
      color: var(--bk-avatar-fg, var(--_hue-fg));
      font-size: calc(var(--_size) * 0.38); font-weight: var(--bk-weight-semibold); letter-spacing: 0.02em; line-height: 1;
      user-select: none;
    }
    :host([size="xs"]) { --_size: var(--bk-avatar-size, var(--bk-avatar-size-xs)); }
    :host([size="sm"]) { --_size: var(--bk-avatar-size, var(--bk-avatar-size-sm)); }
    :host([size="lg"]) { --_size: var(--bk-avatar-size, var(--bk-avatar-size-lg)); }
    :host([size="xl"]) { --_size: var(--bk-avatar-size, var(--bk-avatar-size-xl)); }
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
		if (e.has("src") && (this.failed = !1), e.has("name") && this.style.setProperty("--_h", String(c(this.name))), this.decorative) this.setAttribute("aria-hidden", "true"), this.removeAttribute("role"), this.removeAttribute("aria-label");
		else {
			this.removeAttribute("aria-hidden"), this.setAttribute("role", "img");
			let e = this.status ? this.i18n.t(`presence_${this.status}`) : "";
			this.setAttribute("aria-label", [this.name || this.i18n.t("avatar"), e].filter(Boolean).join(", "));
		}
	}
	render() {
		let e = u(this.name);
		return n`<slot>${e || n`<bk-icon name="person"></bk-icon>`}</slot>
      ${this.src && !this.failed ? n`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => this.failed = !0} />` : r}
      ${this.status ? n`<bk-status-dot class="status" part="status" tone=${l[this.status]}></bk-status-dot>` : r}`;
	}
};
i("bk-avatar", d);
export { d as BkAvatar };
