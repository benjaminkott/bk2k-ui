import { a as e, n as t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/if-defined-z_20pBRr.js";
import { t as i } from "./chunks/live-CgLyfc6z.js";
import { n as a, t as o } from "./chunks/choice-field-poOTerh1.js";
import { t as s } from "./chunks/define-DkVeu7e9.js";
import { i as c } from "./chunks/events-DQ4e9cPN.js";
import { t as l } from "./chunks/loading-B37QBUkv.js";
import { n as u, t as d, u as f } from "./chunks/options-BdC8-KKM.js";
import "./bk-chip.js";
import "./chunks/bk-icon-Bp_flKdv.js";
import "./bk-spinner.js";
import { r as p } from "./chunks/submit-BjBGB8OW.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/search-Cm9mOqRy.js";
// dist/components/bk-combobox.js
var m = class extends o {
	static properties = {
		...o.properties,
		readonly: {
			type: Boolean,
			reflect: !0
		},
		type: {
			reflect: !0,
			useDefault: !0
		},
		allowCustom: {
			type: Boolean,
			reflect: !0,
			attribute: "allow-custom"
		},
		max: { type: Number },
		enterKeyHint: { attribute: "enterkeyhint" },
		loading: {
			type: Boolean,
			reflect: !0
		},
		search: { attribute: !1 },
		filter: { attribute: !1 },
		debounce: { type: Number },
		emptyText: { attribute: "empty-text" },
		addLabel: { attribute: "add-label" },
		open: {
			type: Boolean,
			reflect: !0
		},
		query: { state: !0 },
		results: { state: !0 },
		text: { state: !0 },
		searching: { state: !0 }
	};
	searched;
	shownLabel = "";
	loader = new l(this);
	visible = [];
	labelCache = /* @__PURE__ */ new Map();
	matched;
	timer;
	controller;
	constructor() {
		super(), this.readonly = !1, this.type = "text", this.open = !1, this.allowCustom = !1, this.enterKeyHint = "", this.loading = !1, this.debounce = 150, this.emptyText = "", this.addLabel = "", this.query = "", this.results = [], this.text = "", this.searching = !1;
	}
	get leadIcon() {
		return this.icon ?? (this.type === "search" ? "search" : void 0);
	}
	get hasClear() {
		return this.clearable || this.type === "search";
	}
	get allOptions() {
		return this.search ? this.results : super.allOptions;
	}
	get rows() {
		return this.visible;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer), this.controller?.abort(), this.searching && (this.searching = !1, this.loading = !1);
	}
	get busy() {
		return this.loading || this.searching;
	}
	static styles = [...a("combobox"), n`
    :host { --_bk-text-field-font-size: var(--bk-combobox-font-size); }
    .box { cursor: text; }
    .values { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-combobox-tag-gap, var(--bk-space-1)); }
    .box.has-tags { padding-block: var(--bk-combobox-tags-padding, var(--bk-space-1)); }
    :host([size="sm"]) .box.has-tags { padding-block: var(--bk-combobox-tags-padding, var(--bk-space-0)); }
    .tags { display: contents; }
    bk-chip { max-width: 100%; }
    input { text-overflow: ellipsis; }
    .has-tags input { min-width: var(--bk-combobox-input-min-width, 6ch); width: auto; }
    input:disabled { cursor: not-allowed; }
    /* Disabled with chips: the chips keep their text contrast (a dimmed box fails 4.5:1); the sunken fill and the cursor show the state. */
    :host([disabled]) .box.has-tags { opacity: 1; }
    :host([disabled]) .box.has-tags input { opacity: var(--bk-disabled-opacity); }
    mark {
      background: none; color: var(--bk-combobox-match-color, var(--bk-accent-text));
      font-weight: var(--bk-combobox-match-weight, var(--bk-weight-semibold));
    }
    .status {
      display: flex; align-items: center; gap: var(--bk-listbox-option-gap, var(--bk-row-gap));
      min-height: var(--_bk-opt-height);
      padding: var(--_bk-opt-pad-block) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
      font-size: var(--bk-listbox-option-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-tight);
      color: var(--bk-combobox-status-color, var(--bk-text-muted));
    }
    .status bk-spinner { --bk-spinner-size: var(--bk-icon-sm); }
    @media (forced-colors: active) { mark { color: Highlight; } }
  `];
	get control() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	resetValue() {
		super.resetValue(), this.query = "", this.multiple ? this.text = "" : this.showLabel();
	}
	showLabel() {
		this.text = this.shownLabel = this.labelOf(this.value);
	}
	get changeable() {
		return super.changeable && !this.readonly;
	}
	get filled() {
		return !!this.text || this.selection.length > 0;
	}
	emptyValue() {
		let e = this.selection.length > 0;
		return this.query = "", this.text = "", e && (this.values = []), e ? void 0 : !1;
	}
	get requiredMessage() {
		return this.i18n.t(this.allowCustom ? "valueRequired" : "selectRequired");
	}
	showPicker() {
		this.openList(0);
	}
	openList(e) {
		if (this.isDisabled || this.readonly) return;
		this.expanded || (this.expanded = !0, this.search && this.scheduleSearch()), this.visible = this.computeVisible();
		let t = this.multiple ? -1 : this.visible.findIndex((e) => e.value === this.value);
		this.activeIndex = t >= 0 && e >= 0 ? t : e === 0 ? -1 : d(this.visible, e);
	}
	labelOf(e) {
		let t = (t) => t.find((t) => t.value === e)?.label;
		return t(this.allOptions) ?? this.labelCache.get(e) ?? (this.search ? t(super.allOptions) : void 0) ?? e;
	}
	remember(e) {
		this.labelCache.set(e.value, e.label);
	}
	get maxed() {
		return this.multiple && this.max !== void 0 && this.max > 0 && this.selection.length >= this.max;
	}
	computeVisible() {
		let e = this.query.trim(), t = this.allOptions;
		if (e && !this.search) {
			let n = this.i18n.locale, r = this.matched;
			if (r && r.q === e && r.opts === t && r.filter === this.filter && r.locale === n) t = r.list;
			else {
				let r = t;
				t = r.filter((t) => this.filter ? this.filter(t, e) : u(t.label, e, n) !== null), this.matched = {
					q: e,
					opts: r,
					filter: this.filter,
					locale: n,
					list: t
				};
			}
		}
		if (this.maxed && (t = t.map((e) => this.selection.includes(e.value) || e.disabled ? e : {
			...e,
			disabled: !0
		})), this.allowCustom && e && !this.maxed && !this.busy && !this.resolve(e) && !this.selection.includes(e)) {
			let n = this.addLabel ? this.addLabel.replaceAll("{query}", e) : this.i18n.t("comboboxAdd", { query: e });
			t = [...t, {
				value: e,
				label: n,
				icon: "add",
				custom: !0
			}];
		}
		return t;
	}
	resolve(e) {
		let t = e.trim(), n = this.i18n.locale;
		return t ? this.allOptions.find((e) => !e.disabled && f(e.label, t, n)) : void 0;
	}
	willUpdate(e) {
		e.has("open") && this.open !== this.popupShown && (this.open ? this.showPicker() : this.close()), super.willUpdate(e);
		let t = e.has("options") || e.has("childOptions") || e.has("results") || e.has("search");
		if (t) for (let e of this.allOptions) this.selection.includes(e.value) && this.remember(e);
		!this.multiple && (e.has("value") || e.has("values") || t && this.text === this.shownLabel) && this.showLabel(), this.loader.set(this.busy), this.visible = this.computeVisible(), this.activeIndex >= this.visible.length && (this.activeIndex = -1), this.frameRows(e.has("activeIndex") || e.has("expanded") || e.has("query")), this.open = this.popupShown;
	}
	popupToggled(e) {
		c(this, e);
	}
	scheduleSearch() {
		if (clearTimeout(this.timer), this.controller?.abort(), !this.search) {
			this.searching &&= this.loading = !1;
			return;
		}
		this.searching = !0, this.loading = !0;
		let e = this.query.trim();
		this.timer = setTimeout(() => this.runSearch(e), Math.max(0, this.debounce));
	}
	async runSearch(e) {
		let t = this.controller = new AbortController();
		try {
			let n = await this.search(e, t.signal);
			if (t.signal.aborted) return;
			this.results = Array.isArray(n) ? n : [];
		} catch {
			if (t.signal.aborted) return;
			this.results = [];
		}
		this.searched = e, this.searching = !1, this.loading = !1, this.expanded && this.query.trim() && !this.allowCustom && (this.activeIndex = d(this.computeVisible(), 1));
	}
	pickRow(e) {
		let t = this.visible[e];
		t && !t.disabled && (t.custom ? (this.text = t.value, this.multiple ? (this.addTyped(), this.visible = this.computeVisible(), this.activeIndex = -1) : (this.commitText(), this.close())) : (this.remember(t), this.multiple ? (this.toggleValue(t.value), this.query = "", this.text = "", this.visible = this.computeVisible(), this.activeIndex = this.visible.findIndex((e) => e.value === t.value)) : (this.query = "", this.commit([t.value]), this.text = t.label, this.close())));
	}
	addTyped() {
		let e = this.text.trim();
		if (!e || this.maxed) return !1;
		let t = this.tagFor(e);
		return t !== void 0 && (this.selection.includes(t) || this.commit([...this.selection, t]), this.query = "", this.text = "", !0);
	}
	tagFor(e) {
		let t = this.resolve(e);
		return t && this.remember(t), t?.value ?? (this.allowCustom ? e : void 0);
	}
	onPaste(e) {
		if (!this.multiple || this.isDisabled || this.readonly) return;
		let t = e.clipboardData?.getData("text") ?? "";
		if (!/[,;\n\t]/.test(t)) return;
		e.preventDefault();
		let n = [...this.selection];
		for (let e of (this.text + t).split(/[,;\n\t]+/)) {
			let t = e.trim();
			if (!t || this.max !== void 0 && this.max > 0 && n.length >= this.max) continue;
			let r = this.tagFor(t);
			r !== void 0 && !n.includes(r) && n.push(r);
		}
		n.length !== this.selection.length && this.commit(n), this.query = "", this.text = "", this.visible = this.computeVisible();
	}
	commitText() {
		let e = this.text.trim();
		if (this.query = "", !e) {
			this.selection.length && this.commit([]), this.text = "";
			return;
		}
		let t = this.resolve(e);
		t ? (this.remember(t), this.commit([t.value]), this.text = t.label) : this.allowCustom ? (this.commit([e]), this.text = e) : this.showLabel();
	}
	removeValue(e) {
		this.isDisabled || this.readonly || this.commit(this.selection.filter((t) => t !== e));
	}
	onInput(e) {
		e.stopPropagation(), this.text = e.target.value, this.query = this.text, this.expanded || this.openList(0), this.visible = this.computeVisible(), this.activeIndex = this.query.trim() && !this.allowCustom ? d(this.visible, 1) : -1, this.search && this.scheduleSearch();
	}
	onKeydown(e) {
		if (this.isDisabled || this.readonly || e.isComposing) return;
		let t = e.key;
		switch (t) {
			case "ArrowDown":
			case "ArrowUp":
				if (e.altKey || !this.expanded) {
					e.preventDefault(), e.altKey ? t === "ArrowDown" ? this.openList(0) : this.close() : this.openList(t === "ArrowDown" ? 1 : -1);
					return;
				}
				this.listKey(e, !1);
				return;
			case "PageDown":
			case "PageUp":
				this.listKey(e, !1);
				return;
			case "Enter": {
				if (this.expanded && this.activeIndex >= 0) {
					e.preventDefault(), this.pickRow(this.activeIndex);
					return;
				}
				if (this.multiple) {
					if (this.text.trim()) {
						e.preventDefault(), this.addTyped();
						return;
					}
				} else if (this.text !== this.labelOf(this.value)) {
					e.preventDefault(), this.commitText(), this.close();
					return;
				}
				if (this.expanded) {
					e.preventDefault(), this.close();
					return;
				}
				let t = this.internals.form;
				t && setTimeout(() => p(t));
				return;
			}
			case ",":
				this.multiple && this.allowCustom && (e.preventDefault(), this.addTyped());
				return;
			case "Backspace":
				this.multiple && !this.text && this.selection.length && (e.preventDefault(), this.removeValue(this.selection[this.selection.length - 1]));
				return;
			case "Escape":
				if (this.escape(e)) return;
				(this.text || !this.multiple && this.selection.length) && !e.defaultPrevented && (e.preventDefault(), this.query = "", this.text = "", this.multiple || this.commit([]));
				return;
		}
	}
	onFocusOut(e) {
		this.focusLeft(e) && (this.close(), this.multiple ? this.addTyped() || (this.query = "", this.text = "") : (this.text !== this.labelOf(this.value) || this.query) && this.commitText());
	}
	onBoxClick(e) {
		if (this.isDisabled || this.readonly) return;
		let t = e.composedPath();
		if (t.some((e) => e instanceof Element && (e.localName === "bk-chip" || e.classList.contains("clear") || e.parentElement === this && e.slot === "end"))) return;
		let n = t.some((e) => e instanceof Element && e.classList.contains("chevron"));
		this.control?.focus(), n && this.expanded ? this.close() : this.expanded || this.openList(0);
	}
	onTagRemove(e, t) {
		e.stopPropagation(), this.removeValue(t), this.control?.focus();
	}
	get noResults() {
		let e = this.query.trim();
		return !this.busy && !this.visible.length && !!e && !this.allowCustom && (!this.search || this.searched === e);
	}
	get hasContent() {
		return this.loader.visible || this.visible.length > 0 || this.noResults;
	}
	get popupShown() {
		return this.expanded && this.hasContent;
	}
	rowLabel = (e) => e.custom ? e.label : this.renderOption ? this.renderOption(e, this.markLabel(e)) : this.markLabel(e);
	markLabel = (t) => {
		let n = u(t.label, this.query, this.i18n.locale);
		if (!n?.length) return t.label;
		let r = [], i = 0;
		for (let [a, o] of n) r.push(t.label.slice(i, a), e`<mark>${t.label.slice(a, o)}</mark>`), i = o;
		return r.push(t.label.slice(i)), r;
	};
	renderTags() {
		if (!this.multiple || !this.selection.length) return t;
		let n = !this.isDisabled && !this.readonly;
		return e`<span class="tags">${this.selection.map((t) => e`<bk-chip part="tag" size=${this.size} ?removable=${n}
        @remove=${(e) => this.onTagRemove(e, t)}>${this.labelOf(t)}</bk-chip>`)}</span>
      <span class="sr-only" id="tags-text">${this.i18n.t("comboboxSelected", { items: this.selection.map((e) => this.labelOf(e)).join(", ") })}</span>`;
	}
	get announcement() {
		if (!this.expanded) return "";
		if (this.busy) return this.loader.visible ? this.i18n.t("comboboxLoading") : "";
		if (!this.query.trim()) return "";
		let e = this.visible.filter((e) => !e.custom).length, t = this.visible.find((e) => e.custom);
		return !e && t ? t.label : e ? this.i18n.t("comboboxResults", { count: e }) : this.noResults ? this.emptyText || this.i18n.t("comboboxNoResults") : "";
	}
	render() {
		let n = this.showInvalid, a = this.multiple && this.selection.length > 0, o = this.descriptionIds(a ? "tags-text" : void 0), s = `${this.key}-list`, c = this.label ? void 0 : this.forwardedName, l = this.popupShown, u = this.visible, d = this.busy, f = this.noResults, p = d && u.length > 0;
		return e`<div @focusout=${this.onFocusOut}>
      ${this.renderField(e`<div class="${this.boxClass}${a ? " has-tags" : ""}${l ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="values">
            ${this.renderTags()}
            <input part="input" id="control" type="text" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint=${r(this.enterKeyHint || (this.type === "search" ? "search" : void 0))}
              .value=${i(this.text)} placeholder=${r(a ? void 0 : this.placeholder)}
              ?disabled=${this.isDisabled} ?readonly=${this.readonly}
              aria-autocomplete="list" aria-expanded=${l ? "true" : "false"} aria-controls=${s}
              aria-activedescendant=${r(this.activeId)} aria-label=${r(c)}
              aria-describedby=${r(o)} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${n ? "true" : "false"}
              @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
          ${this.type === "search" ? t : e`<bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>`}
        </div>`)}
      <div popover="manual" part="popup" @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.loader.visible && !u.length && !f ? e`<div class="status" part="status"><bk-spinner></bk-spinner>${this.i18n.t("comboboxLoading")}</div>` : t}
        <div role="listbox" part="listbox" id=${s} aria-label=${this.label || c || this.i18n.t("options")}
            aria-multiselectable=${this.multiple ? "true" : t} aria-busy=${d ? "true" : t}>
          ${this.renderRows(this.rowLabel, p)}
        </div>
        ${f ? e`<div class="status" part="status">${this.emptyText || this.i18n.t("comboboxNoResults")}</div>` : t}
      </div>
      <div class="sr-only" role="status">${this.announcement}</div>
      <slot></slot>
    </div>`;
	}
};
s("bk-combobox", m);
export { m as BkCombobox, u as matchRanges };
