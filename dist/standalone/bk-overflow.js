import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/popover-base-D8paZPxD.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/chevron-right-Bzx5RJhM.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/external-C2e7NaNp.js";
import "./chunks/menu-CGA_d85t.js";
import "./bk-menu-label.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./bk-menu-list.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/counter-x-tcrjcZ.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/dictation-BC6kj0Z7.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/mic-CPhzOPNU.js";
import "./chunks/search-Chl_61WE.js";
import "./chunks/stop-BcX0bdO0.js";
import "./chunks/visibility-CJ-I0AYq.js";
import "./chunks/visibility-off-BhBOA_mj.js";
import "./chunks/bk-input-text-Cxm3jutJ.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/warning-Bdzw586k.js";
import "./bk-status-dot.js";
import "./chunks/image-DcNEJc8Y.js";
import "./chunks/person-CMs4L3gV.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/schedule-D9xA-iaL.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-DAlKN8fk.js";
import "./chunks/options-CC4ffUE9.js";
import "./chunks/scroll-CoHdMkkf.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/if-defined-Cl56BkEC.js";
import { c as a, l as o, t as s } from "./chunks/i18n-Bmm0-lrE.js";
import { a as c, i as l, o as u, t as d } from "./chunks/define-C0eNrWwq.js";
import { t as f } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import { n as p } from "./chunks/events-CslF_ewR.js";
import "./bk-menu-divider.js";
import "./chunks/more-horiz-Wcbqp5XR.js";
// dist/i18n/parts/load/components/bk-overflow.js
o("en", "components/bk-overflow", {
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
}), a("components/bk-overflow", { de: () => import("./chunks/bk-overflow-B0SUt-gb.js") });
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
	resizer = u(() => this.schedule());
	entryChanges = c(() => this.requestUpdate());
	itemSizes = u((e) => {
		e.some((e) => !e.target.hidden && Math.abs((e.borderBoxSize[0]?.inlineSize ?? 0) - (this.widths.get(e.target) ?? 0)) > .5) && this.schedule();
	});
	widths = /* @__PURE__ */ new Map();
	frame = 0;
	hiding = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.size = "md", this.variant = "ghost", this.overflowed = [];
	}
	static styles = [f, r`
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
		return [...l(this)?.children ?? []].filter((e) => e.slot === "menu" && /^bk-menu-(item|divider)$/.test(e.localName));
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
		let n = this.items, r = parseFloat(getComputedStyle(e).columnGap) || 0, i = n.map((e) => e.getBoundingClientRect().width);
		this.itemSizes.disconnect(), this.widths.clear(), n.forEach((e, t) => {
			this.widths.set(e, i[t]), this.itemSizes.observe(e);
		});
		let a = t.getBoundingClientRect().width + r, o = this.clientWidth - (this.entries.length ? a : 0), s = i.reduce((e, t) => e + t, 0) + r * Math.max(0, n.length - 1), c = [];
		if (o > 0 && s > o) {
			let e = this.clientWidth - a, t = n.map((e, t) => ({
				i: t,
				p: Number(e.dataset.overflowPriority) || 1
			})).sort((e, t) => t.p - e.p || e.i - t.i), o = /* @__PURE__ */ new Set(), s = 0;
			for (let { i: n } of t) {
				let t = s + (o.size ? r : 0) + i[n];
				t > e || (o.add(n), s = t);
			}
			c = n.filter((e, t) => !o.has(t));
		}
		let l = c.find((e) => e.matches(":focus-within"));
		for (let e of c) e.hidden = !0, this.hiding.add(e);
		l && t.querySelector("bk-button")?.focus(), (c.length !== this.overflowed.length || c.some((e, t) => e !== this.overflowed[t])) && (this.overflowed = c);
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
		let n = this.overflowed, r = this.entries;
		return e`<div class="row" part="base"><slot @slotchange=${() => this.schedule()}></slot>
      <bk-menu class="more ${n.length || r.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onSelect}>
        <bk-button slot="trigger" variant=${this.variant} size=${this.size} icon="more-horiz" label=${this.moreLabel || this.i18n.t("more")}></bk-button>
        ${n.map((t, n) => e`<bk-menu-item value=${String(n)} icon=${i(t.getAttribute("icon") ?? void 0)}
          href=${i(t.getAttribute("href") ?? void 0)} ?disabled=${t.hasAttribute("disabled")}
          disabled-reason=${i(t.getAttribute("disabled-reason") || void 0)}>${this.nameOf(t)}</bk-menu-item>`)}
        ${n.length && r.length ? e`<bk-menu-divider></bk-menu-divider>` : t}
        ${r.map((t, n) => t.localName === "bk-menu-divider" ? e`<bk-menu-divider></bk-menu-divider>` : e`<bk-menu-item value=${`m${n}`} icon=${i(t.getAttribute("icon") ?? void 0)} tone=${i(t.getAttribute("tone") ?? void 0)}
          href=${i(t.getAttribute("href") ?? void 0)} ?disabled=${t.hasAttribute("disabled")}
          disabled-reason=${i(t.getAttribute("disabled-reason") || void 0)}>${this.nameOf(t)}</bk-menu-item>`)}
      </bk-menu>
    </div>`;
	}
};
d("bk-overflow", h);
export { h as BkOverflow };
