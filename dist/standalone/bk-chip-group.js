import "./chunks/tokens-B-dk20vn.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./chunks/clipboard-9veLlMDp.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/undo-sFTjA9Vs.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/loading-DJ3qrupp.js";
import "./bk-spinner.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/slots-BPZzc_Aq.js";
import { n as s } from "./chunks/same-data-Cn9XjJGn.js";
import { a, o, t as d } from "./chunks/define-DGRS8iyw.js";
import { t as l } from "./chunks/events-CslF_ewR.js";
import { t as r } from "./chunks/form-control-6Z_JN_KC.js";
import { c, t as f } from "./chunks/i18n-B_REup1t.js";
import { t as p } from "./chunks/styles-BzahBZEO.js";
import { BkChip as m } from "./bk-chip.js";
import { c as h } from "./chunks/anchor-D-2u6MTc.js";
import "./bk-button.js";
// dist/i18n/parts/en/components/bk-chip-group.js
c("en", "components/bk-chip-group", {
	chipGroupLess: "Show less",
	chipGroupMore: {
		one: "+{count} more",
		other: "+{count} more"
	},
	more: "More",
	remove: "Remove",
	restore: "Restore",
	selectRequired: "Select an item in the list."
});
// dist/components/bk-chip-group.js
var g = class extends r {
	static shadowRootOptions = { ...n.shadowRootOptions };
	static properties = {
		...r.properties,
		selection: { reflect: !0 },
		label: {},
		value: { noAccessor: !0 },
		values: {
			attribute: !1,
			noAccessor: !0
		},
		max: { type: Number },
		moreLabel: { attribute: "more-label" },
		lessLabel: { attribute: "less-label" },
		expanded: { state: !0 }
	};
	hiddenCount = 0;
	toggleable = !1;
	defaultValues = [];
	selected = [];
	initialized = !1;
	active = null;
	removedAt = -1;
	i18n = new f(this);
	observer = a(this, () => this.onChildren());
	constructor() {
		super(), this.label = "", this.max = 0, this.expanded = !1, this.addEventListener("keydown", this.onKeydown), this.addEventListener("click", this.onClick), this.addEventListener("focusin", this.onFocusIn);
	}
	get value() {
		return this.selected[0] ?? "";
	}
	set value(e) {
		let t = this.value;
		this.selected = e == null || e === "" ? [] : [String(e)], this.requestUpdate("value", t);
	}
	get values() {
		let e = this.chips.map((e) => this.valueOf(e));
		return [...this.selected].sort((t, n) => e.indexOf(t) - e.indexOf(n));
	}
	set values(e) {
		let t = this.values, n = [...new Set((e ?? []).map(String))], u = this.selection === "multiple" ? n : n.slice(0, 1);
		this.hasUpdated && s(u, this.selected) || (this.selected = u, this.requestUpdate("values", t));
	}
	get shown() {
		return this.chips.filter((e) => !e.hasAttribute("data-bk-collapsed"));
	}
	get chips() {
		return [...this.children].filter((e) => e instanceof m && !e.hidden);
	}
	connectedCallback() {
		super.connectedCallback(), this.initialized || (this.initialized = !0, this.defaultValues.length || (this.defaultValues = [...this.selected])), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"value",
				"removable",
				"hidden"
			]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [p, u`
    :host { display: block; }
    .chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-chip-group-gap, var(--bk-space-cluster)); }
    ::slotted(bk-chip[data-bk-collapsed]) { display: none; }
    ::slotted(bk-chip) { outline: none; border-radius: var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))); }
    ::slotted(bk-chip:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Filter chips: a border at rest, a stronger one under the pointer, the accent tint when chosen. */
    :host([selection]) ::slotted(bk-chip) { cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; --bk-chip-border: var(--bk-chip-group-border, var(--bk-line)); }
    @media (hover: hover) { :host([selection]) ::slotted(bk-chip:hover) { --bk-chip-border: var(--bk-chip-group-hover-border, var(--bk-line-hover)); } }
    :host([selection]) ::slotted(bk-chip:active) { --bk-chip-neutral-bg: var(--bk-chip-group-pressed-bg, var(--bk-pressed)); }
    :host([disabled]) ::slotted(bk-chip) { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (forced-colors: active) { ::slotted(bk-chip:focus-visible) { outline-color: Highlight; } }
  `];
	get control() {
		return this.active;
	}
	formValue() {
		if (!this.selection) return null;
		if (this.selection === "single") return this.value || null;
		if (!this.name || !this.selected.length) return null;
		let e = new FormData();
		for (let t of this.values) e.append(this.name, t);
		return e;
	}
	formState(e) {
		return this.selection === "multiple" ? JSON.stringify(this.selected) : typeof e == "string" ? e : void 0;
	}
	resetValue() {
		this.selected = [...this.defaultValues], this.requestUpdate();
	}
	restoreValue(e) {
		try {
			let t = JSON.parse(e);
			this.selected = Array.isArray(t) ? t.map(String) : [e];
		} catch {
			this.selected = [e];
		}
		this.requestUpdate();
	}
	computeValidity() {
		return this.selection && this.required && !this.selected.length ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("selectRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.syncChips(), this.active?.focus(e);
	}
	valueOf(e) {
		return e.getAttribute("value") ?? e.textContent?.trim() ?? "";
	}
	get focusable() {
		return !!this.selection || this.chips.some((e) => e.removable);
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = this.internals;
		t.role = this.selection === "single" ? "listbox" : this.selection === "multiple" ? "toolbar" : "list", t.ariaLabel = this.label || this.forwardedName || null, t.ariaDisabled = this.isDisabled ? "true" : null, t.ariaRequired = this.selection && this.required ? "true" : null, t.ariaInvalid = this.selection && this.invalid ? "true" : null, this.applyMax();
	}
	applyMax() {
		if (!o(this)) return;
		let e = this.chips, t = Math.max(0, Math.floor(Number(this.max) || 0));
		this.toggleable = t > 0 && e.length > t + 1, this.toggleable || (this.expanded = !1), this.hiddenCount = this.toggleable && !this.expanded ? e.length - t : 0, e.forEach((e, n) => e.toggleAttribute("data-bk-collapsed", this.hiddenCount > 0 && n >= t));
	}
	updated(e) {
		this.syncChips();
		let t = this.renderRoot.querySelector("bk-button.more");
		t && h(t, { expanded: this.expanded }), super.updated(e);
	}
	children$ = new i(this);
	syncChips() {
		let e = this.shown, t = new Set(this.selected), n = this.focusable && !this.isDisabled;
		this.active && !e.includes(this.active) && (this.active = null);
		let u = n ? this.active ?? e.find((e) => t.has(this.valueOf(e))) ?? e[0] ?? null : null;
		this.active = u;
		let i = (e, t, n) => {
			e.getAttribute(t) !== n && (n === null ? e.removeAttribute(t) : e.setAttribute(t, n));
		};
		for (let s of e) {
			let e = t.has(this.valueOf(s));
			i(s, "role", this.selection === "single" ? "option" : this.selection === "multiple" ? "button" : "listitem"), i(s, "aria-selected", this.selection === "single" ? String(e) : null), i(s, "aria-pressed", this.selection === "multiple" ? String(e) : null), s.selected = !!this.selection && e, i(s, "tabindex", n ? s === u ? "0" : "-1" : null);
		}
	}
	onChildren() {
		this.requestUpdate();
		let e = this.shown;
		if (this.removedAt >= 0) {
			let t = Math.min(this.removedAt, e.length - 1);
			this.removedAt = -1, this.active = e[t] ?? null, this.syncChips(), this.active?.focus();
		} else this.syncChips();
	}
	chipOf(e) {
		let t = this.shown;
		return e.composedPath().find((e) => t.includes(e)) ?? null;
	}
	choose(e) {
		if (!this.selection || this.isDisabled) return;
		let t = this.valueOf(e), n = this.values.join("\0");
		this.selected = this.selection === "multiple" ? this.selected.includes(t) ? this.selected.filter((e) => e !== t) : [...this.selected, t] : [t], this.requestUpdate(), this.values.join("\0") !== n && (l(this, "input"), l(this, "change"));
	}
	onFocusIn = (e) => {
		let t = this.chipOf(e);
		t && t !== this.active && this.focusable && (this.active = t, this.syncChips());
	};
	onClick = (e) => {
		let t = this.chipOf(e);
		t && (e.composedPath().some((e) => e instanceof Element && e.classList.contains("remove")) || this.choose(t));
	};
	onKeydown = (e) => {
		if (e.altKey || e.ctrlKey || e.metaKey || this.isDisabled) return;
		let t = this.chipOf(e);
		if (!t || !this.focusable || e.composedPath()[0] !== t) return;
		let n = this.shown, u = n.indexOf(t), i = this.matches(":dir(rtl)"), s = i ? "ArrowLeft" : "ArrowRight", a = i ? "ArrowRight" : "ArrowLeft", o;
		switch (e.key) {
			case s:
			case "ArrowDown":
				o = n[u + 1];
				break;
			case a:
			case "ArrowUp":
				o = n[u - 1];
				break;
			case "Home":
				o = n[0];
				break;
			case "End":
				o = n[n.length - 1];
				break;
			case " ":
			case "Enter":
				if (!this.selection) return;
				e.preventDefault(), this.choose(t);
				return;
			case "Backspace":
			case "Delete":
				if (!t.removable) return;
				if (e.preventDefault(), t.removed) {
					l(t, "restore");
					return;
				}
				this.removedAt = u, l(t, "remove"), queueMicrotask(() => {
					t.isConnected && (this.removedAt = -1);
				});
				return;
			default: return;
		}
		e.preventDefault(), o && (this.active = o, this.syncChips(), o.focus());
	};
	render() {
		let n = this.expanded;
		return e`<div class="chips" part="base"><slot @slotchange=${() => {
			this.children$.changed && this.requestUpdate();
		}}></slot>
      ${this.toggleable ? e`<bk-button class="more" part="more" variant="ghost" size="sm" @click=${() => {
			this.expanded = !this.expanded;
		}}>${n ? this.lessLabel || this.i18n.t("chipGroupLess") : this.moreLabel || this.i18n.t("chipGroupMore", { count: this.hiddenCount })}</bk-button>` : t}</div>`;
	}
};
d("bk-chip-group", g);
export { g as BkChipGroup };
