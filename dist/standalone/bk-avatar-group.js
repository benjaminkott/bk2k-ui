import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/warning-Bdzw586k.js";
import "./bk-status-dot.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/image-DcNEJc8Y.js";
import "./chunks/person-CMs4L3gV.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/schedule-D9xA-iaL.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/light-styles-mJ1Tgbv6.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/drag-PeKtBzQF.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/handle-menu-pJM-bGak.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/popover-base-BABfAs2S.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./bk-kbd.js";
import "./chunks/chevron-right-Bzx5RJhM.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/external-C2e7NaNp.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/menu-CGA_d85t.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./bk-menu-list.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/counter-x-tcrjcZ.js";
import "./chunks/dictation-BC6kj0Z7.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/mic-CPhzOPNU.js";
import "./chunks/search-Chl_61WE.js";
import "./chunks/stop-BcX0bdO0.js";
import "./chunks/visibility-CJ-I0AYq.js";
import "./chunks/visibility-off-BhBOA_mj.js";
import "./chunks/bk-input-text-Cxm3jutJ.js";
import "./bk-skeleton.js";
import "./chunks/match-DAlKN8fk.js";
import "./chunks/options-CC4ffUE9.js";
import "./chunks/scroll-CoHdMkkf.js";
import "./bk-menu.js";
import "./chunks/keyboard-C9VW1h89.js";
import "./bk-menu-context.js";
import "./bk-sortable.js";
import "./chunks/scope-DQL8ZmwS.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/if-defined-Cl56BkEC.js";
import { t as a } from "./chunks/define-C0eNrWwq.js";
import { c as o, l as s, t as c } from "./chunks/i18n-Bmm0-lrE.js";
import { t as l } from "./chunks/styles-QZza-cKi.js";
import { t as u } from "./chunks/host-vars-B8vg3QrR.js";
import "./bk-avatar.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-popover.js";
// dist/i18n/parts/load/components/bk-avatar-group.js
s("en", "components/bk-avatar-group", {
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
}), o("components/bk-avatar-group", { de: () => import("./chunks/bk-avatar-group-DyYVzHL3.js") });
// dist/components/bk-avatar-group.js
var d = "a[href], button, bk-button, [role=button], [role=link]", f = class extends n {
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
	static styles = [l, r`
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
    .list { display: block; min-inline-size: var(--bk-popup-min-width, 12rem); }
    @media (forced-colors: active) { .more { border: var(--bk-border-width) solid ButtonText; } }
  `];
	i18n = new c(this);
	avatars = [];
	inAction = !1;
	connectedCallback() {
		super.connectedCallback();
		let e = !!this.parentElement?.closest(d);
		e !== this.inAction && (this.inAction = e, this.layout());
	}
	willUpdate(e) {
		e.has("max") && this.layout(), e.has("label") && (this.internals.role = this.label ? "group" : null, this.internals.ariaLabel = this.label || null);
	}
	onSlot(e) {
		this.avatars = e.target.assignedElements().filter((e) => e.localName === "bk-avatar"), this.layout();
	}
	layout() {
		let { avatars: e } = this, t = this.max ?? 1e400;
		e.forEach((n, r) => n.setGroupPlace?.({
			hidden: r >= t,
			layer: e.length - r,
			inAction: this.inAction
		})), this.hiddenCount = Math.max(0, e.length - t), u(this, { "--_bk-avatar-group-size": `var(--bk-avatar-size, var(--bk-avatar-size-${e[0]?.getAttribute("size") || "md"}))` }), this.requestUpdate();
	}
	render() {
		let n = this.avatars.filter((e) => e.groupHidden), r = this.hiddenCount;
		return r && this.inAction ? e`<slot @slotchange=${this.onSlot}></slot><span class="more count" part="more" aria-hidden="true" data-count=${`+${r}`}></span>` : e`<slot @slotchange=${this.onSlot}></slot>${r ? e`<bk-popover label=${this.i18n.t("morePeople")}>
          <button slot="trigger" class="more" part="more" type="button"
            aria-label=${this.i18n.t("moreCount", { count: this.hiddenCount })}>+${this.hiddenCount}</button>
          <bk-item-group class="list" part="list" label=${this.i18n.t("morePeople")}>
            ${n.map((t) => e`<bk-item description=${i(t.status ? this.i18n.t(`presence_${t.status}`) : void 0)}>
              <bk-avatar slot="start" size="sm" decorative name=${t.name} src=${i(t.src)} hue=${i(t.hue)} shape=${t.shape}
                status=${i(t.status)}></bk-avatar>${t.name}</bk-item>`)}
          </bk-item-group>
        </bk-popover>` : t}`;
	}
};
a("bk-avatar-group", f);
export { f as BkAvatarGroup };
