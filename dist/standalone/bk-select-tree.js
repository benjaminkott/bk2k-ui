import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/hue-BPCeYutM.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/sheet-BF8USMGT.js";
import "./chunks/virtual-jGORqlKh.js";
import "./chunks/drag-DfZO4OpH.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/toggle-control-D_PufhMx.js";
import { K as e, Z as t, c as n, ct as r, it as i, tt as a } from "./chunks/base-DaKMC_vQ.js";
import { st as o } from "./chunks/common-B4VP6NqQ.js";
import { f } from "./chunks/parts-BT-EPJbj.js";
import { t as c } from "./chunks/repeat-CLnTMxfB.js";
import { n as l, t as u } from "./chunks/choice-field-p80hUCFK.js";
import "./chunks/options-DTquWO5D.js";
import { r as d } from "./chunks/match-DCJuSjhR.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-select-tree.js
n("en", "components/bk-select-tree", {
	listSearchLabel: "Search",
	listSearchNone: "No options found",
	listSearchPlaceholder: "Search",
	options: "Options"
});
// dist/components/bk-select-tree.js
function s(e) {
	let t = [];
	for (let n of e?.children ?? []) {
		if (n.localName !== "bk-tree-item") continue;
		let e = n.getAttribute("label") ?? n.label ?? "";
		t.push({
			value: n.getAttribute("value") ?? n.value ?? e,
			label: e,
			icon: n.getAttribute("icon") ?? void 0,
			disabled: n.hasAttribute("disabled"),
			expanded: n.hasAttribute("expanded"),
			children: s(n)
		});
	}
	return t;
}
var p = (e, t, n = []) => {
	for (let r of e) t(r, n), p(r.children, t, [...n, r]);
}, m = (e) => e.children.length ? e.children.flatMap(m) : e.disabled ? [] : [e], h = class extends u {
	static properties = {
		...u.properties,
		search: {
			type: Boolean,
			reflect: !0
		},
		query: { state: !0 }
	};
	nodes = [];
	flat = [];
	open = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.search = !1, this.query = "";
	}
	get defaultValue() {
		return this.defaultValues[0] ?? "";
	}
	set defaultValue(e) {
		this.defaultValues = e ? [e] : [];
	}
	get allOptions() {
		return this.flat;
	}
	get rows() {
		return [];
	}
	pickRow() {}
	initialSelection() {
		let e = s(t(this)), n = [...this.querySelectorAll("bk-tree-item[selected]")].map((e) => e.getAttribute("value") ?? e.getAttribute("label") ?? "");
		if (!this.multiple) return n.slice(0, 1);
		let r = /* @__PURE__ */ new Set();
		return p(e, (e) => n.includes(e.value) && m(e).forEach((e) => r.add(e.value))), [...r];
	}
	static styles = [...l("select-tree"), r`
    .box { position: relative; cursor: pointer; user-select: none; }
    .trigger { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit; outline: none; cursor: inherit; -webkit-tap-highlight-color: transparent; }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--_bk-text-field-fs); display: flex; align-items: center; gap: var(--bk-space-inline); }
    .value-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }
    /* The children are data: they have a role of their own and must not count as content. */
    ::slotted(bk-tree-item) { display: none; }
    .search {
      display: block; box-sizing: border-box; inline-size: 100%; min-block-size: var(--bk-control-sm); margin-block-end: var(--bk-select-tree-search-gap, var(--bk-space-1));
      padding-inline: var(--bk-space-2); font: inherit; font-size: var(--bk-type-small); color: var(--bk-text);
      background: var(--bk-field-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-field-border, var(--bk-line-strong)); border-radius: var(--bk-radius-sm);
    }
    .search:focus { outline: none; border-color: var(--bk-accent-solid); box-shadow: var(--bk-ring-focus); }
    .empty { padding: var(--bk-space-2) var(--bk-row-pad-inline); color: var(--bk-select-tree-empty-color, var(--bk-text-muted)); font-size: var(--bk-type-small); }
    @media (forced-colors: active) { .search:focus { outline: 2px solid Highlight; } }
  `];
	get control() {
		return this.renderRoot?.querySelector(".trigger") ?? null;
	}
	get tree() {
		return this.renderRoot?.querySelector("bk-tree") ?? null;
	}
	connectedCallback() {
		super.connectedCallback(), this.readNodes();
	}
	readNodes() {
		this.nodes = s(t(this));
		let e = [];
		p(this.nodes, (t) => e.push({
			value: t.value,
			label: t.label,
			disabled: t.disabled,
			icon: t.icon
		})), this.flat = e, p(this.nodes, (e) => e.expanded && this.open.add(e.value));
	}
	willUpdate(e) {
		e.has("childOptions") && this.readNodes(), super.willUpdate(e);
	}
	updated(e) {
		super.updated(e), e.has("expanded") && this.expanded && (this.search ? this.renderRoot.querySelector(".search") : this.tree)?.focus();
	}
	showPicker() {
		if (this.isDisabled || this.expanded) return;
		let e = new Set(this.selection);
		p(this.nodes, (t, n) => e.has(t.value) && n.forEach((e) => this.open.add(e.value))), this.query = "", this.expanded = !0;
	}
	closeToTrigger() {
		this.close(), this.control?.focus();
	}
	chosenLabels() {
		let e = new Set(this.selection), t = [], n = (r) => {
			let i = m(r);
			r.children.length && i.length && i.every((t) => e.has(t.value)) ? t.push(r.label) : r.children.length ? r.children.forEach(n) : e.has(r.value) && t.push(r.label);
		};
		this.nodes.forEach(n);
		let r = new Set(this.flat.map((e) => e.value));
		for (let e of this.selection) r.has(e) || t.push(e);
		return t;
	}
	onSelect(e) {
		let { item: t } = e.detail;
		if (!this.multiple) {
			e.preventDefault(), this.commit([t.value ?? t.label]), this.closeToTrigger();
			return;
		}
		let n = [t, ...t.querySelectorAll("bk-tree-item")].filter((e) => !e.isBranch && !e.disabled), r = n.map((e) => e.value ?? e.label), i = n.length > 0 && n.every((e) => e.selected), a = this.selection.filter((e) => !r.includes(e));
		this.commit(i ? [...a, ...r] : a);
	}
	onToggle = (e) => {
		let t = e.target;
		if (!(t instanceof Element) || t.localName !== "bk-tree-item" || this.query) return;
		let n = t.value ?? t.label;
		t.expanded ? this.open.add(n) : this.open.delete(n);
	};
	onKeydown(e) {
		this.isDisabled || this.expanded || [
			"ArrowDown",
			"Enter",
			" "
		].includes(e.key) && (e.preventDefault(), this.showPicker());
	}
	onPopupKeydown(e) {
		if (e.key === "Escape") {
			if (e.defaultPrevented) return;
			e.preventDefault(), this.closeToTrigger();
			return;
		}
		let t = e.target.classList?.contains("search");
		t && e.key === "ArrowDown" ? (e.preventDefault(), this.tree?.focus()) : e.key !== "Tab" || t && !e.shiftKey || !t && e.shiftKey && this.search || (this.close(), this.control?.focus());
	}
	wasOpen = null;
	onBoxClick() {
		let e = this.wasOpen ?? this.expanded;
		this.wasOpen = null, this.isDisabled || (e ? this.closeToTrigger() : this.showPicker());
	}
	visible() {
		let e = this.query.trim();
		if (!e) return {
			nodes: this.nodes,
			open: (e) => this.open.has(e.value)
		};
		let t = this.i18n.locale, n = (r, i) => r.flatMap((r) => {
			let a = i || d(r.label, e, t), o = n(r.children, a);
			return a || o.length ? [{
				...r,
				children: a && !o.length ? r.children : o
			}] : [];
		});
		return {
			nodes: n(this.nodes, !1),
			open: () => !0
		};
	}
	renderNode(e, t) {
		let n = e.children.length > 0, r = e.children.map((e) => this.renderNode(e, t));
		return this.multiple && n ? i`<bk-tree-item .value=${e.value} .label=${e.label} .icon=${e.icon} ?disabled=${e.disabled} .expanded=${f(t(e))}>${r}</bk-tree-item>` : i`<bk-tree-item .value=${e.value} .label=${e.label} .icon=${e.icon} ?disabled=${e.disabled}
        .expanded=${f(n && t(e))} .selected=${f(this.selection.includes(e.value))}>${r}</bk-tree-item>`;
	}
	renderValue() {
		if (!this.selection.length) return i`<span class="placeholder">${this.placeholder ?? " "}</span>`;
		if (this.multiple) {
			let e = new Intl.ListFormat(this.i18n.locale, {
				type: "unit",
				style: "short"
			}).format(this.chosenLabels());
			return i`<span class="value-text">${e}</span>`;
		}
		let e = this.flat.find((e) => e.value === this.value);
		return i`${e?.icon ? i`<bk-icon class="lead" name=${e.icon}></bk-icon>` : a}<span class="value-text">${e?.label ?? this.value}</span>`;
	}
	render() {
		let e = this.showInvalid, t = `${this.key}-popup`, n = this.label ? void 0 : this.forwardedName, { nodes: r, open: l } = this.visible(), u = this.label || n || this.i18n.t("options");
		return i`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(i`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="tree" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${t}
              aria-labelledby=${o(this.label ? "label value" : void 0)} aria-label=${o(n)}
              aria-describedby=${o(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${e ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              @pointerdown=${() => this.wasOpen = this.expanded} @click=${this.onBoxClick} @keydown=${this.onKeydown}>
            ${this.renderStart()}
            ${this.renderPrefix()}
            <span class="value" part="value" id="value">${this.renderValue()}</span>
            ${this.renderSuffix()}
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </div>`)}
      <div popover="auto" part="popup" id=${t} @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        ${this.search ? i`<input class="search" part="search" type="search" autocomplete="off" aria-label=${this.i18n.t("listSearchLabel")}
          placeholder=${this.i18n.t("listSearchPlaceholder")} .value=${f(this.query)} @input=${(e) => this.query = e.target.value} />` : a}
        <bk-tree part="tree" selection=${this.multiple ? "multiple" : "single"} aria-label=${u}
            @select=${this.onSelect} @toggle=${{
			handleEvent: this.onToggle,
			capture: !0
		}}>
          ${c(r, (e) => e.value, (e) => this.renderNode(e, l))}
        </bk-tree>
        ${this.query && !r.length ? i`<div class="empty" part="empty" role="status">${this.i18n.t("listSearchNone")}</div>` : a}
      </div>
      <slot></slot>
    </div>`;
	}
};
e("bk-select-tree", h);
export { h as BkSelectTree };
