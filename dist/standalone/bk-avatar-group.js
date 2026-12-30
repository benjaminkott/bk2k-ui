import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/light-styles-mJ1Tgbv6.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/drag-DfZO4OpH.js";
import "./chunks/late-BamYK50P.js";
import "./chunks/handle-menu-CG3wRW3n.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/popover-base-Cc4mOS0M.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./bk-kbd.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/external-Cdc4yXet.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/menu-BZBIsRxP.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-divider.js";
import "./bk-menu-list.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/counter-bf8MWQdA.js";
import "./chunks/dictation-DfJjPFry.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-Cv5oJjUT.js";
import "./chunks/text-field-BPU5gf4L.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/bk-input-text-D6gLJV-J.js";
import "./bk-skeleton.js";
import "./chunks/match-BR7lDvXv.js";
import "./chunks/options-DRo51mf9.js";
import "./chunks/scroll-BpNiWY0n.js";
import "./bk-menu.js";
import "./chunks/keyboard-BhYZd5Hm.js";
import "./bk-menu-context.js";
import "./chunks/arrow-back-BiOOzjab.js";
import "./chunks/arrow-down-CaU2LOAq.js";
import "./chunks/arrow-forward-BjmV60AD.js";
import "./chunks/arrow-up-BebhA1Kr.js";
import "./chunks/vertical-align-bottom-ASaW2-HM.js";
import "./chunks/vertical-align-top-Bsvyx3jM.js";
import "./bk-sortable.js";
import "./chunks/scope-CMT3wj2Y.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as e } from "./chunks/define-Bsyxro1s.js";
import { c, l, t as o } from "./chunks/i18n-CkStqZHT.js";
import { t as s } from "./chunks/styles-BzahBZEO.js";
import { t as r } from "./chunks/host-vars-DdccxEVF.js";
import "./bk-avatar.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-popover.js";
// dist/i18n/parts/load/components/bk-avatar-group.js
l("en", "components/bk-avatar-group", {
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
}), c("components/bk-avatar-group", { de: () => import("./chunks/bk-avatar-group-Arq28Lly.js") });
// dist/components/bk-avatar-group.js
var d = "a[href], button, bk-button, [role=button], [role=link]", f = class extends t {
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
	static styles = [s, u`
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
	i18n = new o(this);
	avatars = [];
	inAction = !1;
	connectedCallback() {
		super.connectedCallback();
		let a = !!this.parentElement?.closest(d);
		a !== this.inAction && (this.inAction = a, this.layout());
	}
	willUpdate(a) {
		a.has("max") && this.layout(), a.has("label") && (this.internals.role = this.label ? "group" : null, this.internals.ariaLabel = this.label || null);
	}
	onSlot(a) {
		this.avatars = a.target.assignedElements().filter((a) => a.localName === "bk-avatar"), this.layout();
	}
	layout() {
		let { avatars: a } = this, n = this.max ?? 1e400;
		a.forEach((t, u) => t.setGroupPlace?.({
			hidden: u >= n,
			layer: a.length - u,
			inAction: this.inAction
		})), this.hiddenCount = Math.max(0, a.length - n), r(this, { "--_bk-avatar-group-size": `var(--bk-avatar-size, var(--bk-avatar-size-${a[0]?.getAttribute("size") || "md"}))` }), this.requestUpdate();
	}
	render() {
		let t = this.avatars.filter((a) => a.groupHidden), u = this.hiddenCount;
		return u && this.inAction ? a`<slot @slotchange=${this.onSlot}></slot><span class="more count" part="more" aria-hidden="true" data-count=${`+${u}`}></span>` : a`<slot @slotchange=${this.onSlot}></slot>${u ? a`<bk-popover label=${this.i18n.t("morePeople")}>
          <button slot="trigger" class="more" part="more" type="button"
            aria-label=${this.i18n.t("moreCount", { count: this.hiddenCount })}>+${this.hiddenCount}</button>
          <bk-item-group class="list" part="list" label=${this.i18n.t("morePeople")}>
            ${t.map((n) => a`<bk-item description=${i(n.status ? this.i18n.t(`presence_${n.status}`) : void 0)}>
              <bk-avatar slot="start" size="sm" decorative name=${n.name} src=${i(n.src)} hue=${i(n.hue)} shape=${n.shape}
                status=${i(n.status)}></bk-avatar>${n.name}</bk-item>`)}
          </bk-item-group>
        </bk-popover>` : n}`;
	}
};
e("bk-avatar-group", f);
export { f as BkAvatarGroup };
