import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import "./hue-BPCeYutM.js";
import "./icons-shared-BTLH2kHh.js";
import "./../bk-status-dot.js";
import { K as e, U as a, Y as n, Z as r, _ as i, c, ct as o, it as s, t, tt as l } from "./base-DaKMC_vQ.js";
import { st as d } from "./common-B4VP6NqQ.js";
import { u, v as f } from "./parts-BT-EPJbj.js";
import "../bk-avatar.js";
// dist/internal/late/bk-avatar-group.js
var p = {
	"bk-popover": () => import("../bk-popover.js"),
	"bk-item-group": () => import("../bk-item-group.js"),
	"bk-item": () => import("../bk-item.js")
};
// dist/i18n/parts/en/components/bk-avatar-group.js
c("en", "components/bk-avatar-group", {
	more: "More",
	moreCount: {
		one: "Show {count} more person",
		other: "Show {count} more people"
	},
	morePeople: "More people",
	presence_away: "away",
	presence_busy: "busy",
	presence_offline: "offline",
	presence_online: "online"
});
// dist/components/bk-avatar-group.js
var m = "a[href], button, bk-button, [role=button], [role=link]", h = new u(p, "bk-popover", "bk-item-group", "bk-item"), g = class extends n {
	static properties = {
		max: { type: Number },
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		hiddenCount: { state: !0 }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.variant = "stack", this.hiddenCount = 0;
	}
	static styles = [i, o`
    /* Earlier avatars sit on top (z-index from layout()), so their initials stay readable. */
    :host { display: inline-flex; align-items: center; isolation: isolate; --_bk-avatar-group-overlap: var(--bk-avatar-group-overlap, calc(-0.15 * var(--_bk-avatar-group-size, var(--bk-avatar-size-md)))); }
    :host([variant="spread"]) { --_bk-avatar-group-overlap: 0px; gap: var(--bk-avatar-group-gap, var(--bk-space-1)); }
    ::slotted(bk-avatar) { box-shadow: var(--_bk-avatar-active-shadow, 0 0 0 var(--bk-space-0) var(--bk-avatar-ring, transparent)), var(--bk-ring-separator); }
    /* An active avatar lies on top, so its ring shows in full. */
    ::slotted(bk-avatar[active]) { z-index: 100 !important; }
    :host(:not([variant="spread"])) ::slotted(bk-avatar:not(:first-child)) { margin-inline-start: var(--_bk-avatar-group-overlap); }
    bk-popover { display: contents; }
    .more {
      all: unset; box-sizing: border-box; cursor: pointer;
      display: inline-grid; place-items: center; min-width: var(--_bk-avatar-group-size, var(--bk-avatar-size-md)); height: var(--_bk-avatar-group-size, var(--bk-avatar-size-md)); padding: 0 var(--bk-space-1-5); margin-inline-start: var(--_bk-avatar-group-overlap);
      border-radius: var(--bk-radius-full); background: var(--bk-avatar-group-more-bg, var(--bk-surface-3)); color: var(--bk-avatar-group-more-fg, var(--bk-text-muted));
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); box-shadow: 0 0 0 var(--bk-space-0) var(--bk-avatar-ring, transparent), var(--bk-ring-separator);
      position: relative;
    }
    /* The hit area reaches --bk-target-min, also for a small "+N". */
    .more::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    /* Hover and press lie over the surface of the button, as an overlay. */
    @media (hover: hover) { .more:hover { color: var(--bk-text); background-image: linear-gradient(var(--bk-hover), var(--bk-hover)); } }
    .more:active { background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)); }
    /* In a button or a link: the count only, the control around it shows hover, press and focus. */
    .count { cursor: inherit; }
    /* The number is generated content, in the flow of the circle (not the hit area of the "+N" button). */
    .count::before { content: attr(data-count); position: static; inset: auto; }
    @media (hover: hover) { .count:hover { color: var(--bk-avatar-group-more-fg, var(--bk-text-muted)); background-image: none; } }
    .count:active { background-image: none; }
    .more:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The list loads late: until then only the "+N" shows. */
    bk-popover:not(:defined) > .list { display: none; }
    .list { display: block; min-inline-size: var(--bk-popup-min-width, 12rem); }
    @media (forced-colors: active) { .more { border: var(--bk-border-width) solid ButtonText; } }
  `];
	i18n = new t(this);
	children$ = new a(this);
	avatars = [];
	inAction = !1;
	connectedCallback() {
		super.connectedCallback();
		let e = !!this.parentElement?.closest(m);
		e !== this.inAction && (this.inAction = e, this.requestUpdate());
	}
	willUpdate(e) {
		this.layout(), e.has("label") && (this.internals.role = this.label ? "group" : null, this.internals.ariaLabel = this.label || null);
	}
	onSlot() {
		this.children$.changed && this.requestUpdate();
	}
	layout() {
		let e = [...r(this)?.children ?? []].filter((e) => e.localName === "bk-avatar" && !e.slot);
		this.avatars = e;
		let a = this.max ?? 1e400;
		e.forEach((n, r) => n.setGroupPlace?.({
			hidden: r >= a,
			layer: e.length - r,
			inAction: this.inAction
		})), this.hiddenCount = Math.max(0, e.length - a), f(this, { "--_bk-avatar-group-size": `var(--bk-avatar-size, var(--bk-avatar-size-${e[0]?.getAttribute("size") || "md"}))` });
	}
	async settling() {
		this.hiddenCount && !this.inAction && await h.start();
	}
	render() {
		let e = this.avatars.filter((e) => e.groupHidden), a = this.hiddenCount;
		return a && this.inAction ? s`<slot @slotchange=${this.onSlot}></slot><span class="more count" part="more" aria-hidden="true" data-count=${`+${a}`}></span>` : (a && h.start(), s`<slot @slotchange=${this.onSlot}></slot>${a ? s`<bk-popover label=${this.i18n.t("morePeople")}>
          <button slot="trigger" class="more" part="more" type="button"
            aria-label=${this.i18n.t("moreCount", { count: this.hiddenCount })}>+${this.hiddenCount}</button>
          <bk-item-group class="list" part="list" label=${this.i18n.t("morePeople")}>
            ${e.map((e) => s`<bk-item description=${d(e.status ? this.i18n.t(`presence_${e.status}`) : void 0)}>
              <bk-avatar slot="start" size="sm" decorative name=${e.name} src=${d(e.src)} hue=${d(e.hue)} shape=${e.shape}
                status=${d(e.status)}></bk-avatar>${e.name}</bk-item>`)}
          </bk-item-group>
        </bk-popover>` : l}`);
	}
};
e("bk-avatar-group", g);
export { g as t };
