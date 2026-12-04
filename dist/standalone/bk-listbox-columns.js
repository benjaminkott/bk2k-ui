import { g as e, n as t, p as n, r, t as i, u as a } from "./chunks/define-ck1XlDEh.js";
import { t as o } from "./chunks/if-defined-C6fyPKcp.js";
import { t as s } from "./chunks/i18n-CW5us3ys.js";
import { t as c } from "./chunks/events-DQ4e9cPN.js";
import { n as l, t as u } from "./chunks/field-D--_DsXX.js";
import { t as d } from "./chunks/form-control-B6Gv_XkD.js";
import { a as f } from "./chunks/options-CgplMZ7X.js";
import { t as p } from "./chunks/scroll-CB6-StUs.js";
import { s as m, t as h } from "./chunks/styles-BeN4emrq.js";
import { t as g } from "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/bk-icon-BY8i2KiX.js";
import "./bk-listbox-item.js";
// dist/components/bk-listbox-columns.js
function _(e) {
	let t = [];
	for (let n of e?.children ?? []) {
		if (n.localName !== "bk-listbox-item") continue;
		let e = n.getAttribute("label") ?? "", r = _(n);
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
function v(e, t) {
	for (let n of e) if (n.children?.length) {
		let e = v(n.children, t);
		if (e.length) return [n.value, ...e];
	} else if (n.value === t) return [n.value];
	return [];
}
var y = 0, b = class extends d {
	static properties = {
		...d.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: { noAccessor: !0 },
		items: { attribute: !1 },
		label: {},
		hint: {},
		error: {},
		size: { reflect: !0 },
		childItems: { state: !0 },
		nav: { state: !0 },
		col: { state: !0 },
		hasFocus: { state: !0 }
	};
	defaultValue = "";
	_value = "";
	key = `bk-listbox-columns-${++y}`;
	observer = r(() => this.childItems = _(t(this)));
	typeahead = new g();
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
		return this._value ? v(this.data, this._value) : [];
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
		if (super.connectedCallback(), this.childItems = _(t(this)), !this._value) {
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
		h,
		m,
		f,
		e`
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
		this._value = t.value, this.requestUpdate("value", r), n && (c(this, "input"), c(this, "change"));
	}
	activate(e, t) {
		t.disabled || this.isDisabled || (t.children?.length ? this.enter(e, t) : this.choose(e, t));
	}
	onRowClick(e, t) {
		t.disabled || this.isDisabled || (this.col = e, this.activate(e, t), t.children?.length || this.goTo(e));
	}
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
		let n = this.lists(), r = n[t] ?? [], i = r.filter((e) => !e.disabled), a = this.activeOf(t, n), o = a ? i.indexOf(a) : -1, s = this.matches(":dir(rtl)"), c = e.key === "ArrowRight" ? s ? "Back" : "Next" : e.key === "ArrowLeft" ? s ? "Next" : "Back" : e.key, l;
		switch (c) {
			case "ArrowDown":
				l = i[Math.min(o + 1, i.length - 1)];
				break;
			case "ArrowUp":
				l = i[Math.max(o - 1, 0)];
				break;
			case "Home":
				l = i[0];
				break;
			case "End":
				l = i[i.length - 1];
				break;
			case "Next":
				a?.children?.length && this.enter(t, a), e.preventDefault();
				return;
			case "Back":
				t > 0 && this.goTo(t - 1), e.preventDefault();
				return;
			case "Enter":
			case " ":
				if (c === " " && this.typeahead.active) {
					e.preventDefault();
					let n = this.typeahead.find(" ", r.map((e) => e.label), r.indexOf(a), (e) => !r[e].disabled);
					n >= 0 && this.setNav(t, r[n]);
					return;
				}
				a && this.activate(t, a), e.preventDefault();
				return;
			default:
				if (g.accepts(e)) {
					let n = this.typeahead.find(e.key, r.map((e) => e.label), a ? r.indexOf(a) : -1, (e) => !r[e].disabled);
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
			n >= 0 && p(this.renderRoot.querySelector(`#${this.rowId(t, n)}`), this);
		}
	}
	renderColumn(e, t, r, i) {
		let s = this.label || this.forwardedName || "", c = `${s ? `${s}, ` : ""}${this.i18n.t("cascadeColumn", { n: t + 1 })}`, l = t === this.col, u = this.hasFocus && l ? this.activeOf(t, r) : void 0, d = u ? e.indexOf(u) : -1, f = t > 0 ? r[t - 1].find((e) => e.value === this.nav[t - 1]) : void 0;
		return n`<div class="col ${l ? "shown" : ""} ${d >= 0 ? "has-active" : ""}" part="column" role="listbox" data-level=${t}
        id="col-${t}" tabindex=${this.isDisabled ? "-1" : l ? "0" : "-1"} aria-label=${c}
        aria-activedescendant=${o(d >= 0 ? this.rowId(t, d) : void 0)}
        aria-describedby=${o(i)} aria-required=${this.required ? "true" : a} aria-disabled=${this.isDisabled ? "true" : a}
        @focus=${() => this.onFocus(t)} @blur=${() => this.hasFocus = !1} @keydown=${(e) => this.onKeydown(e, t)}>
      ${f ? n`<button type="button" class="back" part="back" tabindex="-1" @click=${() => this.goTo(t - 1)}><bk-icon name="chevron-left"></bk-icon>${this.i18n.t("cascadeBack")}</button>` : a}
      ${e.map((e, r) => {
			let i = !!e.children?.length, s = this.nav[t] === e.value, c = !i && e.value === this._value;
			return n`<div role="option" part="option" id=${this.rowId(t, r)}
            class="option ${r === d ? "active" : ""} ${s ? "on-path" : ""}"
            aria-selected=${c || s ? "true" : "false"} aria-disabled=${o(e.disabled ? "true" : void 0)}
            @click=${() => this.onRowClick(t, e)}>
          ${e.icon ? n`<bk-icon class="icon" name=${e.icon}></bk-icon>` : a}
          <span class="text"><span class="label">${e.label}</span>${e.description ? n`<span class="description" part="description">${e.description}</span>` : a}</span>
          ${i ? n`<bk-icon class="chevron" name="chevron-right"></bk-icon>` : n`<bk-icon class="check" name="check"></bk-icon>`}
        </div>`;
		})}
    </div>`;
	}
	render() {
		let e = this.error || this.validationText, t = u(this.hint, e), r = this.lists(), i = r.map((e, n) => this.renderColumn(e, n, r, t));
		return n`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>
      ${l({
			label: this.label,
			hint: this.hint,
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "col-0",
			control: n`<div class="columns" part="columns">${i}</div>`
		})}
      <slot></slot>
    </div>`;
	}
};
i("bk-listbox-columns", b);
export { b as BkListboxColumns, v as pathOf, _ as readColumnItems };
