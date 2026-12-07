import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/warning-BxRrPipZ.js";
import { t as e } from "./chunks/if-defined-z_20pBRr.js";
import { a as t, n, t as r, u as i } from "./chunks/lit-D8x-qXgH.js";
import { t as a } from "./chunks/define-BvAAyfAu.js";
import { t as o } from "./chunks/host-vars-DTKbhBPu.js";
import { n as s, t as c } from "./chunks/slots-KrBbC9yh.js";
import { c as l, l as u, t as d } from "./chunks/i18n-BcvrIcOe.js";
import { _ as f, g as p, t as m } from "./chunks/styles-DasXxGNe.js";
import { n as h, t as g } from "./chunks/hue-vLbNdAEl.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./bk-status-dot.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/image-t401521J.js";
import "./chunks/person-DE-elrsL.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/schedule-DyvwyPft.js";
// dist/i18n/parts/load/components/bk-avatar.js
u("en", "components/bk-avatar", {
	avatar: "Avatar",
	avatarActive: "active",
	offline: "You are offline. The app saves your changes when the connection is back.",
	presence_away: "away",
	presence_busy: "busy",
	presence_offline: "offline",
	presence_online: "online",
	remove: "Remove"
}), l("components/bk-avatar", { de: () => import("./chunks/bk-avatar-DiCfMCU4.js") });
// dist/components/bk-avatar.js
var _ = {
	online: "success",
	away: "warning",
	busy: "danger",
	offline: "neutral"
}, v = {
	online: "check",
	away: "schedule",
	busy: "remove",
	offline: void 0
};
function y(e) {
	let t = e.replace(/@.*/, "").trim().split(/[\s._-]+/).filter(Boolean);
	return t.length ? (t.length === 1 ? t[0].slice(0, 1) : t[0][0] + t[t.length - 1][0]).toUpperCase() : "";
}
var b = class extends r {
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
	slots = new c(this);
	constructor() {
		super(), this.name = "", this.size = "md", this.shape = "circle", this.active = !1, this.decorative = !1, this.failed = !1;
	}
	static styles = [
		m,
		h,
		f,
		i`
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
    ${p} { --_bk-hue-bg: var(--_bk-hue-soft); --_bk-hue-fg: var(--_bk-hue-text); }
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
	setGroupPlace(e) {
		let t = this.internals.states;
		e.hidden ? t.add("group-hidden") : t.delete("group-hidden"), t.add("group-layer"), o(this, { "--_bk-avatar-layer": String(e.layer) }), !!e.inAction !== this.inAction && (this.inAction = !!e.inAction, this.requestUpdate());
	}
	inAction = !1;
	get groupHidden() {
		return this.internals.states.has("group-hidden");
	}
	willUpdate(e) {
		e.has("src") && (this.failed = !1), e.has("name") && o(this, { "--_bk-hue-h": String(g(this.name)) });
		let t = this.internals, n = this.decorative || this.inAction;
		t.ariaHidden = n ? "true" : null, t.role = n ? null : "img";
		let r = this.status ? this.i18n.t(`presence_${this.status}`) : "", i = this.active ? this.i18n.t("avatarActive") : "";
		t.ariaLabel = n ? null : [
			this.name || this.i18n.t("avatar"),
			r,
			i
		].filter(Boolean).join(", ");
	}
	get small() {
		return this.size === "xs" || this.size === "sm";
	}
	render() {
		let r = y(this.name);
		return t`${s(this.slots, r ? t`<span class="initials" part="initials" aria-hidden="true" data-initials=${r}></span>` : t`<bk-icon name="person"></bk-icon>`)}
      ${this.src && !this.failed ? t`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => this.failed = !0} />` : n}
      ${this.status ? t`<bk-status-dot class="status" part="status" tone=${_[this.status]}
        variant=${this.status === "offline" ? "ring" : "solid"} icon=${e(this.small ? void 0 : v[this.status])}></bk-status-dot>` : n}`;
	}
};
a("bk-avatar", b);
export { b as BkAvatar };
