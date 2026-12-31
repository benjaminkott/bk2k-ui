import "./tokens-B-dk20vn.js";
import "./link--LWXu_Hm.js";
import "./layout-C9YVmIWa.js";
import "./loading-DJ3qrupp.js";
import "./slots-C2tjcZWf.js";
import "./resolve-length-CwcuUiH_.js";
import "./anchor-Dv7Zhfv4.js";
import "./registry-BWY8tU_Q.js";
import "./bk-icon-B8wE5OBX.js";
import "./../bk-spinner.js";
import "./shortcuts-ZyR_YE_q.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BFiXnMTZ.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./label-DmUQDmlB.js";
import { a as e, n as t, u as n } from "./lit-CE6ENMV5.js";
import { c, i, o, s, t as a } from "./define-DhPnT8na.js";
import { t as r } from "./if-defined-Jy3ojgpy.js";
import { c as l, t as u } from "./i18n-CZhU98gG.js";
import { t as d } from "./styles-BzahBZEO.js";
import "../bk-button.js";
import { t as f } from "./late-BS7koCCb.js";
import { n as p } from "./events-CslF_ewR.js";
import "./more-horiz-DbYmNhZe.js";
// dist/internal/late/bk-overflow.js
var m = {
	"bk-menu": () => import("../bk-menu.js"),
	"bk-menu-item": () => import("../bk-menu-item.js"),
	"bk-menu-divider": () => import("../bk-menu-divider.js")
};
// dist/i18n/parts/en/components/bk-overflow.js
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
});
// dist/components/bk-overflow.js
var h = [
	"slot",
	"value",
	"tone",
	"href",
	"disabled",
	"disabled-reason",
	"aria-label",
	"label",
	"icon"
], g = new f(m, "bk-menu", "bk-menu-item", "bk-menu-divider"), _ = class extends i {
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
	i18n = new u(this);
	resizer = c(() => this.schedule());
	entryChanges = s(() => this.requestUpdate());
	itemSizes = c((e) => {
		e.some((e) => !e.target.hidden && Math.abs((e.borderBoxSize[0]?.inlineSize ?? 0) - (this.widths.get(e.target) ?? 0)) > .5) && this.schedule();
	});
	widths = /* @__PURE__ */ new Map();
	frame = 0;
	hiding = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.size = "md", this.variant = "ghost", this.overflowed = [];
	}
	static styles = [d, n`
    :host { display: block; min-inline-size: 0; position: relative; }
    .row { display: flex; align-items: center; gap: var(--bk-overflow-gap, var(--bk-space-cluster)); min-inline-size: 0; }
    ::slotted(*) { flex: none; }
    /* Without items in the menu the button keeps its room for measuring but does not show. */
    .more { flex: none; display: flex; }
    /* The menu loads late: until then only its button shows. */
    .more:not(:defined) > :not([slot]) { display: none; }
    .more.off { position: absolute; inset-block-start: 0; inset-inline-end: 0; visibility: hidden; pointer-events: none; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.resizer.observe(this), this.entryChanges.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributeFilter: h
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
		return [...o(this)?.children ?? []].filter((e) => e.slot === "menu" && /^bk-menu-(item|divider)$/.test(e.localName));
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
		let n = this.items, c = parseFloat(getComputedStyle(e).columnGap) || 0, i = n.map((e) => e.getBoundingClientRect().width);
		this.itemSizes.disconnect(), this.widths.clear(), n.forEach((e, t) => {
			this.widths.set(e, i[t]), this.itemSizes.observe(e);
		});
		let o = t.getBoundingClientRect().width + c, s = this.clientWidth - (this.entries.length ? o : 0), a = i.reduce((e, t) => e + t, 0) + c * Math.max(0, n.length - 1), r = [];
		if (s > 0 && a > s) {
			let e = this.clientWidth - o, t = n.map((e, t) => ({
				i: t,
				p: Number(e.dataset.overflowPriority) || 1
			})).sort((e, t) => t.p - e.p || e.i - t.i), s = /* @__PURE__ */ new Set(), a = 0;
			for (let { i: n } of t) {
				let t = a + (s.size ? c : 0) + i[n];
				t > e || (s.add(n), a = t);
			}
			r = n.filter((e, t) => !s.has(t));
		}
		let l = r.find((e) => e.matches(":focus-within"));
		for (let e of r) e.hidden = !0, this.hiding.add(e);
		l && t.querySelector("bk-button")?.focus(), (r.length !== this.overflowed.length || r.some((e, t) => e !== this.overflowed[t])) && (this.overflowed = r);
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
	async settling() {
		(this.overflowed.length || this.entries.length) && await g.start();
	}
	render() {
		let n = this.overflowed, c = this.entries;
		return (n.length || c.length) && g.start(), e`<div class="row" part="base"><slot @slotchange=${() => this.schedule()}></slot>
      <bk-menu class="more ${n.length || c.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onSelect}>
        <bk-button slot="trigger" variant=${this.variant} size=${this.size} icon="more-horiz" label=${this.moreLabel || this.i18n.t("more")}></bk-button>
        ${n.map((t, n) => e`<bk-menu-item value=${String(n)} icon=${r(t.getAttribute("icon") ?? void 0)}
          href=${r(t.getAttribute("href") ?? void 0)} ?disabled=${t.hasAttribute("disabled")}
          disabled-reason=${r(t.getAttribute("disabled-reason") || void 0)}>${this.nameOf(t)}</bk-menu-item>`)}
        ${n.length && c.length ? e`<bk-menu-divider></bk-menu-divider>` : t}
        ${c.map((t, n) => t.localName === "bk-menu-divider" ? e`<bk-menu-divider></bk-menu-divider>` : e`<bk-menu-item value=${`m${n}`} icon=${r(t.getAttribute("icon") ?? void 0)} tone=${r(t.getAttribute("tone") ?? void 0)}
          href=${r(t.getAttribute("href") ?? void 0)} ?disabled=${t.hasAttribute("disabled")}
          disabled-reason=${r(t.getAttribute("disabled-reason") || void 0)}>${this.nameOf(t)}</bk-menu-item>`)}
      </bk-menu>
    </div>`;
	}
};
a("bk-overflow", _);
export { _ as t };
