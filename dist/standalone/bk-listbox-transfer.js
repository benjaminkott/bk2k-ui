import { p as e, s as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/if-defined-C22Gtle9.js";
import { t as a } from "./chunks/i18n-BacjvcFA.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { n as s, t as c } from "./chunks/field-BqvKDpiy.js";
import { t as l } from "./chunks/form-control-CkRX3sdp.js";
import { o as u, r as d } from "./chunks/options-u8vYEYCs.js";
import { _ as f, s as p, t as m } from "./chunks/styles-BOJehZUz.js";
import "./bk-button.js";
import "./chunks/bk-input-text-DczXAqoR.js";
import "./bk-listbox.js";
// dist/components/bk-listbox-transfer.js
var h = class extends l {
	static properties = {
		...l.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		values: {
			attribute: !1,
			noAccessor: !0
		},
		options: { attribute: !1 },
		label: {},
		hint: {},
		error: {},
		size: { reflect: !0 },
		density: { reflect: !0 },
		reorder: {
			type: Boolean,
			reflect: !0
		},
		filter: {
			type: Boolean,
			reflect: !0
		},
		availableLabel: { attribute: "available-label" },
		chosenLabel: { attribute: "chosen-label" },
		childOptions: { state: !0 },
		queries: { state: !0 },
		marked: { state: !0 },
		announcement: { state: !0 }
	};
	defaultValues = [];
	chosen = [];
	observer = new MutationObserver(() => this.childOptions = u(this));
	i18n = new a(this);
	constructor() {
		super(), this.options = [], this.label = "", this.hint = "", this.error = "", this.optional = !1, this.size = "md", this.density = "default", this.reorder = !1, this.filter = !1, this.availableLabel = "", this.chosenLabel = "", this.childOptions = [], this.queries = {
			available: "",
			chosen: ""
		}, this.marked = {
			available: 0,
			chosen: 0
		}, this.announcement = "";
	}
	get allOptions() {
		return this.childOptions.length ? this.childOptions : this.options;
	}
	get values() {
		if (this.reorder) return [...this.chosen];
		let e = new Set(this.chosen);
		return this.allOptions.filter((t) => e.has(t.value)).map((e) => e.value);
	}
	set values(e) {
		let t = this.values;
		this.chosen = [...new Set((e ?? []).map(String))], this.requestUpdate("values", t);
	}
	connectedCallback() {
		super.connectedCallback(), this.childOptions = u(this), this.chosen.length || (this.chosen = [...this.querySelectorAll("option")].filter((e) => e.hasAttribute("selected")).map((e) => e.value)), this.defaultValues.length || (this.defaultValues = [...this.chosen]), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			characterData: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [
		m,
		p,
		f,
		e`
    :host { display: block; }
    slot:not([name]) { display: none; }
    .transfer {
      display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: stretch;
      gap: var(--bk-listbox-transfer-gap, var(--bk-space-3));
    }
    .pane {
      display: flex; flex-direction: column; gap: var(--bk-space-1); min-width: 0; padding: var(--bk-listbox-transfer-pane-padding, var(--bk-space-1));
      background: var(--bk-field-bg, var(--bk-field-surface)); color: var(--bk-field-fg, var(--bk-text));
      border: var(--bk-field-border-width, var(--bk-border-width)) solid var(--bk-field-border, var(--bk-line-strong));
      border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
    }
    .pane.has-error { border-color: var(--bk-danger-solid); }
    bk-listbox { --bk-listbox-max-height: var(--bk-listbox-transfer-list-height, var(--bk-popup-height-sm)); }
    .actions, .order { display: flex; flex-direction: column; justify-content: center; gap: var(--bk-space-1); }
    .order { flex-direction: row; justify-content: flex-end; }
    :host(:dir(rtl)) .actions bk-button { scale: -1 1; }
    :host([disabled]) .transfer { opacity: var(--bk-disabled-opacity); }
    @container (max-width: 480px) {
      .transfer { grid-template-columns: minmax(0, 1fr); }
      .actions { flex-direction: row; justify-content: center; }
      .actions bk-button { rotate: 90deg; }
      :host(:dir(rtl)) .actions bk-button { rotate: -90deg; }
    }
  `
	];
	get control() {
		return this.renderRoot?.querySelector("bk-listbox") ?? null;
	}
	formValue() {
		if (!this.name || !this.chosen.length) return null;
		let e = new FormData();
		for (let t of this.values) e.append(this.name, t);
		return e;
	}
	formState() {
		return JSON.stringify(this.values);
	}
	resetValue() {
		this.values = [...this.defaultValues];
	}
	restoreValue(e) {
		try {
			let t = JSON.parse(e);
			Array.isArray(t) && (this.values = t);
		} catch {}
	}
	computeValidity() {
		return this.required && !this.chosen.length ? {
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
	paneLabel(e) {
		return e === "available" ? this.availableLabel || this.i18n.t("transferAvailable") : this.chosenLabel || this.i18n.t("transferChosen");
	}
	shown(e) {
		let t = this.allOptions, n = new Set(this.chosen), r = e === "chosen" ? this.values.map((e) => t.find((t) => t.value === e) ?? {
			value: e,
			label: e
		}) : t.filter((e) => !n.has(e.value)), i = this.queries[e].trim();
		return i ? r.filter((e) => d(e.label, i, this.i18n.locale)) : r;
	}
	listOf(e) {
		return this.renderRoot?.querySelector(`bk-listbox[data-pane="${e}"]`) ?? null;
	}
	selectedIn(e) {
		let t = new Set(this.shown(e).map((e) => e.value));
		return (this.listOf(e)?.values ?? []).filter((e) => t.has(e));
	}
	activeIn(e) {
		return this.listOf(e)?.activeValue;
	}
	targetsFor(e, t) {
		let n = this.selectedIn(e);
		return t === void 0 || n.includes(t) ? n : [t];
	}
	syncMarked() {
		this.marked = {
			available: this.selectedIn("available").length,
			chosen: this.selectedIn("chosen").length
		};
	}
	clearSelection(e) {
		let t = this.listOf(e);
		t && (t.values = []);
	}
	changed() {
		o(this, "input"), o(this, "change");
	}
	labelOf(e) {
		return this.allOptions.find((t) => t.value === e)?.label ?? e;
	}
	announceMove(e, t) {
		this.announcement = this.i18n.t("transferMoved", {
			count: e.length,
			label: this.labelOf(e[0]),
			list: this.paneLabel(t)
		});
	}
	move(e, t) {
		let n = e.filter((e) => !this.allOptions.find((t) => t.value === e)?.disabled);
		if (n.length && !this.isDisabled) {
			if (t === "chosen") this.values = [...this.values, ...n.filter((e) => !this.chosen.includes(e))];
			else {
				let e = new Set(n);
				this.values = this.values.filter((t) => !e.has(t));
			}
			this.clearSelection(t === "chosen" ? "available" : "chosen"), this.announceMove(n, t), this.changed(), this.syncMarked();
		}
	}
	shift(e, t) {
		if (!this.reorder || !e.length || this.isDisabled) return;
		let n = [...this.chosen], r = new Set(e), i = t === -1 ? n.keys() : [...n.keys()].reverse(), a = !1;
		for (let e of i) {
			let i = e + t;
			!r.has(n[e]) || i < 0 || i >= n.length || r.has(n[i]) || ([n[e], n[i]] = [n[i], n[e]], a = !0);
		}
		a && (this.values = n, this.announcement = this.i18n.t("transferReordered", {
			label: this.labelOf(e[0]),
			position: n.indexOf(e[0]) + 1,
			count: n.length
		}), this.changed());
	}
	onKeydown(e, t) {
		e.target instanceof HTMLInputElement || (e.key === "Enter" ? (e.preventDefault(), e.stopPropagation(), this.move(this.targetsFor(t, this.activeIn(t)), t === "available" ? "chosen" : "available")) : t === "chosen" && this.reorder && e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown") && (e.preventDefault(), e.stopPropagation(), this.shift(this.targetsFor(t, this.activeIn(t)), e.key === "ArrowUp" ? -1 : 1)));
	}
	onDblClick(e, t) {
		let n = e.composedPath().find((e) => e instanceof HTMLElement && e.getAttribute("role") === "option"), r = n ? Number(/-opt-(\d+)$/.exec(n.id)?.[1]) : NaN, i = this.shown(t)[r]?.value;
		i !== void 0 && this.move(this.targetsFor(t, i), t === "available" ? "chosen" : "available");
	}
	setQuery(e, t) {
		this.queries = {
			...this.queries,
			[e]: t
		};
	}
	updated(e) {
		super.updated(e), (e.has("queries") || e.has("childOptions")) && this.syncMarked();
	}
	renderPane(e) {
		let n = this.shown(e), a = e === "chosen" ? this.chosen.length : this.allOptions.length - this.chosen.length, o = new Intl.NumberFormat(this.i18n.locale).format(this.queries[e].trim() ? n.length : a), s = `${this.paneLabel(e)} (${o})`;
		return r`<div class="pane ${this.invalid || this.error ? "has-error" : ""}" part=${e} @keydown=${(t) => this.onKeydown(t, e)} @dblclick=${(t) => this.onDblClick(t, e)}>
      ${this.filter ? r`<bk-input-text part="filter" type="search" size="sm" clearable .value=${this.queries[e]}
          placeholder=${this.i18n.t("listSearchPlaceholder")} aria-label=${`${this.i18n.t("listSearchLabel")}: ${this.paneLabel(e)}`}
          @input=${(t) => {
			t.stopPropagation(), this.setQuery(e, t.target.value);
		}}
          @change=${(e) => e.stopPropagation()}></bk-input-text>` : t}
      <bk-listbox part="list" id=${i(e === "available" ? "available" : void 0)} data-pane=${e} multiple label=${s} size=${this.size} density=${this.density} .options=${n}
          ?disabled=${this.isDisabled} @input=${(e) => e.stopPropagation()}
          @change=${(e) => {
			e.stopPropagation(), this.syncMarked();
		}}></bk-listbox>
      ${e === "chosen" && this.reorder ? r`<div class="order" part="order">
        <bk-button size="sm" variant="ghost" icon="arrow-up" label=${this.i18n.t("transferMoveUp")} ?disabled=${this.isDisabled || !this.marked.chosen}
          @click=${() => this.shift(this.selectedIn("chosen"), -1)}></bk-button>
        <bk-button size="sm" variant="ghost" icon="arrow-down" label=${this.i18n.t("transferMoveDown")} ?disabled=${this.isDisabled || !this.marked.chosen}
          @click=${() => this.shift(this.selectedIn("chosen"), 1)}></bk-button>
      </div>` : t}
    </div>`;
	}
	render() {
		let e = this.error || this.validationText, n = c(this.hint, e), a = this.shown("available").some((e) => !e.disabled), o = this.shown("chosen").some((e) => !e.disabled), l = this.isDisabled;
		return r`<div role="group" aria-labelledby=${i(this.label ? "label" : void 0)} aria-label=${i(this.label ? void 0 : this.forwardedName)}
        aria-describedby=${i(n)} aria-invalid=${this.invalid || this.error ? "true" : t}>
      ${s({
			label: this.label,
			hint: this.hint,
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "available",
			control: r`<div class="transfer">
          ${this.renderPane("available")}
          <div class="actions" part="actions">
            <bk-button variant="outline" icon="chevron-right" label=${this.i18n.t("transferAdd")} ?disabled=${l || !this.marked.available} @click=${() => this.move(this.selectedIn("available"), "chosen")}></bk-button>
            <bk-button variant="outline" icon="keyboard-double-arrow-right" label=${this.i18n.t("transferAddAll")} ?disabled=${l || !a} @click=${() => this.move(this.shown("available").filter((e) => !e.disabled).map((e) => e.value), "chosen")}></bk-button>
            <bk-button variant="outline" icon="chevron-left" label=${this.i18n.t("transferRemove")} ?disabled=${l || !this.marked.chosen} @click=${() => this.move(this.selectedIn("chosen"), "available")}></bk-button>
            <bk-button variant="outline" icon="keyboard-double-arrow-left" label=${this.i18n.t("transferRemoveAll")} ?disabled=${l || !o} @click=${() => this.move(this.shown("chosen").filter((e) => !e.disabled).map((e) => e.value), "available")}></bk-button>
          </div>
          ${this.renderPane("chosen")}
        </div>`
		})}
      <div class="sr-only" role="status" aria-live="polite">${this.announcement}</div>
      <slot></slot>
    </div>`;
	}
};
n("bk-listbox-transfer", h);
export { h as BkListboxTransfer };
