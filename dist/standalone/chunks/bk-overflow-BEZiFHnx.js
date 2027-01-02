import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { $ as e, Q as t, X as n, _, at as i, c, et as o, lt as s, nt as a, q as l, t as f } from "./base-BHYrK8c5.js";
import { st as d } from "./common-DByvcmBg.js";
import { u } from "./parts-wdcVs4U-.js";
import { _ as p } from "./state-C5jUTwtS.js";
import "./icons-shared-D12Y9uf9.js";
// dist/internal/late/bk-overflow.js
var m = {
	"bk-menu": () => import("../bk-menu.js"),
	"bk-menu-item": () => import("../bk-menu-item.js"),
	"bk-menu-divider": () => import("../bk-menu-divider.js")
};
// dist/i18n/parts/en/components/bk-overflow.js
c("en", "components/bk-overflow", {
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
], g = new u(m, "bk-menu", "bk-menu-item", "bk-menu-divider"), r = class extends n {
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
	i18n = new f(this);
	resizer = o(() => this.schedule());
	entryChanges = e(() => this.requestUpdate());
	itemSizes = o((e) => {
		e.some((e) => !e.target.hidden && Math.abs((e.borderBoxSize[0]?.inlineSize ?? 0) - (this.widths.get(e.target) ?? 0)) > .5) && this.schedule();
	});
	widths = /* @__PURE__ */ new Map();
	frame = 0;
	hiding = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.size = "md", this.variant = "ghost", this.overflowed = [];
	}
	static styles = [_, s`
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
		return [...t(this)?.children ?? []].filter((e) => e.slot === "menu" && /^bk-menu-(item|divider)$/.test(e.localName));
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
		let n = this.items, _ = parseFloat(getComputedStyle(e).columnGap) || 0, i = n.map((e) => e.getBoundingClientRect().width);
		this.itemSizes.disconnect(), this.widths.clear(), n.forEach((e, t) => {
			this.widths.set(e, i[t]), this.itemSizes.observe(e);
		});
		let c = t.getBoundingClientRect().width + _, o = this.clientWidth - (this.entries.length ? c : 0), s = i.reduce((e, t) => e + t, 0) + _ * Math.max(0, n.length - 1), a = [];
		if (o > 0 && s > o) {
			let e = this.clientWidth - c, t = n.map((e, t) => ({
				i: t,
				p: Number(e.dataset.overflowPriority) || 1
			})).sort((e, t) => t.p - e.p || e.i - t.i), o = /* @__PURE__ */ new Set(), s = 0;
			for (let { i: n } of t) {
				let t = s + (o.size ? _ : 0) + i[n];
				t > e || (o.add(n), s = t);
			}
			a = n.filter((e, t) => !o.has(t));
		}
		let l = a.find((e) => e.matches(":focus-within"));
		for (let e of a) e.hidden = !0, this.hiding.add(e);
		l && t.querySelector("bk-button")?.focus(), (a.length !== this.overflowed.length || a.some((e, t) => e !== this.overflowed[t])) && (this.overflowed = a);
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
		let e = this.overflowed, t = this.entries;
		return (e.length || t.length) && g.start(), i`<div class="row" part="base"><slot @slotchange=${() => this.schedule()}></slot>
      <bk-menu class="more ${e.length || t.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onSelect}>
        <bk-button slot="trigger" variant=${this.variant} size=${this.size} icon="more-horiz" label=${this.moreLabel || this.i18n.t("more")}></bk-button>
        ${e.map((e, t) => i`<bk-menu-item value=${String(t)} icon=${d(e.getAttribute("icon") ?? void 0)}
          href=${d(e.getAttribute("href") ?? void 0)} ?disabled=${e.hasAttribute("disabled")}
          disabled-reason=${d(e.getAttribute("disabled-reason") || void 0)}>${this.nameOf(e)}</bk-menu-item>`)}
        ${e.length && t.length ? i`<bk-menu-divider></bk-menu-divider>` : a}
        ${t.map((e, t) => e.localName === "bk-menu-divider" ? i`<bk-menu-divider></bk-menu-divider>` : i`<bk-menu-item value=${`m${t}`} icon=${d(e.getAttribute("icon") ?? void 0)} tone=${d(e.getAttribute("tone") ?? void 0)}
          href=${d(e.getAttribute("href") ?? void 0)} ?disabled=${e.hasAttribute("disabled")}
          disabled-reason=${d(e.getAttribute("disabled-reason") || void 0)}>${this.nameOf(e)}</bk-menu-item>`)}
      </bk-menu>
    </div>`;
	}
};
l("bk-overflow", r);
export { r as t };
