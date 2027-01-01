import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/hue-BPCeYutM.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-DCJuSjhR.js";
import { K as e, Q as t, Z as n, _ as r, c, ct as u, it as o, t as s, tt as i, w as l } from "./chunks/base-DaKMC_vQ.js";
import { a, st as d } from "./chunks/common-YuB8hGS8.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { O as p, a as m, n as h, r as f } from "./chunks/parts-QQiPdDw7.js";
import { r as _ } from "./chunks/options-dTcLJYVD.js";
import { t as v } from "./chunks/typeahead-CTUSPo-a.js";
import "./bk-listbox-item.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-listbox-columns.js
c("en", "components/bk-listbox-columns", {
	cascadeBack: "Back",
	cascadeColumn: "Level {n}",
	selectRequired: "Select an item in the list."
});
// dist/components/bk-listbox-columns.js
function y(e) {
	let t = [];
	for (let n of e?.children ?? []) {
		if (n.localName !== "bk-listbox-item") continue;
		let e = n.getAttribute("label") ?? "", r = y(n);
		t.push({
			value: n.getAttribute("value") ?? e,
			label: e,
			icon: n.getAttribute("icon") ?? void 0,
			description: n.getAttribute("description") ?? void 0,
			disabled: n.hasAttribute("disabled"),
			...r.length ? { children: r } : {}
		});
	}
	return t;
}
function b(e, t) {
	for (let n of e) if (n.children?.length) {
		let e = b(n.children, t);
		if (e.length) return [n.value, ...e];
	} else if (n.value === t) return [n.value];
	return [];
}
var x = 0, S = class extends m {
	static properties = {
		...m.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: { noAccessor: !0 },
		items: {
			attribute: !1,
			hasChanged: a
		},
		label: {},
		hint: {},
		error: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		childItems: { state: !0 },
		nav: { state: !0 },
		col: { state: !0 },
		hasFocus: { state: !0 }
	};
	defaultValue = "";
	_value = "";
	key = `bk-listbox-columns-${++x}`;
	observer = t(() => this.childItems = y(n(this)));
	typeahead = new v();
	i18n = new s(this);
	focusPending = !1;
	constructor() {
		super(), this.items = [], this.label = "", this.hint = "", this.error = "", this.optional = !1, this.size = "md", this.childItems = [], this.nav = [], this.col = 0, this.hasFocus = !1;
	}
	get value() {
		return this._value;
	}
	set value(e) {
		let t = this._value;
		this._value = e == null ? "" : String(e), this.showPath(), this.requestUpdate("value", t);
	}
	get data() {
		return this.childItems.length ? this.childItems : this.items;
	}
	get path() {
		return this._value ? b(this.data, this._value) : [];
	}
	get pathLabels() {
		let e = [], t = this.data;
		for (let n of this.path) {
			let r = t.find((e) => e.value === n);
			if (!r) break;
			e.push(r.label), t = r.children ?? [];
		}
		return e;
	}
	connectedCallback() {
		if (super.connectedCallback(), this.childItems = y(n(this)), !this._value) {
			let e = this.querySelector("bk-listbox-item[selected]");
			e && (this._value = e.getAttribute("value") ?? e.getAttribute("label") ?? "");
		}
		this.defaultValue ||= this._value, this.showPath(), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [
		r,
		l,
		_,
		u`
    :host {
      display: block;
      --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_bk-opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad));
      --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-body));
      --_bk-opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_bk-opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_bk-opt-selected-bg: var(--bk-listbox-columns-path-bg, var(--bk-selected));
    }
    :host([size="sm"]) { --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-sm)); --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-small)); }
    :host([size="lg"]) { --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-lg)); --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-lead)); }
    slot:not([name]) { display: none; }
    .columns { display: flex; align-items: stretch; }
    .col {
      flex: none; box-sizing: border-box; inline-size: var(--bk-listbox-columns-column-width, calc(3 * var(--bk-space-16)));
      display: grid; align-content: start; gap: var(--bk-row-spacing); padding-inline: var(--bk-space-1);
      max-block-size: var(--bk-listbox-columns-max-height, var(--bk-popup-height-sm)); overflow: auto; overscroll-behavior: contain;
      border-inline-end: var(--bk-border-width) solid var(--bk-listbox-columns-divider, var(--bk-line)); color: var(--bk-text);
    }
    .col:last-child { border-inline-end: 0; }
    .col:focus { outline: none; }
    .col:focus-visible .active { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .col:focus-visible:not(.has-active) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .on-path:not([aria-selected="true"]) { background: var(--bk-listbox-columns-path-bg, var(--bk-selected)); }
    .chevron { flex: none; color: var(--bk-listbox-columns-chevron-color, var(--bk-text-faint)); --bk-icon-size: var(--bk-icon-sm); }
    :host(:dir(rtl)) .chevron { scale: -1 1; }
    .back {
      display: none; align-items: center; gap: var(--bk-space-1); min-block-size: var(--bk-control-sm); margin: 0; padding: 0 var(--bk-space-2);
      border: 0; border-radius: var(--bk-radius-sm); background: none; color: var(--bk-text-muted); font: inherit; font-size: var(--bk-type-small); cursor: pointer;
      --bk-icon-size: var(--bk-icon-sm);
    }
    :host(:dir(rtl)) .back bk-icon { scale: -1 1; }
    @media (hover: hover) { .back:hover { background: var(--_bk-opt-hover); color: var(--bk-text); } }
    .back:active { background: var(--_bk-opt-pressed); }
    .back:focus { outline: none; }
    .back:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([disabled]) .columns { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) [role="option"] { pointer-events: none; }
    /* Below 480px of the nearest size container one column shows, with a back button. */
    @container (max-width: 480px) {
      .col { display: none; inline-size: 100%; border-inline-end: 0; }
      .col.shown { display: grid; }
      .columns { display: block; }
      .col.shown .back { display: inline-flex; }
    }
    @media (forced-colors: active) {
      .col:focus-visible .active { outline: 2px solid Highlight; }
      .on-path { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); }
    }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(`.col[data-level="${this.col}"]`) ?? null;
	}
	formValue() {
		return this._value || null;
	}
	resetValue() {
		this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && !this._value ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("selectRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	showPath() {
		let e = this.path;
		this.nav = e, this.col = Math.max(0, e.length - 1);
	}
	lists(e = this.nav) {
		let t = [this.data], n = this.data;
		for (let r of e) {
			let e = n.find((e) => e.value === r);
			if (!e?.children?.length) break;
			n = e.children, t.push(n);
		}
		return t;
	}
	firstEnabled(e) {
		return e.find((e) => !e.disabled);
	}
	activeOf(e, t = this.lists()) {
		let n = t[e] ?? [];
		return n.find((t) => t.value === this.nav[e]) ?? (this.hasFocus && this.col === e ? this.firstEnabled(n) : void 0);
	}
	rowId(e, t) {
		return `${this.key}-${e}-${t}`;
	}
	setNav(e, t) {
		this.nav = [...this.nav.slice(0, e), t.value];
	}
	goTo(e, t = !0) {
		this.col = e, this.focusPending = t, this.requestUpdate();
	}
	enter(e, t) {
		let n = t.children ?? [], r = (this.path[e] === t.value ? n.find((t) => t.value === this.path[e + 1] && !t.disabled) : void 0) ?? this.firstEnabled(n);
		this.nav = r ? [
			...this.nav.slice(0, e),
			t.value,
			r.value
		] : [...this.nav.slice(0, e), t.value], this.goTo(e + 1);
	}
	choose(e, t) {
		this.setNav(e, t);
		let n = t.value !== this._value, r = this._value;
		this._value = t.value, this.requestUpdate("value", r), n && (g(this, "input"), g(this, "change"));
	}
	activate(e, t) {
		t.disabled || this.isDisabled || (t.children?.length ? this.enter(e, t) : this.choose(e, t));
	}
	onRowClick(e, t) {
		t.disabled || this.isDisabled || (this.col = e, this.activate(e, t), t.children?.length || this.goTo(e));
	}
	onBlur = (e) => {
		e.relatedTarget instanceof Element && this.renderRoot.contains(e.relatedTarget) || (this.hasFocus = !1);
	};
	onFocus(e) {
		this.hasFocus = !0, this.col !== e && (this.col = e);
		let t = this.lists();
		if (!t[e]?.some((t) => t.value === this.nav[e])) {
			let n = this.firstEnabled(t[e] ?? []);
			n && this.setNav(e, n);
		}
	}
	onKeydown(e, t) {
		if (this.isDisabled) return;
		let n = this.lists(), r = n[t] ?? [], c = r.filter((e) => !e.disabled), u = this.activeOf(t, n), o = u ? c.indexOf(u) : -1, s = this.matches(":dir(rtl)"), i = e.key === "ArrowRight" ? s ? "Back" : "Next" : e.key === "ArrowLeft" ? s ? "Next" : "Back" : e.key, l;
		switch (i) {
			case "ArrowDown":
				l = c[Math.min(o + 1, c.length - 1)];
				break;
			case "ArrowUp":
				l = c[Math.max(o - 1, 0)];
				break;
			case "Home":
				l = c[0];
				break;
			case "End":
				l = c[c.length - 1];
				break;
			case "Next":
				u?.children?.length && this.enter(t, u), e.preventDefault();
				return;
			case "Back":
				t > 0 && this.goTo(t - 1), e.preventDefault();
				return;
			case "Enter":
			case " ":
				if (i === " " && this.typeahead.active) {
					e.preventDefault();
					let n = this.typeahead.find(" ", r.map((e) => e.label), r.indexOf(u), (e) => !r[e].disabled);
					n >= 0 && this.setNav(t, r[n]);
					return;
				}
				u && this.activate(t, u), e.preventDefault();
				return;
			default:
				if (v.accepts(e)) {
					let n = this.typeahead.find(e.key, r.map((e) => e.label), u ? r.indexOf(u) : -1, (e) => !r[e].disabled);
					n >= 0 && (e.preventDefault(), this.setNav(t, r[n]));
				}
				return;
		}
		e.preventDefault(), l && this.setNav(t, l);
	}
	willUpdate(e) {
		super.willUpdate(e), (e.has("childItems") || e.has("items")) && this.showPath();
	}
	updated(e) {
		if (super.updated(e), this.focusPending && (this.focusPending = !1, this.focus()), this.hasFocus && (e.has("nav") || e.has("col"))) {
			let e = this.lists(), t = this.col, n = e[t]?.findIndex((e) => e.value === this.nav[t]) ?? -1;
			n >= 0 && p(this, () => this.renderRoot.querySelector(`#${this.rowId(t, n)}`));
		}
	}
	renderColumn(e, t, n, r) {
		let c = this.label || this.forwardedName || "", u = `${c ? `${c}, ` : ""}${this.i18n.t("cascadeColumn", { n: t + 1 })}`, s = t === this.col, l = this.hasFocus && s ? this.activeOf(t, n) : void 0, a = l ? e.indexOf(l) : -1, g = t > 0 ? n[t - 1].find((e) => e.value === this.nav[t - 1]) : void 0;
		return o`<div class="col ${s ? "shown" : ""} ${a >= 0 ? "has-active" : ""}" part="column" role="listbox" data-level=${t}
        id="col-${t}" tabindex=${this.isDisabled ? "-1" : s ? "0" : "-1"} aria-label=${u}
        aria-activedescendant=${d(a >= 0 ? this.rowId(t, a) : void 0)}
        aria-describedby=${d(r)} aria-required=${this.required ? "true" : i} aria-disabled=${this.isDisabled ? "true" : i}
        @focus=${() => this.onFocus(t)} @blur=${this.onBlur} @keydown=${(e) => this.onKeydown(e, t)}>
      ${g ? o`<button type="button" class="back" part="back" tabindex="-1" @click=${() => this.goTo(t - 1)}><bk-icon name="chevron-left"></bk-icon>${this.i18n.t("cascadeBack")}</button>` : i}
      ${e.map((e, n) => {
			let r = !!e.children?.length, c = this.nav[t] === e.value, u = !r && e.value === this._value;
			return o`<div role="option" part="option" id=${this.rowId(t, n)} data-value=${e.value}
            class="option ${n === a ? "active" : ""} ${c ? "on-path" : ""}"
            aria-selected=${u || c ? "true" : "false"} aria-disabled=${d(e.disabled ? "true" : void 0)}
            @click=${() => this.onRowClick(t, e)}>
          ${e.icon ? o`<bk-icon class="icon" name=${e.icon}></bk-icon>` : i}
          <span class="text"><span class="label">${e.label}</span>${e.description ? o`<span class="description" part="description">${e.description}</span>` : i}</span>
          ${r ? o`<bk-icon class="chevron" name="chevron-right"></bk-icon>` : o`<bk-icon class="check" name="check"></bk-icon>`}
        </div>`;
		})}
    </div>`;
	}
	render() {
		let e = this.error || this.validationText, t = h(this.fieldHint(this.hint), e), n = this.lists(), r = n.map((e, r) => this.renderColumn(e, r, n, t));
		return o`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>
      ${f({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "col-0",
			control: o`<div class="columns" part="columns">${r}</div>`
		})}
      <slot></slot>
    </div>`;
	}
};
e("bk-listbox-columns", S);
export { S as BkListboxColumns, b as pathOf, y as readColumnItems };
