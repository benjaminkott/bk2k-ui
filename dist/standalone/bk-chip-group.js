import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/clipboard-CZ3R4Kgl.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { Q as e, W as t, Z as n, _, at as i, c, lt as f, nt as s, q as h, t as l, tt as u } from "./chunks/base-BHYrK8c5.js";
import { K as d, o } from "./chunks/common-DByvcmBg.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { O as m, a } from "./chunks/parts-wdcVs4U-.js";
import { n as p, t as r } from "./chunks/scroll-edges-CynFWf01.js";
import { BkChip as v } from "./bk-chip.js";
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
var y = class extends a {
	static shadowRootOptions = { ...u.shadowRootOptions };
	static properties = {
		...a.properties,
		selection: { reflect: !0 },
		label: {},
		value: { noAccessor: !0 },
		values: {
			attribute: !1,
			noAccessor: !0
		},
		nowrap: {
			type: Boolean,
			reflect: !0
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
	i18n = new l(this);
	observer = n(this, () => this.onChildren());
	constructor() {
		super(), this.label = "", this.nowrap = !1, this.max = 0, this.expanded = !1, this.addEventListener("keydown", this.onKeydown), this.addEventListener("click", this.onClick), this.addEventListener("focusin", this.onFocusIn);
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
		let t = this.values, n = [...new Set((e ?? []).map(String))], _ = this.selection === "multiple" ? n : n.slice(0, 1);
		this.hasUpdated && o(_, this.selected) || (this.selected = _, this.requestUpdate("values", t));
	}
	get shown() {
		return this.chips.filter((e) => !e.hasAttribute("data-bk-collapsed"));
	}
	get chips() {
		return [...this.children].filter((e) => e instanceof v && !e.hidden);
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
	static styles = [
		_,
		r,
		f`
    :host { display: block; }
    .chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-chip-group-gap, var(--bk-space-cluster)); }
    /* One row that scrolls. It clips what reaches over it, so it has room for the focus ring around the chips. */
    .track { display: flow-root; position: relative; --_bk-scroll-edges-size: var(--bk-chip-group-fade-size, var(--bk-space-8)); }
    .track .chips { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; overscroll-behavior-inline: contain; padding: var(--bk-space-1); margin: calc(-1 * var(--bk-space-1)); }
    :host([nowrap]) ::slotted(bk-chip), .track .more { flex: none; }
    ::slotted(bk-chip[data-bk-collapsed]) { display: none; }
    ::slotted(bk-chip) { outline: none; border-radius: var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))); }
    ::slotted(bk-chip:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Filter chips: a border at rest, a stronger one under the pointer, the accent tint when chosen. */
    :host([selection]) ::slotted(bk-chip) { cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; --bk-chip-border: var(--bk-chip-group-border, var(--bk-line)); }
    @media (hover: hover) { :host([selection]) ::slotted(bk-chip:hover) { --bk-chip-border: var(--bk-chip-group-hover-border, var(--bk-line-hover)); } }
    :host([selection]) ::slotted(bk-chip:active) { --bk-chip-neutral-bg: var(--bk-chip-group-pressed-bg, var(--bk-pressed)); }
    :host([disabled]) ::slotted(bk-chip) { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (forced-colors: active) { ::slotted(bk-chip:focus-visible) { outline-color: Highlight; } }
  `
	];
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
		if (!e(this)) return;
		let t = this.chips, n = Math.max(0, Math.floor(Number(this.max) || 0));
		this.toggleable = n > 0 && t.length > n + 1, this.toggleable || (this.expanded = !1), this.hiddenCount = this.toggleable && !this.expanded ? t.length - n : 0, t.forEach((e, t) => e.toggleAttribute("data-bk-collapsed", this.hiddenCount > 0 && t >= n));
	}
	updated(e) {
		this.syncChips(), this.nowrap && this.selection && this.revealChosen();
		let t = this.renderRoot.querySelector("bk-button.more");
		t && d(t, { expanded: this.expanded }), super.updated(e);
	}
	revealed = "";
	revealChosen() {
		let e = this.selected.at(-1) ?? "";
		e !== this.revealed && (this.revealed = e, e && m(this, () => this.shown.find((t) => this.valueOf(t) === e)));
	}
	children$ = new t(this);
	syncChips() {
		let e = this.shown, t = new Set(this.selected), n = this.focusable && !this.isDisabled;
		this.active && !e.includes(this.active) && (this.active = null);
		let _ = n ? this.active ?? e.find((e) => t.has(this.valueOf(e))) ?? e[0] ?? null : null;
		this.active = _;
		let i = (e, t, n) => {
			e.getAttribute(t) !== n && (n === null ? e.removeAttribute(t) : e.setAttribute(t, n));
		};
		for (let c of e) {
			let e = t.has(this.valueOf(c));
			i(c, "role", this.selection === "single" ? "option" : this.selection === "multiple" ? "button" : "listitem"), i(c, "aria-selected", this.selection === "single" ? String(e) : null), i(c, "aria-pressed", this.selection === "multiple" ? String(e) : null), c.selected = !!this.selection && e, i(c, "tabindex", n ? c === _ ? "0" : "-1" : null);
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
		this.selected = this.selection === "multiple" ? this.selected.includes(t) ? this.selected.filter((e) => e !== t) : [...this.selected, t] : [t], this.requestUpdate(), this.values.join("\0") !== n && (g(this, "input"), g(this, "change"));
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
		let n = this.shown, _ = n.indexOf(t), i = this.matches(":dir(rtl)"), c = i ? "ArrowLeft" : "ArrowRight", f = i ? "ArrowRight" : "ArrowLeft", s;
		switch (e.key) {
			case c:
			case "ArrowDown":
				s = n[_ + 1];
				break;
			case f:
			case "ArrowUp":
				s = n[_ - 1];
				break;
			case "Home":
				s = n[0];
				break;
			case "End":
				s = n[n.length - 1];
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
					g(t, "restore");
					return;
				}
				this.removedAt = _, g(t, "remove"), queueMicrotask(() => {
					t.isConnected && (this.removedAt = -1);
				});
				return;
			default: return;
		}
		e.preventDefault(), s && (this.active = s, this.syncChips(), s.focus());
	};
	render() {
		let e = this.expanded, t = i`<div class="chips ${this.nowrap ? "bk-edges-viewport" : ""}" part="base"><slot @slotchange=${() => {
			this.children$.changed && this.requestUpdate();
		}}></slot>
      ${this.toggleable ? i`<bk-button class="more" part="more" variant="ghost" size="sm" @click=${() => {
			this.expanded = !this.expanded;
		}}>${e ? this.lessLabel || this.i18n.t("chipGroupLess") : this.moreLabel || this.i18n.t("chipGroupMore", { count: this.hiddenCount })}</bk-button>` : s}</div>`;
		return this.nowrap ? i`<div class="track bk-edges">${t}${p("inline")}</div>` : t;
	}
};
h("bk-chip-group", y);
export { y as BkChipGroup };
