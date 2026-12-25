import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/slots-DwXlEYGR.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./bk-skeleton.js";
import "./chunks/match-BR7lDvXv.js";
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/if-defined-Jy3ojgpy.js";
import { c as i, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { a, i as g, t as s } from "./chunks/define-bCbYtSG7.js";
import { t as u } from "./chunks/events-CslF_ewR.js";
import { n as d, t as f } from "./chunks/field-DvN_kc6t.js";
import { t as p } from "./chunks/form-control-TlC1uyI7.js";
import { r as m } from "./chunks/options-Bz6Glf9d.js";
import { t as h } from "./chunks/scroll-CoHdMkkf.js";
import { c, t as _ } from "./chunks/styles-X0gPQvC3.js";
import { t as v } from "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/bk-icon-ClxGs0Jf.js";
import "./bk-listbox-item.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/label-DmUQDmlB.js";
// dist/i18n/parts/load/components/bk-listbox-columns.js
l("en", "components/bk-listbox-columns", {
	cascadeBack: "Back",
	cascadeColumn: "Level {n}",
	selectRequired: "Select an item in the list."
}), i("components/bk-listbox-columns", { de: () => import("./chunks/bk-listbox-columns-B37-oDA9.js") });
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
var x = 0, S = class extends p {
	static properties = {
		...p.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: { noAccessor: !0 },
		items: { attribute: !1 },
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
	observer = a(() => this.childItems = y(g(this)));
	typeahead = new v();
	i18n = new o(this);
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
		if (super.connectedCallback(), this.childItems = y(g(this)), !this._value) {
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
		_,
		c,
		m,
		n`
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
		this._value = t.value, this.requestUpdate("value", r), n && (u(this, "input"), u(this, "change"));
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
		let n = this.lists(), r = n[t] ?? [], i = r.filter((e) => !e.disabled), l = this.activeOf(t, n), o = l ? i.indexOf(l) : -1, a = this.matches(":dir(rtl)"), g = e.key === "ArrowRight" ? a ? "Back" : "Next" : e.key === "ArrowLeft" ? a ? "Next" : "Back" : e.key, s;
		switch (g) {
			case "ArrowDown":
				s = i[Math.min(o + 1, i.length - 1)];
				break;
			case "ArrowUp":
				s = i[Math.max(o - 1, 0)];
				break;
			case "Home":
				s = i[0];
				break;
			case "End":
				s = i[i.length - 1];
				break;
			case "Next":
				l?.children?.length && this.enter(t, l), e.preventDefault();
				return;
			case "Back":
				t > 0 && this.goTo(t - 1), e.preventDefault();
				return;
			case "Enter":
			case " ":
				if (g === " " && this.typeahead.active) {
					e.preventDefault();
					let n = this.typeahead.find(" ", r.map((e) => e.label), r.indexOf(l), (e) => !r[e].disabled);
					n >= 0 && this.setNav(t, r[n]);
					return;
				}
				l && this.activate(t, l), e.preventDefault();
				return;
			default:
				if (v.accepts(e)) {
					let n = this.typeahead.find(e.key, r.map((e) => e.label), l ? r.indexOf(l) : -1, (e) => !r[e].disabled);
					n >= 0 && (e.preventDefault(), this.setNav(t, r[n]));
				}
				return;
		}
		e.preventDefault(), s && this.setNav(t, s);
	}
	willUpdate(e) {
		super.willUpdate(e), (e.has("childItems") || e.has("items")) && this.showPath();
	}
	updated(e) {
		if (super.updated(e), this.focusPending && (this.focusPending = !1, this.focus()), this.hasFocus && (e.has("nav") || e.has("col"))) {
			let e = this.lists(), t = this.col, n = e[t]?.findIndex((e) => e.value === this.nav[t]) ?? -1;
			n >= 0 && h(this.renderRoot.querySelector(`#${this.rowId(t, n)}`), this);
		}
	}
	renderColumn(n, i, l, o) {
		let a = this.label || this.forwardedName || "", g = `${a ? `${a}, ` : ""}${this.i18n.t("cascadeColumn", { n: i + 1 })}`, s = i === this.col, u = this.hasFocus && s ? this.activeOf(i, l) : void 0, d = u ? n.indexOf(u) : -1, f = i > 0 ? l[i - 1].find((e) => e.value === this.nav[i - 1]) : void 0;
		return e`<div class="col ${s ? "shown" : ""} ${d >= 0 ? "has-active" : ""}" part="column" role="listbox" data-level=${i}
        id="col-${i}" tabindex=${this.isDisabled ? "-1" : s ? "0" : "-1"} aria-label=${g}
        aria-activedescendant=${r(d >= 0 ? this.rowId(i, d) : void 0)}
        aria-describedby=${r(o)} aria-required=${this.required ? "true" : t} aria-disabled=${this.isDisabled ? "true" : t}
        @focus=${() => this.onFocus(i)} @blur=${() => this.hasFocus = !1} @keydown=${(e) => this.onKeydown(e, i)}>
      ${f ? e`<button type="button" class="back" part="back" tabindex="-1" @click=${() => this.goTo(i - 1)}><bk-icon name="chevron-left"></bk-icon>${this.i18n.t("cascadeBack")}</button>` : t}
      ${n.map((n, l) => {
			let o = !!n.children?.length, a = this.nav[i] === n.value, g = !o && n.value === this._value;
			return e`<div role="option" part="option" id=${this.rowId(i, l)} data-value=${n.value}
            class="option ${l === d ? "active" : ""} ${a ? "on-path" : ""}"
            aria-selected=${g || a ? "true" : "false"} aria-disabled=${r(n.disabled ? "true" : void 0)}
            @click=${() => this.onRowClick(i, n)}>
          ${n.icon ? e`<bk-icon class="icon" name=${n.icon}></bk-icon>` : t}
          <span class="text"><span class="label">${n.label}</span>${n.description ? e`<span class="description" part="description">${n.description}</span>` : t}</span>
          ${o ? e`<bk-icon class="chevron" name="chevron-right"></bk-icon>` : e`<bk-icon class="check" name="check"></bk-icon>`}
        </div>`;
		})}
    </div>`;
	}
	render() {
		let t = this.error || this.validationText, n = f(this.fieldHint(this.hint), t), r = this.lists(), i = r.map((e, t) => this.renderColumn(e, t, r, n));
		return e`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>
      ${d({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: t,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "col-0",
			control: e`<div class="columns" part="columns">${i}</div>`
		})}
      <slot></slot>
    </div>`;
	}
};
s("bk-listbox-columns", S);
export { S as BkListboxColumns, b as pathOf, y as readColumnItems };
