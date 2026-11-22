import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/if-defined-V0NKH5eD.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/state-AHewhyNZ.js";
import { t as c } from "./chunks/styles-DGcyDZbc.js";
import { BkTab as l } from "./bk-tab.js";
import { BkTabPanel as u } from "./bk-tab-panel.js";
// dist/components/bk-tabs.js
var d = 0, f = (e, t) => e.value || String(t), p = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		slotAssignment: "manual"
	};
	static properties = {
		value: { reflect: !0 },
		variant: { reflect: !0 },
		size: { reflect: !0 },
		orientation: { reflect: !0 },
		activation: {},
		label: {},
		persistKey: { attribute: "persist-key" }
	};
	tabs = [];
	panels = [];
	others = [];
	ends = [];
	key = `bk-tabs-${++d}`;
	restored;
	authored;
	stored = new s(this, () => !this.linkMode && this.persistKey && `tabs:${this.persistKey}`, { onChange: (e) => {
		this.authored ??= this.value, e === void 0 ? this.value = this.authored : typeof e == "string" && this.tabs.some((t, n) => !t.disabled && f(t, n) === e) && (this.value = e);
	} });
	observer = new MutationObserver((e) => {
		e.some((e) => e.type === "childList" || e.target.parentElement === this) && this.requestUpdate();
	});
	constructor() {
		super(), this.value = "", this.variant = "underline", this.size = "md", this.orientation = "horizontal", this.activation = "automatic", this.addEventListener("click", this.onClick), this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusout", this.onFocusout);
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
				"slot"
			]
		}), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	get linkMode() {
		return this.tabs.some((e) => !!e.href);
	}
	static styles = [c, t`
    /* In a container with a height (a bk-pane) the tabs fill it and hand the rest to the selected panel; otherwise as tall as their content. */
    :host {
      display: flex; flex-direction: column; block-size: 100%; min-height: 0;
      --_panel-padding: var(--bk-space-4) 0 0;
      --_tab-indicator-inset: auto 0 0 0;
      --_tab-indicator-scale: 0.4 1;
      --_tab-h: var(--bk-tabs-tab-height-md, var(--bk-control-md));
      --_tab-px: var(--bk-tabs-tab-padding-md, var(--bk-space-3));
      --_tab-fs: var(--bk-tabs-tab-font-size-md, var(--bk-type-body));
      --_tab-icon: var(--bk-control-icon-md);
    }
    :host([size="sm"]) {
      --_tab-h: var(--bk-tabs-tab-height-sm, var(--bk-control-sm));
      --_tab-px: var(--bk-tabs-tab-padding-sm, var(--bk-space-2));
      --_tab-fs: var(--bk-tabs-tab-font-size-sm, var(--bk-type-small));
      --_tab-icon: var(--bk-control-icon-sm);
    }
    :host([size="lg"]) {
      --_tab-h: var(--bk-tabs-tab-height-lg, var(--bk-control-lg));
      --_tab-px: var(--bk-tabs-tab-padding-lg, var(--bk-space-4));
      --_tab-fs: var(--bk-tabs-tab-font-size-lg, var(--bk-type-lead));
      --_tab-icon: var(--bk-control-icon-lg);
    }
    .tabs { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
    .bar {
      display: flex; align-items: center; gap: var(--bk-space-cluster); min-width: 0;
      box-shadow: inset 0 calc(-1 * var(--bk-tabs-border-width, var(--bk-border-width))) 0 var(--bk-tabs-border, var(--bk-line));
    }
    .list {
      display: flex; flex: 1; min-width: 0; gap: var(--bk-tabs-gap, var(--bk-space-1));
      overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none;
    }
    .end { display: flex; align-items: center; gap: var(--bk-space-cluster); flex: none; }
    .panels { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
    .panels ::slotted(bk-tab-panel) { flex: 1; min-height: 0; }

    :host([orientation="vertical"]) {
      --_panel-padding: 0 0 0 var(--bk-space-5);
      --_tab-indicator-inset: 0 0 0 auto;
      --_tab-indicator-block: auto;
      --_tab-indicator-inline: var(--bk-tabs-indicator-width, var(--bk-indicator-width));
      --_tab-indicator-scale: 1 0.4;
      --_tab-justify: flex-start;
    }
    :host([orientation="vertical"]:dir(rtl)) { --_panel-padding: 0 var(--bk-space-5) 0 0; --_tab-indicator-inset: 0 auto 0 0; }
    :host([orientation="vertical"]) .tabs { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; }
    :host([orientation="vertical"]) .bar {
      flex-direction: column; align-items: stretch; box-shadow: none;
      border-inline-end: var(--bk-tabs-border-width, var(--bk-border-width)) solid var(--bk-tabs-border, var(--bk-line));
    }
    :host([orientation="vertical"]) .list { flex-direction: column; overflow: visible; }
    :host([orientation="vertical"]) .end { flex-direction: column; align-items: stretch; }

    :host([variant="pills"]) {
      --_tab-indicator-display: none;
      --_tab-radius: var(--bk-tabs-pill-radius, var(--bk-radius-md));
      --_tab-bg-selected: var(--bk-tabs-pill-bg, var(--bk-accent-soft));
      --_tab-fg-selected: var(--bk-tabs-pill-fg, var(--bk-accent-text));
    }
    :host([variant="pills"]) .bar { box-shadow: none; border: 0; }
    :host([variant="pills"][orientation="vertical"]) { --_panel-padding: 0 0 0 var(--bk-space-4); }
    @media (forced-colors: active) {
      .bar { border-block-end: var(--bk-border-width) solid CanvasText; }
      :host([variant="pills"]) .bar { border: 0; }
    }
  `];
	willUpdate(e) {
		super.willUpdate(e), this.tabs = [], this.panels = [], this.others = [], this.ends = [];
		for (let e of this.children) e.getAttribute("slot") === "end" ? this.ends.push(e) : e instanceof l ? this.tabs.push(e) : e instanceof u ? this.panels.push(e) : this.others.push(e);
		let t = this.tabs.filter((e) => !e.disabled);
		if (this.persistKey && this.persistKey !== this.restored && this.tabs.length && !this.linkMode) {
			this.restored = this.persistKey;
			let e = this.stored.value;
			typeof e == "string" && t.some((t) => f(t, this.tabs.indexOf(t)) === e) && (this.value = e);
		}
		!this.tabs.some((e, t) => f(e, t) === this.value) && t.length && !this.linkMode && (this.value = f(t[0], this.tabs.indexOf(t[0])));
	}
	updated(e) {
		super.updated(e);
		let t = this.renderRoot;
		t.querySelector("slot[name=tab]")?.assign(...this.tabs), t.querySelector("slot[name=panel]")?.assign(...this.panels, ...this.others), t.querySelector("slot[name=end]")?.assign(...this.ends);
		let n = this.linkMode, r = new Map(this.panels.map((e, t) => [f(e, t), e])), i = /* @__PURE__ */ new Map();
		this.tabs.forEach((e, t) => {
			let a = f(e, t), o = a === this.value;
			if (i.set(a, e), e.selected = o, n) {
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
			let s = r.get(a);
			s && !s.id && (s.id = `${this.key}-panel-${t}`), e.setAttribute("role", "tab"), e.setAttribute("aria-selected", String(o)), e.tabIndex = o ? 0 : -1, s ? e.setAttribute("aria-controls", s.id) : e.removeAttribute("aria-controls"), e.disabled ? e.setAttribute("aria-disabled", "true") : e.removeAttribute("aria-disabled");
		}), this.panels.forEach((e, t) => {
			let r = f(e, t), a = i.get(r);
			e.setAttribute("role", "tabpanel"), e.hasAttribute("tabindex") || (e.tabIndex = 0), a && !n ? e.setAttribute("aria-labelledby", a.id) : e.removeAttribute("aria-labelledby"), e.hidden = r !== this.value;
		});
	}
	tabFrom(e) {
		let t = e?.closest?.("bk-tab");
		return t instanceof l && t.parentElement === this ? t : null;
	}
	select(e) {
		if (e.disabled) return;
		let t = f(e, this.tabs.indexOf(e));
		t !== this.value && (this.value = t, e.href || this.stored.set(t), o(this, "change"));
	}
	onClick = (e) => {
		let t = this.tabFrom(e.target);
		if (t) {
			if (t.disabled) e.preventDefault();
			else if (t.href) {
				if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
				this.select(t);
			} else t.focus(), this.select(t);
		}
	};
	onKeydown = (e) => {
		let t = this.tabFrom(e.target);
		if (!t || this.linkMode) return;
		let n = this.orientation === "vertical", r = this.matches(":dir(rtl)"), i = n ? "ArrowUp" : r ? "ArrowRight" : "ArrowLeft", a = n ? "ArrowDown" : r ? "ArrowLeft" : "ArrowRight", o = this.tabs.filter((e) => !e.disabled);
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
			e.href || (e.tabIndex = f(e, t) === this.value ? 0 : -1);
		});
	};
	render() {
		let e = this.orientation === "vertical", t = this.linkMode ? n`<nav class="list" part="tablist" aria-label=${a(this.label)}><slot name="tab"></slot></nav>` : n`<div class="list" part="tablist" role="tablist" aria-orientation=${e ? "vertical" : "horizontal"}
          aria-label=${a(this.label)}><slot name="tab"></slot></div>`;
		return n`<div class="tabs">
      <div class="bar" part="bar">${t}${this.ends.length ? n`<div class="end"><slot name="end"></slot></div>` : r}</div>
      <div class="panels" part="panels"><slot name="panel"></slot></div>
    </div>`;
	}
};
i("bk-tabs", p);
export { p as BkTabs };
