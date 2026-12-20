import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/warning-BxRrPipZ.js";
import "./bk-status-dot.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/image-t401521J.js";
import "./chunks/person-DE-elrsL.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/schedule-DyvwyPft.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-B20-j17p.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-BtF6g_ZT.js";
import "./chunks/scroll-CoHdMkkf.js";
import "./chunks/virtual-7hZu_TX-.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/shortcuts-BE3lTRBt.js";
import "./chunks/clipboard-8whOezhu.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/undo-BqrhmdQf.js";
import { a as e, n as t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/if-defined-Cl56BkEC.js";
import { t as i } from "./chunks/live-Cp7PpI3U.js";
import { n as a, t as o } from "./chunks/choice-field-C3oJ3JmH.js";
import { t as s } from "./chunks/define-C0eNrWwq.js";
import { i as c, n as l } from "./chunks/events-CslF_ewR.js";
import { t as u } from "./chunks/loading-D_ZNj2WS.js";
import { c as d, t as f } from "./chunks/options-Diy5Sa4a.js";
import { i as p, n as m, t as h } from "./chunks/match-DAlKN8fk.js";
import "./bk-chip.js";
import "./chunks/bk-icon-BBUjXg4Q.js";
import "./bk-spinner.js";
import { r as g } from "./chunks/submit-BjBGB8OW.js";
import { i as _, n as v, r as y, t as b } from "./chunks/tags-BitDZegW.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/search-Cm9mOqRy.js";
import { c as x, l as S } from "./chunks/i18n-BWeHhopH.js";
// dist/i18n/parts/load/components/bk-combobox.js
S("en", "components/bk-combobox", {
	clear: "Clear",
	comboboxAdd: "Add “{query}”",
	comboboxLoading: "Loading…",
	comboboxNoResults: "No results",
	comboboxResults: {
		one: "{count} result",
		other: "{count} results"
	},
	comboboxSelected: "Selected: {items}",
	options: "Options",
	selectRequired: "Select an item in the list.",
	valueRequired: "Enter a value."
}), x("components/bk-combobox", { de: () => import("./chunks/bk-combobox-DMS7zr6R.js") });
// dist/components/bk-combobox.js
var C = class extends o {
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
		layout: {
			reflect: !0,
			useDefault: !0
		},
		allowCustom: {
			type: Boolean,
			reflect: !0,
			attribute: "allow-custom"
		},
		autoselect: {
			type: Boolean,
			reflect: !0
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
		separators: {},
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
	loader = new u(this);
	split = new b();
	visible = [];
	labelCache = /* @__PURE__ */ new Map();
	matched;
	timer;
	controller;
	constructor() {
		super(), this.readonly = !1, this.type = "text", this.layout = "list", this.open = !1, this.allowCustom = !1, this.autoselect = !1, this.enterKeyHint = "", this.loading = !1, this.debounce = 150, this.emptyText = "", this.addLabel = "", this.query = "", this.results = [], this.text = "", this.searching = !1;
	}
	get tiled() {
		return this.layout === "grid";
	}
	get leadIcon() {
		return this.icon ?? (this.type === "search" ? "search" : this.chosenIcon);
	}
	get chosenIcon() {
		if (this.tiled && !this.multiple && this.value) return this.allOptions.find((e) => e.value === this.value)?.icon;
	}
	get hasClear() {
		return this.clearable || this.type === "search";
	}
	get rowCheck() {
		return this.type !== "search" || this.multiple;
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
	static styles = [
		...a("combobox"),
		_("combobox"),
		n`
    :host { --_bk-text-field-font-size: var(--bk-combobox-font-size); }
    /* layout="grid": the options are tiles. The columns fill the width of the popup. */
    :host([layout="grid"]) [popover] { inline-size: var(--bk-combobox-grid-width, var(--bk-popup-width-md)); }
    .tiles, .tiles [role="group"] {
      display: grid; gap: var(--bk-combobox-grid-gap, var(--bk-space-1));
      grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bk-combobox-tile-width, calc(var(--bk-width-2xs) * 0.75))), 1fr));
    }
    .tiles > :is([role="group"], .loading-row, .sentinel), .tiles .group-label { grid-column: 1 / -1; }
    .tiles [role="option"] {
      position: relative; flex-direction: column; justify-content: flex-start; gap: var(--bk-space-1);
      padding: var(--bk-space-2) var(--bk-space-1-5); text-align: center; white-space: normal;
    }
    .tiles [role="option"] .icon { --bk-icon-size: var(--bk-combobox-tile-icon-size, var(--bk-icon-lg)); }
    .tiles [role="option"] .text { flex: none; inline-size: 100%; }
    .tiles [role="option"] .label { font-size: var(--bk-type-small); overflow-wrap: anywhere; hyphens: auto; }
    .tiles [role="option"] .check { position: absolute; inset-block-start: var(--bk-space-1); inset-inline-end: var(--bk-space-1); }
    .tiles [role="option"][aria-selected="true"] { background: var(--bk-listbox-option-selected-bg, var(--bk-accent-soft)); }
    .tiles [role="option"][aria-selected="true"] .icon { color: inherit; }
    .tiles [role="option"].active { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-line-hover); }
    mark {
      background: none; color: var(--bk-combobox-match-color, var(--bk-accent-text));
      font-weight: var(--bk-combobox-match-weight, var(--bk-weight-semibold));
    }
    .message-row {
      display: flex; align-items: center; gap: var(--bk-listbox-option-gap, var(--bk-row-gap));
      min-height: var(--_bk-opt-height);
      padding: var(--_bk-opt-pad-block) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
      font-size: var(--bk-listbox-option-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-tight);
      color: var(--bk-combobox-status-color, var(--bk-text-muted));
    }
    .message-row bk-spinner { --bk-spinner-size: var(--bk-icon-sm); }
    @media (forced-colors: active) { mark { color: Highlight; } }
  `
	];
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
		this.activeIndex = t >= 0 && e >= 0 ? t : e === 0 ? -1 : f(this.visible, e);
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
				t = r.filter((t) => this.filter ? this.filter(t, e) : m(t.label, e, n) !== null), this.matched = {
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
		let t = e.trim();
		if (!t) return;
		let n = this.i18n.locale, r = this.allOptions.filter((e) => !e.disabled);
		return r.find((e) => p(e.label, t, n)) ?? (this.allowCustom ? r.find((e) => p(e.value, t, n)) : void 0);
	}
	willUpdate(e) {
		e.has("open") && this.open !== this.popupShown && (this.open ? this.showPicker() : this.close()), super.willUpdate(e), e.has("separators") && (this.split = new b(this.separators));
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
		this.searched = e, this.searching = !1, this.loading = !1, this.expanded && (this.activeIndex = this.typedHighlight(this.computeVisible()));
	}
	pickRow(e) {
		let t = this.visible[e];
		t && !t.disabled && (t.custom ? (this.text = t.value, this.multiple ? (this.addTyped(), this.visible = this.computeVisible(), this.activeIndex = this.text ? this.visible.findIndex((e) => e.custom) : -1) : (this.commitText(), this.close())) : (this.remember(t), this.multiple ? (this.toggleValue(t.value), this.query = "", this.text = "", this.visible = this.computeVisible(), this.activeIndex = this.visible.findIndex((e) => e.value === t.value)) : (this.query = "", this.commit([t.value]), this.text = t.label, this.close())));
	}
	addTyped() {
		let e = this.addParts(y(this.text, this.split.split));
		return this.text = this.split.join(e.kept), this.query = this.text, e;
	}
	addParts(e) {
		let t = [...this.selection], n = [], r = [];
		for (let i of e) {
			if (this.max !== void 0 && this.max > 0 && t.length >= this.max) {
				n.push(i);
				continue;
			}
			let e = this.tagFor(i, t);
			e === null && r.push(i), e == null ? n.push(i) : t.includes(e) || t.push(e);
		}
		return t.length !== this.selection.length && this.commit(t), {
			kept: n,
			refused: r
		};
	}
	tagFor(e, t) {
		let n = this.resolve(e);
		if (n) return this.remember(n), n.value;
		if (this.allowCustom) return t.includes(e) || this.allowAdd(e) ? e : null;
	}
	allowAdd(e) {
		return l(this, "add", { value: e }, !0);
	}
	onPaste(e) {
		if (!this.multiple || this.isDisabled || this.readonly) return;
		let t = v(e, this.text, this.split);
		t && (this.text = this.split.join(this.addParts(t).refused), this.query = this.text, this.visible = this.computeVisible());
	}
	commitText() {
		let e = this.text.trim();
		if (this.query = "", !e) {
			this.selection.length && this.commit([]), this.text = "";
			return;
		}
		let t = this.resolve(e);
		t ? (this.remember(t), this.commit([t.value]), this.text = t.label) : this.allowCustom ? ((e === this.value || this.allowAdd(e)) && this.commit([e]), this.text = e) : this.showLabel();
	}
	removeValue(e) {
		this.isDisabled || this.readonly || this.commit(this.selection.filter((t) => t !== e));
	}
	typedHighlight(e) {
		return this.query.trim() ? this.allowCustom ? this.autoselect ? e.findIndex((e) => !e.custom && !e.disabled) : -1 : f(e, 1) : -1;
	}
	onInput(e) {
		e.stopPropagation(), this.text = e.target.value, this.query = this.text, this.expanded || this.openList(0), this.visible = this.computeVisible(), this.activeIndex = this.typedHighlight(this.visible), this.search && this.scheduleSearch();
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
				this.tiled && this.activeIndex >= 0 ? (e.preventDefault(), this.moveRow(t === "ArrowDown" ? 1 : -1)) : this.listKey(e, !1);
				return;
			case "ArrowLeft":
			case "ArrowRight": {
				if (!this.tiled || !this.popupShown || this.activeIndex < 0 || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
				e.preventDefault();
				let n = t === "ArrowRight" !== this.matches(":dir(rtl)");
				this.activeIndex = d(this.visible, this.activeIndex, n ? 1 : -1);
				return;
			}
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
						e.preventDefault(), this.addTyped(), this.visible = this.computeVisible();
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
				t && setTimeout(() => g(t));
				return;
			}
			case "Tab": {
				let t = this.popupShown && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey ? this.visible[this.activeIndex] : void 0;
				t && !t.custom && !(this.multiple && this.selection.includes(t.value)) && this.pickRow(this.activeIndex);
				return;
			}
			case "Backspace":
				this.multiple && !this.text && this.selection.length && (e.preventDefault(), this.removeValue(this.selection[this.selection.length - 1]));
				return;
			case "Escape":
				if (this.escape(e)) return;
				(this.text || !this.multiple && this.selection.length) && !e.defaultPrevented && (e.preventDefault(), this.query = "", this.text = "", this.multiple || this.commit([]));
				return;
		}
		this.multiple && this.allowCustom && this.split.ends(t) && !e.ctrlKey && !e.metaKey && !e.altKey && (e.preventDefault(), this.addTyped(), this.visible = this.computeVisible());
	}
	moveRow(e) {
		let t = (e) => this.renderRoot.querySelector(`#${this.key}-opt-${e}`)?.getBoundingClientRect(), n = t(this.activeIndex);
		if (!n) return;
		let r = n.left + n.width / 2, i = -1, a, o = 1e400;
		for (let s = this.activeIndex + e; s >= 0 && s < this.visible.length; s += e) {
			let e = t(s);
			if (!e || this.visible[s].disabled || Math.abs(e.top - n.top) < 1) continue;
			if (a !== void 0 && Math.abs(e.top - a) >= 1) break;
			a = e.top;
			let c = Math.abs(e.left + e.width / 2 - r);
			c < o && ([i, o] = [s, c]);
		}
		i >= 0 && (this.activeIndex = i);
	}
	frameRows(e) {
		this.tiled ? this.virtual.setCount(0) : super.frameRows(e);
	}
	onFocusOut(e) {
		this.focusLeft(e) && (this.close(), this.multiple ? (this.text = this.split.join(this.addTyped().refused), this.query = "") : (this.text !== this.labelOf(this.value) || this.query) && this.commitText());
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
	markLabel = (e) => h(e.label, this.query, this.i18n.locale);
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
		return e`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(e`<div class="${this.boxClass}${a ? " has-tags" : ""}${a && !this.hasLead ? " tags-first" : ""}${l ? " open" : ""}" part="box" @click=${this.onBoxClick}>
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
        ${this.loader.visible && !u.length && !f ? e`<div class="message-row" part="status"><bk-spinner></bk-spinner>${this.i18n.t("comboboxLoading")}</div>` : t}
        <div class=${this.tiled ? "tiles" : t} role="listbox" part="listbox" id=${s} aria-label=${this.label || c || this.i18n.t("options")}
            aria-multiselectable=${this.multiple ? "true" : t} aria-busy=${d ? "true" : t}>
          ${this.renderRows(this.rowLabel, p)}
        </div>
        ${f ? e`<div class="message-row" part="status">${this.emptyText || this.i18n.t("comboboxNoResults")}</div>` : t}
      </div>
      <div class="sr-only" role="status">${this.announcement}</div>
      <slot></slot>
    </div>`;
	}
};
s("bk-combobox", C);
export { C as BkCombobox, m as matchRanges };
