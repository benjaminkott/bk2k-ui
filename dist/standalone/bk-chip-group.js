import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-DEhj91CR.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./chunks/clipboard-C1puzBGv.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./chunks/layout-DFw2MQFo.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/undo-sFTjA9Vs.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { a, i, t as o } from "./chunks/define-WfZfIn-y.js";
import { t as s } from "./chunks/events-CslF_ewR.js";
import { t as r } from "./chunks/form-control-8bjDarmA.js";
import { c, l, t as d } from "./chunks/i18n-PfFKELlG.js";
import { t as f } from "./chunks/styles-BFPFCrrC.js";
import { BkChip as p } from "./bk-chip.js";
import { c as m } from "./chunks/anchor-C2IuVVOp.js";
import "./bk-button.js";
// dist/i18n/parts/load/components/bk-chip-group.js
l("en", "components/bk-chip-group", {
	chipGroupLess: "Show less",
	chipGroupMore: {
		one: "+{count} more",
		other: "+{count} more"
	},
	more: "More",
	remove: "Remove",
	restore: "Restore",
	selectRequired: "Select an item in the list."
}), c("components/bk-chip-group", { de: () => import("./chunks/bk-chip-group-Dnn2JHO9.js") });
// dist/components/bk-chip-group.js
var h = class extends r {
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
	i18n = new d(this);
	observer = a(() => this.onChildren());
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
		let t = this.values, n = [...new Set((e ?? []).map(String))];
		this.selected = this.selection === "multiple" ? n : n.slice(0, 1), this.requestUpdate("values", t);
	}
	get shown() {
		return this.chips.filter((e) => !e.hasAttribute("data-bk-collapsed"));
	}
	get chips() {
		return [...this.children].filter((e) => e instanceof p && !e.hidden);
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
	static styles = [f, u`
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
		if (!i(this)) return;
		let e = this.chips, t = Math.max(0, Math.floor(Number(this.max) || 0));
		this.toggleable = t > 0 && e.length > t + 1, this.toggleable || (this.expanded = !1), this.hiddenCount = this.toggleable && !this.expanded ? e.length - t : 0, e.forEach((e, n) => e.toggleAttribute("data-bk-collapsed", this.hiddenCount > 0 && n >= t));
	}
	updated(e) {
		this.syncChips();
		let t = this.renderRoot.querySelector("bk-button.more");
		t && m(t, { expanded: this.expanded }), super.updated(e);
	}
	syncChips() {
		let e = this.shown, t = new Set(this.selected), n = this.focusable && !this.isDisabled;
		this.active && !e.includes(this.active) && (this.active = null);
		let u = n ? this.active ?? e.find((e) => t.has(this.valueOf(e))) ?? e[0] ?? null : null;
		this.active = u;
		let a = (e, t, n) => {
			e.getAttribute(t) !== n && (n === null ? e.removeAttribute(t) : e.setAttribute(t, n));
		};
		for (let i of e) {
			let e = t.has(this.valueOf(i));
			a(i, "role", this.selection === "single" ? "option" : this.selection === "multiple" ? "button" : "listitem"), a(i, "aria-selected", this.selection === "single" ? String(e) : null), a(i, "aria-pressed", this.selection === "multiple" ? String(e) : null), i.selected = !!this.selection && e, a(i, "tabindex", n ? i === u ? "0" : "-1" : null);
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
		this.selected = this.selection === "multiple" ? this.selected.includes(t) ? this.selected.filter((e) => e !== t) : [...this.selected, t] : [t], this.requestUpdate(), this.values.join("\0") !== n && (s(this, "input"), s(this, "change"));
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
		let n = this.shown, u = n.indexOf(t), a = this.matches(":dir(rtl)"), i = a ? "ArrowLeft" : "ArrowRight", o = a ? "ArrowRight" : "ArrowLeft", r;
		switch (e.key) {
			case i:
			case "ArrowDown":
				r = n[u + 1];
				break;
			case o:
			case "ArrowUp":
				r = n[u - 1];
				break;
			case "Home":
				r = n[0];
				break;
			case "End":
				r = n[n.length - 1];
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
					s(t, "restore");
					return;
				}
				this.removedAt = u, s(t, "remove"), queueMicrotask(() => {
					t.isConnected && (this.removedAt = -1);
				});
				return;
			default: return;
		}
		e.preventDefault(), r && (this.active = r, this.syncChips(), r.focus());
	};
	render() {
		let n = this.expanded;
		return e`<div class="chips" part="base"><slot @slotchange=${() => {
			this.requestUpdate(), this.syncChips();
		}}></slot>
      ${this.toggleable ? e`<bk-button class="more" part="more" variant="ghost" size="sm" @click=${() => {
			this.expanded = !this.expanded;
		}}>${n ? this.lessLabel || this.i18n.t("chipGroupLess") : this.moreLabel || this.i18n.t("chipGroupMore", { count: this.hiddenCount })}</bk-button>` : t}</div>`;
	}
};
o("bk-chip-group", h);
export { h as BkChipGroup };
