import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import { st as e } from "./chunks/common-DByvcmBg.js";
import { F as f, G as m, K as r, P as i, X as a, _, at as s, c, lt as l, nt as u, q as d, t } from "./chunks/base-BHYrK8c5.js";
import { v } from "./chunks/parts-wdcVs4U-.js";
import { n, t as h } from "./chunks/hue-B9O5xeaz.js";
import "./bk-status-dot.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-avatar.js
c("en", "components/bk-avatar", {
	avatar: "Avatar",
	avatarActive: "active",
	offline: "You are offline. The app saves your changes when the connection is back.",
	presence_away: "away",
	presence_busy: "busy",
	presence_offline: "offline",
	presence_online: "online",
	remove: "Remove"
});
// dist/components/bk-avatar.js
var g = {
	online: "success",
	away: "warning",
	busy: "danger",
	offline: "neutral"
}, o = {
	online: "check",
	away: "schedule",
	busy: "remove",
	offline: void 0
}, p = class extends a {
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
	slots = new m(this);
	constructor() {
		super(), this.name = "", this.size = "md", this.shape = "circle", this.active = !1, this.decorative = !1, this.failed = !1;
	}
	static styles = [
		_,
		n,
		f,
		l`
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
    ${i} { --_bk-hue-bg: var(--_bk-hue-soft); --_bk-hue-fg: var(--_bk-hue-text); }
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
	i18n = new t(this);
	setGroupPlace(e) {
		let f = this.internals.states;
		e.hidden ? f.add("group-hidden") : f.delete("group-hidden"), f.add("group-layer"), v(this, { "--_bk-avatar-layer": String(e.layer) }), !!e.inAction !== this.inAction && (this.inAction = !!e.inAction, this.requestUpdate());
	}
	inAction = !1;
	get groupHidden() {
		return this.internals.states.has("group-hidden");
	}
	willUpdate(e) {
		e.has("src") && (this.failed = !1), e.has("name") && v(this, { "--_bk-hue-h": String(h(this.name)) });
		let f = this.internals, m = this.decorative || this.inAction;
		f.ariaHidden = m ? "true" : null, f.role = m ? null : "img";
		let r = this.status ? this.i18n.t(`presence_${this.status}`) : "", i = this.active ? this.i18n.t("avatarActive") : "";
		f.ariaLabel = m ? null : [
			this.name || this.i18n.t("avatar"),
			r,
			i
		].filter(Boolean).join(", ");
	}
	get small() {
		return this.size === "xs" || this.size === "sm";
	}
	render() {
		let f = function(e) {
			let f = e.replace(/@.*/, "").trim().split(/[\s._-]+/).filter(Boolean);
			return f.length ? (f.length === 1 ? f[0].slice(0, 1) : f[0][0] + f[f.length - 1][0]).toUpperCase() : "";
		}(this.name);
		return s`${r(this.slots, f ? s`<span class="initials" part="initials" aria-hidden="true" data-initials=${f}></span>` : s`<bk-icon name="person"></bk-icon>`)}
      ${this.src && !this.failed ? s`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => this.failed = !0} />` : u}
      ${this.status ? s`<bk-status-dot class="status" part="status" tone=${g[this.status]}
        variant=${this.status === "offline" ? "ring" : "solid"} icon=${e(this.small ? void 0 : o[this.status])}></bk-status-dot>` : u}`;
	}
};
d("bk-avatar", p);
export { p as BkAvatar };
