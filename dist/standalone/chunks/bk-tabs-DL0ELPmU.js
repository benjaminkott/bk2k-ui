import "./directive-CwRgozUW.js";
import "./directive-helpers-C4vAJHj5.js";
import "./tokens-CMJc0nX-.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-CABGb7ur.js";
import "./label-Cuj7cYQj.js";
import "./link-D-snaeBO.js";
import "./choice-item-DTel5SFT.js";
import "./close-ARPw07wz.js";
import "./loading-D_ZNj2WS.js";
import "./slots-BtFY2vtW.js";
import "./../bk-spinner.js";
import "./resolve-length-BB4vMBTX.js";
import "./shortcuts-B95c3xJg.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BjBGB8OW.js";
import { a as e, n as t, t as n, u as r } from "./lit-DhzMfPbw.js";
import { t as i } from "./if-defined-Cl56BkEC.js";
import { t as a } from "./repeat-uattpm7y.js";
import { a as o, i as s, o as c, t as l } from "./define-C0eNrWwq.js";
import { i as u, n as d } from "./anchor-CTm-xIGo.js";
import { n as f, t as p } from "./events-CslF_ewR.js";
import { a as m } from "./link--LWXu_Hm.js";
import { c as h, l as g, t as _ } from "./i18n-Bmm0-lrE.js";
import { t as v } from "./state-Dlor7ZAx.js";
import { t as y } from "./late-DPCOhvZi.js";
import { t as b, y as x } from "./styles-QZza-cKi.js";
import { BkTabsItem as S } from "../bk-tabs-item.js";
import { BkTabsPanel as C } from "../bk-tabs-panel.js";
import "../bk-button.js";
import "./bk-icon-S07KCBiH.js";
import { t as w } from "./layout-BF_7AbjF.js";
import { t as T } from "./style-map-B97Ikipr.js";
import { n as E, t as D } from "./scroll-edges-Cw_Uv-eK.js";
import "./add-BTJFC3om.js";
import "./more-horiz-Wcbqp5XR.js";
// dist/internal/late/bk-tabs.js
var O = {
	"bk-menu": () => import("../bk-menu.js"),
	"bk-menu-item": () => import("../bk-menu-item.js")
};
// dist/i18n/parts/load/components/bk-tabs.js
g("en", "components/bk-tabs", {
	menu: "Menu",
	more: "More",
	remove: "Remove",
	tabAdd: "Add tab",
	tabs: "Tabs"
}), h("components/bk-tabs", { de: () => import("./bk-tabs-Dxi_uEXx.js") });
// dist/components/bk-tabs.js
var k = new y(O, "bk-menu", "bk-menu-item"), A = (e, t) => e.value || String(t), j = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		slotAssignment: "manual"
	};
	static properties = {
		value: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		activation: {},
		label: {},
		persistKey: { attribute: "persist-key" },
		addable: {
			type: Boolean,
			reflect: !0
		},
		addLabel: { attribute: "add-label" },
		overflow: {
			reflect: !0,
			useDefault: !0
		},
		overflowed: { state: !0 },
		menuOpen: { state: !0 },
		autoVertical: { state: !0 }
	};
	menuTabs = [];
	stopKey;
	revealed = !1;
	internals = this.attachInternals();
	i18n = new _(this);
	get vertical() {
		return this.orientation === "vertical" || this.orientation === "auto" && this.autoVertical;
	}
	automaticLayout = new w(this, () => {
		let e = this.renderRoot.querySelector(".orientation-probe"), t = !!e && this.clientWidth >= e.getBoundingClientRect().width;
		return () => {
			this.autoVertical = t;
		};
	});
	resizer = c(() => {
		this.measure(), this.orientation === "auto" && this.automaticLayout.request();
	});
	sizes;
	tabs = [];
	panels = [];
	others = [];
	ends = [];
	restored;
	authored;
	stored = new v(this, () => !this.linkMode && this.persistKey && `tabs:${this.persistKey}`, { onChange: (e) => {
		this.authored ??= this.value, e === void 0 ? this.value = this.authored : typeof e == "string" && this.tabs.some((t, n) => !t.disabled && A(t, n) === e) && (this.value = e);
	} });
	observer = o((e) => {
		e.some((e) => e.type === "childList" || e.target.parentElement === this) && this.requestUpdate();
	});
	constructor() {
		super(), this.value = "", this.variant = "underline", this.size = "md", this.orientation = "horizontal", this.autoVertical = !1, this.activation = "automatic", this.overflowed = [], this.menuOpen = !1, this.overflow = "menu", this.addable = !1, this.addEventListener("remove", this.onRemove), this.addEventListener("click", this.onClick), this.addEventListener("beforematch", this.onFound), this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusout", this.onFocusout);
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"value",
				"href",
				"disabled",
				"slot",
				"dot"
			]
		}), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect(), this.resizer.disconnect();
	}
	get linkMode() {
		return this.tabs.some((e) => !!e.href);
	}
	static styles = [
		b,
		x,
		D,
		r`
    .orientation-window { position: absolute; inline-size: 0; block-size: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
    .orientation-probe { display: block; inline-size: var(--bk-tabs-vertical-min, var(--bk-width-narrow)); block-size: 0; }
    /* In a container with a height (a bk-pane) the tabs fill it and hand the rest to the selected panel; otherwise as tall as their content. */
    :host {
      display: flex; flex-direction: column; block-size: 100%; min-height: 0;
      --_bk-tabs-panel-padding: var(--bk-space-4) 0 0;
      /* The variables of one orientation or variant start empty: tabs in a panel of other tabs do not inherit them. */
      --_bk-tab-indicator-block: initial; --_bk-tab-indicator-inline: initial; --_bk-tab-indicator-display: initial;
      --_bk-tab-justify: initial; --_bk-tab-display: initial; --_bk-tab-columns: initial; --_bk-tab-row: initial;
      --_bk-tab-col-mark: initial; --_bk-tab-col-start: initial; --_bk-tab-col-label: initial; --_bk-tab-col-end: initial;
      --_bk-tab-mark-gap: initial; --_bk-tab-column-gap: initial; --_bk-tab-dot-gap: initial;
      --_bk-tab-radius: initial; --_bk-tab-radius-es: initial; --_bk-tab-radius-ee: initial; --_bk-tab-radius-se: initial;
      --_bk-tab-bg-selected: initial; --_bk-tab-fg-selected: initial;
      --_bk-tab-indicator-inset: auto 0 0 0;
      --_bk-tab-indicator-scale: 0.4 1;
      --_bk-tab-h: var(--bk-tabs-tab-height-md, var(--bk-control-md));
      --_bk-tab-px: var(--bk-tabs-tab-padding-md, var(--bk-space-3));
      --_bk-tab-fs: var(--bk-tabs-tab-font-size-md, var(--bk-type-body));
      --_bk-tab-icon: var(--bk-control-icon-md);
    }
    :host([size="sm"]) {
      --_bk-tab-h: var(--bk-tabs-tab-height-sm, var(--bk-control-sm));
      --_bk-tab-px: var(--bk-tabs-tab-padding-sm, var(--bk-space-2));
      --_bk-tab-fs: var(--bk-tabs-tab-font-size-sm, var(--bk-type-small));
      --_bk-tab-icon: var(--bk-control-icon-sm);
    }
    :host([size="lg"]) {
      --_bk-tab-h: var(--bk-tabs-tab-height-lg, var(--bk-control-lg));
      --_bk-tab-px: var(--bk-tabs-tab-padding-lg, var(--bk-space-4));
      --_bk-tab-fs: var(--bk-tabs-tab-font-size-lg, var(--bk-type-lead));
      --_bk-tab-icon: var(--bk-control-icon-lg);
    }
    /* The basis auto (here, on the panels and on the selected panel) keeps the height of the content in a popover or a
       dialog: there WebKit 26.0 resolves the basis 0% to 0. */
    .tabs { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; }
    .bar {
      position: relative; display: flex; align-items: center; gap: var(--bk-space-cluster); min-width: 0;
      box-shadow: inset 0 calc(-1 * var(--bk-tabs-border-width, var(--bk-border-width))) 0 var(--bk-tabs-border, var(--bk-line));
    }
    .list {
      display: flex; flex: 1; min-width: 0; gap: var(--bk-tabs-gap, var(--bk-space-1));
      position: relative; overflow-x: hidden;
    }
    /* A tab that does not fit leaves the row but keeps its size, so the row can measure it. */
    /* The sizer has the width of the tabs in the "More" menu, but it can shrink to nothing. So the row still asks for
       the room of all tabs: a parent that takes the size of its content (the actions of a card) gives it, and the tabs
       come back. */
    .sizer { flex: 0 1 auto; inline-size: var(--_bk-tabs-sizer, 0px); min-width: 0; visibility: hidden; }
    /* overflow="scroll": the row scrolls sideways, without a visible scroll bar. */
    :host([overflow="scroll"]:not(:state(vertical))) .list {
      overflow-x: auto; scrollbar-width: none; overscroll-behavior-inline: contain; scroll-snap-type: inline proximity;
    }
    :host([overflow="scroll"]) ::slotted(bk-tabs-item) { scroll-snap-align: start; }
    /* Only a row that scrolls fades at its edges: the mask would clip the focus ring of a tab at the edge. */
    :host(:not([overflow="scroll"])) .list, :host(:state(vertical)) .list { mask-image: none; }
    .track {
      position: relative; display: flex; flex: 1; min-width: 0;
      --_bk-scroll-edges-size: var(--bk-tabs-scroll-fade-size, var(--bk-space-8));
    }
    :host([overflow="scroll"]) .more { display: none; }
    .more { flex: none; display: flex; align-items: center; margin-inline-start: calc(var(--bk-tabs-more-gap, var(--bk-space-cluster)) - var(--bk-space-cluster)); }
    /* Until bk-menu loads, only its trigger shows: the entries are not text in the row. */
    .more:not(:defined) > :not([slot="trigger"]) { display: none; }
    .more.off { position: absolute; inset-block-start: 0; inset-inline-end: 0; visibility: hidden; pointer-events: none; }
    :host(:state(vertical)) .more { display: none; }
    .end { display: flex; align-items: center; gap: var(--bk-space-cluster); flex: none; }
    .add {
      flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-tabs-add-size, var(--_bk-tab-h)); block-size: var(--bk-tabs-add-size, var(--_bk-tab-h));
      padding: 0; margin: 0; border: 0; background: none; font: inherit; color: var(--bk-tabs-add-fg, var(--bk-text-muted));
      border-radius: var(--bk-tabs-add-radius, var(--bk-radius-sm));
      --_bk-interactive-hover: var(--bk-tabs-add-hover-bg, var(--bk-hover)); --_bk-interactive-pressed: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed));
      --bk-icon-size: var(--_bk-tab-icon);
    }
    .panels { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; }
    /* A tab bar (no panels) does not fill the height of its container: in a flex column it leaves the room to the view. */
    :host(:state(bar)) { block-size: auto; flex: none; }
    /* Only the selected panel takes the rest. A closed panel (hidden="until-found") stays in the flow and has no height. */
    .panels ::slotted(bk-tabs-panel:not([hidden])) { flex: 1 1 auto; min-height: 0; }

    :host(:state(vertical)) {
      --_bk-tabs-panel-padding: 0 0 0 var(--bk-space-5);
      --_bk-tab-indicator-inset: 0 0 0 auto;
      --_bk-tab-indicator-block: auto;
      --_bk-tab-indicator-inline: var(--bk-tabs-indicator-width, var(--bk-indicator-width));
      --_bk-tab-indicator-scale: 1 0.4;
      --_bk-tab-justify: flex-start;
      /* The tab is a grid: mark, start, label, end. The end column lines up in the list. */
      --_bk-tab-display: grid;
      --_bk-tab-columns: auto auto minmax(0, 1fr) auto;
      --_bk-tab-row: 1;
      --_bk-tab-col-mark: 1;
      --_bk-tab-col-start: 2;
      --_bk-tab-col-label: 3;
      --_bk-tab-col-end: 4;
      --_bk-tab-mark-gap: var(--bk-tabs-tab-gap, var(--bk-space-2));
      --_bk-tab-column-gap: 0;
    }
    :host(:state(vertical):state(dots)) {
      --_bk-tab-columns: calc(var(--bk-tabs-dot-size, var(--bk-space-2)) + var(--bk-tabs-tab-gap, var(--bk-space-2))) auto minmax(0, 1fr) auto;
      --_bk-tab-dot-gap: 0;
    }
    :host(:state(vertical):dir(rtl)) { --_bk-tabs-panel-padding: 0 var(--bk-space-5) 0 0; --_bk-tab-indicator-inset: 0 auto 0 0; }
    :host(:not([variant="pills"])) { --_bk-tab-radius-es: 0; --_bk-tab-radius-ee: 0; }
    :host(:not([variant="pills"]):state(vertical)) { --_bk-tab-radius-es: initial; --_bk-tab-radius-se: 0; }
    :host(:state(vertical)) .tabs { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; }
    :host(:state(vertical)) .bar {
      flex-direction: column; align-items: stretch; box-shadow: none;
      border-inline-end: var(--bk-tabs-border-width, var(--bk-border-width)) solid var(--bk-tabs-border, var(--bk-line));
    }
    :host(:state(vertical)) .list { flex-direction: column; overflow: visible; }
    :host(:state(vertical)) .end { flex-direction: column; align-items: stretch; }

    :host([variant="pills"]) {
      --_bk-tab-indicator-display: none;
      --_bk-tab-radius: var(--bk-tabs-pill-radius, var(--bk-radius-md));
      --_bk-tab-bg-selected: var(--bk-tabs-pill-bg, var(--bk-accent-soft));
      --_bk-tab-fg-selected: var(--bk-tabs-pill-fg, var(--bk-accent-text));
    }
    :host([variant="pills"]) .bar { box-shadow: none; border: 0; }
    :host([variant="pills"]:state(vertical)) { --_bk-tabs-panel-padding: 0 0 0 var(--bk-space-4); }
    @media (forced-colors: active) {
      .bar { border-block-end: var(--bk-border-width) solid CanvasText; }
      :host([variant="pills"]) .bar { border: 0; }
    }
  `
	];
	willUpdate(e) {
		super.willUpdate(e), this.internals.states[this.vertical ? "add" : "delete"]("vertical"), this.tabs = [], this.panels = [], this.others = [], this.ends = [];
		for (let e of s(this)?.children ?? []) e.getAttribute("slot") === "end" ? this.ends.push(e) : e instanceof S ? this.tabs.push(e) : e instanceof C ? this.panels.push(e) : this.others.push(e);
		s(this) && this.internals.states[this.panels.length ? "delete" : "add"]("bar"), this.internals.states[this.tabs.some((e) => e.dot || e.hasAttribute("dot")) ? "add" : "delete"]("dots");
		let t = this.tabs.filter((e) => !e.disabled);
		if (this.persistKey && this.persistKey !== this.restored && this.tabs.length && !this.linkMode) {
			this.restored = this.persistKey;
			let e = this.stored.value;
			typeof e == "string" && t.some((t) => A(t, this.tabs.indexOf(t)) === e) && (this.value = e);
		}
		!this.tabs.some((e, t) => A(e, t) === this.value) && t.length && !this.linkMode && (this.value = A(t[0], this.tabs.indexOf(t[0])));
		let n = this.overflowFor();
		(n.length !== this.overflowed.length || n.some((e, t) => e !== this.overflowed[t])) && (this.overflowed = n), this.overflowed.length && k.start();
	}
	async getUpdateComplete() {
		let e;
		do
			e = await super.getUpdateComplete(), await this.automaticLayout.done;
		while (this.isUpdatePending);
		return this.overflowed.length && await k.start(), e;
	}
	updated(e) {
		super.updated(e);
		let t = this.renderRoot;
		t.querySelector("slot[name=tab]")?.assign(...this.tabs), t.querySelector("slot[name=panel]")?.assign(...this.panels, ...this.others), t.querySelector("slot[name=end]")?.assign(...this.ends);
		let n = t.querySelector(".bar");
		for (let e of [
			this,
			t.querySelector(".orientation-probe"),
			n,
			t.querySelector(".more"),
			t.querySelector(".end"),
			...this.tabs
		]) e && this.resizer.observe(e);
		this.orientation === "auto" && this.automaticLayout.request(), this.syncTabs();
		let r = this.linkMode, i = new Map(this.tabs.map((e, t) => [A(e, t), e]));
		this.panels.forEach((e, t) => {
			let n = A(e, t);
			e.setTab(r ? null : i.get(n) ?? null), e.hasAttribute("tabindex") || (e.tabIndex = 0), n === this.value ? e.removeAttribute("hidden") : e.getAttribute("hidden") !== "until-found" && e.setAttribute("hidden", "until-found");
		});
		let a = !this.revealed, o = e.has("autoVertical") || e.has("orientation");
		(a || o || e.has("value") || e.has("overflow")) && this.revealSelected(a || o);
	}
	syncTabs() {
		let e = this.linkMode, t = new Set(this.overflowed), n = new Map(this.panels.map((e, t) => [A(e, t), e])), r = this.stopKey ?? this.value;
		this.tabs.forEach((i, a) => {
			let o = A(i, a);
			i.setTabState({
				tab: !e,
				selected: o === this.value,
				tabStop: !e && o === r,
				controls: e ? null : n.get(o) ?? null,
				overflow: t.has(i)
			});
		});
	}
	revealSelected(e) {
		if (this.overflow !== "scroll" || this.vertical) return;
		let t = this.tabs.find((e, t) => A(e, t) === this.value);
		t && (this.revealed = !0, Promise.all(this.tabs.map((e) => e.updateComplete)).then(() => {
			let n = this.renderRoot?.querySelector(".list");
			if (this.vertical || !n || !t.isConnected || n.scrollWidth <= n.clientWidth) return;
			let r = getComputedStyle(n), i = n.getBoundingClientRect(), a = i.left + (Number.parseFloat(r.scrollPaddingLeft) || 0), o = i.right - (Number.parseFloat(r.scrollPaddingRight) || 0), s = t.getBoundingClientRect(), c = s.right - o, l = s.left - a;
			if (c <= 0 && l >= 0) return;
			let u = this.matches(":dir(rtl)"), d = this.tabs.map((e) => {
				let t = e.getBoundingClientRect();
				return u ? t.right - o : t.left - a;
			}).filter((e) => e >= c && e <= l), f = l < 0 ? l : c, p = d.length ? d.reduce((e, t) => Math.abs(t) < Math.abs(e) ? t : e) : f;
			if (!p) return;
			let m = e || matchMedia("(prefers-reduced-motion: reduce)").matches;
			n.scrollBy({
				left: p,
				behavior: m ? "instant" : "smooth"
			});
		}));
	}
	tabFrom(e) {
		let t = e?.closest?.("bk-tabs-item");
		return t instanceof S && t.parentElement === this ? t : null;
	}
	select(e) {
		if (e.disabled) return !0;
		let t = A(e, this.tabs.indexOf(e));
		return t === this.value ? !0 : f(this, "select", {
			value: t,
			previous: this.value
		}, !0) ? (this.value = t, this.stopKey = void 0, e.href || this.stored.set(t), p(this, "change"), !0) : !1;
	}
	onFound = (e) => {
		let t = e.target;
		if (!(t instanceof C) || t.parentElement !== this) return;
		let n = A(t, this.panels.indexOf(t)), r = this.tabs.find((e, t) => A(e, t) === n);
		r && this.select(r);
	};
	onClick = (e) => {
		let t = this.tabFrom(e.target);
		if (t) {
			if (t.disabled) e.preventDefault();
			else if (t.href) {
				if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
				this.select(t) || e.preventDefault(), m(t, e);
			} else t.focus(), this.select(t);
		}
	};
	onKeydown = (e) => {
		let t = this.tabFrom(e.target);
		if (!t || this.linkMode) return;
		let n = this.vertical, r = this.matches(":dir(rtl)"), i = n ? "ArrowUp" : r ? "ArrowRight" : "ArrowLeft", a = n ? "ArrowDown" : r ? "ArrowLeft" : "ArrowRight";
		if (e.key === "Delete" && t.removable) {
			e.preventDefault(), t.requestRemove();
			return;
		}
		let o = new Set(this.overflowed), s = this.tabs.filter((e) => !e.disabled && !o.has(e));
		if (!s.length) return;
		let c, l = s.indexOf(t);
		switch (e.key) {
			case i:
				c = s[(l - 1 + s.length) % s.length];
				break;
			case a:
				c = s[(l + 1) % s.length];
				break;
			case "Home":
				c = s[0];
				break;
			case "End":
				c = s[s.length - 1];
				break;
			case "Enter":
			case " ":
				e.preventDefault(), this.select(t);
				return;
			default: return;
		}
		e.preventDefault(), this.stopKey = A(c, this.tabs.indexOf(c)), this.syncTabs(), c.focus(), this.activation !== "manual" && this.select(c);
	};
	onFocusout = (e) => {
		this.linkMode || this.tabFrom(e.relatedTarget) || this.stopKey === void 0 || (this.stopKey = void 0, this.syncTabs());
	};
	measure() {
		let e = this.renderRoot, t = e?.querySelector(".bar"), n = e?.querySelector(".list"), r = e?.querySelector(".more");
		if (!t || !n || !r) return;
		let i = parseFloat(getComputedStyle(n).columnGap) || 0, a = parseFloat(getComputedStyle(t).columnGap) || 0, o = e.querySelector(".end"), s = (e) => e.getBoundingClientRect().width, c = s(t), l = c > 0 ? c - (o ? s(o) + a : 0) : 0, u = new Map(this.tabs.map((e) => [e, s(e)])), d = this.sizes, f = d && d.room === l && d.more === s(r) + a && d.gap === i && d.widths.size === u.size && [...u].every(([e, t]) => d.widths.get(e) === t);
		this.sizes = {
			room: l,
			more: s(r) + a,
			gap: i,
			widths: u
		}, f || this.requestUpdate();
	}
	overflowFor() {
		let e = this.sizes;
		if (!e || e.room <= 0 || this.vertical || this.overflow === "scroll" || this.tabs.length < 2) return [];
		let t = this.tabs.map((t) => e.widths.get(t) ?? 0);
		if (t.reduce((e, t) => e + t, 0) + e.gap * (t.length - 1) <= e.room + .5) return [];
		let n = e.room - e.more, r = this.tabs.findIndex((e, t) => A(e, t) === this.value), i = /* @__PURE__ */ new Set(), a = 0;
		r >= 0 && (i.add(r), a = t[r]);
		for (let r = 0; r < this.tabs.length; r++) {
			if (i.has(r)) continue;
			let o = a + (i.size ? e.gap : 0) + t[r];
			if (o > n + .5) break;
			i.add(r), a = o;
		}
		return this.tabs.filter((e, t) => !i.has(t));
	}
	overflowWidth() {
		let e = this.sizes;
		return e ? this.overflowed.reduce((t, n) => t + (e.widths.get(n) ?? 0) + e.gap, 0) : 0;
	}
	tabOfEntry(e) {
		let t = e.composedPath().find((e) => e instanceof Element && e.localName === "bk-menu-item");
		return t ? this.tabs.find((e, n) => A(e, n) === t.value) : void 0;
	}
	onMoreClick = (e) => {
		let t = this.tabOfEntry(e);
		t?.href && !t.disabled && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || this.select(t) || e.preventDefault());
	};
	onMoreNavigate = (e) => {
		let t = this.tabOfEntry(e);
		t && (e.stopPropagation(), f(t, "navigate", e.detail, !0) || e.preventDefault());
	};
	onMoreSelect = (e) => {
		e.stopPropagation();
		let t = this.tabs.find((t, n) => A(t, n) === e.detail.value);
		t && ((t.href ? A(t, this.tabs.indexOf(t)) !== this.value : !this.select(t)) || this.updateComplete.then(() => requestAnimationFrame(() => t.focus())));
	};
	onMoreOpen = () => {
		this.menuTabs = this.overflowed, this.menuOpen = !0;
	};
	onMoreClose = () => {
		setTimeout(() => {
			this.menuOpen = !1;
		});
	};
	onRemove = (e) => {
		let t = this.tabFrom(e.target);
		t && queueMicrotask(() => {
			e.defaultPrevented || this.removeTab(t);
		});
	};
	removeTab(e) {
		let t = this.tabs.indexOf(e);
		if (t < 0) return;
		let n = A(e, t), r = this.panels.find((e, t) => A(e, t) === n), i = d(e, u()), a = n === this.value, o = this.tabs.map((e, t) => ({
			t: e,
			j: t
		})).filter(({ t }) => t !== e && !t.disabled), s = o.find(({ j: e }) => e > t) ?? o.at(-1), c = s ? s.t.value || String(s.j > t ? s.j - 1 : s.j) : "";
		e.remove(), r?.remove(), a && (this.value = c, s && p(this, "change")), i && s && this.updateComplete.then(() => s.t.focus());
	}
	render() {
		let n = this.vertical, r = this.overflowed.length ? e`<span class="sizer" aria-hidden="true" style=${T({ "--_bk-tabs-sizer": `${this.overflowWidth()}px` })}></span>` : t, o = this.linkMode ? e`<nav class="list bk-edges-viewport" part="tablist" aria-label=${i(this.label)}><slot name="tab"></slot>${r}</nav>` : e`<div class="list bk-edges-viewport" part="tablist" role="tablist" aria-orientation=${n ? "vertical" : "horizontal"}
          aria-label=${i(this.label)}><slot name="tab"></slot>${r}</div>`, s = this.overflow === "scroll" && !n ? e`<div class="track bk-edges">${o}${E("inline")}</div>` : o, c = this.menuOpen ? this.menuTabs : this.overflowed, l = e`<bk-menu class="more ${c.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onMoreSelect}
        @click=${{
			handleEvent: this.onMoreClick,
			capture: !0
		}} @navigate=${this.onMoreNavigate} @open=${this.onMoreOpen} @close=${this.onMoreClose}>
      <bk-button slot="trigger" variant="ghost" size=${this.size} icon="more-horiz" label=${this.i18n.t("more")}></bk-button>
      ${a(c, (e) => e, (t) => e`<bk-menu-item value=${A(t, this.tabs.indexOf(t))} icon=${i(t.icon)} ?disabled=${t.disabled}
        href=${i(t.href)} target=${i(t.target)} rel=${i(t.rel)} download=${i(t.download)}>${t.text}</bk-menu-item>`)}
    </bk-menu>`, u = this.addable ? e`<button class="add interactive" part="add" type="button" title=${this.addLabel || this.i18n.t("tabAdd")}
          aria-label=${this.addLabel || this.i18n.t("tabAdd")} @click=${() => p(this, "add")}><bk-icon name="add"></bk-icon></button>` : t;
		return e`${this.orientation === "auto" ? e`<span class="orientation-window" aria-hidden="true"><span class="orientation-probe"></span></span>` : t}<div class="tabs">
      <div class="bar" part="bar">${s}${l}${this.ends.length || this.addable ? e`<div class="end">${u}<slot name="end"></slot></div>` : t}</div>
      <div class="panels" part="panels"><slot name="panel"></slot></div>
    </div>`;
	}
};
l("bk-tabs", j);
export { j as t };
