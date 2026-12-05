import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { i as a, n as o, r as s, t as c } from "./chunks/define-CzVPD4Zi.js";
import { i as l, n as u } from "./chunks/anchor-CNX3nt2F.js";
import { n as d, t as f } from "./chunks/events-DQ4e9cPN.js";
import { a as p } from "./chunks/link-CWSMsx04.js";
import { t as m } from "./chunks/i18n-CNsBRNPu.js";
import { t as h } from "./chunks/state-XYmTmnOw.js";
import { t as g, v as _ } from "./chunks/styles-DwSR-9a3.js";
import { BkTabsItem as v } from "./bk-tabs-item.js";
import { BkTabsPanel as y } from "./bk-tabs-panel.js";
import "./bk-button.js";
import "./chunks/bk-icon-DssFsNuB.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/more-horiz-mUorHvCo.js";
// dist/components/bk-tabs.js
var b = 0, x = (e, t) => e.value || String(t), S = class extends n {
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
		overflowed: { state: !0 }
	};
	i18n = new m(this);
	resizer = a(() => this.measureOverflow());
	tabs = [];
	panels = [];
	others = [];
	ends = [];
	key = `bk-tabs-${++b}`;
	restored;
	authored;
	stored = new h(this, () => !this.linkMode && this.persistKey && `tabs:${this.persistKey}`, { onChange: (e) => {
		this.authored ??= this.value, e === void 0 ? this.value = this.authored : typeof e == "string" && this.tabs.some((t, n) => !t.disabled && x(t, n) === e) && (this.value = e);
	} });
	observer = s((e) => {
		e.some((e) => e.type === "childList" || e.target.parentElement === this) && this.requestUpdate();
	});
	constructor() {
		super(), this.value = "", this.variant = "underline", this.size = "md", this.orientation = "horizontal", this.activation = "automatic", this.overflowed = [], this.addable = !1, this.addEventListener("remove", this.onRemove), this.addEventListener("click", this.onClick), this.addEventListener("beforematch", this.onFound), this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusout", this.onFocusout);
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
		g,
		_,
		r`
    /* In a container with a height (a bk-pane) the tabs fill it and hand the rest to the selected panel; otherwise as tall as their content. */
    :host {
      display: flex; flex-direction: column; block-size: 100%; min-height: 0;
      --_bk-tabs-panel-padding: var(--bk-space-4) 0 0;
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
    .tabs { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
    .bar {
      position: relative; display: flex; align-items: center; gap: var(--bk-space-cluster); min-width: 0;
      box-shadow: inset 0 calc(-1 * var(--bk-tabs-border-width, var(--bk-border-width))) 0 var(--bk-tabs-border, var(--bk-line));
    }
    .list {
      display: flex; flex: 1; min-width: 0; gap: var(--bk-tabs-gap, var(--bk-space-1));
      position: relative; overflow-x: hidden;
    }
    /* A tab that does not fit leaves the row but keeps its size, so the row can measure it. */
    ::slotted([data-bk-overflow]) { position: absolute; inset-block-start: 0; inset-inline-start: 0; visibility: hidden; pointer-events: none; }
    .more { flex: none; display: flex; align-items: center; margin-inline-start: calc(var(--bk-tabs-more-gap, var(--bk-space-cluster)) - var(--bk-space-cluster)); }
    .more.off { position: absolute; inset-block-start: 0; inset-inline-end: 0; visibility: hidden; pointer-events: none; }
    :host([orientation="vertical"]) .more { display: none; }
    .end { display: flex; align-items: center; gap: var(--bk-space-cluster); flex: none; }
    .add {
      flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-tabs-add-size, var(--_bk-tab-h)); block-size: var(--bk-tabs-add-size, var(--_bk-tab-h));
      padding: 0; margin: 0; border: 0; background: none; font: inherit; color: var(--bk-tabs-add-fg, var(--bk-text-muted));
      border-radius: var(--bk-tabs-add-radius, var(--bk-radius-sm));
      --_bk-interactive-hover: var(--bk-tabs-add-hover-bg, var(--bk-hover)); --_bk-interactive-pressed: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed));
      --bk-icon-size: var(--_bk-tab-icon);
    }
    .panels { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
    /* Only the selected panel takes the rest. A closed panel (hidden="until-found") stays in the flow and has no height. */
    .panels ::slotted(bk-tabs-panel:not([hidden])) { flex: 1; min-height: 0; }

    :host([orientation="vertical"]) {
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
    :host([orientation="vertical"][data-dots]) {
      --_bk-tab-columns: calc(var(--bk-tabs-dot-size, var(--bk-space-2)) + var(--bk-tabs-tab-gap, var(--bk-space-2))) auto minmax(0, 1fr) auto;
      --_bk-tab-dot-gap: 0;
    }
    :host([orientation="vertical"]:dir(rtl)) { --_bk-tabs-panel-padding: 0 var(--bk-space-5) 0 0; --_bk-tab-indicator-inset: 0 auto 0 0; }
    :host(:not([variant="pills"])) { --_bk-tab-radius-es: 0; --_bk-tab-radius-ee: 0; }
    :host(:not([variant="pills"])[orientation="vertical"]) { --_bk-tab-radius-es: initial; --_bk-tab-radius-se: 0; }
    :host([orientation="vertical"]) .tabs { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; }
    :host([orientation="vertical"]) .bar {
      flex-direction: column; align-items: stretch; box-shadow: none;
      border-inline-end: var(--bk-tabs-border-width, var(--bk-border-width)) solid var(--bk-tabs-border, var(--bk-line));
    }
    :host([orientation="vertical"]) .list { flex-direction: column; overflow: visible; }
    :host([orientation="vertical"]) .end { flex-direction: column; align-items: stretch; }

    :host([variant="pills"]) {
      --_bk-tab-indicator-display: none;
      --_bk-tab-radius: var(--bk-tabs-pill-radius, var(--bk-radius-md));
      --_bk-tab-bg-selected: var(--bk-tabs-pill-bg, var(--bk-accent-soft));
      --_bk-tab-fg-selected: var(--bk-tabs-pill-fg, var(--bk-accent-text));
    }
    :host([variant="pills"]) .bar { box-shadow: none; border: 0; }
    :host([variant="pills"][orientation="vertical"]) { --_bk-tabs-panel-padding: 0 0 0 var(--bk-space-4); }
    @media (forced-colors: active) {
      .bar { border-block-end: var(--bk-border-width) solid CanvasText; }
      :host([variant="pills"]) .bar { border: 0; }
    }
  `
	];
	willUpdate(e) {
		super.willUpdate(e), this.tabs = [], this.panels = [], this.others = [], this.ends = [];
		for (let e of o(this)?.children ?? []) e.getAttribute("slot") === "end" ? this.ends.push(e) : e instanceof v ? this.tabs.push(e) : e instanceof y ? this.panels.push(e) : this.others.push(e);
		this.toggleAttribute("data-dots", this.tabs.some((e) => e.dot || e.hasAttribute("dot")));
		let t = this.tabs.filter((e) => !e.disabled);
		if (this.persistKey && this.persistKey !== this.restored && this.tabs.length && !this.linkMode) {
			this.restored = this.persistKey;
			let e = this.stored.value;
			typeof e == "string" && t.some((t) => x(t, this.tabs.indexOf(t)) === e) && (this.value = e);
		}
		!this.tabs.some((e, t) => x(e, t) === this.value) && t.length && !this.linkMode && (this.value = x(t[0], this.tabs.indexOf(t[0])));
	}
	updated(e) {
		super.updated(e);
		let t = this.renderRoot;
		t.querySelector("slot[name=tab]")?.assign(...this.tabs), t.querySelector("slot[name=panel]")?.assign(...this.panels, ...this.others), t.querySelector("slot[name=end]")?.assign(...this.ends);
		let n = new Set(this.overflowed), r = t.querySelector(".bar");
		r && this.resizer.observe(r);
		for (let e of this.tabs) e.toggleAttribute("data-bk-overflow", n.has(e)), this.resizer.observe(e);
		this.measureOverflow();
		let i = this.linkMode, a = new Map(this.panels.map((e, t) => [x(e, t), e])), o = /* @__PURE__ */ new Map();
		this.tabs.forEach((e, t) => {
			let n = x(e, t), r = n === this.value;
			if (o.set(n, e), e.selected = r, i) {
				for (let t of [
					"role",
					"tabindex",
					"aria-selected",
					"aria-controls",
					"aria-disabled"
				]) e.removeAttribute(t);
				return;
			}
			e.id ||= `${this.key}-tab-${t}`;
			let s = a.get(n);
			s && !s.id && (s.id = `${this.key}-panel-${t}`), e.setAttribute("role", "tab"), e.setAttribute("aria-selected", String(r)), e.tabIndex = r ? 0 : -1, s ? e.setAttribute("aria-controls", s.id) : e.removeAttribute("aria-controls"), e.disabled ? e.setAttribute("aria-disabled", "true") : e.removeAttribute("aria-disabled");
		}), this.panels.forEach((e, t) => {
			let n = x(e, t), r = o.get(n);
			e.setAttribute("role", "tabpanel"), e.hasAttribute("tabindex") || (e.tabIndex = 0), r && !i ? e.setAttribute("aria-labelledby", r.id) : e.removeAttribute("aria-labelledby"), n === this.value ? e.removeAttribute("hidden") : e.setAttribute("hidden", "until-found");
		});
	}
	tabFrom(e) {
		let t = e?.closest?.("bk-tabs-item");
		return t instanceof v && t.parentElement === this ? t : null;
	}
	select(e) {
		if (e.disabled) return !0;
		let t = x(e, this.tabs.indexOf(e));
		return t === this.value ? !0 : d(this, "select", {
			value: t,
			previous: this.value
		}, !0) ? (this.value = t, e.href || this.stored.set(t), f(this, "change"), !0) : !1;
	}
	onFound = (e) => {
		let t = e.target;
		if (!(t instanceof y) || t.parentElement !== this) return;
		let n = x(t, this.panels.indexOf(t)), r = this.tabs.find((e, t) => x(e, t) === n);
		r && this.select(r);
	};
	onClick = (e) => {
		let t = this.tabFrom(e.target);
		if (t) {
			if (t.disabled) e.preventDefault();
			else if (t.href) {
				if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
				this.select(t) || e.preventDefault(), p(t, e);
			} else t.focus(), this.select(t);
		}
	};
	onKeydown = (e) => {
		let t = this.tabFrom(e.target);
		if (!t || this.linkMode) return;
		let n = this.orientation === "vertical", r = this.matches(":dir(rtl)"), i = n ? "ArrowUp" : r ? "ArrowRight" : "ArrowLeft", a = n ? "ArrowDown" : r ? "ArrowLeft" : "ArrowRight";
		if (e.key === "Delete" && t.removable) {
			e.preventDefault(), t.requestRemove();
			return;
		}
		let o = this.tabs.filter((e) => !e.disabled && !e.hasAttribute("data-bk-overflow"));
		if (!o.length) return;
		let s, c = o.indexOf(t);
		switch (e.key) {
			case i:
				s = o[(c - 1 + o.length) % o.length];
				break;
			case a:
				s = o[(c + 1) % o.length];
				break;
			case "Home":
				s = o[0];
				break;
			case "End":
				s = o[o.length - 1];
				break;
			case "Enter":
			case " ":
				e.preventDefault(), this.select(t);
				return;
			default: return;
		}
		e.preventDefault();
		for (let e of this.tabs) e.tabIndex = e === s ? 0 : -1;
		s.focus(), this.activation !== "manual" && this.select(s);
	};
	onFocusout = (e) => {
		this.linkMode || this.tabFrom(e.relatedTarget) || this.tabs.forEach((e, t) => {
			e.href || (e.tabIndex = x(e, t) === this.value ? 0 : -1);
		});
	};
	measureOverflow() {
		let e = this.renderRoot, t = e?.querySelector(".bar"), n = e?.querySelector(".list"), r = e?.querySelector(".more");
		if (!t || !n || !r) return;
		let i = [];
		if (this.orientation !== "vertical" && t.clientWidth > 0 && this.tabs.length > 1) {
			let a = parseFloat(getComputedStyle(n).columnGap) || 0, o = parseFloat(getComputedStyle(t).columnGap) || 0, s = e.querySelector(".end"), c = t.clientWidth - (s ? s.offsetWidth + o : 0), l = this.tabs.map((e) => e.offsetWidth);
			if (l.reduce((e, t) => e + t, 0) + a * (l.length - 1) > c) {
				let e = c - r.offsetWidth - o, t = this.tabs.findIndex((e, t) => x(e, t) === this.value), n = /* @__PURE__ */ new Set(), s = 0;
				t >= 0 && (n.add(t), s = l[t]);
				for (let t = 0; t < this.tabs.length; t++) {
					if (n.has(t)) continue;
					let r = s + (n.size ? a : 0) + l[t];
					if (r > e) break;
					n.add(t), s = r;
				}
				i = this.tabs.filter((e, t) => !n.has(t));
			}
		}
		(i.length !== this.overflowed.length || i.some((e, t) => e !== this.overflowed[t])) && (this.overflowed = i);
	}
	onMoreSelect = (e) => {
		e.stopPropagation();
		let t = this.tabs.find((t, n) => x(t, n) === e.detail.value);
		t && (this.select(t), this.updateComplete.then(() => requestAnimationFrame(() => t.focus())));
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
		let n = x(e, t), r = this.panels.find((e, t) => x(e, t) === n), i = u(e, l()), a = n === this.value, o = this.tabs.map((e, t) => ({
			t: e,
			j: t
		})).filter(({ t }) => t !== e && !t.disabled), s = o.find(({ j: e }) => e > t) ?? o.at(-1), c = s ? s.t.value || String(s.j > t ? s.j - 1 : s.j) : "";
		e.remove(), r?.remove(), a && (this.value = c, s && f(this, "change")), i && s && this.updateComplete.then(() => s.t.focus());
	}
	render() {
		let n = this.orientation === "vertical", r = this.linkMode ? e`<nav class="list" part="tablist" aria-label=${i(this.label)}><slot name="tab"></slot></nav>` : e`<div class="list" part="tablist" role="tablist" aria-orientation=${n ? "vertical" : "horizontal"}
          aria-label=${i(this.label)}><slot name="tab"></slot></div>`, a = this.overflowed, o = e`<bk-menu class="more ${a.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onMoreSelect}>
      <bk-button slot="trigger" variant="ghost" size=${this.size} icon="more-horiz" label=${this.i18n.t("more")}></bk-button>
      ${a.map((t) => e`<bk-menu-item value=${x(t, this.tabs.indexOf(t))} icon=${i(t.icon)} ?disabled=${t.disabled}
        href=${i(t.href)}>${t.text}</bk-menu-item>`)}
    </bk-menu>`, s = this.addable ? e`<button class="add interactive" part="add" type="button" title=${this.addLabel || this.i18n.t("tabAdd")}
          aria-label=${this.addLabel || this.i18n.t("tabAdd")} @click=${() => f(this, "add")}><bk-icon name="add"></bk-icon></button>` : t;
		return e`<div class="tabs">
      <div class="bar" part="bar">${r}${o}${this.ends.length || this.addable ? e`<div class="end">${s}<slot name="end"></slot></div>` : t}</div>
      <div class="panels" part="panels"><slot name="panel"></slot></div>
    </div>`;
	}
};
c("bk-tabs", S);
export { S as BkTabs };
