import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/hue-B9O5xeaz.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/counter-D17k_dWn.js";
import "./chunks/dictation-D70LTfXe.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/virtual-A2noZjyY.js";
import { _ as e, at as o, c, lt as l, nt as d, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { a } from "./chunks/common-DByvcmBg.js";
import { g as f, r } from "./chunks/state-C5jUTwtS.js";
import { a as u } from "./chunks/parts-wdcVs4U-.js";
import { i } from "./chunks/options-BABcvuou.js";
import { n } from "./chunks/match-BtieAuj3.js";
import "./chunks/bk-input-text-ovOfUPsF.js";
import "./bk-listbox.js";
// dist/i18n/parts/en/components/bk-listbox-search.js
c("en", "components/bk-listbox-search", {
	listSearchApply: "Apply",
	listSearchLabel: "Search",
	listSearchNone: "No options found",
	listSearchPlaceholder: "Search",
	listSearchReset: "Reset",
	listSearchResults: {
		one: "{count} option",
		other: "{count} options"
	},
	options: "Options",
	selectRequired: "Select an item in the list.",
	selectedCount: "{count} selected"
});
// dist/components/bk-listbox-search.js
var p = class extends u {
	static properties = {
		...u.properties,
		label: {},
		options: {
			attribute: !1,
			hasChanged: a
		},
		values: {
			attribute: !1,
			hasChanged: a
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		pinSelected: {
			type: Boolean,
			reflect: !0,
			attribute: "pin-selected"
		},
		placeholder: {},
		resetLabel: { attribute: "reset-label" },
		applyLabel: { attribute: "apply-label" },
		query: { state: !0 },
		childOptions: {
			state: !0,
			hasChanged: a
		}
	};
	i18n = new t(this);
	defaultValues = null;
	matched = [];
	shown = [];
	lastAnnounced = "";
	constructor() {
		super(), this.label = "", this.options = [], this.values = [], this.size = "md", this.pinSelected = !1, this.placeholder = "", this.resetLabel = "", this.applyLabel = "", this.query = "", this.childOptions = [];
	}
	get allOptions() {
		return this.childOptions.length ? this.childOptions : this.options;
	}
	focus(e) {
		this.renderRoot.querySelector("bk-input-text")?.focus(e);
	}
	get control() {
		return this.renderRoot?.querySelector("bk-listbox") ?? null;
	}
	formValue() {
		if (!this.name || !this.values.length) return null;
		let e = new FormData();
		for (let o of this.values) e.append(this.name, o);
		return e;
	}
	formState() {
		return this.values.length ? JSON.stringify(this.values) : void 0;
	}
	resetValue() {
		this.values = [...this.defaultValues ?? []];
	}
	restoreValue(e) {
		try {
			let o = JSON.parse(e);
			Array.isArray(o) && (this.values = o.map(String));
		} catch {}
	}
	computeValidity() {
		return this.required && !this.values.length ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("selectRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValues ??= [...this.values];
	}
	static styles = [e, l`
    :host { display: flex; flex-direction: column; gap: var(--bk-listbox-search-gap, var(--bk-space-2)); min-width: 0; }
    bk-listbox { --bk-listbox-max-height: var(--bk-listbox-search-max-height, var(--bk-popup-height-md)); overflow-y: auto; max-height: var(--bk-listbox-max-height); }
    .footer { display: flex; align-items: center; flex-wrap: wrap; gap: var(--bk-space-cluster); }
    .count { flex: 1; min-width: 0; color: var(--bk-listbox-search-count-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); }
    .empty { padding: var(--bk-row-pad) var(--bk-row-pad-inline); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .empty[hidden], bk-listbox[hidden] { display: none; }
  `];
	willUpdate(e) {
		if (e.has("options") || e.has("childOptions") || e.has("query") || e.has("values") || e.has("pinSelected")) {
			let e = this.query.trim(), o = this.i18n.locale, c = this.allOptions, l = e ? c.filter((c) => n(c.label, e, o) !== null) : c;
			if (this.matched = l, this.pinSelected) {
				let e = new Set(this.values);
				l = [...l.filter((o) => e.has(o.value)), ...l.filter((o) => !e.has(o.value))];
			}
			this.shown = l;
		}
	}
	updated(e) {
		if (super.updated(e), e.has("query") && e.get("query") !== void 0) {
			let e = this.matched.length ? this.i18n.t("listSearchResults", { count: this.matched.length }) : this.i18n.t("listSearchNone");
			(e !== this.lastAnnounced || this.query) && r(e), this.lastAnnounced = e;
		}
	}
	readChildren = () => {
		this.childOptions = i(this);
	};
	onSearch = (e) => {
		e.stopPropagation(), this.query = e.target.value ?? "";
	};
	onList = (e) => {
		e.stopPropagation();
		let o = e.target, c = new Set(this.shown.map((e) => e.value)), l = this.values.filter((e) => !c.has(e)), d = /* @__PURE__ */ new Set([...l, ...o.values.filter((e) => c.has(e))]);
		this.setValues(this.allOptions.map((e) => e.value).filter((e) => d.has(e))), f(this, "input");
	};
	setValues(e) {
		this.values = [...new Set(e)];
	}
	reset = () => {
		this.isDisabled || (this.setValues([]), f(this, "input"), f(this, "change"));
	};
	apply = () => {
		this.isDisabled || f(this, "change");
	};
	onSearchKey = (e) => {
		if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
		let o = this.renderRoot.querySelector("bk-listbox");
		o && this.shown.length && (e.preventDefault(), o.focus());
	};
	onListKey = (e) => {
		if (e.key !== "ArrowUp" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
		let o = e.currentTarget.shadowRoot?.querySelector("[role=listbox]"), c = o?.getAttribute("aria-activedescendant"), l = o?.querySelector("[role=option]:not([aria-disabled=true])");
		c && l?.id !== c || (e.preventDefault(), e.stopPropagation(), this.focus());
	};
	render() {
		let e = this.label || this.i18n.t("listSearchLabel"), c = new Set(this.values), l = this.shown.filter((e) => c.has(e.value)).map((e) => e.value), s = this.values.length;
		return o`<slot @slotchange=${this.readChildren} hidden></slot>
      <bk-input-text part="search" type="search" size=${this.size} aria-label=${e} .value=${this.query} ?disabled=${this.isDisabled}
        placeholder=${this.placeholder || this.i18n.t("listSearchPlaceholder")} autocomplete="off"
        @input=${this.onSearch} @keydown=${this.onSearchKey}></bk-input-text>
      <bk-listbox part="listbox" multiple label=${e} size=${this.size} ?hidden=${!this.shown.length}
        ?disabled=${this.isDisabled} ?required=${this.required} error=${this.invalid ? this.validationText : ""}
        .options=${this.shown} .values=${l} @input=${this.onList} @change=${(e) => e.stopPropagation()}
        @keydown=${this.onListKey}></bk-listbox>
      ${this.shown.length ? d : o`<div class="empty" role="status">${this.i18n.t("listSearchNone")}</div>`}
      <div class="footer" part="footer">
        <span class="count" part="count">${s ? this.i18n.t("selectedCount", { count: s }) : d}</span>
        <bk-button variant="ghost" size="sm" ?disabled=${!s || this.isDisabled} @click=${this.reset}>${this.resetLabel || this.i18n.t("listSearchReset")}</bk-button>
        <bk-button variant="solid" tone="accent" size="sm" ?disabled=${this.isDisabled} @click=${this.apply}>${this.applyLabel || this.i18n.t("listSearchApply")}</bk-button>
      </div>`;
	}
};
s("bk-listbox-search", p);
export { p as BkListboxSearch };
