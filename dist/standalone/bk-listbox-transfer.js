import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/hue-D0axTeYX.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/counter-DsTd7ZB3.js";
import "./chunks/dictation-CVAtXdBl.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/virtual-FZzlTFGF.js";
import { K as e, Q as t, _ as n, c, ct as f, it as u, t as o, tt as s, w as h, z as l } from "./chunks/base-s3v2ML2a.js";
import { a, st as d } from "./chunks/common-_JV9Pund.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a as p, n as m, r } from "./chunks/parts-Dij-JSZL.js";
import { i } from "./chunks/options-hw-b8Pkl.js";
import "./chunks/bk-input-text-DuqOTYK8.js";
import { r as _ } from "./chunks/match-BRBqYx2-.js";
import "./bk-listbox.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/i18n/parts/en/components/bk-listbox-transfer.js
c("en", "components/bk-listbox-transfer", {
	listSearchLabel: "Search",
	listSearchPlaceholder: "Search",
	selectRequired: "Select an item in the list.",
	transferAdd: "Add selected",
	transferAddAll: "Add all",
	transferAvailable: "Available",
	transferChosen: "Added",
	transferMoveDown: "Move down",
	transferMoveUp: "Move up",
	transferMoved: {
		one: "{label} moved to {list}",
		other: "{count} items moved to {list}"
	},
	transferRemove: "Remove selected",
	transferRemoveAll: "Remove all",
	transferReordered: "{label} moved to position {position} of {count}"
});
// dist/components/bk-listbox-transfer.js
var v = class extends p {
	static properties = {
		...p.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		values: {
			attribute: !1,
			noAccessor: !0
		},
		options: {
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
		childOptions: {
			state: !0,
			hasChanged: a
		},
		queries: { state: !0 },
		marked: {
			state: !0,
			hasChanged: a
		},
		announcement: { state: !0 }
	};
	defaultValues = [];
	chosen = [];
	observer = t(() => this.childOptions = i(this));
	i18n = new o(this);
	constructor() {
		super(), this.options = [], this.label = "", this.hint = "", this.error = "", this.optional = !1, this.size = "md", this.reorder = !1, this.filter = !1, this.availableLabel = "", this.chosenLabel = "", this.childOptions = [], this.queries = {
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
		super.connectedCallback(), this.childOptions = i(this), this.chosen.length || (this.chosen = [...this.querySelectorAll("option")].filter((e) => e.hasAttribute("selected")).map((e) => e.value)), this.defaultValues.length || (this.defaultValues = [...this.chosen]), this.observer.observe(this, {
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
		n,
		h,
		l,
		f`
    :host { display: block; }
    slot:not([name]) { display: none; }
    .transfer {
      display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: stretch;
      gap: var(--bk-listbox-transfer-gap, var(--bk-space-3));
    }
    .pane {
      display: flex; flex-direction: column; gap: var(--bk-space-1); min-width: 0; padding: var(--bk-listbox-transfer-pane-padding, var(--bk-space-1-5));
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
		let t = this.allOptions, n = new Set(this.chosen), c = e === "chosen" ? this.values.map((e) => t.find((t) => t.value === e) ?? {
			value: e,
			label: e
		}) : t.filter((e) => !n.has(e.value)), f = this.queries[e].trim();
		return f ? c.filter((e) => _(e.label, f, this.i18n.locale)) : c;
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
		g(this, "input"), g(this, "change");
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
		let n = [...this.chosen], c = new Set(e), f = t === -1 ? n.keys() : [...n.keys()].reverse(), u = !1;
		for (let e of f) {
			let f = e + t;
			!c.has(n[e]) || f < 0 || f >= n.length || c.has(n[f]) || ([n[e], n[f]] = [n[f], n[e]], u = !0);
		}
		u && (this.values = n, this.announcement = this.i18n.t("transferReordered", {
			label: this.labelOf(e[0]),
			position: n.indexOf(e[0]) + 1,
			count: n.length
		}), this.changed());
	}
	onKeydown(e, t) {
		e.target instanceof HTMLInputElement || (e.key === "Enter" ? (e.preventDefault(), e.stopPropagation(), this.move(this.targetsFor(t, this.activeIn(t)), t === "available" ? "chosen" : "available")) : t === "chosen" && this.reorder && e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown") && (e.preventDefault(), e.stopPropagation(), this.shift(this.targetsFor(t, this.activeIn(t)), e.key === "ArrowUp" ? -1 : 1)));
	}
	onDblClick(e, t) {
		let n = e.composedPath().find((e) => e instanceof HTMLElement && e.getAttribute("role") === "option"), c = n ? Number(/-opt-(\d+)$/.exec(n.id)?.[1]) : NaN, f = this.shown(t)[c]?.value;
		f !== void 0 && this.move(this.targetsFor(t, f), t === "available" ? "chosen" : "available");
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
		let t = this.shown(e), n = e === "chosen" ? this.chosen.length : this.allOptions.length - this.chosen.length, c = new Intl.NumberFormat(this.i18n.locale).format(this.queries[e].trim() ? t.length : n), f = `${this.paneLabel(e)} (${c})`;
		return u`<div class="pane ${this.invalid || this.error ? "has-error" : ""}" part=${e} @keydown=${(t) => this.onKeydown(t, e)} @dblclick=${(t) => this.onDblClick(t, e)}>
      ${this.filter ? u`<bk-input-text part="filter" type="search" size="sm" clearable .value=${this.queries[e]}
          placeholder=${this.i18n.t("listSearchPlaceholder")} aria-label=${`${this.i18n.t("listSearchLabel")}: ${this.paneLabel(e)}`}
          @input=${(t) => {
			t.stopPropagation(), this.setQuery(e, t.target.value);
		}}
          @change=${(e) => e.stopPropagation()}></bk-input-text>` : s}
      <bk-listbox part="list" id=${d(e === "available" ? "available" : void 0)} data-pane=${e} multiple label=${f} size=${this.size} .options=${t}
          ?disabled=${this.isDisabled} @input=${(e) => e.stopPropagation()}
          @change=${(e) => {
			e.stopPropagation(), this.syncMarked();
		}}></bk-listbox>
      ${e === "chosen" && this.reorder ? u`<div class="order" part="order">
        <bk-button size="sm" variant="ghost" icon="arrow-up" label=${this.i18n.t("transferMoveUp")} ?disabled=${this.isDisabled || !this.marked.chosen}
          @click=${() => this.shift(this.selectedIn("chosen"), -1)}></bk-button>
        <bk-button size="sm" variant="ghost" icon="arrow-down" label=${this.i18n.t("transferMoveDown")} ?disabled=${this.isDisabled || !this.marked.chosen}
          @click=${() => this.shift(this.selectedIn("chosen"), 1)}></bk-button>
      </div>` : s}
    </div>`;
	}
	render() {
		let e = this.error || this.validationText, t = m(this.fieldHint(this.hint), e), n = this.shown("available").some((e) => !e.disabled), c = this.shown("chosen").some((e) => !e.disabled), f = this.isDisabled;
		return u`<div role="group" aria-labelledby=${d(this.label ? "label" : void 0)} aria-label=${d(this.label ? void 0 : this.forwardedName)}
        aria-describedby=${d(t)} aria-invalid=${this.invalid || this.error ? "true" : s}>
      ${r({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "available",
			control: u`<div class="transfer">
          ${this.renderPane("available")}
          <div class="actions" part="actions">
            <bk-button variant="outline" icon="chevron-right" label=${this.i18n.t("transferAdd")} ?disabled=${f || !this.marked.available} @click=${() => this.move(this.selectedIn("available"), "chosen")}></bk-button>
            <bk-button variant="outline" icon="keyboard-double-arrow-right" label=${this.i18n.t("transferAddAll")} ?disabled=${f || !n} @click=${() => this.move(this.shown("available").filter((e) => !e.disabled).map((e) => e.value), "chosen")}></bk-button>
            <bk-button variant="outline" icon="chevron-left" label=${this.i18n.t("transferRemove")} ?disabled=${f || !this.marked.chosen} @click=${() => this.move(this.selectedIn("chosen"), "available")}></bk-button>
            <bk-button variant="outline" icon="keyboard-double-arrow-left" label=${this.i18n.t("transferRemoveAll")} ?disabled=${f || !c} @click=${() => this.move(this.shown("chosen").filter((e) => !e.disabled).map((e) => e.value), "available")}></bk-button>
          </div>
          ${this.renderPane("chosen")}
        </div>`
		})}
      <div class="sr-only" role="status" aria-live="polite">${this.announcement}</div>
      <slot></slot>
    </div>`;
	}
};
e("bk-listbox-transfer", v);
export { v as BkListboxTransfer };
