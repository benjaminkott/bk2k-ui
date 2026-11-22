import { f as e, l as t, o as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/if-defined-V0NKH5eD.js";
import { t as a } from "./chunks/live-pxxdiy35.js";
import { n as o, t as s } from "./chunks/choice-field-BxWnPQlV.js";
import { t as c } from "./chunks/options-CWyrc9ny.js";
import "./bk-chip.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-spinner.js";
// dist/components/bk-combobox.js
var l = (e) => e.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(), u = (e) => l(e).split(/\s+/).filter(Boolean);
function d(e, t) {
	let n = u(t);
	if (!n.length) return [];
	let r = "", i = [], a = 0;
	for (let t of e) {
		let e = l(t);
		for (let t = 0; t < e.length; t++) i.push(a);
		r += e, a += t.length;
	}
	i.push(a);
	let o = [];
	for (let e of n) {
		let t = r.indexOf(e);
		if (t < 0) return null;
		o.push([i[t], i[t + e.length]]);
	}
	o.sort((e, t) => e[0] - t[0]);
	let s = [];
	for (let e of o) {
		let t = s.at(-1);
		t && e[0] <= t[1] ? t[1] = Math.max(t[1], e[1]) : s.push([...e]);
	}
	return s;
}
var f = class extends s {
	static properties = {
		...s.properties,
		readonly: {
			type: Boolean,
			reflect: !0
		},
		allowCustom: {
			type: Boolean,
			reflect: !0,
			attribute: "allow-custom"
		},
		max: { type: Number },
		loading: {
			type: Boolean,
			reflect: !0
		},
		search: { attribute: !1 },
		filter: { attribute: !1 },
		debounce: { type: Number },
		emptyText: { attribute: "empty-text" },
		addLabel: { attribute: "add-label" },
		query: { state: !0 },
		results: { state: !0 },
		text: { state: !0 }
	};
	visible = [];
	labelCache = /* @__PURE__ */ new Map();
	timer;
	controller;
	constructor() {
		super(), this.readonly = !1, this.allowCustom = !1, this.loading = !1, this.debounce = 150, this.emptyText = "", this.addLabel = "", this.query = "", this.results = [], this.text = "";
	}
	get allOptions() {
		return this.search ? this.results : super.allOptions;
	}
	get rows() {
		return this.visible;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer), this.controller?.abort();
	}
	static styles = [...o("combobox"), e`
    :host { --_font-size: var(--bk-combobox-font-size); }
    .box { cursor: text; }
    .values { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-combobox-tag-gap, var(--bk-space-1)); }
    .box.has-tags { padding-block: var(--bk-combobox-tags-padding, var(--bk-space-1)); }
    :host([size="sm"]) .box.has-tags { padding-block: var(--bk-combobox-tags-padding, var(--bk-space-0)); }
    .tags { display: contents; }
    bk-chip { max-width: 100%; }
    input { text-overflow: ellipsis; }
    .has-tags input { min-width: var(--bk-combobox-input-min-width, 6ch); width: auto; }
    input:disabled { cursor: not-allowed; }
    mark {
      background: none; color: var(--bk-combobox-match-color, var(--bk-accent-text));
      font-weight: var(--bk-combobox-match-weight, var(--bk-weight-semibold));
    }
    .status {
      display: flex; align-items: center; gap: var(--bk-listbox-option-gap, var(--bk-row-gap));
      min-height: var(--_opt-height);
      padding: var(--_opt-pad-block) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
      font-size: var(--bk-listbox-option-font-size, var(--bk-type-body)); line-height: var(--bk-leading-tight);
      color: var(--bk-combobox-status-color, var(--bk-text-muted));
    }
    .status bk-spinner { --bk-spinner-size: var(--bk-icon-sm); }
    @media (forced-colors: active) { mark { color: Highlight; } }
  `];
	get control() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	resetValue() {
		super.resetValue(), this.query = "", this.text = this.multiple ? "" : this.labelOf(this.value);
	}
	get editable() {
		return super.editable && !this.readonly;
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
		this.open(0);
	}
	open(e) {
		if (this.isDisabled || this.readonly) return;
		this.expanded || (this.expanded = !0, this.search && this.scheduleSearch()), this.visible = this.computeVisible();
		let t = this.multiple ? -1 : this.visible.findIndex((e) => e.value === this.value);
		this.activeIndex = t >= 0 && e >= 0 ? t : e === 0 ? -1 : c(this.visible, e);
	}
	labelOf(e) {
		return this.allOptions.find((t) => t.value === e)?.label ?? this.labelCache.get(e) ?? e;
	}
	remember(e) {
		this.labelCache.set(e.value, e.label);
	}
	get maxed() {
		return this.multiple && this.max !== void 0 && this.max > 0 && this.selection.length >= this.max;
	}
	computeVisible() {
		let e = this.query.trim(), t = this.allOptions;
		if (e && !this.search && (t = t.filter((t) => this.filter ? this.filter(t, e) : d(t.label, e) !== null)), this.maxed && (t = t.map((e) => this.selection.includes(e.value) || e.disabled ? e : {
			...e,
			disabled: !0
		})), this.allowCustom && e && !this.maxed && !this.loading && !this.resolve(e) && !this.selection.includes(e)) {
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
		let t = l(e.trim());
		return t ? this.allOptions.find((e) => !e.disabled && l(e.label) === t) : void 0;
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = e.has("options") || e.has("childOptions") || e.has("results");
		if (t) for (let e of this.allOptions) this.selection.includes(e.value) && this.remember(e);
		!this.multiple && (e.has("value") || e.has("values") || t && !this.query) && (this.text = this.labelOf(this.value)), this.visible = this.computeVisible(), this.activeIndex >= this.visible.length && (this.activeIndex = -1);
	}
	scheduleSearch() {
		if (clearTimeout(this.timer), this.controller?.abort(), !this.search) return;
		this.loading = !0;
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
		this.loading = !1, this.expanded && this.query.trim() && !this.allowCustom && (this.activeIndex = c(this.computeVisible(), 1));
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
		t ? (this.remember(t), this.commit([t.value]), this.text = t.label) : this.allowCustom ? (this.commit([e]), this.text = e) : this.text = this.labelOf(this.value);
	}
	removeValue(e) {
		this.isDisabled || this.readonly || this.commit(this.selection.filter((t) => t !== e));
	}
	onInput(e) {
		e.stopPropagation(), this.text = e.target.value, this.query = this.text, this.expanded || this.open(0), this.visible = this.computeVisible(), this.activeIndex = this.query.trim() && !this.allowCustom ? c(this.visible, 1) : -1, this.search && this.scheduleSearch();
	}
	onKeydown(e) {
		if (this.isDisabled || this.readonly || e.isComposing) return;
		let t = e.key;
		switch (t) {
			case "ArrowDown":
			case "ArrowUp":
				if (e.altKey || !this.expanded) {
					e.preventDefault(), e.altKey ? t === "ArrowDown" ? this.open(0) : this.close() : this.open(t === "ArrowDown" ? 1 : -1);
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
				t && setTimeout(() => t.requestSubmit());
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
				(this.text || !this.multiple && this.selection.length) && (e.preventDefault(), e.stopPropagation(), this.query = "", this.text = "", this.multiple || this.commit([]));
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
		this.control?.focus(), n && this.expanded ? this.close() : this.expanded || this.open(0);
	}
	onTagRemove(e, t) {
		e.stopPropagation(), this.removeValue(t), this.control?.focus();
	}
	get hasContent() {
		return this.loading || this.visible.length > 0 || !!this.query.trim() && !this.allowCustom;
	}
	get popupShown() {
		return this.expanded && this.hasContent;
	}
	markLabel = (e) => {
		if (e.custom) return e.label;
		let n = d(e.label, this.query);
		if (!n?.length) return e.label;
		let r = [], i = 0;
		for (let [a, o] of n) r.push(e.label.slice(i, a), t`<mark>${e.label.slice(a, o)}</mark>`), i = o;
		return r.push(e.label.slice(i)), r;
	};
	renderTags() {
		if (!this.multiple || !this.selection.length) return n;
		let e = !this.isDisabled && !this.readonly;
		return t`<span class="tags">${this.selection.map((n) => t`<bk-chip part="tag" size=${this.size} ?removable=${e}
        @remove=${(e) => this.onTagRemove(e, n)}>${this.labelOf(n)}</bk-chip>`)}</span>
      <span class="sr-only" id="tags-text">${this.i18n.t("comboboxSelected", { items: this.selection.map((e) => this.labelOf(e)).join(", ") })}</span>`;
	}
	get announcement() {
		if (!this.expanded) return "";
		if (this.loading) return this.i18n.t("comboboxLoading");
		if (!this.query.trim()) return "";
		let e = this.visible.filter((e) => !e.custom).length, t = this.visible.find((e) => e.custom);
		return !e && t ? t.label : e ? this.i18n.t("comboboxResults", { count: e }) : this.allowCustom ? "" : this.emptyText || this.i18n.t("comboboxNoResults");
	}
	render() {
		let e = this.showInvalid, r = this.multiple && this.selection.length > 0, o = this.descriptionIds(r ? "tags-text" : void 0), s = `${this.key}-list`, c = this.label ? void 0 : this.forwardedName, l = this.popupShown, u = this.visible, d = !this.loading && !u.length && !!this.query.trim() && !this.allowCustom;
		return t`<div @focusout=${this.onFocusOut}>
      ${this.renderField(t`<div class="${this.boxClass}${r ? " has-tags" : ""}${l ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="values">
            ${this.renderTags()}
            <input part="input" id="control" type="text" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false"
              .value=${a(this.text)} placeholder=${i(r ? void 0 : this.placeholder)}
              ?disabled=${this.isDisabled} ?readonly=${this.readonly}
              aria-autocomplete="list" aria-expanded=${l ? "true" : "false"} aria-controls=${s}
              aria-activedescendant=${i(this.activeId)} aria-label=${i(c)}
              aria-describedby=${i(o)} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${e ? "true" : "false"}
              @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </div>`)}
      <div popover="manual" part="popup" @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.loading ? t`<div class="status" part="status"><bk-spinner></bk-spinner>${this.i18n.t("comboboxLoading")}</div>` : n}
        <div role="listbox" part="listbox" id=${s} aria-label=${this.label || c || this.i18n.t("options")}
            aria-multiselectable=${this.multiple ? "true" : n} aria-busy=${this.loading ? "true" : n}>
          ${this.renderRows(this.markLabel)}
        </div>
        ${d ? t`<div class="status" part="status">${this.emptyText || this.i18n.t("comboboxNoResults")}</div>` : n}
      </div>
      <div class="sr-only" role="status">${this.announcement}</div>
      <slot></slot>
    </div>`;
	}
};
r("bk-combobox", f);
export { f as BkCombobox, d as matchRanges };
