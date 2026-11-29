import { p as e, s as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/i18n-e4u4YGtv.js";
import { t as a } from "./chunks/announcer-haFcvqbe.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/form-control-b4tPvZFf.js";
import { n as c, o as l } from "./chunks/options-u8vYEYCs.js";
import { t as u } from "./chunks/styles-BOJehZUz.js";
import "./bk-button.js";
import "./chunks/bk-input-text-DuVFtJC2.js";
import "./bk-listbox.js";
// dist/components/bk-listbox-search.js
var d = class extends s {
	static properties = {
		...s.properties,
		label: {},
		options: { attribute: !1 },
		values: { attribute: !1 },
		size: { reflect: !0 },
		density: { reflect: !0 },
		pinSelected: {
			type: Boolean,
			reflect: !0,
			attribute: "pin-selected"
		},
		placeholder: {},
		resetLabel: { attribute: "reset-label" },
		applyLabel: { attribute: "apply-label" },
		query: { state: !0 },
		childOptions: { state: !0 }
	};
	i18n = new i(this);
	defaultValues = null;
	matched = [];
	shown = [];
	lastAnnounced = "";
	constructor() {
		super(), this.label = "", this.options = [], this.values = [], this.size = "md", this.density = "default", this.pinSelected = !1, this.placeholder = "", this.resetLabel = "", this.applyLabel = "", this.query = "", this.childOptions = [];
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
		for (let t of this.values) e.append(this.name, t);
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
			let t = JSON.parse(e);
			Array.isArray(t) && (this.values = t.map(String));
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
	static styles = [u, e`
    :host { display: flex; flex-direction: column; gap: var(--bk-listbox-search-gap, var(--bk-space-2)); min-width: 0; }
    bk-listbox { --bk-listbox-max-height: var(--bk-listbox-search-max-height, var(--bk-popup-height-md)); overflow-y: auto; max-height: var(--bk-listbox-max-height); }
    .footer { display: flex; align-items: center; flex-wrap: wrap; gap: var(--bk-space-cluster); }
    .count { flex: 1; min-width: 0; color: var(--bk-listbox-search-count-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); }
    .empty { padding: var(--bk-row-pad-default) var(--bk-row-pad-inline); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .empty[hidden], bk-listbox[hidden] { display: none; }
  `];
	willUpdate(e) {
		if (e.has("options") || e.has("childOptions") || e.has("query") || e.has("values") || e.has("pinSelected")) {
			let e = this.query.trim(), t = this.i18n.locale, n = this.allOptions, r = e ? n.filter((n) => c(n.label, e, t) !== null) : n;
			if (this.matched = r, this.pinSelected) {
				let e = new Set(this.values);
				r = [...r.filter((t) => e.has(t.value)), ...r.filter((t) => !e.has(t.value))];
			}
			this.shown = r;
		}
	}
	updated(e) {
		if (super.updated(e), e.has("query") && e.get("query") !== void 0) {
			let e = this.matched.length ? this.i18n.t("listSearchResults", { count: this.matched.length }) : this.i18n.t("listSearchNone");
			(e !== this.lastAnnounced || this.query) && a(e), this.lastAnnounced = e;
		}
	}
	readChildren = () => {
		this.childOptions = l(this);
	};
	onSearch = (e) => {
		e.stopPropagation(), this.query = e.target.value ?? "";
	};
	onList = (e) => {
		e.stopPropagation();
		let t = e.target, n = new Set(this.shown.map((e) => e.value)), r = this.values.filter((e) => !n.has(e)), i = /* @__PURE__ */ new Set([...r, ...t.values.filter((e) => n.has(e))]);
		this.setValues(this.allOptions.map((e) => e.value).filter((e) => i.has(e))), o(this, "input");
	};
	setValues(e) {
		this.values = [...new Set(e)];
	}
	reset = () => {
		this.isDisabled || (this.setValues([]), o(this, "input"), o(this, "change"));
	};
	apply = () => {
		this.isDisabled || o(this, "change");
	};
	onSearchKey = (e) => {
		if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
		let t = this.renderRoot.querySelector("bk-listbox");
		t && this.shown.length && (e.preventDefault(), t.focus());
	};
	onListKey = (e) => {
		if (e.key !== "ArrowUp" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
		let t = e.currentTarget.shadowRoot?.querySelector("[role=listbox]"), n = t?.getAttribute("aria-activedescendant"), r = t?.querySelector("[role=option]:not([aria-disabled=true])");
		n && r?.id !== n || (e.preventDefault(), e.stopPropagation(), this.focus());
	};
	render() {
		let e = this.label || this.i18n.t("listSearchLabel"), n = new Set(this.values), i = this.shown.filter((e) => n.has(e.value)).map((e) => e.value), a = this.values.length;
		return r`<slot @slotchange=${this.readChildren} hidden></slot>
      <bk-input-text part="search" type="search" size=${this.size} aria-label=${e} .value=${this.query} ?disabled=${this.isDisabled}
        placeholder=${this.placeholder || this.i18n.t("listSearchPlaceholder")} autocomplete="off"
        @input=${this.onSearch} @keydown=${this.onSearchKey}></bk-input-text>
      <bk-listbox part="listbox" multiple label=${e} size=${this.size} density=${this.density} ?hidden=${!this.shown.length}
        ?disabled=${this.isDisabled} ?required=${this.required} error=${this.invalid ? this.validationText : ""}
        .options=${this.shown} .values=${i} @input=${this.onList} @change=${(e) => e.stopPropagation()}
        @keydown=${this.onListKey}></bk-listbox>
      ${this.shown.length ? t : r`<div class="empty" role="status">${this.i18n.t("listSearchNone")}</div>`}
      <div class="footer" part="footer">
        <span class="count" part="count">${a ? this.i18n.t("selectedCount", { count: a }) : t}</span>
        <bk-button variant="ghost" size="sm" ?disabled=${!a || this.isDisabled} @click=${this.reset}>${this.resetLabel || this.i18n.t("listSearchReset")}</bk-button>
        <bk-button variant="solid" tone="accent" size="sm" ?disabled=${this.isDisabled} @click=${this.apply}>${this.applyLabel || this.i18n.t("listSearchApply")}</bk-button>
      </div>`;
	}
};
n("bk-listbox-search", d);
export { d as BkListboxSearch };
