import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import { t } from "./chunks/if-defined-Jy3ojgpy.js";
import { a, n, t as r, u } from "./chunks/lit-CE6ENMV5.js";
import { t as e } from "./chunks/define-WfZfIn-y.js";
import { t as o } from "./chunks/host-vars-DdccxEVF.js";
import { n as s, t as i } from "./chunks/slots-BVo3O-Mr.js";
import { c, l, t as d } from "./chunks/i18n-PfFKELlG.js";
import { _, t as p, v } from "./chunks/styles-BFPFCrrC.js";
import { n as h, t as g } from "./chunks/hue-BGQ_SqsS.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
// dist/i18n/parts/load/components/bk-avatar.js
l("en", "components/bk-avatar", {
	avatar: "Avatar",
	avatarActive: "active",
	offline: "You are offline. The app saves your changes when the connection is back.",
	presence_away: "away",
	presence_busy: "busy",
	presence_offline: "offline",
	presence_online: "online",
	remove: "Remove"
}), c("components/bk-avatar", { de: () => import("./chunks/bk-avatar-B0M-XdNc.js") });
// dist/components/bk-avatar.js
var f = {
	online: "success",
	away: "warning",
	busy: "danger",
	offline: "neutral"
}, m = {
	online: "check",
	away: "schedule",
	busy: "remove",
	offline: void 0
}, y = class extends r {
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
	internals = this.attachInternals();
	slots = new i(this);
	constructor() {
		super(), this.name = "", this.size = "md", this.shape = "circle", this.active = !1, this.decorative = !1, this.failed = !1;
	}
	static styles = [
		p,
		h,
		v,
		u`
    :host {
      --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-md));
      position: relative; display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      width: var(--_bk-avatar-size); height: var(--_bk-avatar-size); border-radius: var(--bk-avatar-radius, 50%);
      background: var(--bk-avatar-bg, var(--_bk-hue-bg));
      color: var(--bk-avatar-fg, var(--_bk-hue-fg));
      font-size: calc(var(--_bk-avatar-size) * 0.38); font-weight: var(--bk-weight-semibold); letter-spacing: 0.02em; line-height: 1;
      user-select: none;
    }
    .initials::before { content: attr(data-initials); }
    ${_} { --_bk-hue-bg: var(--_bk-hue-soft); --_bk-hue-fg: var(--_bk-hue-text); }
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
    /* The place in a <bk-avatar-group> (setGroupPlace): above the next avatar, or hidden beyond max. */
    :host(:state(group-layer)) { z-index: var(--_bk-avatar-layer); }
    :host(:state(group-hidden)) { display: none; }
    @media (prefers-reduced-motion: reduce) { :host { transition: none; } }
    @media (forced-colors: active) { :host { border: var(--bk-border-width) solid CanvasText; } :host([active]) { outline: var(--bk-space-0) solid Highlight; outline-offset: var(--bk-space-0); } }
  `
	];
	i18n = new d(this);
	setGroupPlace(t) {
		let a = this.internals.states;
		t.hidden ? a.add("group-hidden") : a.delete("group-hidden"), a.add("group-layer"), o(this, { "--_bk-avatar-layer": String(t.layer) }), !!t.inAction !== this.inAction && (this.inAction = !!t.inAction, this.requestUpdate());
	}
	inAction = !1;
	get groupHidden() {
		return this.internals.states.has("group-hidden");
	}
	willUpdate(t) {
		t.has("src") && (this.failed = !1), t.has("name") && o(this, { "--_bk-hue-h": String(g(this.name)) });
		let a = this.internals, n = this.decorative || this.inAction;
		a.ariaHidden = n ? "true" : null, a.role = n ? null : "img";
		let r = this.status ? this.i18n.t(`presence_${this.status}`) : "", u = this.active ? this.i18n.t("avatarActive") : "";
		a.ariaLabel = n ? null : [
			this.name || this.i18n.t("avatar"),
			r,
			u
		].filter(Boolean).join(", ");
	}
	get small() {
		return this.size === "xs" || this.size === "sm";
	}
	render() {
		let r = function(t) {
			let a = t.replace(/@.*/, "").trim().split(/[\s._-]+/).filter(Boolean);
			return a.length ? (a.length === 1 ? a[0].slice(0, 1) : a[0][0] + a[a.length - 1][0]).toUpperCase() : "";
		}(this.name);
		return a`${s(this.slots, r ? a`<span class="initials" part="initials" aria-hidden="true" data-initials=${r}></span>` : a`<bk-icon name="person"></bk-icon>`)}
      ${this.src && !this.failed ? a`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => this.failed = !0} />` : n}
      ${this.status ? a`<bk-status-dot class="status" part="status" tone=${f[this.status]}
        variant=${this.status === "offline" ? "ring" : "solid"} icon=${t(this.small ? void 0 : m[this.status])}></bk-status-dot>` : n}`;
	}
};
e("bk-avatar", y);
export { y as BkAvatar };
