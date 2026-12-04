import { t as e } from "./chunks/if-defined-C45FBiZz.js";
import { a as t, l as n, n as r, t as i } from "./chunks/lit-CWIsG8Ds.js";
import { t as a } from "./chunks/define-CPJ_o_GO.js";
import { t as o } from "./chunks/i18n-CEhOMRwM.js";
import { _ as s, g as c, t as l } from "./chunks/styles-Bz8F79EW.js";
import { n as u, t as d } from "./chunks/hue-CwWTWw82.js";
import "./chunks/bk-icon-BCRvRVO-.js";
import "./bk-status-dot.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/image-t401521J.js";
import "./chunks/person-DE-elrsL.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/schedule-DyvwyPft.js";
import "./chunks/warning-BxRrPipZ.js";
// dist/components/bk-avatar.js
var f = {
	online: "success",
	away: "warning",
	busy: "danger",
	offline: "neutral"
}, p = {
	online: "check",
	away: "schedule",
	busy: "remove",
	offline: void 0
};
function m(e) {
	let t = e.replace(/@.*/, "").trim().split(/[\s._-]+/).filter(Boolean);
	return t.length ? (t.length === 1 ? t[0].slice(0, 1) : t[0][0] + t[t.length - 1][0]).toUpperCase() : "";
}
var h = class extends i {
	static properties = {
		name: {},
		src: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		hue: { reflect: !0 },
		shape: {
			reflect: !0,
			useDefault: !0
		},
		status: { reflect: !0 },
		active: {
			type: Boolean,
			reflect: !0
		},
		decorative: { type: Boolean },
		failed: { state: !0 }
	};
	constructor() {
		super(), this.name = "", this.size = "md", this.shape = "circle", this.active = !1, this.decorative = !1, this.failed = !1;
	}
	static styles = [
		l,
		u,
		s,
		n`
    :host {
      --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-md));
      position: relative; display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      width: var(--_bk-avatar-size); height: var(--_bk-avatar-size); border-radius: var(--bk-avatar-radius, 50%);
      background: var(--bk-avatar-bg, var(--_bk-hue-bg));
      color: var(--bk-avatar-fg, var(--_bk-hue-fg));
      font-size: calc(var(--_bk-avatar-size) * 0.38); font-weight: var(--bk-weight-semibold); letter-spacing: 0.02em; line-height: 1;
      user-select: none;
    }
    ${c} { --_bk-hue-bg: var(--_bk-hue-soft); --_bk-hue-fg: var(--_bk-hue-text); }
    :host([size="xs"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-xs)); --_bk-avatar-status-min: var(--bk-space-2); }
    :host([size="sm"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-sm)); --_bk-avatar-status-min: var(--bk-space-2); }
    :host([size="lg"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-lg)); }
    :host([size="xl"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-xl)); }
    :host([shape="square"]) { border-radius: var(--bk-avatar-radius, var(--bk-radius-md)); }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
    bk-icon { --bk-icon-size: 60%; }
    .status {
      --bk-status-dot-size: max(var(--bk-avatar-status-size, var(--_bk-avatar-status-min, var(--bk-space-3))), 35%);
      --bk-status-dot-fill: var(--bk-avatar-ring, var(--bk-layer-raised-bg));
      /* Offline is a ring: it needs the contrast of muted text to show (the faint neutral of a dot is too weak for a line). */
      --bk-status-dot-neutral: var(--bk-avatar-status-offline, var(--bk-text-muted));
      position: absolute; right: -1px; bottom: -1px; box-sizing: border-box;
      border-radius: var(--bk-radius-full); border: var(--bk-space-0) solid var(--bk-avatar-ring, var(--bk-layer-raised-bg));
    }
    /* The active ring: a gap in the colour of the surface, then a line in the accent colour. A shadow of the avatar
       itself draws it, so it keeps the shape and the pixel grid of the avatar and lies under the status dot.
       A group reads --_bk-avatar-active-shadow for its own rings. */
    :host([active]) {
      --_bk-avatar-active-shadow: 0 0 0 var(--bk-avatar-active-gap, var(--bk-space-0)) var(--bk-avatar-ring, var(--bk-layer-raised-bg)),
        0 0 0 calc(var(--bk-avatar-active-gap, var(--bk-space-0)) + var(--bk-avatar-active-width, var(--bk-space-0))) var(--bk-avatar-active-color, var(--bk-accent-solid));
      box-shadow: var(--_bk-avatar-active-shadow);
    }
    :host { transition: box-shadow var(--bk-duration-fast); }
    @media (prefers-reduced-motion: reduce) { :host { transition: none; } }
    @media (forced-colors: active) { :host { border: var(--bk-border-width) solid CanvasText; } :host([active]) { outline: var(--bk-space-0) solid Highlight; outline-offset: var(--bk-space-0); } }
  `
	];
	i18n = new o(this);
	willUpdate(e) {
		if (e.has("src") && (this.failed = !1), e.has("name") && this.style?.setProperty("--_bk-hue-h", String(d(this.name))), this.decorative) this.setAttribute("aria-hidden", "true"), this.removeAttribute("role"), this.removeAttribute("aria-label");
		else {
			this.removeAttribute("aria-hidden"), this.setAttribute("role", "img");
			let e = this.status ? this.i18n.t(`presence_${this.status}`) : "", t = this.active ? this.i18n.t("avatarActive") : "";
			this.setAttribute("aria-label", [
				this.name || this.i18n.t("avatar"),
				e,
				t
			].filter(Boolean).join(", "));
		}
	}
	get small() {
		return this.size === "xs" || this.size === "sm";
	}
	render() {
		let n = m(this.name);
		return t`<slot>${n || t`<bk-icon name="person"></bk-icon>`}</slot>
      ${this.src && !this.failed ? t`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => this.failed = !0} />` : r}
      ${this.status ? t`<bk-status-dot class="status" part="status" tone=${f[this.status]}
        variant=${this.status === "offline" ? "ring" : "solid"} icon=${e(this.small ? void 0 : p[this.status])}></bk-status-dot>` : r}`;
	}
};
a("bk-avatar", h);
export { h as BkAvatar };
