import "./chunks/tokens-B-dk20vn.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/popover-base-Cc4mOS0M.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/external-Cdc4yXet.js";
import "./chunks/menu-BZBIsRxP.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-list.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/counter-bf8MWQdA.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/dictation-DfJjPFry.js";
import "./chunks/late-BamYK50P.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-Cv5oJjUT.js";
import "./chunks/text-field-BPU5gf4L.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/bk-input-text-D6gLJV-J.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-BR7lDvXv.js";
import "./chunks/options-DRo51mf9.js";
import "./chunks/scroll-BpNiWY0n.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, l, t as s } from "./chunks/i18n-CkStqZHT.js";
import { a, i, o, t as d } from "./chunks/define-Bsyxro1s.js";
import { t as f } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import { n as p } from "./chunks/events-CslF_ewR.js";
import "./bk-menu-divider.js";
import "./chunks/more-horiz-DbYmNhZe.js";
// dist/i18n/parts/load/components/bk-overflow.js
l("en", "components/bk-overflow", {
	mainNavigation: "Main navigation",
	maskIncomplete: "Enter the complete value.",
	menu: "Menu",
	menuBar: "Menu bar",
	menuFilter: "Filter",
	menuItemRemove: "Remove {item}",
	menuItemRemoveHint: "Press Delete to remove",
	menuNoMatches: "No matches",
	messageFromAssistant: "Assistant",
	messageFromSystem: "System",
	messageFromUser: "You",
	messageLabel: "{author}, {time}",
	messageNotSent: "Not sent",
	messageRail: "Your messages",
	messageRailItem: "{time}: {text}",
	messageRetry: "Retry",
	messageSending: "Sending…",
	messageWriting: "Writing…",
	meter: "Meter",
	modelCounter: "{index} of {total}",
	modelError: "Cannot load the model.",
	modelLoading: "Loading the model…",
	modelStatus: "{index} of {total} · {name}",
	modelUnavailable: "Cannot show 3D models on this page.",
	modelViewer: "3D view",
	modelViewerHelp: "Drag the model, or turn and tilt it with the arrow keys. Scroll or press Plus and Minus to zoom. Home resets the view.",
	modelViewerStepHelp: "Page Up and Page Down show the previous or next model.",
	monthInvalid: "Enter a valid month.",
	monthOverflow: "Select {month} or earlier.",
	monthUnderflow: "Select {month} or later.",
	more: "More",
	moreCount: {
		one: "Show {count} more person",
		other: "Show {count} more people"
	},
	moreInformation: "More information",
	morePeople: "More people",
	moveWindow: "Move window",
	mute: "Mute"
}), c("components/bk-overflow", { de: () => import("./chunks/bk-overflow-D8ybDUiG.js") });
// dist/components/bk-overflow.js
var m = [
	"slot",
	"value",
	"tone",
	"href",
	"disabled",
	"disabled-reason",
	"aria-label",
	"label",
	"icon"
], h = class extends n {
	static properties = {
		moreLabel: { attribute: "more-label" },
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		overflowed: { state: !0 }
	};
	i18n = new s(this);
	resizer = o(() => this.schedule());
	entryChanges = a(() => this.requestUpdate());
	itemSizes = o((e) => {
		e.some((e) => !e.target.hidden && Math.abs((e.borderBoxSize[0]?.inlineSize ?? 0) - (this.widths.get(e.target) ?? 0)) > .5) && this.schedule();
	});
	widths = /* @__PURE__ */ new Map();
	frame = 0;
	hiding = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.size = "md", this.variant = "ghost", this.overflowed = [];
	}
	static styles = [f, u`
    :host { display: block; min-inline-size: 0; position: relative; }
    .row { display: flex; align-items: center; gap: var(--bk-overflow-gap, var(--bk-space-cluster)); min-inline-size: 0; }
    ::slotted(*) { flex: none; }
    /* Without items in the menu the button keeps its room for measuring but does not show. */
    .more { flex: none; display: flex; }
    .more.off { position: absolute; inset-block-start: 0; inset-inline-end: 0; visibility: hidden; pointer-events: none; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.resizer.observe(this), this.entryChanges.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributeFilter: m
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.resizer.disconnect(), this.entryChanges.disconnect(), this.itemSizes.disconnect(), cancelAnimationFrame(this.frame);
	}
	updated(e) {
		super.updated(e), this.schedule();
	}
	get items() {
		return [...this.children].filter((e) => e instanceof HTMLElement && e.slot !== "menu" && (!e.hidden || this.hiding.has(e)));
	}
	get entries() {
		return [...i(this)?.children ?? []].filter((e) => e.slot === "menu" && /^bk-menu-(item|divider)$/.test(e.localName));
	}
	schedule() {
		this.frame ||= requestAnimationFrame(() => {
			this.frame = 0, this.measure();
		});
	}
	measure() {
		let e = this.renderRoot.querySelector(".row"), t = this.renderRoot.querySelector(".more");
		if (!e || !t) return;
		for (let e of this.hiding) e.hidden = !1;
		this.hiding.clear();
		let n = this.items, u = parseFloat(getComputedStyle(e).columnGap) || 0, r = n.map((e) => e.getBoundingClientRect().width);
		this.itemSizes.disconnect(), this.widths.clear(), n.forEach((e, t) => {
			this.widths.set(e, r[t]), this.itemSizes.observe(e);
		});
		let c = t.getBoundingClientRect().width + u, l = this.clientWidth - (this.entries.length ? c : 0), s = r.reduce((e, t) => e + t, 0) + u * Math.max(0, n.length - 1), a = [];
		if (l > 0 && s > l) {
			let e = this.clientWidth - c, t = n.map((e, t) => ({
				i: t,
				p: Number(e.dataset.overflowPriority) || 1
			})).sort((e, t) => t.p - e.p || e.i - t.i), l = /* @__PURE__ */ new Set(), s = 0;
			for (let { i: n } of t) {
				let t = s + (l.size ? u : 0) + r[n];
				t > e || (l.add(n), s = t);
			}
			a = n.filter((e, t) => !l.has(t));
		}
		let i = a.find((e) => e.matches(":focus-within"));
		for (let e of a) e.hidden = !0, this.hiding.add(e);
		i && t.querySelector("bk-button")?.focus(), (a.length !== this.overflowed.length || a.some((e, t) => e !== this.overflowed[t])) && (this.overflowed = a);
	}
	nameOf(e) {
		return e.getAttribute("aria-label") || e.getAttribute("label") || (e.textContent ?? "").replace(/\s+/g, " ").trim();
	}
	onSelect = (e) => {
		e.stopPropagation();
		let t = String(e.detail.value);
		if (t.startsWith("m")) {
			let n = this.entries[Number(t.slice(1))];
			n && !p(this, "select", {
				value: n.getAttribute("value") ?? "",
				item: n
			}, !0) && e.preventDefault();
			return;
		}
		let n = this.overflowed[Number(t)];
		n && (n.hasAttribute("href") || n.click());
	};
	render() {
		let n = this.overflowed, u = this.entries;
		return e`<div class="row" part="base"><slot @slotchange=${() => this.schedule()}></slot>
      <bk-menu class="more ${n.length || u.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onSelect}>
        <bk-button slot="trigger" variant=${this.variant} size=${this.size} icon="more-horiz" label=${this.moreLabel || this.i18n.t("more")}></bk-button>
        ${n.map((t, n) => e`<bk-menu-item value=${String(n)} icon=${r(t.getAttribute("icon") ?? void 0)}
          href=${r(t.getAttribute("href") ?? void 0)} ?disabled=${t.hasAttribute("disabled")}
          disabled-reason=${r(t.getAttribute("disabled-reason") || void 0)}>${this.nameOf(t)}</bk-menu-item>`)}
        ${n.length && u.length ? e`<bk-menu-divider></bk-menu-divider>` : t}
        ${u.map((t, n) => t.localName === "bk-menu-divider" ? e`<bk-menu-divider></bk-menu-divider>` : e`<bk-menu-item value=${`m${n}`} icon=${r(t.getAttribute("icon") ?? void 0)} tone=${r(t.getAttribute("tone") ?? void 0)}
          href=${r(t.getAttribute("href") ?? void 0)} ?disabled=${t.hasAttribute("disabled")}
          disabled-reason=${r(t.getAttribute("disabled-reason") || void 0)}>${this.nameOf(t)}</bk-menu-item>`)}
      </bk-menu>
    </div>`;
	}
};
d("bk-overflow", h);
export { h as BkOverflow };
